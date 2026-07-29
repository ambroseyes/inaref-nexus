# Cahier des charges — Backend Laravel (Sprint 1 : Auth, Rendez-vous, Médecins, Articles)

## 1. Périmètre

Ce document couvre uniquement les 4 domaines prioritaires, en Laravel. Les autres domaines
(Contacts, Newsletter, FAQ, Training, PatientReview) restent décrits dans
`CAHIER_DES_CHARGES_BACKEND.md` et seront traités dans un sprint suivant.

Pour que **Rendez-vous** et **Médecins** fonctionnent réellement, deux entités "support" sont
incluses même si non citées explicitement, car le frontend en dépend directement :

- **Service** (le formulaire de rendez-vous liste les services, `Appointment.jsx` →
  `getServices()`) — CRUD minimal, lecture publique seulement dans ce sprint.
- **TherapistService** (liaison médecin ↔ service, utilisée par `ServicePractitioners.jsx` et
  par le sélecteur de praticien du formulaire de RDV) — lecture publique seulement dans ce
  sprint.

Rien d'autre n'est ajouté hors périmètre.

### 1.1 Modèle conceptuel de données (MCD)

```mermaid
erDiagram
    USERS {
        uuid id PK
        string email UK
        string role
    }
    SERVICES {
        uuid id PK
        string name
        string department
    }
    THERAPISTS {
        uuid id PK
        string full_name
        string specialty
        boolean is_featured
    }
    THERAPIST_SERVICE {
        uuid id PK
        uuid therapist_id FK
        uuid service_id FK
        boolean is_primary
        string status
    }
    APPOINTMENTS {
        uuid id PK
        string patient_name
        string status
        uuid service_id FK
        uuid therapist_id FK
    }
    ARTICLES {
        uuid id PK
        string title
        string category
        boolean is_published
    }

    THERAPISTS ||--o{ THERAPIST_SERVICE : "intervient sur"
    SERVICES   ||--o{ THERAPIST_SERVICE : "assuré par"
    SERVICES   ||--o{ APPOINTMENTS      : "concerne"
    THERAPISTS ||--o{ APPOINTMENTS      : "reçoit"
```

`therapist_service` est la table pivot (many-to-many `services` ↔ `therapists`, avec attributs
`is_primary`/`status`). `users` et `articles` n'ont aucune clé étrangère dans ce sprint — `users`
porte uniquement l'auth/rôle admin, `articles` reste autonome (`author` en texte libre, pas une
relation vers `users`).

## 2. Stack Laravel recommandée

- **Laravel 11+** (routes API : `php artisan install:api` si pas déjà fait — ça installe aussi
  Sanctum).
- **Laravel Sanctum** pour l'auth API (tokens Bearer, pas de session cookie — plus simple pour un
  frontend SPA servi sur un autre domaine que le backend, évite la configuration CORS/cookie
  `stateful domains`).
- **Laravel Socialite** (`laravel/socialite`) pour Google OAuth.
- Stockage fichiers : disque `public` (`php artisan storage:link`) pour les images d'articles ;
  passer à S3-compatible plus tard si besoin.
- Validation : Form Requests dédiées par action.
- Rate limiting : middleware `throttle` natif de Laravel.

## 3. Schéma de base de données (migrations)

### 3.1 `users` (auth + rôle admin)

```php
Schema::create('users', function (Blueprint $table) {
    $table->id();
    $table->string('name')->nullable();
    $table->string('email')->unique();
    $table->timestamp('email_verified_at')->nullable();
    $table->string('password')->nullable(); // nullable : compte créé via Google sans mot de passe
    $table->enum('role', ['user', 'admin'])->default('user');
    $table->string('otp_code', 6)->nullable();
    $table->timestamp('otp_expires_at')->nullable();
    $table->string('google_id')->nullable()->unique();
    $table->rememberToken();
    $table->timestamps();
});
```

> `otp_code`/`otp_expires_at` gèrent le flow d'inscription par code (voir §5.2). Pas de table à
> part pour rester simple — à extraire dans une table dédiée seulement si vous ajoutez d'autres
> usages de l'OTP (ex. 2FA login).

### 3.2 `password_reset_tokens` (standard Laravel)

```php
Schema::create('password_reset_tokens', function (Blueprint $table) {
    $table->string('email')->primary();
    $table->string('token');
    $table->timestamp('created_at')->nullable();
});
```

⚠️ **Écart avec le frontend actuel** : `ResetPassword.jsx` n'envoie que `token` + `newPassword`,
**pas d'email**. Le flow standard Laravel (`Password::reset`) a besoin de l'email pour retrouver
la ligne. Deux options :
- **A. (recommandé, rapide)** Ajouter l'email en clair dans l'URL du lien envoyé
  (`/reset-password?token=...&email=...`) et faire évoluer `ResetPassword.jsx` pour lire aussi
  `?email=` et l'envoyer avec le formulaire (petite modif frontend, pas dans le périmètre de ce
  document mais à prévoir).
- **B.** Stocker le token dans une table custom `id | email | token | expires_at` et faire un
  lookup par token seul (pas de champ email requis côté formulaire). Plus de code custom, mais
  aucune modif frontend nécessaire.

Choisissez selon si vous préférez retoucher le frontend (A, plus simple côté Laravel) ou rester
100% compatible avec le frontend actuel (B).

### 3.3 `services` (support, lecture publique uniquement dans ce sprint)

```php
Schema::create('services', function (Blueprint $table) {
    $table->uuid('id')->primary();
    $table->string('name');           // voir §7 — exposé aussi comme "title" dans l'API
    $table->string('slug')->nullable();
    $table->string('department')->nullable();
    $table->text('description')->nullable();
    $table->timestamps();
});
```

### 3.4 `therapists` (Médecins)

```php
Schema::create('therapists', function (Blueprint $table) {
    $table->uuid('id')->primary();
    $table->string('full_name');
    $table->string('title')->nullable();          // "Dr.", "Prof."
    $table->string('specialty');
    $table->string('specialty_category')->nullable();
    $table->string('department')->nullable();
    $table->text('bio')->nullable();
    $table->text('qualifications')->nullable();
    $table->string('photo_url')->nullable();
    $table->string('email')->nullable();
    $table->string('phone')->nullable();
    $table->boolean('is_featured')->default(false);
    $table->unsignedInteger('order')->default(0);
    $table->timestamps();
});
```

### 3.5 `therapist_service` (liaison, support)

```php
Schema::create('therapist_service', function (Blueprint $table) {
    $table->uuid('id')->primary();
    $table->foreignUuid('therapist_id')->constrained()->cascadeOnDelete();
    $table->foreignUuid('service_id')->constrained()->cascadeOnDelete();
    $table->boolean('is_primary')->default(false);
    $table->enum('status', ['confirme', 'a_confirmer'])->default('a_confirmer');
    $table->timestamps();
});
```

### 3.6 `articles`

```php
Schema::create('articles', function (Blueprint $table) {
    $table->uuid('id')->primary();
    $table->string('title');
    $table->string('slug')->nullable();
    $table->enum('category', ['Actualités', 'Événements', 'Recherche', 'Éducation', 'Santé']);
    $table->string('excerpt')->nullable();
    $table->longText('content')->nullable();
    $table->string('image_url')->nullable();
    $table->string('author')->nullable();
    $table->string('tags')->nullable(); // CSV, comme lu par le frontend (a.tags.split(","))
    $table->boolean('is_published')->default(true);
    $table->boolean('is_featured')->default(false);
    $table->date('publish_date')->nullable();
    $table->timestamps();
});
```

### 3.7 `appointments`

```php
Schema::create('appointments', function (Blueprint $table) {
    $table->uuid('id')->primary();
    $table->string('patient_name');
    $table->string('patient_phone');
    $table->string('patient_email')->nullable();
    $table->enum('civility', ['M.', 'Mme', 'Mx', 'Mlle', 'Dr.', 'Prof.'])->nullable();
    $table->string('service');            // libellé texte au moment de la demande
    $table->foreignUuid('service_id')->nullable()->constrained()->nullOnDelete();
    $table->foreignUuid('therapist_id')->nullable()->constrained()->nullOnDelete();
    $table->date('preferred_date')->nullable();
    $table->string('preferred_time_slot')->nullable();
    $table->text('notes')->nullable();
    $table->enum('status', ['pending', 'confirmed', 'cancelled', 'completed'])->default('pending');
    $table->timestamps();
});
```

Utiliser `Str::uuid()` comme clé primaire partout où le frontend s'attend à un `id` non
séquentiel (déjà le cas dans le schema SQL Supabase existant — garder la cohérence).

## 4. Modèles Eloquent

```php
// User — rien de spécial à part le cast du rôle et les relations
class User extends Authenticatable {
    use HasApiTokens; // Sanctum
    protected $fillable = ['name','email','password','role','google_id'];
    protected $hidden = ['password','remember_token','otp_code'];
    public function isAdmin(): bool { return $this->role === 'admin'; }
}

class Service extends Model {
    use HasUuids;
    protected $fillable = ['name','slug','department','description'];
}

class Therapist extends Model {
    use HasUuids;
    protected $fillable = ['full_name','title','specialty','specialty_category','department',
        'bio','qualifications','photo_url','email','phone','is_featured','order'];
    public function services() {
        return $this->belongsToMany(Service::class, 'therapist_service')
            ->withPivot(['id','is_primary','status'])->withTimestamps();
    }
}

class Article extends Model {
    use HasUuids;
    protected $fillable = ['title','slug','category','excerpt','content','image_url','author',
        'tags','is_published','is_featured','publish_date'];
    protected $casts = ['is_published' => 'boolean', 'is_featured' => 'boolean'];
    public function scopePublished($q) { return $q->where('is_published', true); }
}

class Appointment extends Model {
    use HasUuids;
    protected $fillable = ['patient_name','patient_phone','patient_email','civility','service',
        'service_id','therapist_id','preferred_date','preferred_time_slot','notes','status'];
}
```

## 5. Authentification — détail des endpoints

Toutes les routes sous `/api/auth/*` sauf mention contraire. Réponses JSON.

### 5.1 Login email/mot de passe

`POST /api/auth/login` — `{ email, password }` → `{ user, token }` (401 si invalide).
Consommé par `Login.jsx` (`base44.auth.loginViaEmailPassword`).

### 5.2 Inscription + vérification OTP

- `POST /api/auth/register` — `{ email, password }` → crée l'utilisateur (`email_verified_at =
  null`), génère `otp_code` (6 chiffres) + `otp_expires_at` (+10 min), envoie l'email (queue
  `Mail`/`Notification`), retourne `204` (pas de token tant que non vérifié).
- `POST /api/auth/verify-otp` — `{ email, otp_code }` → si valide et non expiré : marque
  `email_verified_at`, efface `otp_code`, retourne `{ access_token }` (`Register.jsx` attend
  `result.access_token`).
- `POST /api/auth/resend-otp` — `{ email }` → régénère un code (throttle recommandé : 1 envoi /
  30s).

### 5.3 Google OAuth

`Login.jsx`/`Register.jsx` appellent aujourd'hui un simple bouton "Continuer avec Google". Flow
Socialite (redirect classique, le plus simple à mettre en place côté Laravel) :

- `GET /api/auth/google/redirect` → `Socialite::driver('google')->redirect()`
- `GET /api/auth/google/callback` → récupère l'utilisateur Google, `firstOrCreate` sur
  `google_id`/`email`, génère un token Sanctum, **redirige vers le frontend** avec le token en
  paramètre (ex. `https://front.example.com/auth/callback#token=...`) pour que le frontend le
  stocke côté client. *(Nécessite un petit ajustement frontend pour lire ce token au retour —
  actuellement `handleGoogle` appelle juste un placeholder, à ajuster en même temps que le
  branchement de cet endpoint.)*

### 5.4 Mot de passe oublié / réinitialisation

- `POST /api/auth/forgot-password` — `{ email }` → toujours `200` même si l'email n'existe pas
  (ne pas divulguer l'existence d'un compte), envoie le lien si trouvé.
- `POST /api/auth/reset-password` — `{ token, password }` (+ `email` si option A du §3.2) →
  `200`/`422`.

### 5.5 Login admin

`POST /api/auth/admin/login` — `{ email, password }` → vérifie credentials **et** `role ===
'admin'` (sinon `403`, message générique pour ne pas indiquer si le compte existe) → `{ user,
token }`. Consommé par `AdminLogin.jsx`.

### 5.6 Session courante / déconnexion

- `GET /api/auth/me` (Sanctum) → `{ user }` ou `401`. Consommé par `AuthContext.jsx` et
  `SupabaseAdminGuard.jsx` (ce dernier vérifie en plus `user.role === 'admin'`).
- `POST /api/auth/logout` (Sanctum) → révoque le token courant, `204`.

### 5.7 Middleware rôle admin

```php
class EnsureUserIsAdmin {
    public function handle(Request $request, Closure $next) {
        if (!$request->user() || !$request->user()->isAdmin()) {
            abort(403, 'Forbidden');
        }
        return $next($request);
    }
}
```
À appliquer sur tout le groupe de routes `/api/admin/*` (§6.2, §7.2, §8.2), en plus de
`auth:sanctum`.

## 6. Médecins (Therapist)

### 6.1 Public

- `GET /api/therapists` → liste complète. *(Le frontend filtre/trie côté client — pas de
  pagination attendue pour l'instant.)*
- `GET /api/therapists/{id}/services` → services liés (`getServicesForTherapist`).
- `GET /api/services/{id}/therapists` → tous les praticiens liés à un service, avec
  `is_primary`/`assignment_status` dans la réponse (`getTherapistsForService`).
- `GET /api/services/{id}/therapists?rdv=1` (ou route dédiée
  `/api/services/{id}/therapists/available`) → même chose mais filtré `status = confirme`
  uniquement (`getTherapistsForServiceRdv`, utilisé par le sélecteur du formulaire de RDV).
- `GET /api/services` → liste des services (support, cf. §1).

### 6.2 Admin

- `GET /api/admin/therapists`
- `POST /api/admin/therapists` — création
- `PUT /api/admin/therapists/{id}` — mise à jour
- `DELETE /api/admin/therapists/{id}`

Form Request (`StoreTherapistRequest`) :
```php
[
    'full_name' => 'required|string|max:255',
    'title' => 'nullable|string|max:50',
    'specialty' => 'required|string|max:255',
    'specialty_category' => 'nullable|string|max:255',
    'department' => 'nullable|string|max:255',
    'bio' => 'nullable|string',
    'qualifications' => 'nullable|string',
    'photo_url' => 'nullable|string|max:2048',
    'email' => 'nullable|email|max:255',
    'phone' => 'nullable|string|max:30',
    'is_featured' => 'boolean',
    'order' => 'integer',
]
```

## 7. Rendez-vous (Appointment)

### 7.1 Public (rate-limité)

`POST /api/appointments` — throttle **5 requêtes / 60s par IP**
(`Route::middleware('throttle:5,1')`).

Form Request (`StoreAppointmentRequest`) :
```php
[
    'patient_name' => 'required|string|max:120',
    'patient_phone' => ['required','string','max:30','regex:/^[0-9\s\+\-\(\)]{6,30}$/'],
    'patient_email' => 'nullable|email|max:254',
    'civility' => 'nullable|in:M.,Mme,Mx,Mlle,Dr.,Prof.',
    'service' => 'required|string|max:200',
    'service_id' => 'nullable|uuid|exists:services,id',
    'therapist_id' => 'nullable|uuid|exists:therapists,id',
    'preferred_date' => 'nullable|date',
    'preferred_time_slot' => 'nullable|string|max:30',
    'notes' => 'nullable|string|max:2000',
]
```
`status` forcé à `pending` côté serveur, jamais accepté depuis le payload client.

### 7.2 Admin

- `GET /api/admin/appointments?status=pending` (filtre optionnel) — consommé par
  `adminGetAppointments(filters)`.
- `PATCH /api/admin/appointments/{id}` — champs autorisés (whitelist) :
  `status, notes` *(le frontend actuel n'envoie que `status` via
  `updateStatus`, mais garder `notes` ouvert peut être utile plus tard — ne pas ouvrir plus que
  ça)*.

## 8. Articles

### 8.1 Public

- `GET /api/articles` → uniquement `is_published = true` (`Article::published()`).
- `GET /api/articles/{id}` → un seul article publié (404 sinon), + jusqu'à 3 articles liés
  (même `category`, publiés, excluant l'article courant) pour `ArticleDetail.jsx`.

### 8.2 Admin

- `GET /api/admin/articles` → tous, y compris brouillons.
- `POST /api/admin/articles` — création.
- `PUT /api/admin/articles/{id}` — mise à jour.
- `DELETE /api/admin/articles/{id}`.
- `PATCH /api/admin/articles/{id}/toggle-publish`
- `PATCH /api/admin/articles/{id}/toggle-featured`
- `POST /api/admin/articles/upload-image` — `multipart/form-data`, champ `file` → stocke sur le
  disque `public`, retourne `{ file_url }` (le frontend attend `res.file_url`, cf.
  `admin/Articles.jsx` → `update("image_url", res.file_url)`).

Form Request (`StoreArticleRequest`) :
```php
[
    'title' => 'required|string|max:255',
    'category' => 'required|in:Actualités,Événements,Recherche,Éducation,Santé',
    'excerpt' => 'nullable|string|max:500',
    'content' => 'nullable|string',
    'image_url' => 'nullable|string|max:2048',
    'author' => 'nullable|string|max:255',
    'tags' => 'nullable|string|max:500',
    'is_published' => 'boolean',
    'is_featured' => 'boolean',
    'publish_date' => 'nullable|date',
]
```

## 9. Sécurité — récapitulatif Laravel

- `auth:sanctum` sur toutes les routes `/api/admin/*` et `/api/auth/me`, `/api/auth/logout`.
- `EnsureUserIsAdmin` (§5.7) en plus sur `/api/admin/*`.
- `throttle:5,1` sur `POST /api/appointments` (et sur `resend-otp`, `forgot-password` pour éviter
  le spam d'emails — throttle plus permissif du genre `throttle:3,1`).
- CORS (`config/cors.php`) : autoriser l'origine du frontend, `supports_credentials` **false** si
  vous partez sur Sanctum en mode Bearer token (pas de cookie cross-domain à gérer).
- Validation systématique via Form Requests (jamais `$request->all()` directement dans un
  `create()`/`update()`).
- Uploads : valider `mimes:jpg,jpeg,png,webp|max:5120` (5 Mo) sur l'endpoint d'upload d'image.

## 10. Ordre d'implémentation suggéré

1. `php artisan install:api` (Sanctum), migrations §3, seeders de test (quelques services,
   thérapeutes, articles).
2. Auth : login, me, logout, admin login, middleware admin (§5.1, 5.5–5.7) — débloque
   `/admin/*` derrière `SupabaseAdminGuard.jsx`.
3. Médecins + Services (lecture publique, §6.1) — débloque `/medecins`, `/services`,
   la page d'accueil.
4. Rendez-vous (§7) — débloque `/rendez-vous`.
5. Articles (§8) — débloque `/actualites`.
6. CRUD admin Médecins/Articles (§6.2, §8.2).
7. OTP register + Google OAuth (§5.2, §5.3) — confort, non bloquant pour un MVP fonctionnel.

## 11. Mapping frontend → routes Laravel

À reporter dans `src/lib/AuthContext.jsx` et `src/lib/supabaseApi.js` (remplacer les `// TODO`) :

| Frontend | Route Laravel |
|---|---|
| `AuthContext.checkUserAuth` | `GET /api/auth/me` |
| `AuthContext.logout` | `POST /api/auth/logout` |
| `Login.jsx` submit | `POST /api/auth/login` |
| `Register.jsx` submit / verify / resend | `POST /api/auth/register` / `/verify-otp` / `/resend-otp` |
| `AdminLogin.jsx` submit | `POST /api/auth/admin/login` |
| `ForgotPassword.jsx` submit | `POST /api/auth/forgot-password` |
| `ResetPassword.jsx` submit | `POST /api/auth/reset-password` |
| `getTherapists()` | `GET /api/therapists` |
| `getTherapistsForService(id)` | `GET /api/services/{id}/therapists` |
| `getTherapistsForServiceRdv(id)` | `GET /api/services/{id}/therapists/available` |
| `getServicesForTherapist(id)` | `GET /api/therapists/{id}/services` |
| `getServices()` | `GET /api/services` |
| `insertAppointment(data)` | `POST /api/appointments` |
| `adminGetAppointments(filters)` | `GET /api/admin/appointments` |
| `adminUpdateAppointment(id, fields)` | `PATCH /api/admin/appointments/{id}` |
| `getArticles()` | `GET /api/articles` |
| `admin/Articles.jsx` (`load`, `save`, `remove`, `togglePublish`, `toggleFeatured`, `handleUpload`) | `GET/POST/PUT/DELETE /api/admin/articles(/{id})`, `PATCH .../toggle-publish`, `PATCH .../toggle-featured`, `POST .../upload-image` |
| `admin/Doctors.jsx` (`load`, `save`, `remove`) | `GET/POST/PUT/DELETE /api/admin/therapists(/{id})` |

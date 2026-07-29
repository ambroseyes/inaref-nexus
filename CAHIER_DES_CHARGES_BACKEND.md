# Cahier des charges — Backend INAREF Nexus

## 1. Contexte

Le frontend (Vite/React) est fonctionnel et déployé indépendamment. L'intégration Base44
(auth + données) a été retirée du dépôt ; les points d'ancrage sont marqués `// TODO` dans le
code (voir `src/lib/AuthContext.jsx`, `src/lib/supabaseApi.js`, et les pages qui consomment des
données). Une intégration Supabase partielle existe déjà (`src/lib/supabase-schema.sql`) mais est
incomplète par rapport à ce que le frontend attend réellement.

Ce document liste, entité par entité et endpoint par endpoint, **ce que le frontend consomme
aujourd'hui**, pour permettre d'écrire le nouveau backend sans deviner ni relire tout le code
React. Il note aussi les **incohérences déjà présentes** dans le code existant, à trancher avant
d'implémenter.

Le backend n'est pas imposé à une techno précise (le document reste agnostique : REST classique,
peu importe le framework). Seule contrainte : parler à une base PostgreSQL.

### 1.1 Modèle conceptuel de données (MCD complet — 11 tables)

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
    FAQS {
        uuid id PK
        string question
        string category
        int order
    }
    TRAININGS {
        uuid id PK
        string title
        string category
        boolean is_published
    }
    PATIENT_REVIEWS {
        uuid id PK
        string patient_name
        uuid service_id FK
        int rating
        boolean is_approved
    }
    CONTACTS {
        uuid id PK
        string name
        string status
    }
    NEWSLETTER_SUBSCRIBERS {
        uuid id PK
        string email UK
        boolean is_active
    }

    THERAPISTS ||--o{ THERAPIST_SERVICE : "intervient sur"
    SERVICES   ||--o{ THERAPIST_SERVICE : "assuré par"
    SERVICES   ||--o{ APPOINTMENTS      : "concerne"
    THERAPISTS ||--o{ APPOINTMENTS      : "reçoit"
    SERVICES   ||--o{ PATIENT_REVIEWS   : "reçoit un avis sur"
```

5 relations, toutes `1 — 0,N` (clés étrangères nullables côté N) :

- `therapists` ↔ `therapist_service` ↔ `services` (many-to-many, pivot avec `is_primary`/`status`)
- `services` → `appointments`, `therapists` → `appointments` (les deux nullables : un RDV peut
  n'avoir ni service_id ni therapist_id résolus, seul le libellé texte `service` est obligatoire)
- `services` → `patient_reviews`

**Entités isolées** (aucune FK) : `users`, `articles`, `faqs`, `trainings`, `contacts`,
`newsletter_subscribers`. Version visuelle avec légende Sprint 1 / Sprint 2+ :
[artifact MCD](https://claude.ai/code/artifact/74bbc121-e0d3-4ee3-8290-a0e541f0be2f).

## 2. Vue d'ensemble des domaines

| Domaine | Lecture publique | Écriture publique | Lecture admin | Écriture admin |
|---|---|---|---|---|
| Services | ✅ | — | ✅ | ✅ |
| Praticiens (Doctor/Therapist) | ✅ | — | ✅ | ✅ |
| Liaison praticien ↔ service | ✅ | — | ✅ | ✅ |
| Articles | ✅ (publiés seulement) | — | ✅ | ✅ |
| FAQ | ✅ | — | — | — *(pas d'admin UI actuellement)* |
| Formations (Training) | ✅ | — | — | — *(pas d'admin UI actuellement)* |
| Avis patients (PatientReview) | ✅ (approuvés seulement) | ✅ (création) | — | — *(pas d'admin UI de modération actuellement)* |
| Rendez-vous (Appointment) | — | ✅ (création) | ✅ | ✅ |
| Contacts | — | ✅ (création) | ✅ | ✅ |
| Newsletter | — | ✅ (inscription) | ✅ | ✅ (suppression) |
| Recherche globale | ✅ | — | — | — |
| Upload d'images | — | — | — | ✅ |
| Authentification | — | ✅ (login/register) | — | ✅ (login admin) |

> FAQ, Training et PatientReview n'ont aujourd'hui **aucune page d'administration** dans le
> frontend : elles sont juste lues publiquement. Si tu veux pouvoir les gérer, il faudra soit
> ajouter les endpoints admin (aucune UI ne les appelle pour l'instant), soit les gérer
> directement en base.

## 3. Modèle de données

Pour chaque entité : les champs **réellement lus/écrits par le frontend** (vérifiés fichier par
fichier), avec le fichier source qui en fait foi.

### 3.1 Service

Lu par `Services.jsx`, `ServiceDetail.jsx`, `SpecialtyNavBar.jsx`, `Appointment.jsx`,
`SearchResults.jsx`. Géré par `admin/Doctors.jsx`-like CRUD (pas de page admin Service dédiée
trouvée dans le code actuel — à créer si besoin, ou gérer via SQL direct pour l'instant).

| Champ | Type | Requis | Notes |
|---|---|---|---|
| `id` | uuid | — | |
| `title` **ou** `name` | text | ✅ | ⚠️ **Incohérence réelle** : `Services.jsx`/`ServiceDetail.jsx` lisent `s.title`, `Appointment.jsx` lit `svc.name`, `SearchResults.jsx` lit `s.name \|\| s.title`. **Recommandation : renvoyer les deux champs avec la même valeur** (`title` et `name` alias), le temps d'unifier le frontend. |
| `slug` | text | | |
| `department` | text (enum) | ✅ | Valeurs : `Médecine Générale`, `Neurologie Adulte`, `Neurologie Pédiatrique`, `Rééducation Adulte et Médecine Gériatrique`, `Rééducation Pédiatrique`, `Rééducation Ostéoarticulaire`, `Services Médico-Techniques` |
| `description` | text | | |
| `full_content` | text | | Contenu détaillé de la page service |
| `icon_name` | text | | Nom d'icône (lucide-react) |
| `image_url` | text | | |
| `conditions_treated` | text | | |
| `is_featured` | boolean | default `false` | |
| `order` | number | default `0` | |
| `category` | text | | Utilisé par `admin/Articles.jsx`-style filtres ailleurs, présent dans le schema SQL existant — à conserver si tu gardes une notion de catégorie distincte du département |

### 3.2 Praticien (Doctor / Therapist)

Lu par `Doctors.jsx`, `FeaturedDoctors.jsx`, `DoctorProfile.jsx`, `ServicePractitioners.jsx`,
`SearchResults.jsx`, `Appointment.jsx`. Géré par `admin/Doctors.jsx`.

| Champ | Type | Requis | Notes |
|---|---|---|---|
| `id` | uuid | — | |
| `full_name` **ou** `name` | text | ✅ | Le frontend lit systématiquement `doc.full_name \|\| doc.name` — fournir au moins `full_name`. |
| `title` | text | | Ex. "Dr.", "Prof." |
| `specialty` | text | ✅ | |
| `specialty_category` | text | | Utilisé pour regrouper les collègues sur `DoctorProfile.jsx` — distinct de `department` |
| `department` | text (enum) | | Même liste que Service |
| `bio` | text | | |
| `qualifications` | text | | Chaîne, séparée par virgules ou retours à la ligne côté frontend (`doctor.qualifications.split(/[,\n]/)`) |
| `photo_url` | text | | |
| `email` | text | | |
| `phone` | text | | |
| `is_featured` | boolean | default `false` | |
| `order` **ou** `display_order` | number | default `0` | Le schema SQL existant utilise `display_order`, le formulaire admin utilise `order` — à unifier |

### 3.3 Liaison praticien ↔ service (TherapistService)

⚠️ **Cette table est référencée par le code (`ServicePractitioners.jsx`, `Appointment.jsx` via
`getTherapistsForServiceRdv`) mais absente de `src/lib/supabase-schema.sql`.** Elle doit être
créée.

| Champ | Type | Requis | Notes |
|---|---|---|---|
| `id` | uuid | — | |
| `therapist_id` | uuid (FK) | ✅ | |
| `service_id` | uuid (FK) | ✅ | |
| `is_primary` | boolean | default `false` | Affiché comme badge "responsable" |
| `status` | text (enum) | ✅ | Valeurs observées : `confirme`, `a_confirmer`. `a_confirmer` affiche un badge "à confirmer" et est **exclu** du sélecteur de prise de RDV (`list_therapists_for_service_rdv` ne renvoie que `status = confirme`) |

Endpoints attendus (voir §4) : liste par service, liste par praticien, liste filtrée "confirmés
uniquement" (pour le formulaire de RDV).

### 3.4 Article

Lu par `Articles.jsx`, `ArticleDetail.jsx`, `NewsPreview.jsx`, `SearchResults.jsx`. Géré par
`admin/Articles.jsx`.

| Champ | Type | Requis | Notes |
|---|---|---|---|
| `id` | uuid | — | |
| `title` | text | ✅ | |
| `slug` | text | | |
| `category` | text (enum) | ✅ | `Actualités`, `Événements`, `Recherche`, `Éducation`, `Santé` |
| `excerpt` | text | | |
| `content` | text | | Markdown (rendu via `react-markdown`) |
| `image_url` | text | | ⚠️ Le schema SQL existant utilise `cover_image` — le frontend lit uniquement `image_url`, partout. À renommer/aliaser. |
| `author` | text | | ⚠️ Absent du schema SQL existant, mais lu/écrit par `admin/Articles.jsx` — à ajouter. |
| `tags` | text | | Chaîne séparée par virgules. ⚠️ Absent du schema SQL existant — à ajouter. |
| `is_published` | boolean | default `true` | ⚠️ Absent du schema SQL existant (qui utilise seulement `published_at IS NOT NULL`) — le frontend admin s'attend à un booléen dédié en plus de la date. |
| `is_featured` | boolean | default `false` | ⚠️ Absent du schema SQL existant — à ajouter. |
| `publish_date` **ou** `created_date` | date | | ⚠️ Le frontend lit `article.publish_date \|\| article.created_date` (convention `_date`), alors que le reste de l'app (contacts/appointments) utilise `_at` (`created_at`). Fournir `publish_date` et `created_date` (ou `created_at` aliasé en `created_date`) pour ne pas casser le tri/affichage des dates. |

### 3.5 FAQ

Lu par `FAQ.jsx` (liste dynamique fusionnée avec des FAQ statiques côté frontend) et
`ServiceDetail.jsx`. Aucune UI admin actuellement.

| Champ | Type | Requis | Notes |
|---|---|---|---|
| `id` | uuid | — | |
| `question` | text | ✅ | |
| `answer` | text | ✅ | |
| `category` | text (enum) | | `Général`, `Rendez-vous`, `Services`, `Rééducation`, `Neurologie`, `Paiement`, `Parcours patient` |
| `order` | number | default `0` | |

### 3.6 Formation (Training)

Lu par `TrainingCenter.jsx`. Aucune UI admin actuellement.

| Champ | Type | Requis | Notes |
|---|---|---|---|
| `id` | uuid | — | |
| `title` | text | ✅ | |
| `slug` | text | | |
| `category` | text (enum) | ✅ | `Formation certifiante`, `Séminaire`, `Webinaire`, `Atelier`, `Module e-learning` |
| `format` | text (enum) | | `Présentiel`, `En ligne`, `Hybride` |
| `description` | text | | |
| `full_content` | text | | |
| `target_audience` | text | | |
| `duration` | text | | |
| `start_date` / `end_date` | date | | |
| `location` | text | | |
| `instructor` | text | | Utilisé pour la recherche côté `TrainingCenter.jsx` |
| `registration_url` | text | | |
| `price` | text | | |
| `image_url` | text | | |
| `is_published` | boolean | default `true` | Le frontend filtre `tr.is_published !== false` |
| `is_featured` | boolean | default `false` | |
| `order` | number | default `0` | |

### 3.7 Avis patient (PatientReview)

Lu/écrit par `PatientReviews.jsx` (composant affiché sur les pages service). Aucune UI de
modération admin actuellement — les avis créés restent `is_approved = false` tant qu'ils ne sont
pas approuvés manuellement (en base ou via un futur endpoint admin).

| Champ | Type | Requis | Notes |
|---|---|---|---|
| `id` | uuid | — | |
| `patient_name` | text | ✅ | |
| `service_id` | uuid (FK) | ✅ | |
| `rating` | number (1-5) | ✅ | |
| `comment` | text | ✅ | |
| `is_approved` | boolean | default `false` | Seuls les avis approuvés sont renvoyés par la lecture publique |
| `date` | date | | |

### 3.8 Rendez-vous (Appointment)

Créé par `Appointment.jsx` (formulaire public), lu/modifié par `admin/Appointments.jsx` et
`admin/Dashboard.jsx`.

| Champ | Type | Requis | Notes |
|---|---|---|---|
| `id` | uuid | — | |
| `patient_name` | text | ✅ | maxLen 120 |
| `patient_phone` | text | ✅ | maxLen 30, pattern téléphone |
| `patient_email` | text | | maxLen 254, pattern email |
| `civility` | text (enum) | | `M.`, `Mme`, `Mx`, `Mlle`, `Dr.`, `Prof.` |
| `service` | text | ✅ | Libellé texte libre (nom du service au moment de la demande) |
| `service_id` | uuid (FK, nullable) | | |
| `therapist_id` | uuid (FK, nullable) | | |
| `preferred_date` | date | | |
| `preferred_time_slot` | text | | Créneaux proposés côté frontend : `08h-09h` … `16h-17h` |
| `notes` | text | | maxLen 2000 |
| `status` | text (enum) | default `pending` | `pending`, `confirmed`, `cancelled`, `completed` (`admin/Appointments.jsx`) |
| `created_at` | timestamptz | auto | |

### 3.9 Contact

Créé par `Contact.jsx` et `PatientResources.jsx`, lu/modifié par `admin/Contacts.jsx` et
`admin/Dashboard.jsx`.

| Champ | Type | Requis | Notes |
|---|---|---|---|
| `id` | uuid | — | |
| `name` | text | ✅ | maxLen 120 |
| `email` | text | | maxLen 254, pattern email |
| `phone` | text | | maxLen 30 |
| `subject` | text | | |
| `message` | text | ✅ | maxLen 5000 |
| `source` | text | default `Site web` | |
| `status` | text (enum) | default `lead` | ⚠️ **Incohérence réelle** : le schema SQL utilise `lead/contacted/converted/lost`, mais `admin/Contacts.jsx` utilise aussi `pending/in-progress/resolved`. Choisir **un seul** jeu de valeurs et l'appliquer aux deux bouts (recommandation : garder `lead/contacted/converted/lost`, c'est ce que le formulaire public envoie par défaut). |
| `notes` | text | | ⚠️ **Incohérence réelle** : `admin/Contacts.jsx` lit/écrit `notes`, mais l'ancienne logique backend (supprimée) n'autorisait que `admin_notes`. Le schema SQL a `notes` — c'est la source de vérité à suivre. |
| `last_contact_date` | date | | |
| `created_at` | timestamptz | auto | |

### 3.10 Newsletter

Créé par `NewsletterWidget.jsx`, lu/supprimé par `admin/Newsletter.jsx` et `admin/Dashboard.jsx`.

| Champ | Type | Requis | Notes |
|---|---|---|---|
| `id` | uuid | — | |
| `email` | text | ✅ unique | |
| `is_active` | boolean | default `true` | |
| `subscribed_at` **ou** `created_at` | timestamptz | auto | Le frontend lit `s.subscribed_at \|\| s.created_at` partout — fournir au moins `subscribed_at`. |

### 3.11 Utilisateur / rôle admin

Pas d'entité "User" gérée par une UI dédiée. Seul besoin : un flag admin vérifiable côté backend
sur chaque requête admin (voir §5).

## 4. Endpoints attendus

Organisés par ce que `src/lib/supabaseApi.js` expose déjà comme façade frontend (à rebrancher
tel quel — les noms de fonctions ci-dessous sont ceux déjà appelés par les pages, donc **garder
ces signatures évite de retoucher le frontend**).

### Public — lecture

| Fonction frontend | Backend attendu | Retour |
|---|---|---|
| `getServices()` | liste des services | `Service[]` |
| `getTherapists()` | liste des praticiens | `Therapist[]` |
| `getArticles()` | liste des articles **publiés** | `Article[]` |
| `getTherapistsForService(service_id)` | praticiens liés à un service (avec `is_primary`, `assignment_status`) | `Therapist[]` |
| `getTherapistsForServiceRdv(service_id)` | idem, filtré `status = confirme` uniquement | `Therapist[]` |
| `getServicesForTherapist(therapist_id)` | services liés à un praticien | `Service[]` |
| `searchAll(query, category)` | recherche plein texte sur services/praticiens/articles | `{ services: [], therapists: [], articles: [] }` — filtré si `category` ∈ `Services`/`Médecins`/`Articles`, sinon les trois |
| FAQ (à ajouter dans `supabaseApi.js`, actuellement direct) | liste des FAQ | `FAQ[]` |
| Training (à ajouter) | liste des formations publiées | `Training[]` |
| PatientReview par service (à ajouter) | avis **approuvés** d'un service | `PatientReview[]` |

### Public — écriture (rate-limitée)

| Fonction frontend | Backend attendu | Validation |
|---|---|---|
| `insertAppointment(data)` | créer un rendez-vous | voir §3.8, champs autorisés : `patient_name, patient_email, patient_phone, civility, service, service_id, therapist_id, preferred_date, preferred_time_slot, notes` |
| `insertContact(data)` | créer un contact | voir §3.9, champs autorisés : `name, email, phone, subject, message, source` |
| `insertNewsletter(email)` | inscrire un email | voir §3.10 |
| PatientReview (à ajouter) | créer un avis (`is_approved: false` forcé côté serveur) | champs : `patient_name, service_id, rating, comment, date` |

**Rate limiting attendu** (repris de l'ancienne implémentation, à conserver) : **5 requêtes / 60s
par IP** sur ces 3 (4) actions d'insertion publique.

### Admin — lecture (rôle admin requis)

| Fonction frontend | Backend attendu | Filtres |
|---|---|---|
| `adminGetAppointments(filters)` | liste rendez-vous | `filters.status` optionnel |
| `adminGetContacts(filters)` | liste contacts | `filters.status` optionnel |
| `adminGetNewsletter()` | liste abonnés | — |
| `adminGetServices()` | liste services (admin, non filtrée) | — |
| `adminGetTherapists()` | liste praticiens (admin) | — |
| `adminGetArticles()` | liste articles (admin, y compris brouillons) | — |
| `adminListTherapistServices()` | liste des liaisons praticien↔service | — |
| `adminDashboardStats()` | *(exposé côté frontend mais non consommé actuellement — `admin/Dashboard.jsx` recompose ses stats à partir de `adminGetAppointments/Contacts/Newsletter`)* | optionnel, pas prioritaire |

### Admin — écriture (rôle admin requis)

| Fonction frontend | Backend attendu | Notes |
|---|---|---|
| `adminUpdateAppointment(id, fields)` | mise à jour partielle | champs autorisés : `status, admin_notes, reminder_sent, confirmed_date, confirmed_time` (repris de l'ancienne impl — `confirmed_date/confirmed_time` ne sont pas dans le schema SQL actuel, à ajouter si tu gardes cette fonctionnalité) |
| `adminUpdateContact(id, fields)` | mise à jour partielle | champs réellement envoyés par le frontend : `status`, `notes`, `last_contact_date` (voir incohérence §3.9) |
| `adminUpsertService(data)` | créer/mettre à jour | |
| `adminUpsertTherapist(data)` | créer/mettre à jour | |
| `adminUpsertArticle(data)` | créer/mettre à jour | |
| `adminDeleteArticle(id)` | suppression | |
| `adminDeleteNewsletter(id)` | suppression | |
| `adminDeleteTherapist(id)` *(action existait côté ancien backend, pas encore rebranchée dans `supabaseApi.js` — à ajouter si besoin de suppression de praticien)* | suppression | |
| `adminUpsertTherapistService(data)` | créer/mettre à jour une liaison | champs : `id, therapist_id, service_id, is_primary, status` |
| `adminDeleteTherapistService(id)` | suppression d'une liaison | |
| Upload image (`admin/Articles.jsx` → `handleUpload`) | upload fichier → URL publique | voir §6 |

**Protection anti mass-assignment attendue** : n'accepter que les champs listés ci-dessus par
action (whitelist), jamais l'objet brut envoyé par le client.

## 5. Authentification

Flows attendus par le frontend (fichiers concernés entre parenthèses) :

1. **Login email/mot de passe** (`Login.jsx`) — email + password → session.
2. **Inscription avec vérification par code (OTP)** (`Register.jsx`) — inscription → envoi d'un
   code à 6 chiffres → vérification → session. Un bouton "renvoyer le code" est prévu.
   *(Si tu ne veux pas gérer d'OTP par email, tu peux simplifier ce flow côté frontend plus tard —
   ce n'est pas un pré-requis bloquant pour le reste de l'app.)*
3. **Connexion Google (OAuth)** (`Login.jsx`, `Register.jsx`) — bouton "Continuer avec Google".
4. **Mot de passe oublié** (`ForgotPassword.jsx`) — email → envoi lien/token de réinitialisation.
5. **Réinitialisation** (`ResetPassword.jsx`) — token (en query param `?token=`) + nouveau mot de
   passe.
6. **Login admin séparé** (`AdminLogin.jsx`) — email + password → session avec vérification du
   rôle admin. Redirige vers `/admin`.
7. **Session courante ("me")** (`AuthContext.jsx`, `SupabaseAdminGuard.jsx`) — vérifier si un
   utilisateur est connecté et récupérer son rôle. `SupabaseAdminGuard.jsx` doit rester
   **fail-closed** : si la vérification échoue ou n'est pas branchée, l'accès admin est refusé.
8. **Déconnexion** (`AuthContext.jsx`) — invalider la session.

**Rôle admin** : chaque action admin (§4, endpoints admin) doit vérifier que l'utilisateur courant
a le rôle `admin` côté serveur (jamais faire confiance à un flag envoyé par le client). Refuser
par défaut (`403`) si le rôle ne peut pas être vérifié.

## 6. Upload de fichiers

`admin/Articles.jsx` permet d'uploader une image de couverture (`<input type="file">`) et attend
en retour une URL publique à stocker dans `image_url`. Prévoir un endpoint d'upload (fichier →
stockage → URL), réservé aux admins.

## 7. Sécurité — récapitulatif

- **Rate limiting** : 5 req/60s par IP sur les 3-4 endpoints d'insertion publique (rendez-vous,
  contact, newsletter, avis patient).
- **Validation serveur** systématique sur les champs `required`/`maxLength`/pattern listés en §3
  — ne jamais faire confiance à la validation frontend seule.
- **Whitelist de champs** par action d'écriture (mass-assignment protection) — voir §4.
- **Gate admin** sur toutes les routes/actions listées en §4 "Admin", avec échec fermé
  (`403 Forbidden`) par défaut.
- **Lecture publique** des articles/formations : ne renvoyer que les enregistrements publiés
  (`is_published = true` et/ou date de publication passée). Idem pour les avis patients
  (`is_approved = true`).

## 8. Annexe — où brancher côté frontend

Tous les points d'ancrage sont marqués `// TODO` dans le code. Fichiers clés :

- `src/lib/supabaseApi.js` — fonction `invoke()`, point d'entrée unique à rebrancher pour tous
  les endpoints listés en §4 (garder les mêmes noms de fonctions exportées pour ne toucher à
  aucune page).
- `src/lib/AuthContext.jsx` — `checkAppState`, `checkUserAuth`, `logout`, `navigateToLogin`.
- Pages avec appels directs (à migrer vers `supabaseApi.js` pour FAQ/Training/PatientReview/
  Doctor/MedicalService/Article, cf. §3) : `Doctors.jsx`, `FeaturedDoctors.jsx`,
  `SpecialtyNavBar.jsx`, `PatientReviews.jsx`, `FAQ.jsx`, `ArticleDetail.jsx`,
  `admin/Articles.jsx`, `admin/Doctors.jsx`, `ServiceDetail.jsx`, `Services.jsx`,
  `TrainingCenter.jsx`, `NewsPreview.jsx`, `PatientResources.jsx`.
- Pages d'authentification : `Login.jsx`, `Register.jsx`, `AdminLogin.jsx`,
  `ForgotPassword.jsx`, `ResetPassword.jsx`, `src/components/admin/SupabaseAdminGuard.jsx`.

## 9. Priorisation suggérée

1. Services + Praticiens + liaison Praticien↔Service (bloque la page d'accueil, `/services`,
   `/medecins`, `/rendez-vous`).
2. Rendez-vous + Contact + Newsletter (formulaires publics, déjà alignés sur le schema SQL
   existant — le plus rapide à brancher).
3. Auth (login/admin login/session) — nécessaire pour débloquer `/admin/*`.
4. Articles (aligner sur les champs manquants du §3.4).
5. Admin CRUD (services, praticiens, articles, liaisons).
6. FAQ / Training / PatientReview (lecture publique seule, pas bloquant).
7. Upload d'images, OTP register, Google OAuth (confort, pas bloquant pour un MVP).

/**
 * Le backend renvoie du camelCase (fullName, photoUrl...). Les pages, héritées du code
 * Base44 d'origine, attendent du snake_case (full_name, photo_url...). On convertit une seule
 * fois ici plutôt que de retoucher chaque page.
 */

export function mapTherapist(t) {
  if (!t) return t;
  return {
    id: t.id,
    full_name: t.fullName,
    title: t.title,
    specialty: t.specialty,
    specialty_category: t.specialtyCategory,
    department: t.department,
    bio: t.bio,
    qualifications: t.qualifications,
    photo_url: t.photoUrl,
    email: t.email,
    phone: t.phone,
    is_featured: t.isFeatured,
    order: t.order,
    // Présents seulement quand le médecin vient d'une liaison service↔médecin.
    ...(t.isPrimary !== undefined ? { is_primary: t.isPrimary } : {}),
    ...(t.assignmentStatus !== undefined ? { assignment_status: t.assignmentStatus } : {}),
  };
}

export function mapService(s) {
  if (!s) return s;
  return {
    id: s.id,
    // "title" et "name" cohabitent dans le code existant selon les pages — on fournit les deux.
    title: s.name,
    name: s.name,
    slug: s.slug,
    category: s.category,
    department: s.department,
    description: s.description,
    full_content: s.fullContent,
    icon_name: s.iconName,
    image_url: s.imageUrl,
    conditions_treated: s.conditionsTreated,
    is_featured: s.isFeatured,
    order: s.order,
  };
}

// Chaîne vide -> undefined : le backend valide le format de certains champs optionnels
// (ex: email) et rejetterait "" comme email invalide plutôt que de l'ignorer.
const emptyToUndefined = (v) => (v === "" ? undefined : v);

/** Formulaire admin (snake_case) → payload attendu par le backend (camelCase). */
export function toTherapistInput(t) {
  return {
    fullName: t.full_name,
    title: emptyToUndefined(t.title),
    specialty: t.specialty,
    specialtyCategory: emptyToUndefined(t.specialty_category),
    department: emptyToUndefined(t.department),
    bio: emptyToUndefined(t.bio),
    qualifications: emptyToUndefined(t.qualifications),
    photoUrl: emptyToUndefined(t.photo_url),
    email: emptyToUndefined(t.email),
    phone: emptyToUndefined(t.phone),
    isFeatured: t.is_featured,
    order: t.order,
  };
}

// Le backend stocke la civilité sans point ("M", "Dr", "Prof" — contrainte de l'enum Prisma),
// mais la forme française correcte à afficher a un point. "Mme"/"Mx"/"Mlle" n'en ont pas besoin.
const CIVILITY_LABELS = { M: "M.", Dr: "Dr.", Prof: "Prof." };
export const civilityLabel = (c) => CIVILITY_LABELS[c] || c || "";

export function mapAppointment(a) {
  if (!a) return a;
  return {
    id: a.id,
    patient_name: a.patientName,
    patient_phone: a.patientPhone,
    patient_email: a.patientEmail,
    civility: civilityLabel(a.civility),
    service: a.service,
    service_id: a.serviceId,
    therapist_id: a.therapistId,
    preferred_date: a.preferredDate,
    preferred_time_slot: a.preferredTimeSlot,
    notes: a.notes,
    status: a.status,
    created_at: a.createdAt,
    updated_at: a.updatedAt,
    // Présents seulement quand le backend a inclus les relations (liste admin) —
    // le nom du service/médecin, pas juste leur id.
    ...(a.serviceRef !== undefined ? { service_ref: mapService(a.serviceRef) } : {}),
    ...(a.therapistRef !== undefined ? { therapist_ref: mapTherapist(a.therapistRef) } : {}),
  };
}

/**
 * Formulaire de prise de RDV (snake_case) → payload attendu par le backend (camelCase).
 * `|| undefined` partout : le formulaire envoie souvent `null` ou `""` pour un champ vide,
 * mais le schéma de validation backend attend soit une vraie valeur, soit l'absence du champ.
 */
export function toAppointmentInput(a) {
  return {
    patientName: a.patient_name,
    patientPhone: a.patient_phone,
    patientEmail: a.patient_email || undefined,
    civility: a.civility || undefined,
    service: a.service,
    serviceId: a.service_id || undefined,
    therapistId: a.therapist_id || undefined,
    preferredDate: a.preferred_date || undefined,
    preferredTimeSlot: a.preferred_time_slot || undefined,
    notes: a.notes || undefined,
  };
}

// Le backend stocke les catégories sans accent (contrainte de l'enum Prisma : "Actualites"),
// le frontend affiche/compare des catégories accentuées ("Actualités"). Table dans les deux sens.
const ARTICLE_CATEGORY_TO_FRONTEND = {
  Actualites: "Actualités",
  Evenements: "Événements",
  Recherche: "Recherche",
  Education: "Éducation",
  Sante: "Santé",
};
const ARTICLE_CATEGORY_TO_BACKEND = Object.fromEntries(
  Object.entries(ARTICLE_CATEGORY_TO_FRONTEND).map(([backend, frontend]) => [frontend, backend]),
);

export function mapArticle(a) {
  if (!a) return a;
  return {
    id: a.id,
    title: a.title,
    slug: a.slug,
    category: ARTICLE_CATEGORY_TO_FRONTEND[a.category] || a.category,
    excerpt: a.excerpt,
    content: a.content,
    // "image_url" et "cover_image" cohabitent dans le code existant selon les pages.
    image_url: a.imageUrl,
    cover_image: a.imageUrl,
    author: a.author,
    tags: a.tags,
    is_published: a.isPublished,
    is_featured: a.isFeatured,
    // Même chose pour les dates : "publish_date"/"created_date" (convention Base44 d'origine)
    // et "published_at"/"created_at" (convention plus récente) cohabitent selon les pages.
    publish_date: a.publishDate,
    created_date: a.createdAt,
    published_at: a.publishDate,
    created_at: a.createdAt,
    updated_at: a.updatedAt,
  };
}

/** Formulaire admin (snake_case) → payload attendu par le backend (camelCase). */
export function toArticleInput(a) {
  return {
    title: a.title,
    slug: emptyToUndefined(a.slug),
    category: ARTICLE_CATEGORY_TO_BACKEND[a.category] || a.category,
    excerpt: emptyToUndefined(a.excerpt),
    content: emptyToUndefined(a.content),
    imageUrl: emptyToUndefined(a.image_url),
    author: emptyToUndefined(a.author),
    tags: emptyToUndefined(a.tags),
    isPublished: a.is_published,
    isFeatured: a.is_featured,
    publishDate: emptyToUndefined(a.publish_date),
  };
}

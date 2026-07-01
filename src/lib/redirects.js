/**
 * 301 Redirect Mapping — WordPress → INAREF Nexus
 * Maps old WordPress slugs/paths to new modernized routes.
 * Used by RedirectHandler component in App.jsx.
 */

export const REDIRECT_MAP = {
  // Root / old pages
  "/home": "/",
  "/index.php": "/",
  "/accueil": "/",

  // About
  "/a-propos-de-nous": "/a-propos",
  "/about": "/a-propos",
  "/about-us": "/a-propos",
  "/qui-sommes-nous": "/a-propos",
  "/presentation": "/a-propos",
  "/institution": "/a-propos",
  "/inaref": "/a-propos",

  // Medical Center
  "/centre-medical-inaref": "/centre-medical",
  "/centre": "/centre-medical",
  "/clinique": "/centre-medical",
  "/notre-centre": "/centre-medical",
  "/infrastructures": "/centre-medical",
  "/nos-infrastructures": "/centre-medical",
  "/plateau-technique": "/centre-medical",

  // Services
  "/nos-services": "/services",
  "/specialites": "/services",
  "/departements": "/services",
  "/soins": "/services",
  "/traitements": "/services",

  // Departments (old WP category-based URLs)
  "/medecine-generale": "/services",
  "/neurologie": "/services",
  "/neurologie-adulte": "/services",
  "/neurologie-pediatrique": "/services",
  "/reeducation": "/services",
  "/reeducation-adulte": "/services",
  "/reeducation-pediatrique": "/services",
  "/reeducation-osteoarticulaire": "/services",
  "/services-medico-techniques": "/services",
  "/kinesitherapie": "/services",
  "/ergotherapie": "/services",
  "/orthophonie": "/services",
  "/psychomotricite": "/services",
  "/neuromodulation": "/services",
  "/neurophysiologie": "/services",
  "/massotherapie": "/services",
  "/dietetique": "/services",

  // Doctors / Team
  "/notre-equipe": "/medecins",
  "/equipe": "/medecins",
  "/medecins": "/medecins",
  "/praticiens": "/medecins",
  "/staff": "/medecins",
  "/team": "/medecins",
  "/doctors": "/medecins",

  // Appointment
  "/prendre-rendez-vous": "/rendez-vous",
  "/rendez-vous-en-ligne": "/rendez-vous",
  "/booking": "/rendez-vous",
  "/appointment": "/rendez-vous",
  "/prise-en-charge": "/rendez-vous",

  // Articles / News
  "/blog": "/actualites",
  "/news": "/actualites",
  "/actualite": "/actualites",
  "/evenements": "/actualites",
  "/publications": "/actualites",
  "/presse": "/actualites",

  // Knowledge center (old WP pages)
  "/pathologies": "/centre-de-connaissances",
  "/avc": "/centre-de-connaissances",
  "/alzheimer": "/centre-de-connaissances",
  "/parkinson": "/centre-de-connaissances",
  "/sla": "/centre-de-connaissances",
  "/guillain-barre": "/centre-de-connaissances",
  "/paralysie-cerebrale": "/centre-de-connaissances",
  "/duchnne": "/centre-de-connaissances",
  "/informations-patients": "/centre-de-connaissances",
  "/ressources": "/centre-de-connaissances",
  "/fiches-maladies": "/centre-de-connaissances",

  // Patient journey
  "/parcours-de-soins": "/parcours-patient",
  "/patient": "/parcours-patient",
  "/admission": "/parcours-patient",

  // FAQ
  "/questions-frequentes": "/faq",
  "/questions": "/faq",
  "/aide": "/faq",

  // Contact
  "/nous-contacter": "/contact",
  "/contactez-nous": "/contact",
  "/contact-us": "/contact",

  // Training center
  "/formation": "/centre-de-formation",
  "/formations": "/centre-de-formation",
  "/enseignement": "/centre-de-formation",

  // WP admin / system paths → redirect away
  "/wp-admin": "/",
  "/wp-login.php": "/login",
  "/wp-content": "/",
  "/wp-json": "/",
  "/feed": "/",
  "/sitemap.xml": "/",
};

/**
 * Resolve a pathname to its redirect target.
 * Returns null if no redirect is needed.
 */
export function resolveRedirect(pathname) {
  // Exact match
  if (REDIRECT_MAP[pathname]) return REDIRECT_MAP[pathname];

  // Strip trailing slash and retry
  const stripped = pathname.replace(/\/$/, "");
  if (stripped && REDIRECT_MAP[stripped]) return REDIRECT_MAP[stripped];

  // Old WP post URLs: /?p=123 → /
  // (handled via query param parsing in RedirectHandler)

  return null;
}
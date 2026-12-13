/**
 * 301 Redirect Mapping — WordPress → INAREF Nexus
 * Maps old WordPress slugs/paths to new modernized routes.
 * Used by RedirectHandler component in App.jsx.
 *
 * Includes all centre.inaref.com → inaref.com mappings from Phase 6 (Annexe A).
 */

export const REDIRECT_MAP = {
  // Root / old pages
  "/home": "/",
  "/index.php": "/",
  "/accueil": "/",

  // About
  "/nous": "/a-propos",
  "/a-propos-de-nous": "/a-propos",
  "/about": "/a-propos",
  "/about-us": "/a-propos",
  "/qui-sommes-nous": "/a-propos",
  "/presentation": "/a-propos",
  "/institution": "/a-propos",
  "/inaref": "/a-propos",

  // Medical Center → fusionné dans L'Institution (/a-propos)
  "/centre-medical": "/a-propos",
  "/centre-medical-inaref": "/a-propos",
  "/centre": "/a-propos",
  "/clinique": "/a-propos",
  "/notre-centre": "/a-propos",
  "/infrastructures": "/a-propos",
  "/nos-infrastructures": "/a-propos",
  "/plateau-technique": "/a-propos",

  // Services (generic)
  "/nos-services": "/services",
  "/specialites": "/services",
  "/departements": "/services",
  "/soins": "/services",
  "/traitements": "/services",

  // Médecine Générale sub-services (centre.inaref.com)
  "/consultations-externes": "/services",
  "/soins-infirmiers": "/services",
  "/soins-ambulatoires": "/services",

  // Neurologie Adulte sub-services (centre.inaref.com)
  "/consultation": "/services",
  "/neuromodulation": "/services",
  "/echographie-vasculaires": "/services",
  "/neurophysiologie": "/services",
  "/dietetique-et-neuronutrition": "/services",

  // Neurologie Pédiatrique (centre.inaref.com)
  "/unite-deeg": "/services",

  // Rééducation Adulte & Gériatrique (centre.inaref.com)
  "/kinesitherapie-adulte-et-geriatrique": "/services",
  "/massotherapie": "/services",
  "/memoire-et-congnition": "/services", // typo from old site — preserved intentionally
  "/memoire-et-cognition": "/services",

  // Rééducation Pédiatrique (centre.inaref.com)
  "/kinesitherapie-pediatrique": "/services",
  "/psychomotricite": "/services",
  "/orthophonie": "/services",

  // Rééducation Ostéoarticulaire (centre.inaref.com)
  "/kinesitherapie-adulte": "/services",
  "/mecanotherapie": "/services",

  // Transverse services
  "/ergotherapie": "/services",
  "/hospitalisation": "/services",

  // Old department-level WP slugs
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
  "/dietetique": "/services",

  // Doctors / Team
  "/nos-therapeutes": "/medecins",
  "/notre-equipe": "/medecins",
  "/equipe": "/medecins",
  "/praticiens": "/medecins",
  "/staff": "/medecins",
  "/team": "/medecins",
  "/doctors": "/medecins",

  // Appointment
  "/prise-de-rendez-vous": "/rendez-vous",
  "/prendre-rendez-vous": "/rendez-vous",
  "/rendez-vous-en-ligne": "/rendez-vous",
  "/booking": "/rendez-vous",
  "/appointment": "/rendez-vous",
  "/prise-en-charge": "/rendez-vous",

  // Newsletter (old dedicated page → footer widget now)
  "/newsletter": "/",

  // Articles / News (centre.inaref.com + old WP)
  "/index.php/category/evenements": "/actualites",
  "/blog": "/actualites",
  "/news": "/actualites",
  "/actualite": "/actualites",
  "/evenements": "/actualites",
  "/publications": "/actualites",
  "/presse": "/actualites",

  // Specific old WP article URLs (Annexe A.5)
  "/index.php/2024/12/13/opportunite-unique-pour-les-experts-et-futurs-experts-en-reeducation-et-rehabilitation": "/actualites",
  "/index.php/2024/12/13/presentation-des-objectifsrecherches-pour-la-formationseminaires-webinaires-2025": "/actualites",
  "/index.php/2024/10/08/journee-mondiale-de-la-maladie-de-duchenne": "/actualites",

  // Knowledge center (fusionné avec le Centre de formation)
  "/centre-de-connaissances": "/centre-de-formation",
  "/pathologies": "/centre-de-formation",
  "/avc": "/centre-de-formation",
  "/alzheimer": "/centre-de-formation",
  "/parkinson": "/centre-de-formation",
  "/sla": "/centre-de-formation",
  "/guillain-barre": "/centre-de-formation",
  "/paralysie-cerebrale": "/centre-de-formation",
  "/duchnne": "/centre-de-formation",
  "/informations-patients": "/centre-de-formation",
  "/ressources": "/centre-de-formation",
  "/fiches-maladies": "/centre-de-formation",

  // Témoignages (page supprimée)
  "/testimonials": "/",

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
  "/wp-login.php": "/admin/login",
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

  // Old WP post URLs with /index.php/ prefix (partial match for article slugs)
  if (pathname.startsWith("/index.php/")) {
    const withoutSlash = pathname.replace(/\/$/, "");
    if (REDIRECT_MAP[withoutSlash]) return REDIRECT_MAP[withoutSlash];
    // Any remaining /index.php/ path → actualites or home
    if (pathname.includes("/category/")) return "/actualites";
    if (pathname.match(/\/\d{4}\/\d{2}\/\d{2}\//)) return "/actualites";
    return "/";
  }

  // Old WP query param ?p=123 or ?page_id=123
  // (handled via query param parsing in RedirectHandler)

  return null;
}
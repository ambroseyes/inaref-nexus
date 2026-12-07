import { useEffect } from "react";
import { useI18n } from "@/i18n/I18nContext";

const BASE_URL = "https://inaref.com";
const FALLBACK_IMG = "https://centre.inaref.com/wp-content/uploads/2022/12/inaref-banner-01.jpg";
const THEME_COLOR = "#0A2240";

const SITE_KEYWORDS = {
  fr: ["INAREF", "neurosciences Yaoundé", "rééducation fonctionnelle Cameroun", "centre neurologique Yaoundé", "neurologie pédiatrique", "réadaptation neurologique", "AVC rééducation", "kinésithérapie neurologique"],
  en: ["INAREF", "neurosciences Yaoundé", "functional rehabilitation Cameroon", "neurology center Yaoundé", "pediatric neurology", "neurological rehabilitation", "stroke rehabilitation", "neurological physiotherapy"],
};

const KEYWORDS_BY_PATH = {
  "/": { fr: ["INAREF Yaoundé", "neurosciences appliquées", "rééducation fonctionnelle Cameroun", "centre neurologique Yaoundé", "neurologie pédiatrique", "AVC Alzheimer Parkinson rééducation", "kinésithérapie neurologique Yaoundé", "réadaptation Cameroun"], en: ["INAREF Yaoundé", "applied neurosciences", "functional rehabilitation Cameroon", "neurology center Yaoundé", "pediatric neurology", "stroke Alzheimer Parkinson rehabilitation", "neurological physiotherapy Yaoundé", "rehabilitation Cameroon"] },
  "/a-propos": { fr: ["INAREF institution", "centre médical Yaoundé", "neurosciences appliquées", "rééducation fonctionnelle", "mission INAREF", "santé Afrique subsaharienne", "Odza Yaoundé"], en: ["INAREF institution", "medical center Yaoundé", "applied neurosciences", "functional rehabilitation", "INAREF mission", "Sub-Saharan Africa health", "Odza Yaoundé"] },
  "/services": { fr: ["services médicaux INAREF", "neurologie adulte", "neurologie pédiatrique", "rééducation neurologique", "ergothérapie Yaoundé", "orthophonie", "kinésithérapie neurologique", "neuromodulation"], en: ["INAREF medical services", "adult neurology", "pediatric neurology", "neurological rehabilitation", "occupational therapy Yaoundé", "speech therapy", "neurological physiotherapy", "neuromodulation"] },
  "/medecins": { fr: ["médecins INAREF", "neurologues Yaoundé", "médecins rééducateurs Cameroun", "kinésithérapeutes neurologiques", "ergothérapeutes Yaoundé", "orthophonistes", "équipe pluridisciplinaire INAREF"], en: ["INAREF doctors", "neurologists Yaoundé", "rehabilitation doctors Cameroon", "neurological physiotherapists", "occupational therapists Yaoundé", "speech therapists", "multidisciplinary team INAREF"] },
  "/rendez-vous": { fr: ["rendez-vous INAREF", "prendre rendez-vous neurologie", "consultation Yaoundé", "rdv rééducation", "réservation consultation en ligne INAREF"], en: ["INAREF appointment", "book neurology appointment", "consultation Yaoundé", "rehabilitation appointment", "online booking INAREF"] },
  "/actualites": { fr: ["actualités INAREF", "santé neurosciences", "événements médicaux Yaoundé", "recherche neurologique Cameroun", "blog santé INAREF"], en: ["INAREF news", "neurosciences health", "medical events Yaoundé", "neurology research Cameroon", "INAREF health blog"] },
  "/faq": { fr: ["FAQ INAREF", "questions neurologie", "rendez-vous réponses", "rééducation questions fréquentes", "parcours patient INAREF"], en: ["INAREF FAQ", "neurology questions", "appointment answers", "rehabilitation frequent questions", "INAREF patient journey"] },
  "/contact": { fr: ["contact INAREF", "adresse Odza Yaoundé", "téléphone INAREF", "centre neurologique contact", "prise de rendez-vous INAREF"], en: ["INAREF contact", "Odza Yaoundé address", "INAREF phone", "neurology center contact", "INAREF appointment"] },
  "/parcours-patient": { fr: ["parcours patient INAREF", "prise en charge neurologique", "étapes soins INAREF", "consultation initiale", "réadaptation autonomie Yaoundé"], en: ["INAREF patient journey", "neurological care", "INAREF care steps", "initial consultation", "autonomy rehabilitation Yaoundé"] },
  "/recherche": { fr: ["recherche INAREF", "recherche service médical", "trouver médecin neurologue", "pathologies neurologiques INAREF"], en: ["INAREF search", "medical service search", "find neurologist", "INAREF neurological conditions"] },
  "/centre-de-formation": { fr: ["formation INAREF", "formation neurosciences", "séminaire rééducation", "webinaire médical", "formation continue santé Cameroun", "centre de formation Yaoundé"], en: ["INAREF training", "neurosciences training", "rehabilitation seminar", "medical webinar", "continuing medical education Cameroon", "training center Yaoundé"] },
  "/patient-resources": { fr: ["ressources patients INAREF", "informations patients neurologie", "documents médicaux INAREF", "conseils santé", "guide patient Yaoundé"], en: ["INAREF patient resources", "neurology patient information", "INAREF medical documents", "health tips", "patient guide Yaoundé"] },
  "/research": { fr: ["recherche INAREF", "publications neurosciences", "essais cliniques Cameroun", "recherche neurologique Yaoundé", "études INAREF"], en: ["INAREF research", "neurosciences publications", "clinical trials Cameroon", "neurology research Yaoundé", "INAREF studies"] },
  "/gallery": { fr: ["galerie INAREF", "photos centre médical Yaoundé", "équipements médicaux INAREF", "locaux rééducation", "visite virtuelle INAREF"], en: ["INAREF gallery", "Yaoundé medical center photos", "INAREF medical equipment", "rehabilitation facilities", "INAREF virtual tour"] },
  "/careers": { fr: ["carrières INAREF", "emploi santé Yaoundé", "recrutement neurologie Cameroun", "postes médicaux INAREF", "travailler INAREF"], en: ["INAREF careers", "healthcare jobs Yaoundé", "neurology recruitment Cameroon", "INAREF medical positions", "work at INAREF"] },
  "/services-medicaux": { fr: ["services médicaux INAREF", "spécialités médicales Yaoundé", "neurologie rééducation", "départements cliniques INAREF"], en: ["INAREF medical services", "medical specialties Yaoundé", "neurology rehabilitation", "clinical departments INAREF"] },
  "/plateau-technique": { fr: ["plateau technique INAREF", "équipements médicaux Yaoundé", "imagerie neurologie", "EEG neurophysiologie", "neuromodulation Cameroun"], en: ["INAREF technical platform", "medical equipment Yaoundé", "neurology imaging", "EEG neurophysiology", "neuromodulation Cameroon"] },
  "/accessibilite": { fr: ["accessibilité INAREF", "site accessible handicap", "navigation clavier", "contrastes lecteur d'écran", "accessibilité numérique santé"], en: ["INAREF accessibility", "accessible website disability", "keyboard navigation", "screen reader contrast", "digital health accessibility"] },
  "/qualite-securite": { fr: ["qualité soins INAREF", "sécurité patient Yaoundé", "hygiène hôpital", "gestion des risques médicaux", "confidentialité données santé"], en: ["INAREF care quality", "patient safety Yaoundé", "hospital hygiene", "medical risk management", "health data confidentiality"] },
  "/acces": { fr: ["plan d'accès INAREF", "localiser centre Odza Yaoundé", "itinéraire INAREF", "adresse INAREF Yaoundé", "carte centre médical"], en: ["INAREF access plan", "locate Odza Yaoundé center", "INAREF itinerary", "INAREF address Yaoundé", "medical center map"] },
  "/actualites-evenements": { fr: ["actualités événements INAREF", "conférences médicales Yaoundé", "séminaires neurosciences", "journées scientifiques INAREF"], en: ["INAREF news events", "medical conferences Yaoundé", "neuroscience seminars", "INAREF scientific days"] },
  "/publications": { fr: ["publications scientifiques INAREF", "recherche neurosciences Cameroun", "essais cliniques Yaoundé", "études INAREF"], en: ["INAREF scientific publications", "neuroscience research Cameroon", "clinical trials Yaoundé", "INAREF studies"] },
  "/sitemap": { fr: ["plan du site INAREF", "navigation site médical", "pages INAREF"], en: ["INAREF sitemap", "medical site navigation", "INAREF pages"] },
  "/temoignages": { fr: ["témoignages patients INAREF", "avis patients neurologie Yaoundé", "expériences rééducation Cameroun", "preuve sociale INAREF"], en: ["INAREF patient testimonials", "neurology patient reviews Yaoundé", "rehabilitation experiences Cameroon", "INAREF social proof"] },
  "/mentions-legales": { fr: ["mentions légales INAREF", "politique de confidentialité", "conditions d'utilisation site", "données personnelles santé", "cookies INAREF"], en: ["INAREF legal notice", "privacy policy", "website terms of use", "health personal data", "INAREF cookies"] },
  "/vie-au-centre": { fr: ["vie au centre INAREF", "accueil patients Yaoundé", "installations rééducation", "bien-être patients Cameroun", "cadre de soins INAREF"], en: ["life at INAREF center", "patient welcome Yaoundé", "rehabilitation facilities", "patient wellbeing Cameroon", "INAREF care environment"] },
  "/partenaires": { fr: ["partenaires INAREF", "cliniques affiliées Yaoundé", "réseaux de santé Cameroun", "collaborations médicales INAREF"], en: ["INAREF partners", "affiliated clinics Yaoundé", "health networks Cameroon", "INAREF medical collaborations"] },
  "/patient-rights": { fr: ["droits des patients INAREF", "responsabilités patients", "éthique soins Yaoundé", "transparence médicale Cameroun"], en: ["INAREF patient rights", "patient responsibilities", "care ethics Yaoundé", "medical transparency Cameroon"] },
};

function resolveKeywords(canonical, locale, explicit) {
  if (explicit) return explicit;
  const lang = locale === "en" ? "en" : "fr";
  if (canonical && KEYWORDS_BY_PATH[canonical]) return KEYWORDS_BY_PATH[canonical][lang];
  if (canonical) {
    const parent = canonical.replace(/\/[^/]+\/?$/, "") || "/";
    if (KEYWORDS_BY_PATH[parent]) return KEYWORDS_BY_PATH[parent][lang];
  }
  return SITE_KEYWORDS[lang];
}

/**
 * Sets document <title>, meta description, keywords, canonical, Open Graph, Twitter Card,
 * theme-color, and optionally injects/replaces a JSON-LD <script> tag.
 * Locale-aware: updates <html lang> and og:locale from the i18n context.
 * Keywords are auto-resolved per page (via canonical) from a bilingual dictionary,
 * unless an explicit `keywords` array is provided.
 *
 * @param {{ title?: string, description?: string, canonical?: string, ogImage?: string, keywords?: string[], jsonLd?: object }} [options]
 */
export default function useSEO({ title, description, canonical, ogImage, keywords, jsonLd } = {}) {
  const { locale } = useI18n();
  useEffect(() => {
    const siteName = locale === "en"
      ? "INAREF — Institute of Applied Neurosciences and Functional Rehabilitation"
      : "INAREF — Institut de Neurosciences Appliquées et de Rééducation Fonctionnelle";
    const fallbackDesc = locale === "en"
      ? "Reference center for neurosciences and functional rehabilitation in Yaoundé, Cameroon."
      : "Centre de référence en neurosciences et rééducation fonctionnelle à Yaoundé, Cameroun.";

    document.documentElement.lang = locale;
    document.title = title ? `${title} | INAREF Yaoundé` : siteName;

    const setMeta = (attr, attrVal, content) => {
      let el = document.querySelector(`meta[${attr}="${attrVal}"]`);
      if (!el) { el = document.createElement("meta"); el.setAttribute(attr, attrVal); document.head.appendChild(el); }
      el.setAttribute("content", content);
    };
    const setLink = (rel, href) => {
      let el = document.querySelector(`link[rel="${rel}"]`);
      if (!el) { el = document.createElement("link"); el.setAttribute("rel", rel); document.head.appendChild(el); }
      el.setAttribute("href", href);
    };

    const desc = description || fallbackDesc;
    const canonicalHref = canonical ? `${BASE_URL}${canonical}` : BASE_URL;
    const kw = resolveKeywords(canonical, locale, keywords);

    setMeta("name", "description", desc);
    setMeta("name", "keywords", Array.isArray(kw) ? kw.join(", ") : kw);
    setMeta("name", "robots", "index, follow");
    setMeta("name", "author", siteName);
    setMeta("name", "theme-color", THEME_COLOR);

    setLink("canonical", canonicalHref);

    setMeta("property", "og:title", title || siteName);
    setMeta("property", "og:description", desc);
    setMeta("property", "og:image", ogImage || FALLBACK_IMG);
    setMeta("property", "og:url", canonicalHref);
    setMeta("property", "og:site_name", siteName);
    setMeta("property", "og:type", "website");
    setMeta("property", "og:locale", locale === "en" ? "en_CM" : "fr_CM");

    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", title || siteName);
    setMeta("name", "twitter:description", desc);
    setMeta("name", "twitter:image", ogImage || FALLBACK_IMG);

    if (jsonLd) {
      const id = "jsonld-page";
      let existing = /** @type {HTMLScriptElement | null} */ (document.getElementById(id));
      if (!existing) { existing = document.createElement("script"); existing.id = id; existing.type = "application/ld+json"; document.head.appendChild(existing); }
      existing.textContent = JSON.stringify(jsonLd);
    }

    return () => {
      const el = document.getElementById("jsonld-page");
      if (el) el.remove();
    };
  }, [title, description, canonical, ogImage, keywords, jsonLd, locale]);
}
import { useEffect } from "react";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Sets document <title>, meta description, canonical, Open Graph, Twitter Card,
 * and optionally injects/replaces a JSON-LD <script> tag.
 * Locale-aware: updates <html lang> and og:locale from the i18n context.
 */
export default function useSEO({ title, description, canonical, ogImage, jsonLd } = {}) {
  const { locale } = useI18n();
  useEffect(() => {
    const siteName = locale === "en"
      ? "INAREF — Institute of Applied Neurosciences and Functional Rehabilitation"
      : "INAREF — Institut de Neurosciences Appliquées et de Rééducation Fonctionnelle";
    const baseUrl = "https://inaref.com";
    const fallbackImg = "https://centre.inaref.com/wp-content/uploads/2022/12/inaref-banner-01.jpg";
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

    if (description) setMeta("name", "description", description);
    setMeta("name", "robots", "index, follow");

    const canonicalHref = canonical ? `${baseUrl}${canonical}` : baseUrl;
    let linkEl = document.querySelector('link[rel="canonical"]');
    if (!linkEl) { linkEl = document.createElement("link"); linkEl.setAttribute("rel", "canonical"); document.head.appendChild(linkEl); }
    linkEl.setAttribute("href", canonicalHref);

    setMeta("property", "og:title", title || siteName);
    setMeta("property", "og:description", description || fallbackDesc);
    setMeta("property", "og:image", ogImage || fallbackImg);
    setMeta("property", "og:url", canonicalHref);
    setMeta("property", "og:type", "website");
    setMeta("property", "og:locale", locale === "en" ? "en_CM" : "fr_CM");

    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", title || siteName);
    setMeta("name", "twitter:description", description || fallbackDesc);
    setMeta("name", "twitter:image", ogImage || fallbackImg);

    if (jsonLd) {
      const id = "jsonld-page";
      let existing = document.getElementById(id);
      if (!existing) { existing = document.createElement("script"); existing.id = id; existing.type = "application/ld+json"; document.head.appendChild(existing); }
      existing.textContent = JSON.stringify(jsonLd);
    }

    return () => {
      const el = document.getElementById("jsonld-page");
      if (el) el.remove();
    };
  }, [title, description, canonical, ogImage, jsonLd, locale]);
}
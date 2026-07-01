import { useEffect } from "react";

/**
 * Sets document <title>, meta description, canonical, Open Graph, Twitter Card,
 * and optionally injects/replaces a JSON-LD <script> tag.
 */
export default function useSEO({ title, description, canonical, ogImage, jsonLd } = {}) {
  useEffect(() => {
    const siteName = "INAREF — Institut de Neurosciences Appliquées et de Rééducation Fonctionnelle";
    const baseUrl = "https://inaref.com";
    const fallbackImg = "https://centre.inaref.com/wp-content/uploads/2022/12/inaref-banner-01.jpg";

    // Title
    document.title = title ? `${title} | INAREF Yaoundé` : siteName;

    // Helper: upsert a <meta> tag
    const setMeta = (attr, attrVal, content) => {
      let el = document.querySelector(`meta[${attr}="${attrVal}"]`);
      if (!el) { el = document.createElement("meta"); el.setAttribute(attr, attrVal); document.head.appendChild(el); }
      el.setAttribute("content", content);
    };

    // Core
    if (description) setMeta("name", "description", description);
    setMeta("name", "robots", "index, follow");

    // Canonical
    const canonicalHref = canonical ? `${baseUrl}${canonical}` : baseUrl;
    let linkEl = document.querySelector('link[rel="canonical"]');
    if (!linkEl) { linkEl = document.createElement("link"); linkEl.setAttribute("rel", "canonical"); document.head.appendChild(linkEl); }
    linkEl.setAttribute("href", canonicalHref);

    // Open Graph
    setMeta("property", "og:title", title || siteName);
    setMeta("property", "og:description", description || "Centre de référence en neurosciences et rééducation fonctionnelle à Yaoundé, Cameroun.");
    setMeta("property", "og:image", ogImage || fallbackImg);
    setMeta("property", "og:url", canonicalHref);
    setMeta("property", "og:type", "website");
    setMeta("property", "og:locale", "fr_CM");

    // Twitter Card
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", title || siteName);
    setMeta("name", "twitter:description", description || "Centre de référence en neurosciences et rééducation fonctionnelle à Yaoundé, Cameroun.");
    setMeta("name", "twitter:image", ogImage || fallbackImg);

    // JSON-LD
    if (jsonLd) {
      const id = "jsonld-page";
      let existing = document.getElementById(id);
      if (!existing) { existing = document.createElement("script"); existing.id = id; existing.type = "application/ld+json"; document.head.appendChild(existing); }
      existing.textContent = JSON.stringify(jsonLd);
    }

    return () => {
      // Remove page-specific JSON-LD on unmount to avoid stale data
      const el = document.getElementById("jsonld-page");
      if (el) el.remove();
    };
  }, [title, description, canonical, ogImage, jsonLd]);
}
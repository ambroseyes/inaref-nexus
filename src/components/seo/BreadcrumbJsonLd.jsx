import { useEffect } from "react";

/**
 * Injects a BreadcrumbList JSON-LD into <head>.
 * items: [{ name, url }]
 */
export default function BreadcrumbJsonLd({ items = [] }) {
  useEffect(() => {
    if (!items.length) return;
    const id = "jsonld-breadcrumb";
    let el = /** @type {HTMLScriptElement | null} */ (document.getElementById(id));
    if (!el) { el = document.createElement("script"); el.id = id; el.type = "application/ld+json"; document.head.appendChild(el); }
    el.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": items.map((item, i) => ({
        "@type": "ListItem",
        "position": i + 1,
        "name": item.name,
        "item": `https://inaref.com${item.url}`,
      })),
    });
    return () => { const e = document.getElementById(id); if (e) e.remove(); };
  }, [JSON.stringify(items)]);
  return null;
}
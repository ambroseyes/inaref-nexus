// Sérialise des données structurées pour une balise <script type="application/ld+json">.
// JSON.stringify n'échappe pas "<" : une valeur contenant "</script><script>…" fermerait la balise
// et exécuterait du code (XSS stocké, les noms viennent du back-office). On échappe donc "<", ">"
// et "&" ainsi que les séparateurs de ligne Unicode : le JSON reste identique pour les lecteurs.
const REMPLACEMENTS = { '<': '\\u003c', '>': '\\u003e', '&': '\\u0026', '\u2028': '\\u2028', '\u2029': '\\u2029' };

export function safeJsonLd(donnees) {
  return JSON.stringify(donnees).replace(/[<>&\u2028\u2029]/g, (caractere) => REMPLACEMENTS[caractere]);
}

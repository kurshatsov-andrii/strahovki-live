// 301-redirects for URLs of the old WordPress site on strahovki.kh.ua,
// so Google transfers rankings to the matching new pages.

const CURRENT_PATHS = new Set([
  "/",
  "/autostrahuvannya",
  "/avtotsyvilka-dlia-ubd",
  "/avtotsyvilka-dlia-pensioneriv",
  "/avtotsyvilka-dlia-elektromobilia",
  "/avtotsyvilka-na-inozemni-nomera",
  "/zelena-karta",
  "/zelena-karta-polshcha",
  "/zelena-karta-moldova",
  "/zelena-karta-rumuniia",
  "/zelena-karta-nimechchyna",
  "/zelena-karta-uhorshchyna",
  "/zelena-karta-slovachchyna",
  "/zelena-karta-italiia",
  "/zelena-karta-frantsiia",
  "/zelena-karta-ispaniia",
  "/zelena-karta-bolhariia",
  "/turystychne-strahuvannya",
  "/strahovka-v-chornohoriiu",
  "/strahovka-v-hretsiiu",
  "/strahovka-v-ispaniiu",
  "/strahovka-v-chekhiiu",
  "/strahovka-v-slovachchynu",
  "/strahovka-v-uhorshchynu",
  "/strahovka-v-turechchynu",
  "/strahovka-v-nimechchynu",
  "/strahovka-v-rumuniiu",
  "/strahovka-v-moldovu",
  "/strahovka-v-bolhariiu",
  "/strahovka-v-polshchu",
  "/strahovka-v-hruziiu",
  "/strahovka-v-yehypet",
  "/strahovka-v-kipr",
  "/strahovka-dlia-roboty-za-kordonom",
  "/strahovka-dlia-studentiv-za-kordonom",
  "/strahovka-dlia-ditei-za-kordon",
  "/sportyvne-strahuvannya",
  "/strahuvannya-vid-neshchasnyh-vypadkiv",
  "/sportyvne-strahuvannya-dlia-bihuniv",
  "/sportyvne-strahuvannya-dlia-velosypedystiv",
  "/sportyvne-strahuvannya-dlia-plavtsiv",
  "/sportyvne-strahuvannya-dlia-triatletiv",
  "/contacts",
  "/pro-mene",
  "/vidhuky",
  "/tsiny",
  "/faq",
  "/blog",
  "/privacy",
  "/offer",
  "/auth",
  "/admin",
  "/sitemap.xml",
  "/robots.txt",
]);

// Popular old articles migrated to the new blog (same slug where possible).
const EXACT: Record<string, string> = {
  "/blog/iak-otrymaty-strakhovu-vyplatu-pyslia": "/blog/otrymaty-strakhovu-vyplatu-pyslia-dtp",
  "/blog/rizdvo-ta-novyi-rik-za-kordonom-ne-489": "/blog/turystychne-strahuvannia-rizdvo-novyi-rik",
  "/blog/rizdvo-ta-novyi-rik-za-kordonom-ne": "/blog/turystychne-strahuvannia-rizdvo-novyi-rik",
  "/strahovka-na-yevronomery": "/avtotsyvilka-na-inozemni-nomera",
  "/docs-inozemni-nomera-ukraine": "/blog/docs-inozemni-nomera-ukraine",
  "/dtp-bez-polisa": "/blog/dtp-bez-polisa",
  "/bez-autocivilka-2026": "/blog/bez-autocivilka-2026",
  "/perevirka-policiya-strahovki": "/blog/perevirka-policiya-strahovki",
  "/tarify-zelena-karta-auto-ukraine-2022": "/blog/tarify-zelena-karta-auto-ukraine-2022",
  "/price-green-card-auto-2026": "/blog/zelena-karta-na-1-rik-12-133-hrn-vyhidna-tsina-po-ukraini-477",
};

const RULES: Array<[RegExp, string]> = [
  [/green-?card|zelen[aey]?-?kart|zelenaya-karta/, "/zelena-karta"],
  [/sport|zmagan|sorevnovan|travm/, "/sportyvne-strahuvannya"],
  [
    /auto|avto|oscpv|osago|dtp|europrotocol|dcv|kasko|regress|pilha|polic|docs-for-auto|inozem|prichep|electrocar/,
    "/autostrahuvannya",
  ],
  [
    /tour|turist|travel|kordon|yevrop|europe|etias|strahovka-v-|med|covid|koronavirus|gory|schengen|visa|viza|vizy|granic|turkey|abroad|vyezd|viezd|poihat|otdy|pohod|puteshest|turyst/,
    "/turystychne-strahuvannya",
  ],
  [/testimonials|kontakt|contact|otzyv|vidguk/, "/contacts"],
  [/blog/, "/blog"],
  [/offer/, "/offer"],
  [/privacy|policy/, "/privacy"],
];

export function getReservedBlogSlugs(): string[] {
  return Object.keys(EXACT).filter((path) => path.startsWith("/blog/")).map((path) => path.slice(6));
}

export function getLegacyRedirect(pathname: string): string | null {
  let path = pathname.toLowerCase().replace(/\/+$/, "") || "/";
  if (CURRENT_PATHS.has(path)) return null;
  if (EXACT[path]) return EXACT[path];
  if (
    path.startsWith("/blog/") ||
    path.startsWith("/strahuvannya/") ||
    path.startsWith("/api/") ||
    path.startsWith("/admin") ||
    path.startsWith("/assets/") ||
    path.startsWith("/_") ||
    path.startsWith("/@") ||
    path.startsWith("/src/") ||
    path.startsWith("/node_modules/")
  ) {
    // blog/<page> pagination of the old site → blog list
    return /^\/blog\/page\/\d+$/.test(path) ? "/blog" : null;
  }
  // Static files of the new site (images, icons, etc.) are not legacy URLs,
  // except old WordPress uploads.
  if (!path.startsWith("/wp-") && /\.[a-z0-9]{2,5}$/.test(path)) return null;

  if (path === "/ru") return "/";
  for (const [re, target] of RULES) if (re.test(path)) return target;
  return "/";
}

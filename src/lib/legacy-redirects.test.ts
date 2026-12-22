import { describe, expect, it } from "vitest";
import { getLegacyRedirect } from "./legacy-redirects";

describe("legacy redirects", () => {
  it("redirects only the renamed latest article and keeps other article URLs", () => {
    expect(getLegacyRedirect("/blog/rizdvo-ta-novyi-rik-za-kordonom-ne-489")).toBe("/blog/turystychne-strahuvannia-rizdvo-novyi-rik");
    expect(getLegacyRedirect("/blog/rizdvo-ta-novyi-rik-za-kordonom-ne")).toBe("/blog/turystychne-strahuvannia-rizdvo-novyi-rik");
    expect(getLegacyRedirect("/blog/turystychne-strahuvannia-rizdvo-novyi-rik")).toBeNull();
    expect(getLegacyRedirect("/blog/iak-otrymaty-strakhovu-vyplatu-pyslia")).toBe("/blog/otrymaty-strakhovu-vyplatu-pyslia-dtp");
    expect(getLegacyRedirect("/blog/otrymaty-strakhovu-vyplatu-pyslia-dtp")).toBeNull();
    expect(getLegacyRedirect("/blog/druzi-zamovliaite-strakhuvannia-u-488")).toBeNull();
  });
  it("keeps current pages", () => {
    expect(getLegacyRedirect("/zelena-karta")).toBeNull();
    expect(getLegacyRedirect("/blog/some-post")).toBeNull();
  });
  it("keeps the standalone FAQ page accessible", () => {
    expect(getLegacyRedirect("/faq")).toBeNull();
    expect(getLegacyRedirect("/faq/")).toBeNull();
  });
  it("sends popular articles to their blog copy", () => {
    expect(getLegacyRedirect("/dtp-bez-polisa")).toBe("/blog/dtp-bez-polisa");
    expect(getLegacyRedirect("/price-green-card-auto-2026")).toBe("/blog/zelena-karta-na-1-rik-12-133-hrn-vyhidna-tsina-po-ukraini-477");
  });
  it("maps old pages", () => {
    expect(getLegacyRedirect("/ru/desheva-green-card-auto")).toBe("/zelena-karta");
    expect(getLegacyRedirect("/shop/autostrahovky/autostrahovka")).toBe("/autostrahuvannya");
    expect(getLegacyRedirect("/shop/turistichni-strahovki/strahovka-v-turkey")).toBe("/turystychne-strahuvannya");
    expect(getLegacyRedirect("/shop/strahovki-dlya-sportsmeniv/sport-strahovka")).toBe("/sportyvne-strahuvannya");
    expect(getLegacyRedirect("/ru")).toBe("/");
    expect(getLegacyRedirect("/strahovanie-imuschestva-kvartiry")).toBe("/");
  });
});

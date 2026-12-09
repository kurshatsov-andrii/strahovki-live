import { describe, expect, it } from "vitest";
import { findProductMentions } from "./blog-product-links";

function mentions(text: string, linked = new Set<string>()) {
  return findProductMentions(text, linked).map((m) => ({
    word: text.slice(m.start, m.end),
    to: m.to,
  }));
}

describe("blog product mentions", () => {
  it("links «Зелену картку» to the Green Card page", () => {
    expect(mentions("🌍 Зелену картку — для поїздок на автомобілі за кордон.")).toEqual([
      { word: "Зелену картку", to: "/zelena-karta" },
    ]);
  });

  it("links «Туристичне медичне страхування» to the travel page", () => {
    expect(mentions("✈️ Туристичне медичне страхування — для подорожей за кордон.")).toEqual([
      { word: "Туристичне медичне страхування", to: "/turystychne-strahuvannya" },
    ]);
  });

  it("links «Автоцивілку» and «Спортивне страхування»", () => {
    expect(mentions("🚘 Автоцивілку — обов'язкове страхування вашого автомобіля.")).toEqual([
      { word: "Автоцивілку", to: "/autostrahuvannya" },
    ]);
    expect(mentions("🏃 Спортивне страхування — для тренувань та змагань.")).toEqual([
      { word: "Спортивне страхування", to: "/sportyvne-strahuvannya" },
    ]);
  });

  it("links «Страхування від нещасних випадків» to the ЩИТ page", () => {
    expect(
      mentions("🛡 Страхування від нещасних випадків — фінансовий захист у непередбачуваних ситуаціях."),
    ).toEqual([
      { word: "Страхування від нещасних випадків", to: "/strahuvannya-vid-neshchasnyh-vypadkiv" },
    ]);
  });

  it("covers other cases of the same phrases", () => {
    expect(mentions("Ціна полісу Зелена картка залежить від строку.")).toEqual([
      { word: "Зелена картка", to: "/zelena-karta" },
    ]);
    expect(mentions("Перевірте, чи чинна «Зелена картка» на потрібну дату.")).toEqual([
      { word: "Зелена картка", to: "/zelena-karta" },
    ]);
    expect(mentions("Тарифи зеленої карти в Україні.").map((m) => m.word)).toEqual(["зеленої карти"]);
    expect(mentions("Не забудьте про медичне туристичне страхування.")).toEqual([
      { word: "медичне туристичне страхування", to: "/turystychne-strahuvannya" },
    ]);
    expect(mentions("Потрібна туристична медична страховка для поїздки в Європу?")).toEqual([
      { word: "туристична медична страховка", to: "/turystychne-strahuvannya" },
    ]);
    expect(mentions("Можна одразу додати туристичну страховку.")).toEqual([
      { word: "туристичну страховку", to: "/turystychne-strahuvannya" },
    ]);
    expect(mentions("Оформіть ОСЦПВ онлайн.")).toEqual([
      { word: "ОСЦПВ", to: "/autostrahuvannya" },
    ]);
  });

  it("links both products when one paragraph mentions two of them", () => {
    expect(
      mentions("При оформленні Зеленої карти можна одразу додати туристичну страховку."),
    ).toEqual([
      { word: "Зеленої карти", to: "/zelena-karta" },
      { word: "туристичну страховку", to: "/turystychne-strahuvannya" },
    ]);
  });

  it("does not link the same product twice in one article", () => {
    const linked = new Set<string>();
    expect(mentions("Оформіть Зелену карту онлайн.", linked)).toHaveLength(1);
    expect(mentions("Перевірте Зелену карту перед виїздом.", linked)).toHaveLength(0);
  });

  it("leaves unrelated insurance wording untouched", () => {
    expect(mentions("обов'язкове страхування вашого автомобіля")).toEqual([]);
    expect(mentions("Подбайте про страховий захист заздалегідь!")).toEqual([]);
    expect(mentions("Медичне страхування за кордон коштує недорого.")).toEqual([]);
  });
});

export type ProductPath =
  | "/autostrahuvannya"
  | "/zelena-karta"
  | "/turystychne-strahuvannya"
  | "/sportyvne-strahuvannya"
  | "/strahuvannya-vid-neshchasnyh-vypadkiv";

/**
 * Product mentions inside blog article texts. Every pattern is matched without
 * the global flag, so reusing the same RegExp object between paragraphs is safe.
 */
export const PRODUCT_LINKS: { to: ProductPath; pattern: RegExp }[] = [
  { to: "/autostrahuvannya", pattern: /автоцивілк\p{L}{0,3}|ОСЦПВ|ОСАГО/iu },
  { to: "/zelena-karta", pattern: /зелен\p{L}{1,2}\s+карт\p{L}{0,3}/iu },
  {
    to: "/turystychne-strahuvannya",
    pattern:
      /(?:туристичн\p{L}{1,3}\s+(?:медичн\p{L}{1,3}\s+)?|медичн\p{L}{1,3}\s+туристичн\p{L}{1,3}\s+)(?:страхуванн\p{L}{0,2}|страхов\p{L}{0,3})/iu,
  },
  { to: "/sportyvne-strahuvannya", pattern: /спортивн\p{L}{1,3}\s+страхуванн\p{L}{0,2}/iu },
  {
    to: "/strahuvannya-vid-neshchasnyh-vypadkiv",
    pattern: /страхуванн\p{L}{0,2}\s+від\s+нещасн\p{L}{1,3}\s+випадк\p{L}{0,3}/iu,
  },
];

export type ProductMention = { to: ProductPath; start: number; end: number };

/**
 * First mention of every not-yet-linked product inside one paragraph.
 * `alreadyLinked` is shared across the whole article so each product is
 * underlined once, and it is updated with the products found here.
 */
export function findProductMentions(text: string, alreadyLinked: Set<string>): ProductMention[] {
  const found: ProductMention[] = [];

  for (const { to, pattern } of PRODUCT_LINKS) {
    if (alreadyLinked.has(to)) continue;
    const match = text.match(pattern);
    if (!match || match.index === undefined) continue;
    found.push({ to, start: match.index, end: match.index + match[0].length });
  }

  found.sort((a, b) => a.start - b.start);

  const mentions: ProductMention[] = [];
  let lastEnd = -1;
  for (const mention of found) {
    if (mention.start < lastEnd) continue;
    mentions.push(mention);
    lastEnd = mention.end;
  }

  for (const mention of mentions) alreadyLinked.add(mention.to);
  return mentions;
}

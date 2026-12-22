import { categorizePost } from "./blog-categories";
import { BLOG_SEO } from "../content/blog-seo";

export const SEO_TITLE_MAX = 60;
export const SEO_DESCRIPTION_MAX = 160;

export function cleanSeoText(value: string): string {
  return value.replace(/<[^>]*>/g, " ").replace(/https?:\/\/\S+/g, " ")
    .replace(/[#*_`]/g, "").replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "")
    .replace(/\s+/g, " ").trim();
}

export function fitSeoText(value: string, max: number): string {
  const text = cleanSeoText(value);
  const sentences = text.match(/[^.!?…]+[.!?]+(?=\s|$)/g) ?? [];
  let result = "";
  for (const sentence of sentences) {
    const next = [result, sentence.trim()].filter(Boolean).join(" ");
    if (next.length > max) break;
    result = next;
  }
  return result;
}

type SeoPost = { slug: string; title: string; description: string; content: string; seo_title?: string | null; seo_description?: string | null };

/** Resolve collisions against the published collection, using numbers only when needed. */
export function buildBlogMetadata(posts: SeoPost[]): Map<string, { title: string; description: string }> {
  const result = new Map<string, { title: string; description: string }>();
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const post of [...posts].sort((a, b) => Number(Boolean(b.seo_title || b.seo_description)) - Number(Boolean(a.seo_title || a.seo_description)) || a.slug.localeCompare(b.slug))) {
    const editorial = BLOG_SEO[post.slug];
    const sourceTitle = cleanSeoText(post.seo_title || editorial?.title || post.title);
    const topic = categorizePost(post)?.name ?? "Страхування";
    const fallbackTitle = `${topic}: умови страхування та поради`;
    const completeTitle = sourceTitle && !/[.…]$/.test(sourceTitle) && sourceTitle.length <= SEO_TITLE_MAX
      ? sourceTitle : fitSeoText(sourceTitle, SEO_TITLE_MAX) || fallbackTitle;
    let title = post.seo_title || completeTitle;
    let index = 2;
    while (!post.seo_title && titles.has(title)) {
      const suffix = ` — ${index++}`;
      const base = completeTitle.length + suffix.length <= SEO_TITLE_MAX ? completeTitle : `${topic}: поради`;
      title = base + suffix;
    }
    const fallbackDescription = `${topic}: корисна інформація про поліс та відповіді на запитання.`;
    const sourceDescription = post.seo_description || fitSeoText(editorial?.description ?? post.description, SEO_DESCRIPTION_MAX)
      || fitSeoText(post.content, SEO_DESCRIPTION_MAX) || fallbackDescription;
    let description = sourceDescription;
    index = 2;
    while (!post.seo_description && descriptions.has(description)) {
      const suffix = ` Матеріал ${index++}.`;
      description = (fitSeoText(sourceDescription, SEO_DESCRIPTION_MAX - suffix.length) || fallbackDescription) + suffix;
    }
    titles.add(title);
    descriptions.add(description);
    result.set(post.slug, { title, description });
  }
  return result;
}
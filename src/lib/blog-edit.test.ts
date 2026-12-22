import { describe, expect, it } from "vitest";
import { blogEditSchema, validateSlugChange } from "./blog-edit";
import { buildBlogMetadata } from "./seo-metadata";

const edit = {
  id: "171bb750-155f-44dc-ba99-89f19a2c9b40",
  updated_at: "2026-12-22T11:06:54Z",
  title: "Заголовок статті",
  description: "Опис для картки",
  seo_title: "Мій SEO-заголовок",
  seo_description: "Мій опис без крапки",
  slug: "otrymaty-strakhovu-vyplatu-pyslia-dtp",
};
describe("article editing", () => {
  it("saves five independent editable fields", () => {
    const parsed = blogEditSchema.parse(edit);
    expect(parsed.title).toBe("Заголовок статті");
    expect(parsed.description).toBe("Опис для картки");
    expect(parsed.seo_title).toBe("Мій SEO-заголовок");
    expect(parsed.seo_description).toBe("Мій опис без крапки");
    expect(parsed.slug).toBe(edit.slug);
  });
  it("enforces the 60-character SEO title limit", () => {
    expect(blogEditSchema.safeParse({ ...edit, seo_title: "а".repeat(60) }).success).toBe(true);
    expect(blogEditSchema.safeParse({ ...edit, seo_title: "а".repeat(61) }).success).toBe(false);
  });
  it("enforces the 160-character SEO description limit", () => {
    expect(blogEditSchema.safeParse({ ...edit, seo_description: "а".repeat(160) }).success).toBe(
      true,
    );
    expect(blogEditSchema.safeParse({ ...edit, seo_description: "а".repeat(161) }).success).toBe(
      false,
    );
  });
  it("allows unchanged historic long URLs but limits changed URLs to 40", () => {
    const old = "a".repeat(41);
    expect(() => validateSlugChange(old, old)).not.toThrow();
    expect(() => validateSlugChange(old, "b".repeat(40))).not.toThrow();
    expect(() => validateSlugChange(old, "b".repeat(41))).toThrow();
  });
  it("rejects paths, spaces and query strings in a slug", () => {
    for (const slug of [
      "../admin",
      "https://site.ua",
      "foo?bar",
      "після-дтп",
      "foo bar",
      "foo--bar",
    ])
      expect(blogEditSchema.safeParse({ ...edit, slug }).success).toBe(false);
  });
  it("does not allow renaming an article to a reserved redirect address", () => {
    expect(() => validateSlugChange("new-url", "iak-otrymaty-strakhovu-vyplatu-pyslia")).toThrow(
      "переадресації",
    );
  });
  it("uses saved SEO instead of editorial overrides without truncating the text", () => {
    const metadata = buildBlogMetadata([{ ...edit, content: "" }]).get(edit.slug);
    expect(metadata).toEqual({ title: edit.seo_title, description: edit.seo_description });
  });
  it("keeps saved SEO when an article URL changes", () => {
    expect(buildBlogMetadata([{ ...edit, slug: "new-url", content: "" }]).get("new-url")).toEqual({
      title: edit.seo_title,
      description: edit.seo_description,
    });
  });
});

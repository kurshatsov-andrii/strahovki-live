import { beforeEach, describe, expect, it, vi } from "vitest";

const setup = vi.hoisted(() => ({
  handlers: [] as Array<(args: any) => Promise<any>>,
  middlewares: [] as unknown[][],
  auth: {},
}));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: setup.auth }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    const builder = {
      middleware: (items: unknown[]) => {
        setup.middlewares.push(items);
        return builder;
      },
      inputValidator: () => builder,
      handler: (handler: (args: any) => Promise<any>) => {
        setup.handlers.push(handler);
        return handler;
      },
    };
    return builder;
  },
}));
import "./blog-admin.functions";
import { fetchAdminBlogPosts, saveAdminBlogPost } from "./blog-admin.server";
import { buildBlogMetadata } from "./seo-metadata";
const published = vi.hoisted(() => vi.fn());
vi.mock("./blog.server", () => ({ fetchPosts: published }));

const edit = {
  id: "171bb750-155f-44dc-ba99-89f19a2c9b40",
  updated_at: "2026-12-22T11:06:54Z",
  title: "Новий заголовок",
  description: "Новий опис",
  seo_title: "Новий SEO",
  seo_description: "Мій SEO-опис",
  slug: "new-article-url",
};
function database(admin = true) {
  const table = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    range: vi.fn().mockResolvedValue({ data: [], count: 0, error: null }),
    single: vi.fn().mockResolvedValue({ data: { slug: "old-article-url" }, error: null }),
    update: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue({ data: { id: edit.id, slug: edit.slug }, error: null }),
  };
  const supabase = {
    rpc: vi.fn().mockResolvedValue({ data: admin, error: null }),
    from: vi.fn().mockReturnValue(table),
  };
  return { table, supabase, context: { userId: "admin-user", supabase: supabase as any } };
}
describe("admin article operations", () => {
  beforeEach(() => vi.clearAllMocks());
  it("requires authentication on both server operations", () => {
    expect(setup.middlewares).toHaveLength(2);
    expect(setup.middlewares.every((items) => items.includes(setup.auth))).toBe(true);
  });
  it("rejects non-admin reads before querying articles", async () => {
    const db = database(false);
    await expect(fetchAdminBlogPosts({ page: 0 }, db.context)).rejects.toThrow("Доступ лише");
    expect(db.supabase.from).not.toHaveBeenCalled();
  });
  it("rejects non-admin writes before querying articles", async () => {
    const db = database(false);
    await expect(saveAdminBlogPost(edit, db.context)).rejects.toThrow("Доступ лише");
    expect(db.table.update).not.toHaveBeenCalled();
  });
  it("saves only the requested fields with an optimistic revision filter", async () => {
    const db = database();
    await saveAdminBlogPost(edit, db.context);
    expect(db.table.update).toHaveBeenCalledWith({
      title: edit.title,
      description: edit.description,
      seo_title: edit.seo_title,
      seo_description: edit.seo_description,
      slug: edit.slug,
    });
    expect(db.table.eq).toHaveBeenCalledWith("updated_at", edit.updated_at);
  });
  it("reports a conflicting newer edit instead of claiming success", async () => {
    const db = database();
    db.table.maybeSingle.mockResolvedValue({ data: null, error: null });
    await expect(saveAdminBlogPost(edit, db.context)).rejects.toThrow("вже змінена");
  });
  it("prefills the same complete SEO metadata as the public article", async () => {
    const db = database();
    const article = {
      ...edit,
      slug: "content-default",
      seo_title: null,
      seo_description: null,
      description: "Незавершений опис",
      content: "Повне речення про страхування після ДТП. Наступний текст.",
      published_at: "2026-12-22",
      updated_at: edit.updated_at,
    };
    db.table.range.mockResolvedValue({ data: [article], count: 1, error: null });
    published.mockResolvedValue([article]);
    const result = await fetchAdminBlogPosts({ page: 0 }, db.context);
    expect(result.posts[0]?.seo).toEqual(buildBlogMetadata([article]).get(article.slug));
    expect(result.posts[0]?.seo.description).toBe(
      "Повне речення про страхування після ДТП. Наступний текст.",
    );
  });
  it("reports occupied URLs", async () => {
    const db = database();
    db.table.maybeSingle.mockResolvedValue({
      data: null,
      error: { code: "23505", message: "duplicate" },
    });
    await expect(saveAdminBlogPost(edit, db.context)).rejects.toThrow("вже зайнята");
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import { createPostSlug, parseChannelHtml, syncBlogFromTelegram } from "./blog-sync.server";

const mocks = vi.hoisted(() => ({ createClient: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.createClient }));

function channelPost(id: number, title: string) {
  return `<div class="tgme_widget_message_wrap"><div data-post="strahovki_kh_ua/${id}"><time datetime="2026-12-01T12:00:00Z"></time><div class="tgme_widget_message_text">${title}<br>Текст статті.</div></div></div>`;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("new article addresses", () => {
  it("limits new slugs to 40 characters without appending a message ID", () => {
    const title = "Туристична страховка для подорожей за кордон та оформлення онлайн";
    expect(createPostSlug(title)).toBe("turystychna-strakhovka-dlia-podorozhei");
    expect(createPostSlug(title).length).toBeLessThanOrEqual(40);
    expect(createPostSlug("😀")).toBe("post");
  });

  it("resolves duplicate titles using letters, within the length limit", () => {
    const title = "Туристична страховка для подорожей за кордон та оформлення онлайн";
    const used = new Set<string>();
    for (let index = 0; index < 30; index++) {
      const slug = createPostSlug(title, used);
      expect(used.has(slug)).toBe(false);
      expect(slug.length).toBeLessThanOrEqual(40);
      expect(slug).not.toMatch(/-\d+$/);
      used.add(slug);
    }
  });

  it("parses new Telegram articles without a message ID in their addresses", () => {
    const title = "Автоцивілка для автомобілів з іноземною реєстрацією";
    const posts = parseChannelHtml(channelPost(500, title) + channelPost(501, title));
    expect(posts).toHaveLength(2);
    expect(posts[0]?.slug).toBe("avtotsyvilka-dlia-avtomobiliv-z");
    expect(posts[1]?.slug).toBe(posts[0]?.slug);
  });

  it("leaves all existing addresses unchanged during synchronization", async () => {
    const oldSlug = "stara-dovha-adresa-statti-iaka-maie-zalyshytysia-bez-zmin-500";
    const existing = [{ telegram_message_id: 500, image_url: null, slug: oldSlug }];
    const insert = vi.fn().mockResolvedValue({ error: null });
    const update = vi.fn();
    const select = vi.fn().mockResolvedValue({ data: existing, error: null });
    mocks.createClient.mockReturnValue({ from: vi.fn(() => ({ select, insert, update })) });
    vi.stubEnv("SUPABASE_URL", "https://example.invalid");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-only");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(
      channelPost(500, "Змінений заголовок старої статті") + channelPost(501, "Нова туристична страховка для подорожей за кордон"),
    )));

    expect(await syncBlogFromTelegram()).toEqual({ synced: 1, total: 2 });
    expect(update).not.toHaveBeenCalled();
    expect(insert).toHaveBeenCalledTimes(1);
    const inserted = insert.mock.calls[0]?.[0] as { telegram_message_id: number; slug: string }[];
    expect(inserted).toHaveLength(1);
    expect(inserted[0]?.telegram_message_id).toBe(501);
    expect(inserted[0]?.slug.length).toBeLessThanOrEqual(40);
    expect(inserted[0]?.slug).not.toMatch(/-\d+$/);
    expect(existing[0]?.slug).toBe(oldSlug);
  });

  it("avoids addresses already used by existing articles and the same batch", async () => {
    const title = "Нова туристична страховка";
    const base = createPostSlug(title);
    const existing = [{ telegram_message_id: 500, image_url: null, slug: base }];
    const insert = vi.fn().mockResolvedValue({ error: null });
    const select = vi.fn().mockResolvedValue({ data: existing, error: null });
    mocks.createClient.mockReturnValue({ from: vi.fn(() => ({ select, insert })) });
    vi.stubEnv("SUPABASE_URL", "https://example.invalid");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-only");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(
      channelPost(501, title) + channelPost(502, title),
    )));
    expect(await syncBlogFromTelegram()).toEqual({ synced: 2, total: 2 });
    const inserted = insert.mock.calls[0]?.[0] as { slug: string }[];
    expect(inserted.map((post) => post.slug)).toEqual([`${base}-a`, `${base}-b`]);
    expect(existing[0]?.slug).toBe(base);
  });

  it("extracts photo URL when photo_wrap includes href and width before background-image", () => {
    const html = `<div class="tgme_widget_message_wrap"><div data-post="strahovki_kh_ua/488"><a class="tgme_widget_message_photo_wrap 5244977795631359110" href="https://t.me/strahovki_kh_ua/488" style="width:800px;background-image:url('https://cdn4.telesco.pe/file/example.jpg')"></a><time datetime="2026-12-09T11:18:38+00:00"></time><div class="tgme_widget_message_text">Заголовок статті<br>Текст статті.</div></div></div>`;
    const posts = parseChannelHtml(html);
    expect(posts).toHaveLength(1);
    expect(posts[0]?.image_url).toBe("https://cdn4.telesco.pe/file/example.jpg");
  });
});
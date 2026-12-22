import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { validateSlugChange, type BlogEdit } from "./blog-edit";
import { buildBlogMetadata } from "./seo-metadata";
import { fetchPosts } from "./blog.server";

type AdminContext = { supabase: SupabaseClient<Database>; userId: string };

export async function fetchAdminBlogPosts(data: { page: number }, context: AdminContext) {
  const { data: admin, error: roleError } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (roleError || !admin) throw new Error("Доступ лише для адміністраторів");
  const {
    data: rows,
    error,
    count,
  } = await context.supabase
    .from("blog_posts")
    .select("id,slug,title,description,content,seo_title,seo_description,published_at,updated_at", {
      count: "exact",
    })
    .order("published_at", { ascending: false })
    .order("id", { ascending: false })
    .range(data.page * 9, data.page * 9 + 8);
  if (error) throw new Error("Не вдалося завантажити статті");
  const posts = rows ?? [];
  const published = await fetchPosts();
  const metadata = buildBlogMetadata([
    ...published.filter((post) => !posts.some((row) => row.slug === post.slug)),
    ...posts,
  ]);
  return {
    posts: posts.map(({ content: _content, ...post }) => ({
      ...post,
      seo: metadata.get(post.slug)!,
    })),
    count: count ?? 0,
  };
}

export async function saveAdminBlogPost(data: BlogEdit, context: AdminContext) {
  const { data: admin, error: roleError } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (roleError || !admin) throw new Error("Доступ лише для адміністраторів");
  const { data: current, error: readError } = await context.supabase
    .from("blog_posts")
    .select("slug")
    .eq("id", data.id)
    .single();
  if (readError || !current) throw new Error("Статтю не знайдено");
  validateSlugChange(current.slug, data.slug);
  const { id, updated_at, ...patch } = data;
  const { data: saved, error } = await context.supabase
    .from("blog_posts")
    .update(patch)
    .eq("id", id)
    .eq("updated_at", updated_at)
    .select("id,slug")
    .maybeSingle();
  if (error) {
    if (error.code === "23505" || error.message.includes("належить іншій"))
      throw new Error("Ця адреса вже зайнята іншою статтею");
    throw new Error("Не вдалося зберегти статтю. Оновіть список і спробуйте ще раз.");
  }
  if (!saved) throw new Error("Стаття вже змінена. Оновіть список і відкрийте її знову.");
  return saved;
}

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { blogEditSchema } from "./blog-edit";

export const listAdminBlogPosts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ page: z.number().int().min(0).max(100000) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { fetchAdminBlogPosts } = await import("./blog-admin.server");
    return fetchAdminBlogPosts(data, context);
  });

export const updateBlogPost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => blogEditSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { saveAdminBlogPost } = await import("./blog-admin.server");
    return saveAdminBlogPost(data, context);
  });

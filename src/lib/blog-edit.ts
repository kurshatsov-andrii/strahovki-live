import { z } from "zod";
import { getReservedBlogSlugs } from "./legacy-redirects";

export const blogEditSchema = z.object({
  id: z.string().uuid(),
  updated_at: z.string().min(1),
  title: z.string().trim().min(1, "Вкажіть заголовок").max(500),
  description: z.string().trim().max(2000),
  seo_title: z.string().trim().min(1, "Вкажіть SEO Title").max(60, "SEO Title: до 60 символів"),
  seo_description: z
    .string()
    .trim()
    .min(1, "Вкажіть Meta Description")
    .max(160, "Meta Description: до 160 символів"),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Адреса: латиниця, цифри й дефіси"),
});

export type BlogEdit = z.infer<typeof blogEditSchema>;

export function validateSlugChange(previous: string, next: string) {
  if (previous !== next && getReservedBlogSlugs().includes(next)) {
    throw new Error("Ця адреса вже використовується для переадресації. Оберіть іншу.");
  }
  if (previous !== next && next.length > 40) {
    throw new Error("Нова адреса має містити не більше 40 символів");
  }
}

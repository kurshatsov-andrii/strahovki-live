ALTER TABLE public.blog_posts ADD COLUMN seo_title text, ADD COLUMN seo_description text;
GRANT SELECT ON public.blog_posts TO anon, authenticated;
GRANT UPDATE ON public.blog_posts TO authenticated;
GRANT ALL ON public.blog_posts TO service_role;
DROP POLICY "Anyone can read published blog posts" ON public.blog_posts;
CREATE POLICY "Guests read published articles" ON public.blog_posts FOR SELECT TO anon USING (is_published = true);
CREATE POLICY "Users read published articles or admin articles" ON public.blog_posts FOR SELECT TO authenticated USING (is_published = true OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins edit articles" ON public.blog_posts FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE TABLE public.blog_slug_history (slug text PRIMARY KEY, blog_post_id uuid NOT NULL REFERENCES public.blog_posts(id) ON DELETE CASCADE);
CREATE INDEX blog_slug_history_post_id_idx ON public.blog_slug_history(blog_post_id);
GRANT SELECT ON public.blog_slug_history TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blog_slug_history TO authenticated;
GRANT ALL ON public.blog_slug_history TO service_role;
ALTER TABLE public.blog_slug_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Guests read published article aliases" ON public.blog_slug_history FOR SELECT TO anon USING (blog_post_id IN (SELECT id FROM public.blog_posts WHERE is_published));
CREATE POLICY "Users read published aliases or admin aliases" ON public.blog_slug_history FOR SELECT TO authenticated USING (blog_post_id IN (SELECT id FROM public.blog_posts WHERE is_published) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins add aliases" ON public.blog_slug_history FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins edit aliases" ON public.blog_slug_history FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins remove aliases" ON public.blog_slug_history FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE FUNCTION public.keep_blog_slug_history() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' OR NEW.slug IS DISTINCT FROM OLD.slug THEN
    PERFORM pg_advisory_xact_lock(91834627);
    IF char_length(NEW.slug) > 40 OR NEW.slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' THEN
      RAISE EXCEPTION 'Нова адреса: до 40 символів, латиниця, цифри та дефіси';
    END IF;
    IF EXISTS (SELECT 1 FROM public.blog_slug_history WHERE slug = NEW.slug AND blog_post_id <> NEW.id) THEN
      RAISE EXCEPTION 'Адреса вже належить іншій статті';
    END IF;
    IF TG_OP = 'UPDATE' THEN
      DELETE FROM public.blog_slug_history WHERE slug = NEW.slug AND blog_post_id = NEW.id;
      INSERT INTO public.blog_slug_history(slug, blog_post_id) VALUES (OLD.slug, NEW.id);
    END IF;
  END IF;
  IF NEW.seo_title IS NOT NULL AND char_length(NEW.seo_title) > 60 THEN RAISE EXCEPTION 'SEO-заголовок: до 60 символів'; END IF;
  IF NEW.seo_description IS NOT NULL AND char_length(NEW.seo_description) > 160 THEN RAISE EXCEPTION 'SEO-опис: до 160 символів'; END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER keep_blog_slug_history BEFORE INSERT OR UPDATE ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION public.keep_blog_slug_history();
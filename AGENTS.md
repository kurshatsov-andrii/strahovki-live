<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Old strahovki.kh.ua URLs are 301-redirected by a request middleware using src/lib/legacy-redirects.ts — preserves Google rankings after the domain move.
- The standalone FAQ page reuses product FAQ arrays via src/content/faq.ts to keep answers consistent rather than maintain duplicate copy.
- Sports tariffs store explicit group/age/month prices in `coefficients.group_age_term`; shared quote calculation prioritizes them over annual proration so short-term prices remain exact.
- Article SEO uses saved seo_title/seo_description first, then editorial overrides and complete-sentence fallbacks in src/lib/seo-metadata.ts; manual edits must survive URL changes and Telegram synchronization.
- Article URL history is stored by an atomic database trigger in blog_slug_history; public article lookup resolves history to the current slug and returns a 301, so admin URL changes preserve old links.
- Generate new Telegram article slugs through createPostSlug with whole words within 40 characters and no numeric ID suffix; resolve collisions against existing and batch slugs with letter suffixes. Synchronization never rewrites existing slugs, preserving indexed links.
- ЩИТ (accident insurance) has its own page and client-side tariff table in src/lib/shield-tariffs.ts; leads go through submitLead without a product key — avoids changing the DB product enum.
- Policy start-date limits come from src/lib/issue-schedule.ts (Kyiv 18:00 cutoff) for both date picker and validation — one rule for all forms.

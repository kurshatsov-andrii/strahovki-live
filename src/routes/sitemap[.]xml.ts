import { cities } from "@/content/cities";
import { autoAudiences } from "@/content/auto-audiences";
import { greenCardCountries } from "@/content/green-card-countries";
import { travelCountries } from "@/content/travel-countries";
import { travelAudiences } from "@/content/travel-audiences";
import { sportAudiences } from "@/content/sport-audiences";
import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";

const BASE_URL = "https://strahovki.kh.ua";

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries: SitemapEntry[] = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          { path: "/autostrahuvannya", changefreq: "weekly", priority: "0.9" },
          { path: "/zelena-karta", changefreq: "weekly", priority: "0.9" },
          { path: "/turystychne-strahuvannya", changefreq: "weekly", priority: "0.9" },
          { path: "/sportyvne-strahuvannya", changefreq: "weekly", priority: "0.9" },
          { path: "/strahuvannya-vid-neshchasnyh-vypadkiv", changefreq: "weekly", priority: "0.9" },
          { path: "/blog", changefreq: "daily", priority: "0.8" },
          { path: "/blog/kategoriia/avtotsyvilka", changefreq: "weekly", priority: "0.7" },
          { path: "/blog/kategoriia/zelena-karta", changefreq: "weekly", priority: "0.7" },
          { path: "/blog/kategoriia/turystychne-strahuvannya", changefreq: "weekly", priority: "0.7" },
          { path: "/blog/kategoriia/sportyvne-strahuvannya", changefreq: "weekly", priority: "0.7" },
          { path: "/contacts", changefreq: "monthly", priority: "0.6" },
          { path: "/pro-mene", changefreq: "monthly", priority: "0.7" },
          { path: "/vidhuky", changefreq: "monthly", priority: "0.7" },
          { path: "/tsiny", changefreq: "weekly", priority: "0.8" },
          { path: "/faq", changefreq: "monthly", priority: "0.7" },
          { path: "/privacy", changefreq: "yearly", priority: "0.3" },
          { path: "/offer", changefreq: "yearly", priority: "0.3" },
        ];
        for (const a of autoAudiences) entries.push({ path: a.path, changefreq: "monthly", priority: "0.8" });
        for (const g of greenCardCountries) entries.push({ path: g.path, changefreq: "monthly", priority: "0.8" });
        for (const t of travelCountries) entries.push({ path: t.path, changefreq: "monthly", priority: "0.8" });
        for (const a of travelAudiences) entries.push({ path: a.path, changefreq: "monthly", priority: "0.8" });
        for (const a of sportAudiences) entries.push({ path: a.path, changefreq: "monthly", priority: "0.8" });
        for (const c of cities) entries.push({ path: `/strahuvannya/${c.slug}`, changefreq: "monthly", priority: "0.7" });

        try {
          const { fetchPosts } = await import("@/lib/blog.server");
          const posts = await fetchPosts();
          for (const post of posts) {
            entries.push({ path: `/blog/${post.slug}`, changefreq: "monthly", priority: "0.7" });
          }
        } catch (error) {
          console.error("[sitemap] blog posts unavailable", error);
        }

        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});

import { CtaCallSection } from "@/components/sections/cta-call";
import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { getBlogPost } from "@/lib/blog.functions";
import { Button } from "@/components/ui/button";
import { ContactFormSection } from "@/components/sections/contact";
import { breadcrumbScript } from "@/lib/jsonld";
import { useSiteSettings } from "@/hooks/use-site-settings";
import { Phone, Send } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import { findProductMentions } from "@/lib/blog-product-links";

function formatDate(iso: string) {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
}

type ContactLinks = { telegramUrl: string; phoneHref: string };

function linkifyContacts(text: string, links: ContactLinks) {
  return text.split(/(@Andres_K|\+380664688151)/g).map((part, index) => {
    if (part === "@Andres_K") {
      return (
        <a
          key={`telegram-${index}`}
          href={links.telegramUrl}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-primary underline underline-offset-2 hover:text-primary/80"
        >
          {part}
        </a>
      );
    }
    if (part === "+380664688151") {
      return (
        <a
          key={`phone-${index}`}
          href={links.phoneHref}
          className="font-medium text-primary underline underline-offset-2 hover:text-primary/80"
        >
          {part}
        </a>
      );
    }
    return part;
  });
}

function renderParagraph(text: string, linked: Set<string>, contactLinks: ContactLinks) {
  const mentions = findProductMentions(text, linked);
  if (mentions.length === 0) return linkifyContacts(text, contactLinks);

  const nodes: ReactNode[] = [];
  let cursor = 0;

  mentions.forEach((mention, index) => {
    if (mention.start > cursor) {
      nodes.push(
        <Fragment key={`before-${index}`}>
          {linkifyContacts(text.slice(cursor, mention.start), contactLinks)}
        </Fragment>,
      );
    }
    nodes.push(
      <Link
        key={`product-${index}`}
        to={mention.to}
        className="font-medium text-primary underline underline-offset-2 hover:text-primary/80"
      >
        {text.slice(mention.start, mention.end)}
      </Link>,
    );
    cursor = mention.end;
  });

  if (cursor < text.length) {
    nodes.push(
      <Fragment key="after">{linkifyContacts(text.slice(cursor), contactLinks)}</Fragment>,
    );
  }

  return nodes;
}

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const post = await getBlogPost({ data: { slug: params.slug } });
    if (!post) throw notFound();
    if (post.slug !== params.slug) throw redirect({ to: "/blog/$slug", params: { slug: post.slug }, statusCode: 301 });
    return post;
  },
  errorComponent: () => <div className="container-page py-16">Не вдалося завантажити статтю. Оновіть сторінку.</div>,
  notFoundComponent: () => <div className="container-page py-16">Статтю не знайдено. <Link to="/blog">Перейти до блогу</Link></div>,
  head: ({ params, loaderData }) => {
    const url = `https://strahovki.kh.ua/blog/${params.slug}`;
    const title = loaderData?.seo.title ?? "Стаття недоступна — Страховки";
    const description = loaderData?.seo.description ?? "Матеріал про страхування недоступний. Перейдіть до блогу Страховки, щоб знайти статті про поліси, документи та страхові виплати.";
    const rawImage = loaderData?.image_url ?? null;
    const image = rawImage?.startsWith("/") ? `https://strahovki.kh.ua${rawImage}` : rawImage;

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        ...(!loaderData ? [{ name: "robots", content: "noindex" }] : []),
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
        ...(image
          ? [
              { property: "og:image", content: image },
              { name: "twitter:image", content: image },
            ]
          : []),
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: loaderData
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "BlogPosting",
                headline: loaderData.title,
                description,
                datePublished: loaderData.published_at,
                image: image ?? undefined,
                author: { "@type": "Person", name: "Куршацов Андрій Іванович" },
                publisher: { "@type": "Organization", name: "Страховки" },
                mainEntityOfPage: url,
              }),
            },
            breadcrumbScript([
              { name: "Головна", path: "/" },
              { name: "Блог", path: "/blog" },
              { name: loaderData.title, path: `/blog/${params.slug}` },
            ]),
          ]
        : [],
    };
  },
  component: BlogPostPage,
});

function BlogPostPage() {
  const post = Route.useLoaderData();
  const site = useSiteSettings();
  const phoneHref = `tel:${site.phone_primary.replace(/[^+\d]/g, "")}`;
  const contactLinks = { telegramUrl: site.telegram_url, phoneHref };
  const paragraphs = post.content.split("\n").filter((line) => line.trim().length > 0);

  return (
    <>
      <article className="py-16 md:py-20">
        <div className="container-page max-w-3xl">
          <Link to="/blog" className="text-sm font-medium text-muted-foreground hover:text-primary">
            ← Усі статті
          </Link>

          <time
            dateTime={post.published_at}
            className="mt-6 block text-xs font-medium uppercase tracking-wide text-muted-foreground"
          >
            {formatDate(post.published_at)}
          </time>
          <h1 className="mt-2 text-3xl font-extrabold leading-tight md:text-4xl">{post.title}</h1>

          {post.image_url && (
            <img
              src={post.image_url}
              alt={`Ілюстрація до статті: ${post.title}`}
              className="mt-6 w-full rounded-2xl object-cover"
              loading="lazy"
            />
          )}

          <div className="mt-6 space-y-4 text-base leading-relaxed text-foreground/90">
            {(() => {
              const linked = new Set<string>();
              return paragraphs.slice(1).map((line, i) =>
                line.startsWith("## ") ? (
                  <h2 key={i} className="pt-4 text-xl font-bold text-foreground md:text-2xl">
                    {line.slice(3)}
                  </h2>
                ) : (
                  <p key={i}>{renderParagraph(line, linked, contactLinks)}</p>
                ),
              );
            })()}
          </div>

          <div className="mt-8 rounded-2xl border border-primary/20 bg-primary/5 p-6">
            <h2 className="text-lg font-bold">Є запитання щодо страхування?</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Напишіть мені в Telegram або зателефонуйте — особисто відповім на запитання та допоможу підібрати страховку.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Button asChild>
                <a href={site.telegram_url} target="_blank" rel="noreferrer">
                  <Send className="size-4" />
                  Написати в Telegram
                </a>
              </Button>
              <Button asChild variant="outline">
                <a href={phoneHref}>
                  <Phone className="size-4" />
                  {site.phone_primary}
                </a>
              </Button>
            </div>
          </div>

          <div className="mt-10 rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h2 className="text-lg font-bold">Оформіть страхування онлайн</h2>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Link to="/autostrahuvannya" className="rounded-lg border border-border px-4 py-3 text-sm font-medium transition-colors hover:border-primary hover:text-primary">
                Автоцивілка (ОСЦПВ) →
              </Link>
              <Link to="/zelena-karta" className="rounded-lg border border-border px-4 py-3 text-sm font-medium transition-colors hover:border-primary hover:text-primary">
                Зелена карта →
              </Link>
              <Link to="/turystychne-strahuvannya" className="rounded-lg border border-border px-4 py-3 text-sm font-medium transition-colors hover:border-primary hover:text-primary">
                Туристичне страхування →
              </Link>
              <Link to="/sportyvne-strahuvannya" className="rounded-lg border border-border px-4 py-3 text-sm font-medium transition-colors hover:border-primary hover:text-primary">
                Спортивне страхування →
              </Link>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/">Оформити страховку</Link>
            </Button>
            {post.source_url && (
              <Button asChild variant="outline">
                <a href={post.source_url} target="_blank" rel="noreferrer">
                  Читати в Telegram
                </a>
              </Button>
            )}
          </div>
        </div>
      </article>

      <CtaCallSection />
      <ContactFormSection
        title="Потрібна консультація?"
        subtitle="Залиште заявку — підберемо оптимальний поліс під вашу ситуацію."
      />
    </>
  );
}

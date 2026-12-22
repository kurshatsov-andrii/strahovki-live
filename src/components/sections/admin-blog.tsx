import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { listAdminBlogPosts, updateBlogPost } from "@/lib/blog-admin.functions";
import { blogEditSchema, validateSlugChange, type BlogEdit } from "@/lib/blog-edit";

export function AdminBlogTab({
  page,
  onPageChange,
}: {
  page: number;
  onPageChange: (page: number) => void;
}) {
  const queryClient = useQueryClient();
  const list = useServerFn(listAdminBlogPosts);
  const update = useServerFn(updateBlogPost);
  const posts = useQuery({
    queryKey: ["admin-blog", page],
    queryFn: () => list({ data: { page } }),
  });
  const [draft, setDraft] = useState<BlogEdit | null>(null);
  const [originalSlug, setOriginalSlug] = useState("");
  const [error, setError] = useState("");
  const save = useMutation({
    mutationFn: (input: BlogEdit) => update({ data: input }),
    onSuccess: async () => {
      setDraft(null);
      setError("");
      await queryClient.invalidateQueries({ queryKey: ["admin-blog"] });
      await queryClient.invalidateQueries({ queryKey: ["blog-posts"] });
      toast.success("Статтю збережено");
    },
    onError: (failure) =>
      setError(failure instanceof Error ? failure.message : "Не вдалося зберегти статтю"),
  });

  function submit() {
    if (!draft) return;
    const parsed = blogEditSchema.safeParse(draft);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Перевірте поля");
      return;
    }
    try {
      validateSlugChange(originalSlug, parsed.data.slug);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Перевірте адресу");
      return;
    }
    setError("");
    save.mutate(parsed.data);
  }

  if (posts.isPending)
    return <Loader2 aria-label="Завантаження статей" className="size-5 animate-spin" />;
  if (posts.isError)
    return (
      <div role="alert">
        Не вдалося завантажити статті.{" "}
        <Button variant="outline" onClick={() => void posts.refetch()}>
          Спробувати ще раз
        </Button>
      </div>
    );

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        Редагуйте заголовок та короткий опис для блогу, окремо — SEO Title і Meta Description. Зміна
        URL збереже попереднє посилання через переадресацію. Telegram не перезапише ваші правки.
      </p>
      {posts.data.posts.length === 0 && <p>На цій сторінці статей немає.</p>}
      {posts.data.posts.map((post) => (
        <div
          key={post.id}
          className="grid gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
        >
          <div className="min-w-0">
            <h2 className="font-bold">{post.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{post.description}</p>
            <Link
              to="/blog/$slug"
              params={{ slug: post.slug }}
              target="_blank"
              className="mt-2 block break-all text-sm text-primary underline"
            >
              /blog/{post.slug}
            </Link>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              setOriginalSlug(post.slug);
              setError("");
              setDraft({
                id: post.id,
                updated_at: post.updated_at,
                title: post.title,
                description: post.description,
                slug: post.slug,
                seo_title: post.seo.title,
                seo_description: post.seo.description,
              });
            }}
            aria-label={`Редагувати статтю: ${post.title}`}
          >
            Редагувати
          </Button>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" disabled={page === 0} onClick={() => onPageChange(page - 1)}>
          Попередні статті
        </Button>
        <span className="text-sm">
          Сторінка {page + 1} · Усього статей: {posts.data.count}
        </span>
        <Button
          variant="outline"
          disabled={(page + 1) * 9 >= posts.data.count}
          onClick={() => onPageChange(page + 1)}
        >
          Наступні статті
        </Button>
      </div>
      <Dialog
        open={Boolean(draft)}
        onOpenChange={(open) => {
          if (!open && !save.isPending) setDraft(null);
        }}
      >
        <DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Редагування статті</DialogTitle>
            <DialogDescription>
              Зміни з’являться на сайті після збереження. Текст статті та зображення залишаться без
              змін.
            </DialogDescription>
          </DialogHeader>
          {draft && (
            <form
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                submit();
              }}
            >
              <fieldset disabled={save.isPending} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="article-title">Заголовок статті</Label>
                  <Textarea
                    id="article-title"
                    required
                    maxLength={500}
                    value={draft.title}
                    onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="article-description">Короткий опис статті</Label>
                  <Textarea
                    id="article-description"
                    rows={3}
                    maxLength={2000}
                    value={draft.description}
                    onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="article-seo-title">SEO Title</Label>
                  <Input
                    id="article-seo-title"
                    required
                    value={draft.seo_title}
                    onChange={(event) => setDraft({ ...draft, seo_title: event.target.value })}
                  />
                  <p className="text-xs text-muted-foreground">
                    {draft.seo_title.length}/60 символів
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="article-seo-description">Meta Description</Label>
                  <Textarea
                    id="article-seo-description"
                    required
                    rows={3}
                    value={draft.seo_description}
                    onChange={(event) =>
                      setDraft({ ...draft, seo_description: event.target.value })
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    {draft.seo_description.length}/160 символів
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="article-slug">URL статті</Label>
                  <Input
                    id="article-slug"
                    required
                    value={draft.slug}
                    onChange={(event) => setDraft({ ...draft, slug: event.target.value })}
                  />
                  <p className="break-all text-xs text-muted-foreground">
                    https://strahovki.kh.ua/blog/{draft.slug}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Нова адреса — до 40 символів: латиниця, цифри, дефіси. Наявну довшу адресу можна
                    залишити без змін.
                  </p>
                </div>
              </fieldset>
              {draft.slug !== originalSlug && (
                <p className="rounded-lg bg-muted p-3 text-sm">
                  Старе посилання /blog/{originalSlug} автоматично вестиме на нову адресу.
                </p>
              )}
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
              <div className="flex gap-3">
                <Button type="submit" disabled={save.isPending}>
                  {save.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}Зберегти
                  статтю
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={save.isPending}
                  onClick={() => setDraft(null)}
                >
                  Скасувати
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

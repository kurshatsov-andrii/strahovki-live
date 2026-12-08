import { DateField } from "@/components/ui/date-field";
import { isAllowedStartDate } from "@/lib/issue-schedule";
import { START_DATE_MESSAGE } from "@/lib/lead-validation";

function parseStart(v: string): Date | null {
  const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(v);
  if (!m) return null;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  return d.getDate() === Number(m[1]) ? d : null;
}
import { IssueScheduleNotice } from "@/components/sections/issue-schedule-notice";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { submitLead } from "@/lib/quotes.functions";
import { SHIELD_SUMS, SHIELD_MAX_AGE, SHIELD_MIN_AGE, shieldPrice, type ShieldSum } from "@/lib/shield-tariffs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const fmt = (n: number) => n.toLocaleString("uk-UA").replace(/\u00a0/g, " ");

export function ShieldCalculator() {
  const [sum, setSum] = useState<ShieldSum>(100_000);
  const [war, setWar] = useState(false);
  const [sport, setSport] = useState(false);
  const [persons, setPersons] = useState(1);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [startDate, setStartDate] = useState("");
  const price = shieldPrice(sum, { war, sport });
  const total = price * persons;
  const submitFn = useServerFn(submitLead);
  const mutation = useMutation({
    mutationFn: (v: { name: string; phone: string; email: string; ages: string; start_date: string }) => {
      const options = [war && "Воєнні ризики", sport && "Активний спорт"].filter(Boolean).join(", ") || "без опцій";
      return submitFn({
        data: {
          name: v.name,
          phone: v.phone,
          email: v.email,
          company: "ЄВРОІНС",
          price: total,
          message: `ЩИТ (нещасні випадки): сума ${fmt(sum)} грн, ${options}, осіб: ${persons}, вік: ${v.ages || "не вказано"}, початок дії: ${v.start_date}`,
          params: {
            programme: "ЩИТ",
            insured_sum: String(sum),
            war_risks: war ? "так" : "ні",
            active_sport: sport ? "так" : "ні",
            persons: String(persons),
            ages: v.ages,
            start_date: v.start_date,
          },
        },
      });
    },
    onSuccess: () => {
      setSent(true);
      toast.success("Заявку надіслано", { description: "Я зв'яжуся з вами найближчим часом." });
    },
    onError: () => toast.error("Не вдалося надіслати заявку. Спробуйте ще раз."),
  });

  return (
    <section id="calculator" className="py-16">
      <IssueScheduleNotice className="container-page mb-6 max-w-5xl" />
      <div className="container-page grid max-w-5xl gap-6 md:grid-cols-[1.1fr_1fr]">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2 className="text-2xl font-extrabold">Калькулятор «ЩИТ»</h2>
          <p className="mt-1 text-sm text-muted-foreground">Поліс на 1 рік, оплата один раз, вік {SHIELD_MIN_AGE}–{SHIELD_MAX_AGE} років.</p>

          <p className="mt-6 text-sm font-semibold">Страхова сума</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {SHIELD_SUMS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSum(s)}
                aria-pressed={sum === s}
                className={`rounded-lg border px-2 py-3 text-sm font-semibold transition-colors ${sum === s ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-secondary"}`}
              >
                {fmt(s)} грн
              </button>
            ))}
          </div>

          <p className="mt-6 text-sm font-semibold">Додаткові опції</p>
          <label className="mt-2 flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3">
            <input type="checkbox" className="mt-1 size-4 shrink-0 accent-primary" checked={war} onChange={(e) => setWar(e.target.checked)} />
            <span className="min-w-0 text-sm"><b>Воєнні ризики</b> — ракети, дрони, уламки, вибухова хвиля</span>
          </label>
          <label className="mt-2 flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3">
            <input type="checkbox" className="mt-1 size-4 shrink-0 accent-primary" checked={sport} onChange={(e) => setSport(e.target.checked)} />
            <span className="min-w-0 text-sm"><b>Активний спорт</b> — аматорський спорт, тренування, активний відпочинок</span>
          </label>

          <div className="mt-6 space-y-2">
            <Label htmlFor="shield-persons">Кількість застрахованих осіб</Label>
            <Input id="shield-persons" type="number" min={1} max={10} value={persons}
              onChange={(e) => setPersons(Math.min(10, Math.max(1, Number(e.target.value) || 1)))} />
          </div>

          <div className="mt-6 rounded-xl bg-secondary p-4">
            <p className="text-sm text-muted-foreground">Вартість за 1 особу: {fmt(price)} грн / рік</p>
            <p className="mt-1 text-3xl font-extrabold" data-testid="shield-total">{fmt(total)} грн</p>
          </div>
        </div>

        <form
          noValidate
          className="rounded-2xl border border-border bg-card p-6 shadow-soft"
          onSubmit={(e) => {
            e.preventDefault();
            const d = new FormData(e.currentTarget);
            const v = {
              name: String(d.get("name") ?? "").trim(),
              phone: String(d.get("phone") ?? "").trim(),
              email: String(d.get("email") ?? "").trim(),
              ages: String(d.get("ages") ?? "").trim(),
              start_date: startDate,
            };
            const sd = parseStart(startDate);
            if (!sd || !isAllowedStartDate(sd)) {
              setError(START_DATE_MESSAGE);
              return;
            }
            if (v.name.length < 2 || v.phone.length < 6 || !/^\S+@\S+\.\S+$/.test(v.email)) {
              setError("Вкажіть ім'я, телефон і коректний email");
              return;
            }
            setError("");
            mutation.mutate(v);
          }}
        >
          <h3 className="text-xl font-bold">Оформити «ЩИТ»</h3>
          <p className="mt-1 text-sm text-muted-foreground">Залиште контакти — я перевірю умови й надішлю поліс на оплату.</p>
          <div className="mt-4 space-y-3">
            <div className="space-y-1"><Label htmlFor="shield-start">Початок дії полісу</Label><DateField id="shield-start" name="start_date" mode="future3m" value={startDate} onChange={setStartDate} placeholder="дд.мм.рррр" /></div>
            <div className="space-y-1"><Label htmlFor="shield-name">ПІБ</Label><Input id="shield-name" name="name" /></div>
            <div className="space-y-1"><Label htmlFor="shield-phone">Телефон (Viber)</Label><Input id="shield-phone" name="phone" type="tel" placeholder="+38 (0__) ___-__-__" /></div>
            <div className="space-y-1"><Label htmlFor="shield-email">Email</Label><Input id="shield-email" name="email" type="email" /></div>
            <div className="space-y-1"><Label htmlFor="shield-ages">Вік застрахованих (необов'язково)</Label><Input id="shield-ages" name="ages" placeholder="Напр.: 38, 36, 8" /></div>
          </div>
          {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
          <Button type="submit" className="mt-5 w-full" disabled={mutation.isPending}>
            {mutation.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
            Залишити заявку на {fmt(total)} грн
          </Button>
          {sent && <p className="mt-3 text-center text-sm text-muted-foreground">Дякую! Заявку отримано.</p>}
        </form>
      </div>
    </section>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/sections/hero";
import { FaqSection, SectionHead } from "@/components/sections/sections";
import { ConsultantSection } from "@/components/sections/consultant";
import { CtaCallSection } from "@/components/sections/cta-call";
import { ShieldCalculator } from "@/components/sections/shield-calculator";
import { breadcrumbScript } from "@/lib/jsonld";

const path = "/strahuvannya-vid-neshchasnyh-vypadkiv";
const url = `https://strahovki.kh.ua${path}`;
const title = "Страхування від нещасних випадків ЩИТ — від 249 грн";
const description =
  "Поліс «ЩИТ» від ЄВРОІНС: захист 24/7 для дітей від 3 років і дорослих до 70. Суми 50–200 тис. грн, опції воєнні ризики та спорт. Розрахунок онлайн.";

const faq = [
  { question: "Скільки коштує поліс «ЩИТ»?", answer: "Базове покриття — від 249 грн на рік за суму 50 000 грн. З воєнними ризиками — від 623 грн, з активним спортом — від 499 грн, повний захист — від 872 грн." },
  { question: "Кого можна застрахувати?", answer: "Фізичних осіб від 3 до 70 років: дітей, себе, батьків. Поліс оформлюється на кожну особу окремо." },
  { question: "Де і коли діє поліс?", answer: "Цілодобово, 24/7, на території України — вдома, на вулиці, на роботі, у дорозі." },
  { question: "Чи покриваються травми від обстрілів?", answer: "Так, з опцією «Воєнні ризики»: ракетні удари, атаки дронів, уламки, вибухова хвиля, пожежа, обвал. Для військових і тих, хто регулярно працює в зонах бойових дій, не діє." },
  { question: "Чи підходить «ЩИТ» для спорту?", answer: "З опцією «Активний спорт» покриваються травми під час аматорського спорту, тренувань і активного відпочинку. Професійний спорт, контактні єдиноборства та екстремальні види не покриваються." },
  { question: "Як отримати виплату?", answer: "Зверніться до лікаря й збережіть медичні документи, повідомте ЄВРОІНС у строки договору та отримайте виплату — відсоток від страхової суми за Таблицею виплат." },
  { question: "Чим «ЩИТ» відрізняється від спортивного страхування?", answer: "Спортивне страхування покриває саме заняття спортом (сума 35 000 грн, від 1 місяця). «ЩИТ» захищає від нещасних випадків цілодобово протягом року, а спорт додається опцією." },
];

const prices = [
  ["Базове покриття", "249", "498", "996"],
  ["Базове + воєнні ризики", "623", "1 246", "2 492"],
  ["Базове + активний спорт", "499", "997", "1 994"],
  ["Базове + спорт + воєнні ризики", "872", "1 744", "3 488"],
];

const risks = [
  ["Ожеледиця і падіння", "переломи, вивихи, забиття"],
  ["Дорога", "травми пішохода, водія чи пасажира"],
  ["Діти", "травми на перерві, майданчику, у секції"],
  ["Побут", "опіки, удари, падіння вдома"],
  ["Тварини й комахи", "укуси та їхні наслідки"],
  ["Обстріли", "уламки, вибухова хвиля (з опцією «Воєнні ризики»)"],
];

const audiences = [
  ["Батьки дітей 3–17 років", "Перерви, майданчики, секції — пік дитячого травматизму. Поліс на дитину від 249 грн на рік."],
  ["Водії та пасажири", "Автоцивілка відшкодовує шкоду іншим, а «ЩИТ» захищає вас самих на дорозі й поза нею."],
  ["Аматорський спорт", "Біг, вело, плавання, фітнес і активний відпочинок — з опцією «Активний спорт»."],
  ["Старше покоління до 70 років", "Падіння, ожеледиця, побутові травми: переломи в цьому віці лікуються довше й дорожче."],
  ["Усі, хто живе під загрозою обстрілів", "Уламки, вибухова хвиля, обвали — з опцією «Воєнні ризики»."],
];

export const Route = createFileRoute("/strahuvannya-vid-neshchasnyh-vypadkiv")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: url },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Страхування від нещасних випадків «ЩИТ»",
          serviceType: "Страхування від нещасних випадків",
          url,
          areaServed: "UA",
          provider: { "@type": "InsuranceAgency", name: "Страховки" },
          offers: { "@type": "Offer", price: "249", priceCurrency: "UAH" },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
        }),
      },
      breadcrumbScript([
        { name: "Головна", path: "/" },
        { name: "Страхування від нещасних випадків «ЩИТ»", path },
      ]),
    ],
  }),
  component: ShieldPage,
});

function ShieldPage() {
  return (
    <>
      <PageHero
        eyebrow="ЄВРОІНС · ваш захист щодня"
        title="Страхування від нещасних випадків «ЩИТ»"
        subtitle="Для вас і вашої родини: діти від 3 років і дорослі до 70. Цілодобово вдома, на вулиці й на роботі. Від 249 грн на рік, оплата один раз."
      />
      <ShieldCalculator />
      <ConsultantSection variant="compact" />

      <section className="py-16">
        <div className="container-page">
          <SectionHead title="Нещасний випадок не планують" subtitle="«ЩИТ» виплачує гроші, які можна витратити на лікування, ліки, реабілітацію або будь-які інші потреби." />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {risks.map(([t, d]) => (
              <div key={t} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                <h3 className="font-bold">{t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-secondary/50 py-16">
        <div className="container-page">
          <SectionHead title="Базове покриття і дві опції" />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="text-lg font-bold">Базове покриття</h3>
              <p className="mt-1 text-sm font-semibold text-primary">від 249 грн</p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                <li>смерть і травми від нещасного випадку будь-де й будь-коли</li>
                <li>переломи, вивихи, струси, опіки</li>
                <li>укуси тварин і комах, отруєння</li>
                <li>робота: службовці та робітничі професії без доплати</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="text-lg font-bold">+ Воєнні ризики</h3>
              <p className="mt-1 text-sm font-semibold text-primary">від 623 грн</p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                <li>ракетні удари та атаки дронів</li>
                <li>падіння уламків ракет, дронів, засобів ППО</li>
                <li>вибух, пожежа, ударна хвиля, обвал</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="text-lg font-bold">+ Активний спорт</h3>
              <p className="mt-1 text-sm font-semibold text-primary">від 499 грн</p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                <li>аматорський спорт, тренування, активний відпочинок</li>
                <li>не покриваються: професійний спорт, контактні єдиноборства, види підвищеного ризику</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container-page max-w-4xl">
          <SectionHead title="Вартість поліса «ЩИТ» на 1 рік" subtitle="Ціна за одну застраховану особу, оплата один раз. Опції можна поєднувати." />
          <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-card">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary">
                <tr>
                  <th className="p-3">Варіант</th>
                  <th className="p-3">50 000 грн</th>
                  <th className="p-3">100 000 грн</th>
                  <th className="p-3">200 000 грн</th>
                </tr>
              </thead>
              <tbody>
                {prices.map(([name, ...cells]) => (
                  <tr key={name} className="border-t border-border">
                    <td className="p-3 font-medium">{name}</td>
                    {cells.map((c, i) => (
                      <td key={i} className="p-3 whitespace-nowrap">{c} грн</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">Менше 21 грн на місяць за базове покриття на 50 000 грн. Розмір виплати — відсоток від страхової суми за Таблицею виплат; за кількома травмами від одного випадку виплати підсумовуються. У разі смерті внаслідок нещасного випадку виплачується 100% страхової суми.</p>
        </div>
      </section>

      <section className="bg-secondary/50 py-16">
        <div className="container-page">
          <SectionHead title="Для кого «ЩИТ»" subtitle="Захистіть кожного в родині: дитину від 3 років, себе й батьків до 70 років." />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {audiences.map(([t, d]) => (
              <div key={t} className="rounded-2xl border border-border bg-card p-5">
                <h3 className="font-bold">{t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container-page grid max-w-5xl gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="text-xl font-bold">Як оформити</h2>
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
              <li>Оберіть страхову суму: 50, 100 або 200 тис. грн</li>
              <li>Додайте опції «Воєнні ризики» чи «Активний спорт»</li>
              <li>Сплатіть один раз — захист діє цілий рік, 24/7</li>
            </ol>
            <h3 className="mt-6 font-bold">Якщо трапився нещасний випадок</h3>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
              <li>Зверніться до лікаря й збережіть медичні документи</li>
              <li>Повідомте ЄВРОІНС у строки, визначені договором</li>
              <li>Отримайте виплату за Таблицею виплат</li>
            </ol>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="text-xl font-bold">Умови та обмеження</h2>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              <li>не страхуються особи з інвалідністю I–III групи, з тяжкими захворюваннями нервової системи чи психічними захворюваннями, недієздатні</li>
              <li>не покриваються професії підвищеного ризику: військові, поліцейські, охоронці, шахтарі, верхолази тощо</li>
              <li>професійний спорт, контактні єдиноборства, екстремальні види спорту</li>
              <li>події на тимчасово окупованих територіях і в зонах активних бойових дій</li>
            </ul>
            <p className="mt-4 text-xs text-muted-foreground">Повні умови — у договорі страхування та Загальних умовах страхового продукту ЄВРОІНС.</p>
          </div>
        </div>
      </section>

      <CtaCallSection />
      <FaqSection items={faq} />
    </>
  );
}

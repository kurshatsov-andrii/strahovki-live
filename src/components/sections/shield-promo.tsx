import { Link } from "@tanstack/react-router";
import { Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ShieldPromoSection() {
  return (
    <section className="py-12">
      <div className="container-page">
        <div className="flex flex-col items-start gap-6 rounded-2xl border border-border bg-secondary/40 p-8 sm:flex-row sm:items-center">
          <Shield className="size-8 shrink-0 text-primary" />
          <div className="min-w-0">
            <h2 className="text-xl font-extrabold sm:text-2xl">Потрібен захист не лише на тренуваннях?</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Поліс «ЩИТ» від ЄВРОІНС діє цілодобово — вдома, на вулиці, на роботі. З опцією «Активний спорт» — від 499 грн на рік, для дітей від 3 років і дорослих до 70.
            </p>
          </div>
          <Button asChild className="shrink-0">
            <Link to="/strahuvannya-vid-neshchasnyh-vypadkiv">Детальніше про ЩИТ</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

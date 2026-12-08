import { AlertTriangle } from "lucide-react";

export function IssueScheduleNotice({ className = "" }: { className?: string }) {
  return (
    <div role="note" className={`rounded-xl border border-amber-300 bg-amber-50 p-4 text-left text-sm text-amber-950 ${className}`}>
      <p className="flex items-center gap-2 font-bold uppercase tracking-wide">
        <AlertTriangle className="size-4 shrink-0" /> Увага! Графік оформлення
      </p>
      <p className="mt-2">Замовлення приймаються 24/7. Оформлення полісів — з 10:00 до 18:00.</p>
      <p className="mt-1">
        Поліс не починає діяти в день оформлення. Якщо замовлення зроблено після 18:00, воно буде опрацьоване
        наступного дня, а страхування почне діяти ще через день.
      </p>
    </div>
  );
}

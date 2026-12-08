/** Графік оформлення: замовлення 24/7, оформлення 10:00–18:00 (Київ). Поліс не діє в день оформлення. */
export const ISSUE_CUTOFF_HOUR = 18;

function kyivHour(now: Date): number {
  const h = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Europe/Kyiv" }).format(now);
  return Number(h);
}

/** Найраніша дата початку дії: завтра, а після 18:00 — післязавтра. */
export function earliestStartDate(now: Date = new Date()): Date {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + (kyivHour(now) >= ISSUE_CUTOFF_HOUR ? 2 : 1));
  return d;
}

export function latestStartDate(now: Date = new Date()): Date {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setMonth(d.getMonth() + 3);
  return d;
}

export function isAllowedStartDate(date: Date, now: Date = new Date()): boolean {
  return date.getTime() >= earliestStartDate(now).getTime() && date.getTime() <= latestStartDate(now).getTime();
}

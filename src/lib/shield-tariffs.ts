/** Тарифи ЄВРОІНС «ЩИТ» на 1 рік за одну особу (з презентації страховика). */
export const SHIELD_SUMS = [50_000, 100_000, 200_000] as const;
export type ShieldSum = (typeof SHIELD_SUMS)[number];

const PRICES: Record<"base" | "war" | "sport" | "sport_war", Record<ShieldSum, number>> = {
  base: { 50000: 249, 100000: 498, 200000: 996 },
  war: { 50000: 623, 100000: 1246, 200000: 2492 },
  sport: { 50000: 499, 100000: 997, 200000: 1994 },
  sport_war: { 50000: 872, 100000: 1744, 200000: 3488 },
};

export const SHIELD_MIN_AGE = 3;
export const SHIELD_MAX_AGE = 70;

export function shieldPrice(sum: ShieldSum, options: { war: boolean; sport: boolean }): number {
  const key = options.sport ? (options.war ? "sport_war" : "sport") : options.war ? "war" : "base";
  return PRICES[key][sum];
}

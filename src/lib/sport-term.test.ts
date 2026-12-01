import { describe, expect, it } from "vitest";
import {
  SPORT_MONTH_MAX,
  SPORT_MONTH_MIN,
  computePrice,
  defaultParams,
  productConfigs,
  sportMonths,
} from "./insurance";

const coefficients = {
  group_age: { g1_a2: 415, g2_a2: 456, g3_a2: 830, g4_a2: 1245, g1_a1: 415 },
  group_age_term: {
    g1_a2_1: 83, g1_a2_2: 124, g2_a2_1: 91, g2_a2_2: 137,
    g3_a2_1: 166, g3_a2_2: 249, g4_a2_1: 249, g4_a2_2: 373,
  },
};
const sportParams = (months: string, sport = "g1:bieg") => ({ sport, age: "a2", months });

describe("sport insurance term (1 month – 1 year)", () => {
  it("prices one year at the full yearly tariff", () => {
    expect(computePrice(1, coefficients, false, sportParams("12"), 1)).toBe(415);
  });

  it("prices athletics at age 30 using the updated yearly tariff", () => {
    expect(computePrice(1, coefficients, false, sportParams("12", "g3:lehka-atletyka"), 1)).toBe(830);
  });

  it.each([
    ["g1", "1", 83], ["g1", "2", 124], ["g1", "12", 415],
    ["g2", "1", 91], ["g2", "2", 137], ["g2", "12", 456],
    ["g3", "1", 166], ["g3", "2", 249], ["g3", "12", 830],
    ["g4", "1", 249], ["g4", "2", 373], ["g4", "12", 1245],
  ])("prices %s for %s months at %s UAH for ages 16–50", (group, months, price) => {
    expect(computePrice(1, coefficients, false, sportParams(String(months), `${group}:sport`), 1)).toBe(price);
  });

  it("retains existing proration for unspecified terms and other ages", () => {
    expect(computePrice(1, coefficients, false, sportParams("3"), 1)).toBe(103.75);
    expect(computePrice(1, coefficients, false, sportParams("6"), 1)).toBe(207.5);
    expect(computePrice(1, coefficients, false, { ...sportParams("1"), age: "a1" }, 1)).toBe(34.58);
  });

  it("keeps the term inside 1 month – 1 year", () => {
    expect(SPORT_MONTH_MIN).toBe(1);
    expect(SPORT_MONTH_MAX).toBe(12);
    expect(sportMonths("24")).toBe(12);
    expect(sportMonths("0")).toBe(1);
    expect(computePrice(1, coefficients, false, sportParams("24"), 1)).toBe(415);
  });

  it("offers every month from 1 to 12 in the calculator", () => {
    const field = productConfigs.sport.fields.find((f) => f.key === "months");
    expect(field?.label).toBe("Строк дії");
    expect(field?.options.map((o) => o.value)).toEqual([
      "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12",
    ]);
    expect(field?.options[0]?.label).toBe("1 місяць");
    expect(field?.options[1]?.label).toBe("2 місяці");
    expect(field?.options[4]?.label).toBe("5 місяців");
    expect(field?.options[11]?.label).toBe("12 місяців (1 рік)");
  });

  it("shows the new term range in the calculator notes", () => {
    expect(productConfigs.sport.notes).toContain("Строк дії: від 1 місяця до 1 року");
  });

  it("defaults the sport term to one year", () => {
    expect(defaultParams("sport")["months"]).toBe("12");
  });

  it("does not apply the month multiplier to other products", () => {
    expect(
      computePrice(1, { zone_term: { europe_30: 500 } }, false, { zone: "europe", term: "30" }, 1),
    ).toBe(500);
  });
});

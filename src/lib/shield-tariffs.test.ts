import { describe, expect, it } from "vitest";
import { shieldPrice } from "./shield-tariffs";

describe("ЩИТ tariffs", () => {
  it("base 50 000 = 249", () => expect(shieldPrice(50000, { war: false, sport: false })).toBe(249));
  it("war 100 000 = 1246", () => expect(shieldPrice(100000, { war: true, sport: false })).toBe(1246));
  it("sport 200 000 = 1994", () => expect(shieldPrice(200000, { war: false, sport: true })).toBe(1994));
  it("sport + war 50 000 = 872", () => expect(shieldPrice(50000, { war: true, sport: true })).toBe(872));
  it("sport + war 200 000 = 3488", () => expect(shieldPrice(200000, { war: true, sport: true })).toBe(3488));
});

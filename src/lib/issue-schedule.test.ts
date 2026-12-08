import { describe, expect, it } from "vitest";
import { earliestStartDate } from "./issue-schedule";

describe("issue schedule", () => {
  it("starts tomorrow for orders before 18:00 Kyiv", () => {
    const now = new Date("2026-12-08T12:00:00+02:00");
    expect(earliestStartDate(now).getDate()).toBe(new Date(now.getTime() + 86400000).getDate());
  });
  it("starts the day after tomorrow for orders after 18:00 Kyiv", () => {
    const now = new Date("2026-12-08T19:00:00+02:00");
    expect(earliestStartDate(now).getDate()).toBe(new Date(now.getTime() + 2 * 86400000).getDate());
  });
});

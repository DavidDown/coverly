import { describe, expect, it } from "vitest";
import { addDays, parseDateParts, toDateParts, todayUtc, yearsBetween } from "@/lib/dates";

const parts = (day: string, month: string, year: string) => ({ day, month, year });
const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));

describe("parseDateParts", () => {
  it("parses a real date to UTC midnight", () => {
    const result = parseDateParts(parts("14", "6", "1990"), "your date of birth");
    expect(result).toEqual({ ok: true, date: utc(1990, 6, 14) });
  });

  it("accepts leading spaces and zeros", () => {
    expect(parseDateParts(parts(" 07 ", "03", "2001"), "the date")).toEqual({ ok: true, date: utc(2001, 3, 7) });
  });

  it("asks for the date when every part is empty", () => {
    expect(parseDateParts(parts("", "", ""), "your date of birth")).toEqual({
      ok: false,
      message: "Enter your date of birth",
    });
  });

  it("names the missing parts", () => {
    expect(parseDateParts(parts("14", "", "1990"), "your date of birth")).toEqual({
      ok: false,
      message: "Your date of birth must include a month",
    });
    expect(parseDateParts(parts("", "", "1990"), "your date of birth")).toEqual({
      ok: false,
      message: "Your date of birth must include a day and month",
    });
  });

  it("rejects dates that don't exist", () => {
    for (const p of [parts("31", "2", "1990"), parts("29", "2", "2023"), parts("0", "1", "2000"), parts("1", "13", "2000")]) {
      expect(parseDateParts(p, "the date")).toEqual({ ok: false, message: "The date must be a real date" });
    }
  });

  it("accepts 29 February in a leap year", () => {
    expect(parseDateParts(parts("29", "2", "2024"), "the date").ok).toBe(true);
  });

  it("rejects non-numeric input and short years", () => {
    expect(parseDateParts(parts("1st", "1", "2000"), "the date")).toEqual({ ok: false, message: "The date must be a real date" });
    expect(parseDateParts(parts("1", "1", "90"), "the date")).toEqual({ ok: false, message: "Year must include 4 numbers" });
  });
});

describe("yearsBetween", () => {
  it("counts whole years, not yet reaching the birthday", () => {
    expect(yearsBetween(utc(2000, 12, 2), utc(2026, 12, 1))).toBe(25);
    expect(yearsBetween(utc(2000, 12, 1), utc(2026, 12, 1))).toBe(26);
  });
});

describe("date helpers", () => {
  it("todayUtc uses the local calendar day at UTC midnight", () => {
    const local = new Date(2026, 11, 1, 23, 30);
    expect(todayUtc(local)).toEqual(utc(2026, 12, 1));
  });

  it("addDays and toDateParts round-trip", () => {
    const d = addDays(utc(2026, 12, 31), 1);
    expect(toDateParts(d)).toEqual(parts("1", "1", "2027"));
  });
});

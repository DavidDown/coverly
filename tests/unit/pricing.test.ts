import { describe, expect, it } from "vitest";
import { insurers } from "@/lib/insurers";
import { filterQuotes, getQuotes, parseSort, sortQuotes, type Quote } from "@/lib/pricing";
import type { QuoteAnswers } from "@/lib/quote-store";
import { sampleDraft } from "@/lib/sample-answers";
import { withFixedClock } from "./clock";

withFixedClock();

function answers(change: (a: QuoteAnswers) => void = () => {}): QuoteAnswers {
  const { vehicle, driver, cover } = sampleDraft();
  const a = structuredClone({ vehicle, driver, cover });
  change(a);
  return a;
}

const byInsurer = (quotes: Quote[], id: string) => quotes.find((q) => q.id === id)!;
const total = (quotes: Quote[]) => quotes.reduce((sum, q) => sum + q.annualPrice, 0);

describe("getQuotes", () => {
  it("returns one quote per insurer", () => {
    const quotes = getQuotes(answers());
    expect(quotes).toHaveLength(6);
    expect(quotes.map((q) => q.id)).toEqual(insurers.map((i) => i.id));
  });

  it("is deterministic: the same answers give the same quotes", () => {
    expect(getQuotes(answers())).toEqual(getQuotes(answers()));
  });

  it("prices a younger driver higher and adds a young-driver excess", () => {
    const young = answers((a) => {
      a.driver.dateOfBirth = { day: "1", month: "1", year: "2004" }; // 22
      a.driver.yearsLicensed = "4";
      a.driver.noClaimsYears = "2";
    });
    const base = getQuotes(answers());
    const youngQuotes = getQuotes(young);
    expect(total(youngQuotes)).toBeGreaterThan(total(base));
    expect(byInsurer(youngQuotes, "northgate").compulsoryExcess).toBe(byInsurer(base, "northgate").compulsoryExcess + 250);
  });

  it("rewards no-claims discount and penalises claims", () => {
    const more = getQuotes(answers((a) => (a.driver.noClaimsYears = "9")));
    const less = getQuotes(answers((a) => (a.driver.noClaimsYears = "0")));
    expect(total(more)).toBeLessThan(total(less));
    const claims = getQuotes(answers((a) => (a.driver.claims = "2")));
    expect(total(claims)).toBeGreaterThan(total(getQuotes(answers())));
  });

  it("lowers the price but raises the total excess with a higher voluntary excess", () => {
    const low = getQuotes(answers((a) => (a.cover.voluntaryExcess = "0")));
    const high = getQuotes(answers((a) => (a.cover.voluntaryExcess = "1000")));
    expect(total(high)).toBeLessThan(total(low));
    for (const q of high) {
      expect(q.totalExcess).toBe(q.compulsoryExcess + 1000);
    }
  });

  it("adds requested optional extras to the price", () => {
    const without = byInsurer(getQuotes(answers((a) => (a.cover.addOns = []))), "harbourline");
    const withLegal = byInsurer(getQuotes(answers((a) => (a.cover.addOns = ["legal"]))), "harbourline");
    // Harbourline sells legal expenses for £25; the total is rounded to whole pounds.
    expect(Math.abs(withLegal.annualPrice - without.annualPrice - 25)).toBeLessThanOrEqual(1);
    expect(withLegal.extras.find((e) => e.id === "legal")).toMatchObject({ requested: true, terms: { kind: "optional", price: 25 } });
  });

  it("does not charge for included extras, and lists unavailable ones", () => {
    const quotes = getQuotes(answers((a) => (a.cover.addOns = ["breakdown", "courtesyCar"])));
    const meridian = byInsurer(quotes, "meridian"); // breakdown included, no courtesy car
    expect(meridian.missingExtras).toEqual(["Guaranteed courtesy car"]);
    const noExtras = byInsurer(getQuotes(answers((a) => (a.cover.addOns = []))), "meridian");
    expect(meridian.annualPrice).toBe(noExtras.annualPrice);
  });

  it("costs more in total when paying monthly, and 12 instalments equal the total shown", () => {
    for (const q of getQuotes(answers())) {
      expect(q.monthlyTotal).toBeGreaterThan(q.annualPrice);
      expect(Math.round(q.monthlyPrice * 100) * 12).toBe(Math.round(q.monthlyTotal * 100));
    }
  });
});

describe("sort and filter", () => {
  const quotes = getQuotes(answers());

  it("sorts by annual price, then by total excess", () => {
    const sorted = sortQuotes(quotes, "price");
    for (let i = 1; i < sorted.length; i++) {
      const [a, b] = [sorted[i - 1], sorted[i]];
      expect(a.annualPrice < b.annualPrice || (a.annualPrice === b.annualPrice && a.totalExcess <= b.totalExcess)).toBe(true);
    }
  });

  it("sorts by total excess, then by price", () => {
    const sorted = sortQuotes(quotes, "excess");
    for (let i = 1; i < sorted.length; i++) {
      const [a, b] = [sorted[i - 1], sorted[i]];
      expect(a.totalExcess < b.totalExcess || (a.totalExcess === b.totalExcess && a.annualPrice <= b.annualPrice)).toBe(true);
    }
  });

  it("does not mutate the input when sorting", () => {
    const before = quotes.map((q) => q.id);
    sortQuotes(quotes, "excess");
    expect(quotes.map((q) => q.id)).toEqual(before);
  });

  it("filters by cover level", () => {
    expect(filterQuotes(quotes, "all")).toHaveLength(6);
    expect(filterQuotes(quotes, "comprehensive").map((q) => q.id)).toEqual(["harbourline", "northgate", "brightway"]);
    expect(filterQuotes(quotes, "tpft")).toHaveLength(2);
    expect(filterQuotes(quotes, "tpo")).toHaveLength(1);
  });

  it("defaults unknown sort values to price", () => {
    expect(parseSort(null)).toBe("price");
    expect(parseSort("excess")).toBe("excess");
    expect(parseSort("rating")).toBe("price");
  });
});

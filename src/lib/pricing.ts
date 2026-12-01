import type { CoverLevelId } from "./cover";
import { parseDateParts, todayUtc, yearsBetween } from "./dates";
import { parseMoney } from "./format";
import { insurers, type ExtraTerms, type Insurer } from "./insurers";
import { addOns, type AddOnId } from "./options";
import type { QuoteAnswers } from "./quote-store";

/**
 * Deterministic mock pricing. It loosely follows how UK premiums move (age,
 * experience, claims, no-claims discount, car value, postcode), but the
 * numbers are invented. The same answers always give the same quotes.
 */

export type QuoteProfile = {
  age: number;
  yearsLicensed: number;
  claims: number;
  noClaimsYears: number;
  licenceType: string;
  carValue: number;
  carAge: number;
  fuel: string;
  usage: string;
  mileage: number;
  parking: string;
  postcode: string;
  vehicleKey: string;
  voluntaryExcess: number;
  payment: "annual" | "monthly";
  addOns: AddOnId[];
  chosenLevel: CoverLevelId;
};

export function toQuoteProfile(answers: QuoteAnswers, today = todayUtc()): QuoteProfile {
  const { vehicle, driver, cover } = answers;
  const dob = parseDateParts(driver.dateOfBirth, "date of birth");
  return {
    age: dob.ok ? yearsBetween(dob.date, today) : 30,
    yearsLicensed: Number(driver.yearsLicensed),
    claims: Number(driver.claims),
    noClaimsYears: Number(driver.noClaimsYears),
    licenceType: driver.licenceType,
    carValue: parseMoney(vehicle.value),
    carAge: Math.max(0, today.getUTCFullYear() - Number(vehicle.year)),
    fuel: vehicle.fuel,
    usage: vehicle.usage,
    mileage: Number(vehicle.mileage),
    parking: vehicle.parking,
    postcode: driver.postcode.replace(/\s+/g, "").toUpperCase(),
    vehicleKey: `${vehicle.make}|${vehicle.model}|${vehicle.year}`.toLowerCase(),
    voluntaryExcess: Number(cover.voluntaryExcess),
    payment: cover.payment === "monthly" ? "monthly" : "annual",
    addOns: cover.addOns as AddOnId[],
    chosenLevel: cover.coverLevel as CoverLevelId,
  };
}

/** Small, stable string hash (FNV-1a) for repeatable variation. */
function hash(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Map a string to a stable number in [min, max]. */
function spread(input: string, min: number, max: number): number {
  return min + (hash(input) / 0xffffffff) * (max - min);
}

const BASE_PREMIUM = 520;

const ageFactor = (age: number) =>
  age < 21 ? 2.4 : age < 25 ? 1.7 : age < 30 ? 1.25 : age < 60 ? 1 : age < 70 ? 1.1 : 1.3;
const experienceFactor = (years: number) => (years < 1 ? 1.35 : years < 3 ? 1.15 : 1);
const fuelFactor: Record<string, number> = { petrol: 1, diesel: 1.02, hybrid: 0.98, electric: 1.12 };
const usageFactor: Record<string, number> = { social: 0.92, commuting: 1, business: 1.15 };
const mileageFactor: Record<number, number> = { 5000: 0.9, 8000: 1, 12000: 1.08, 20000: 1.18 };
const parkingFactor: Record<string, number> = { garage: 0.92, driveway: 0.96, street: 1.06 };
const licenceFactor: Record<string, number> = { "full-uk": 1, provisional: 1.3, eu: 1.1, international: 1.25 };
const excessDiscount: Record<number, number> = { 0: 1, 100: 0.98, 250: 0.95, 500: 0.9, 750: 0.87, 1000: 0.84 };
const levelFactor: Record<CoverLevelId, number> = { comprehensive: 1, tpft: 0.96, tpo: 1.04 };

/** Risk price before insurer-specific adjustments. */
export function basePremium(p: QuoteProfile): number {
  const valueFactor = Math.min(1.6, Math.max(0.9, 1 + (p.carValue - 10_000) / 100_000));
  const carAgeFactor = p.carAge > 15 ? 1.08 : p.carAge < 2 ? 1.05 : 1;
  const ncdFactor = 1 - Math.min(p.noClaimsYears, 9) * 0.055;
  const claimsFactor = 1 + 0.22 * p.claims;
  // Postcode area: first letters of the outward code, e.g. "BS".
  const area = p.postcode.match(/^[A-Z]{1,2}/)?.[0] ?? "";
  const areaFactor = spread(`area:${area}`, 0.9, 1.25);

  return (
    BASE_PREMIUM *
    ageFactor(p.age) *
    experienceFactor(p.yearsLicensed) *
    claimsFactor *
    ncdFactor *
    valueFactor *
    carAgeFactor *
    (fuelFactor[p.fuel] ?? 1) *
    (usageFactor[p.usage] ?? 1) *
    (mileageFactor[p.mileage] ?? 1) *
    (parkingFactor[p.parking] ?? 1) *
    (licenceFactor[p.licenceType] ?? 1) *
    areaFactor *
    (excessDiscount[p.voluntaryExcess] ?? 1)
  );
}

export type QuoteExtra = {
  id: AddOnId;
  label: string;
  requested: boolean;
  terms: ExtraTerms;
};

export type Quote = {
  id: string;
  insurer: Insurer;
  coverLevel: CoverLevelId;
  /** Annual price including any requested optional extras. */
  annualPrice: number;
  monthlyPrice: number;
  monthlyTotal: number;
  compulsoryExcess: number;
  voluntaryExcess: number;
  totalExcess: number;
  extras: QuoteExtra[];
  /** Requested extras this insurer can't offer. */
  missingExtras: string[];
};

const round2 = (n: number) => Math.round(n * 100) / 100;

export function priceQuote(insurer: Insurer, profile: QuoteProfile, base = basePremium(profile)): Quote {
  const jitter = spread(`${insurer.id}|${profile.postcode}|${profile.vehicleKey}`, 0.95, 1.05);
  const premium = base * insurer.priceFactor * levelFactor[insurer.coverLevel] * jitter;

  const extras: QuoteExtra[] = addOns.map((a) => ({
    id: a.value,
    label: a.label,
    requested: profile.addOns.includes(a.value),
    terms: insurer.extras[a.value],
  }));
  const extrasCost = extras.reduce(
    (sum, e) => sum + (e.requested && e.terms.kind === "optional" ? e.terms.price : 0),
    0,
  );

  const annualPrice = Math.max(180, Math.round(premium + extrasCost));
  // Round the instalment first and derive the total from it, so "12 × monthly"
  // always equals the total shown.
  const monthlyPrice = round2((annualPrice * (1 + insurer.monthlyUplift)) / 12);
  const monthlyTotal = round2(monthlyPrice * 12);
  const youngDriverExcess = profile.age < 25 ? 250 : 0;
  const learnerExcess = profile.licenceType === "provisional" ? 100 : 0;
  const compulsoryExcess = insurer.compulsoryExcess + youngDriverExcess + learnerExcess;

  return {
    id: insurer.id,
    insurer,
    coverLevel: insurer.coverLevel,
    annualPrice,
    monthlyPrice,
    monthlyTotal,
    compulsoryExcess,
    voluntaryExcess: profile.voluntaryExcess,
    totalExcess: compulsoryExcess + profile.voluntaryExcess,
    extras,
    missingExtras: extras.filter((e) => e.requested && e.terms.kind === "unavailable").map((e) => e.label),
  };
}

export function getQuotes(answers: QuoteAnswers, today = todayUtc()): Quote[] {
  const profile = toQuoteProfile(answers, today);
  const base = basePremium(profile);
  return insurers.map((insurer) => priceQuote(insurer, profile, base));
}

/* ---------------------------------------------------------- sort / filter */

export const sortOptions = [
  { value: "price", label: "Price, lowest first" },
  { value: "excess", label: "Total excess, lowest first" },
] as const;
export type SortKey = (typeof sortOptions)[number]["value"];
export type CoverFilter = CoverLevelId | "all";

export function parseSort(value: string | null): SortKey {
  return value === "excess" ? "excess" : "price";
}

export function sortQuotes(quotes: readonly Quote[], sort: SortKey): Quote[] {
  const byPrice = (a: Quote, b: Quote) => a.annualPrice - b.annualPrice;
  const byExcess = (a: Quote, b: Quote) => a.totalExcess - b.totalExcess;
  return [...quotes].sort((a, b) =>
    sort === "price" ? byPrice(a, b) || byExcess(a, b) : byExcess(a, b) || byPrice(a, b),
  );
}

export function filterQuotes(quotes: readonly Quote[], cover: CoverFilter): Quote[] {
  return cover === "all" ? [...quotes] : quotes.filter((q) => q.coverLevel === cover);
}

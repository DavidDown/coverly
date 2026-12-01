import type { CoverLevelId } from "./cover";
import type { AddOnId } from "./options";

/**
 * Six fictional insurers. Names, terms and ratings are invented for this demo.
 *
 * Each insurer quotes one cover level, so the cover-level filter has something
 * to do. Fieldstone's third party only quote is deliberately not the cheapest:
 * in the UK, TPO is often dearer than comprehensive.
 */
export type ExtraTerms =
  | { kind: "included" }
  | { kind: "optional"; price: number }
  | { kind: "unavailable" };

export type Insurer = {
  id: string;
  name: string;
  coverLevel: CoverLevelId;
  /** Multiplier on the base risk price. */
  priceFactor: number;
  compulsoryExcess: number;
  /** Extra cost of paying monthly, as a fraction of the annual price. */
  monthlyUplift: number;
  /** Mock customer rating out of 5. */
  rating: number;
  extras: Record<AddOnId, ExtraTerms>;
  windscreen: boolean;
  /** Days of cover when driving in Europe; 0 means none. */
  europeDays: number;
};

const included = { kind: "included" } as const;
const unavailable = { kind: "unavailable" } as const;
const optional = (price: number) => ({ kind: "optional", price }) as const;

export const insurers: readonly Insurer[] = [
  {
    id: "harbourline",
    name: "Harbourline Insurance",
    coverLevel: "comprehensive",
    priceFactor: 0.96,
    compulsoryExcess: 250,
    monthlyUplift: 0.09,
    rating: 4.6,
    extras: { breakdown: optional(39), courtesyCar: included, legal: optional(25), protectedNcd: optional(45) },
    windscreen: true,
    europeDays: 90,
  },
  {
    id: "northgate",
    name: "Northgate Motor",
    coverLevel: "comprehensive",
    priceFactor: 1.02,
    compulsoryExcess: 150,
    monthlyUplift: 0.12,
    rating: 4.3,
    extras: { breakdown: included, courtesyCar: optional(30), legal: included, protectedNcd: optional(55) },
    windscreen: true,
    europeDays: 30,
  },
  {
    id: "brightway",
    name: "Brightway Cover",
    coverLevel: "comprehensive",
    priceFactor: 0.91,
    compulsoryExcess: 350,
    monthlyUplift: 0.14,
    rating: 3.9,
    extras: { breakdown: optional(49), courtesyCar: optional(25), legal: optional(29), protectedNcd: optional(38) },
    windscreen: true,
    europeDays: 0,
  },
  {
    id: "kestrel",
    name: "Kestrel Direct",
    coverLevel: "tpft",
    priceFactor: 0.95,
    compulsoryExcess: 200,
    monthlyUplift: 0.11,
    rating: 4.1,
    extras: { breakdown: optional(45), courtesyCar: unavailable, legal: optional(25), protectedNcd: optional(40) },
    windscreen: false,
    europeDays: 30,
  },
  {
    id: "meridian",
    name: "Meridian Mutual",
    coverLevel: "tpft",
    priceFactor: 1.05,
    compulsoryExcess: 100,
    monthlyUplift: 0.1,
    rating: 4.5,
    extras: { breakdown: included, courtesyCar: unavailable, legal: included, protectedNcd: included },
    windscreen: false,
    europeDays: 60,
  },
  {
    id: "fieldstone",
    name: "Fieldstone Auto",
    coverLevel: "tpo",
    priceFactor: 1.0,
    compulsoryExcess: 150,
    monthlyUplift: 0.15,
    rating: 3.7,
    extras: { breakdown: optional(55), courtesyCar: unavailable, legal: optional(30), protectedNcd: unavailable },
    windscreen: false,
    europeDays: 0,
  },
];

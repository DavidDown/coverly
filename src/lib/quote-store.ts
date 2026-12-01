/**
 * Quote answers persisted in sessionStorage, so they survive moving between
 * steps, refreshing the page and visiting /results, and are cleared when the
 * tab closes. Browser-only: call these from components that render inside a
 * `use(browser())` boundary or from event handlers.
 */
import { useMemo, useSyncExternalStore } from "react";
import {
  emptyCover,
  emptyDriver,
  emptyVehicle,
  stepSchemas,
  type CoverValues,
  type DriverValues,
  type VehicleValues,
} from "./schemas";

const STORAGE_KEY = "coverly.quote.v1";

export const formSteps = ["vehicle", "driver", "cover"] as const;
export type FormStepId = (typeof formSteps)[number];
export const allSteps = [...formSteps, "review"] as const;
export type StepId = (typeof allSteps)[number];

export type QuoteDraft = {
  vehicle: VehicleValues;
  driver: DriverValues;
  cover: CoverValues;
  /** Steps whose answers passed validation when last submitted. */
  completed: FormStepId[];
};

export type QuoteAnswers = {
  vehicle: VehicleValues;
  driver: DriverValues;
  cover: CoverValues;
};

export function emptyDraft(): QuoteDraft {
  return {
    vehicle: { ...emptyVehicle },
    driver: { ...emptyDriver, dateOfBirth: { ...emptyDriver.dateOfBirth } },
    cover: { ...emptyCover, startDate: { ...emptyCover.startDate }, addOns: [] },
    completed: [],
  };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Overlay stored values onto the empty shape, keeping only known string keys. */
function mergeShape<T extends Record<string, unknown>>(empty: T, stored: unknown): T {
  if (!isRecord(stored)) return empty;
  const out: Record<string, unknown> = { ...empty };
  for (const key of Object.keys(empty)) {
    const emptyValue = empty[key];
    const value = stored[key];
    if (typeof emptyValue === "string" && typeof value === "string") out[key] = value;
    else if (Array.isArray(emptyValue) && Array.isArray(value)) {
      out[key] = value.filter((x) => typeof x === "string");
    } else if (isRecord(emptyValue)) out[key] = mergeShape(emptyValue, value);
  }
  return out as T;
}

/* ------------------------------------------------------------------------
 * Storage-backed store. sessionStorage is the single source of truth, read
 * through useSyncExternalStore. Next.js keeps recently visited routes mounted
 * but hidden (React <Activity>); when a hidden route is shown again its
 * subscription re-reads the snapshot, so /quote and /results never act on a
 * stale copy of the answers.
 *
 * A module-level copy of the raw JSON backs the store, so it keeps working in
 * memory if sessionStorage is full or blocked (e.g. some private modes).
 * ---------------------------------------------------------------------- */

let rawCache: string | null = null;
const listeners = new Set<() => void>();

function readRaw(): string {
  if (rawCache === null) {
    try {
      rawCache = window.sessionStorage.getItem(STORAGE_KEY) ?? "";
    } catch {
      rawCache = "";
    }
  }
  return rawCache;
}

function writeRaw(raw: string): void {
  rawCache = raw;
  try {
    if (raw) window.sessionStorage.setItem(STORAGE_KEY, raw);
    else window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Keep working in memory for this visit.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Parse stored JSON into a draft, tolerating missing or malformed data. */
export function parseDraft(raw: string): QuoteDraft {
  const empty = emptyDraft();
  let stored: unknown;
  try {
    stored = raw ? JSON.parse(raw) : null;
  } catch {
    stored = null;
  }
  if (!isRecord(stored)) return empty;

  const draft: QuoteDraft = {
    vehicle: mergeShape(empty.vehicle, stored.vehicle),
    driver: mergeShape(empty.driver, stored.driver),
    cover: mergeShape(empty.cover, stored.cover),
    completed: [],
  };
  // Re-validate rather than trusting the stored flags: a cover start date
  // that was valid yesterday may be in the past today.
  const storedCompleted = Array.isArray(stored.completed) ? stored.completed : [];
  draft.completed = formSteps.filter(
    (step) => storedCompleted.includes(step) && stepSchemas[step].safeParse(draft[step]).success,
  );
  return draft;
}

/** The current draft, re-rendering whenever it changes. Browser-only. */
export function useDraft(): QuoteDraft {
  const raw = useSyncExternalStore(subscribe, readRaw, () => "");
  return useMemo(() => parseDraft(raw), [raw]);
}

export function loadDraft(): QuoteDraft {
  return parseDraft(readRaw());
}

export function saveDraft(draft: QuoteDraft): void {
  writeRaw(JSON.stringify(draft));
}

/** Read-modify-write against the latest stored draft (never a stale render copy). */
export function updateDraft(update: (draft: QuoteDraft) => QuoteDraft): QuoteDraft {
  const next = update(loadDraft());
  saveDraft(next);
  return next;
}

export function clearDraft(): void {
  writeRaw("");
}

/**
 * Save one step's values. The step is marked complete when `markComplete`,
 * stays complete while its values remain valid, and is unmarked otherwise.
 */
export function saveStep<S extends FormStepId>(
  step: S,
  values: QuoteDraft[S],
  markComplete: boolean,
): QuoteDraft {
  return updateDraft((prev) => {
    const valid = stepSchemas[step].safeParse(values).success;
    const complete = (markComplete || prev.completed.includes(step)) && valid;
    const completed = complete
      ? formSteps.filter((s) => s === step || prev.completed.includes(s))
      : prev.completed.filter((s) => s !== step);
    return { ...prev, [step]: values, completed };
  });
}

/** Index of the furthest step the user may open: the first incomplete one, or review. */
export function furthestStepIndex(completed: readonly FormStepId[]): number {
  const firstIncomplete = formSteps.findIndex((s) => !completed.includes(s));
  return firstIncomplete === -1 ? allSteps.length - 1 : firstIncomplete;
}

/** All answers, if every step is complete and valid; otherwise null. */
export function completedAnswers(draft: QuoteDraft): QuoteAnswers | null {
  if (formSteps.some((s) => !draft.completed.includes(s))) return null;
  return { vehicle: draft.vehicle, driver: draft.driver, cover: draft.cover };
}

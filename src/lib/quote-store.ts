/**
 * Quote answers persisted in sessionStorage, so they survive moving between
 * steps, refreshing the page and visiting /results, and are cleared when the
 * tab closes. Browser-only: call these from components that render inside a
 * `use(browser())` boundary or from event handlers.
 */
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

export function loadDraft(): QuoteDraft {
  const empty = emptyDraft();
  let stored: unknown;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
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

export function saveDraft(draft: QuoteDraft): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Storage can be full or blocked (e.g. some private modes). The form still
    // works in memory for this visit.
  }
}

export function clearDraft(): void {
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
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

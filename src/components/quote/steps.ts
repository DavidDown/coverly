import { allSteps, type StepId } from "@/lib/quote-store";

export const stepMeta: Record<StepId, { short: string; title: string }> = {
  vehicle: { short: "Vehicle", title: "Your vehicle" },
  driver: { short: "Driver", title: "Main driver" },
  cover: { short: "Cover", title: "Your cover" },
  review: { short: "Review", title: "Check your answers" },
};

export function parseStep(value: string | null): StepId | null {
  return (allSteps as readonly string[]).includes(value ?? "") ? (value as StepId) : null;
}

export function stepHref(step: StepId, fromReview = false): string {
  const params = new URLSearchParams({ step });
  if (fromReview) params.set("from", "review");
  return `/quote?${params.toString()}`;
}

/**
 * Change step with a shallow history entry. Next.js syncs pushState with
 * useSearchParams, so no server round trip is needed, and the browser's
 * back and forward buttons move between steps.
 */
export function goToStep(step: StepId, { fromReview = false, replace = false } = {}) {
  const url = stepHref(step, fromReview);
  if (replace) window.history.replaceState(null, "", url);
  else window.history.pushState(null, "", url);
}

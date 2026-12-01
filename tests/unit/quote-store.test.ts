import { beforeEach, describe, expect, it } from "vitest";
import {
  clearDraft,
  completedAnswers,
  emptyDraft,
  furthestStepIndex,
  loadDraft,
  parseDraft,
  saveDraft,
  saveStep,
} from "@/lib/quote-store";
import { sampleDraft } from "@/lib/sample-answers";
import { withFixedClock } from "./clock";

withFixedClock();

// In Node there's no sessionStorage, so the store runs on its in-memory
// fallback: the same path a browser takes when storage is blocked.
beforeEach(() => clearDraft());

describe("parseDraft", () => {
  it("returns an empty draft for missing or malformed data", () => {
    for (const raw of ["", "not json", "[]", "null", '"text"']) {
      expect(parseDraft(raw), raw).toEqual(emptyDraft());
    }
  });

  it("keeps known string fields and drops unknown or wrongly typed ones", () => {
    const draft = parseDraft(
      JSON.stringify({
        vehicle: { make: "Ford", model: 42, extra: "x" },
        cover: { addOns: ["breakdown", 7] },
      }),
    );
    expect(draft.vehicle.make).toBe("Ford");
    expect(draft.vehicle.model).toBe("");
    expect(draft.vehicle).not.toHaveProperty("extra");
    expect(draft.cover.addOns).toEqual(["breakdown"]);
  });

  it("re-validates completed steps instead of trusting stored flags", () => {
    const stale = sampleDraft();
    stale.cover.startDate = { day: "1", month: "11", year: "2026" }; // now in the past
    const draft = parseDraft(JSON.stringify(stale));
    expect(draft.completed).toEqual(["vehicle", "driver"]);
  });
});

describe("step progress", () => {
  it("opens the first incomplete step, or review when all are complete", () => {
    expect(furthestStepIndex([])).toBe(0);
    expect(furthestStepIndex(["vehicle"])).toBe(1);
    expect(furthestStepIndex(["vehicle", "cover"])).toBe(1);
    expect(furthestStepIndex(["vehicle", "driver", "cover"])).toBe(3);
  });

  it("only gives answers when every step is complete", () => {
    expect(completedAnswers(emptyDraft())).toBeNull();
    const d = sampleDraft();
    expect(completedAnswers(d)).toEqual({ vehicle: d.vehicle, driver: d.driver, cover: d.cover });
  });
});

describe("saveStep", () => {
  it("marks a step complete on submit only if it is valid", () => {
    const valid = sampleDraft().vehicle;
    expect(saveStep("vehicle", valid, true).completed).toEqual(["vehicle"]);
    clearDraft();
    expect(saveStep("vehicle", { ...valid, model: "" }, true).completed).toEqual([]);
  });

  it("keeps completion while edits stay valid, and drops it when they don't", () => {
    saveDraft(sampleDraft());
    const driver = loadDraft().driver;
    expect(saveStep("driver", { ...driver, firstName: "Jo" }, false).completed).toContain("driver");
    expect(saveStep("driver", { ...driver, firstName: "" }, false).completed).not.toContain("driver");
  });

  it("does not mark an incomplete step complete just because a change is valid", () => {
    expect(saveStep("vehicle", sampleDraft().vehicle, false).completed).toEqual([]);
  });

  it("keeps steps in their canonical order", () => {
    saveStep("driver", sampleDraft().driver, true);
    expect(saveStep("vehicle", sampleDraft().vehicle, true).completed).toEqual(["vehicle", "driver"]);
  });

  it("persists so the next read sees it", () => {
    saveStep("vehicle", { ...emptyDraft().vehicle, model: "Fiesta" }, false);
    expect(loadDraft().vehicle.model).toBe("Fiesta");
  });
});

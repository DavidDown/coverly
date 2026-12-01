import { afterAll, beforeAll, vi } from "vitest";

/** Fixed "now" for date-dependent rules: midday on 1 December 2026 (UTC). */
export const NOW = new Date("2026-12-01T12:00:00Z");

/** Freeze Date (only) for every test in the calling file. Timers stay real. */
export function withFixedClock(now: Date = NOW) {
  beforeAll(() => {
    vi.useFakeTimers({ now, toFake: ["Date"] });
  });
  afterAll(() => {
    vi.useRealTimers();
  });
}

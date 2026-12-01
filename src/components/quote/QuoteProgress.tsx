import { allSteps, type StepId } from "@/lib/quote-store";
import { goToStep, stepHref, stepMeta } from "./steps";

/**
 * The step list is the accessible progress indicator: an ordered list with
 * aria-current="step" and completed steps as links. The coloured bar
 * repeats the same information visually, so it is hidden from assistive tech.
 */
export function QuoteProgress({ current, furthest }: { current: StepId; furthest: number }) {
  const currentIndex = allSteps.indexOf(current);
  const percent = ((currentIndex + 1) / allSteps.length) * 100;

  return (
    <nav aria-label="Quote progress" className="space-y-3">
      <p className="text-sm font-semibold text-muted">
        Step {currentIndex + 1} of {allSteps.length}
      </p>
      <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-subtle">
        <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${percent}%` }} />
      </div>
      <ol className="grid grid-cols-4 gap-1 text-sm">
        {allSteps.map((step, index) => {
          const isCurrent = index === currentIndex;
          const reachable = index <= furthest;
          const done = index < furthest && !isCurrent;
          const label = (
            <>
              <span className="sr-only">{done ? "Completed: " : isCurrent ? "" : "Not started: "}</span>
              {stepMeta[step].short}
            </>
          );
          return (
            <li key={step}>
              {reachable && !isCurrent ? (
                <a
                  href={stepHref(step)}
                  onClick={(e) => {
                    e.preventDefault();
                    goToStep(step);
                  }}
                  className="inline-flex min-h-11 items-center text-brand-strong underline underline-offset-4"
                >
                  {label}
                </a>
              ) : (
                <span
                  aria-current={isCurrent ? "step" : undefined}
                  className={`inline-flex min-h-11 items-center ${isCurrent ? "font-bold text-ink" : "text-muted"}`}
                >
                  {label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

import type { ReactNode } from "react";
import { CheckIcon, CrossIcon } from "@/components/ui/Icons";
import { coverLevelName } from "@/lib/cover";
import { formatGBP, formatGBPPence } from "@/lib/format";
import type { Quote, QuoteExtra } from "@/lib/pricing";

export const MAX_COMPARE = 3;

function extraText(extra: QuoteExtra): { text: string; available: boolean } {
  switch (extra.terms.kind) {
    case "included":
      return { text: "Included", available: true };
    case "optional":
      return extra.requested
        ? { text: `Added for ${formatGBP(extra.terms.price)} a year`, available: true }
        : { text: `Optional, ${formatGBP(extra.terms.price)} a year`, available: true };
    case "unavailable":
      return { text: "Not available", available: false };
  }
}

/** Text status with a decorative tick or cross; the text alone carries the meaning. */
export function Status({ available, children }: { available: boolean; children: ReactNode }) {
  return (
    <span className="inline-flex items-start gap-1.5">
      {available ? (
        <CheckIcon className="h-5 w-5 shrink-0 text-brand" />
      ) : (
        <CrossIcon className="h-5 w-5 shrink-0 text-line" />
      )}
      <span>{children}</span>
    </span>
  );
}

export function ExtraStatus({ extra }: { extra: QuoteExtra }) {
  const { text, available } = extraText(extra);
  return <Status available={available}>{text}</Status>;
}

type QuoteCardProps = {
  quote: Quote;
  payment: "annual" | "monthly";
  chosenLevel: string;
  badges: string[];
  selected: boolean;
  /** Three other quotes are already selected. */
  blocked: boolean;
  onToggleCompare: (quote: Quote) => void;
};

export function QuoteCard({ quote, payment, chosenLevel, badges, selected, blocked, onToggleCompare }: QuoteCardProps) {
  const headingId = `quote-${quote.id}-name`;
  const checkboxId = `compare-${quote.id}`;
  const reasonId = `compare-${quote.id}-reason`;
  const monthlyFirst = payment === "monthly";

  return (
    <li>
      <article
        aria-labelledby={headingId}
        className={`grid gap-5 rounded-xl border-2 bg-white p-5 md:grid-cols-[1fr_15rem] md:gap-x-8 ${
          selected ? "border-brand" : "border-subtle"
        }`}
      >
        {/* Insurer and cover level */}
        <div className="md:col-start-1 md:row-start-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 id={headingId} className="text-xl font-bold">
              {quote.insurer.name}
            </h3>
            {badges.map((badge) => (
              <span
                key={badge}
                className="rounded-full bg-brand-soft px-2.5 py-0.5 text-sm font-semibold text-brand-strong"
              >
                {badge}
              </span>
            ))}
          </div>
          <p className="mt-1 text-muted">
            {coverLevelName(quote.coverLevel)}
            {quote.coverLevel === chosenLevel ? " (the cover you chose)" : ""}
          </p>
        </div>

        {/* Price */}
        <div className="md:col-start-2 md:row-start-1 md:text-right">
          {monthlyFirst ? (
            <>
              <p className="text-3xl font-bold">
                {formatGBPPence(quote.monthlyPrice)}
                <span className="text-base font-normal text-muted"> a month</span>
              </p>
              <p className="text-sm text-muted">
                {formatGBPPence(quote.monthlyTotal)} in total over 12 months, or{" "}
                {formatGBP(quote.annualPrice)} if you pay once a year
              </p>
            </>
          ) : (
            <>
              <p className="text-3xl font-bold">
                {formatGBP(quote.annualPrice)}
                <span className="text-base font-normal text-muted"> a year</span>
              </p>
              <p className="text-sm text-muted">
                or {formatGBPPence(quote.monthlyPrice)} a month ({formatGBPPence(quote.monthlyTotal)} in total)
              </p>
            </>
          )}
        </div>

        {/* Details */}
        <div className="space-y-4 md:col-start-1 md:row-start-2">
          <dl className="grid grid-cols-3 gap-3 rounded-lg bg-surface p-3 text-sm">
            <div>
              <dt className="text-muted">Compulsory excess</dt>
              <dd className="font-semibold">{formatGBP(quote.compulsoryExcess)}</dd>
            </div>
            <div>
              <dt className="text-muted">Voluntary excess</dt>
              <dd className="font-semibold">{formatGBP(quote.voluntaryExcess)}</dd>
            </div>
            <div>
              <dt className="text-muted">Total excess</dt>
              <dd className="font-semibold">{formatGBP(quote.totalExcess)}</dd>
            </div>
          </dl>

          <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            {quote.extras.map((extra) => (
              <div key={extra.id}>
                <dt className="font-semibold">
                  {extra.label}
                  {extra.requested ? <span className="font-normal text-muted"> (you asked for this)</span> : null}
                </dt>
                <dd>
                  <ExtraStatus extra={extra} />
                </dd>
              </div>
            ))}
            <div>
              <dt className="font-semibold">Windscreen cover</dt>
              <dd>
                <Status available={quote.insurer.windscreen}>
                  {quote.insurer.windscreen ? "Included" : "Not included"}
                </Status>
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Driving in Europe</dt>
              <dd>{quote.insurer.europeDays ? `${quote.insurer.europeDays} days a year` : "Not included"}</dd>
            </div>
          </dl>

          {quote.missingExtras.length ? (
            <p className="text-sm">
              <strong>Not offered:</strong> {quote.missingExtras.join(", ")}. The price doesn’t include{" "}
              {quote.missingExtras.length === 1 ? "it" : "them"}.
            </p>
          ) : null}
          <p className="text-sm text-muted">Customer rating {quote.insurer.rating} out of 5 (mock data)</p>
        </div>

        {/* Compare */}
        <div className="md:col-start-2 md:row-start-2 md:self-end md:justify-self-end">
          <div className="flex items-center gap-3">
            <input
              id={checkboxId}
              type="checkbox"
              checked={selected}
              aria-disabled={blocked || undefined}
              aria-describedby={blocked ? reasonId : undefined}
              onChange={() => onToggleCompare(quote)}
              className="h-7 w-7 shrink-0 accent-brand aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
            />
            <label
              htmlFor={checkboxId}
              className={`py-2 font-semibold ${blocked ? "cursor-not-allowed text-muted" : "cursor-pointer"}`}
            >
              Compare<span className="sr-only"> {quote.insurer.name}</span>
            </label>
          </div>
          {blocked ? (
            <p id={reasonId} className="mt-1 max-w-60 text-sm text-muted">
              You can compare up to {MAX_COMPARE} quotes. Remove one to add this.
            </p>
          ) : null}
        </div>
      </article>
    </li>
  );
}

"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { use, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { browser, flushSync } from "react-dom";
import { AnnouncerProvider, useAnnounce } from "@/components/ui/LiveRegion";
import { coverLevelIds, coverLevelName, type CoverLevelId } from "@/lib/cover";
import { formatLongDate, parseDateParts } from "@/lib/dates";
import {
  filterQuotes,
  getQuotes,
  parseSort,
  sortQuotes,
  type CoverFilter,
  type Quote,
  type SortKey,
} from "@/lib/pricing";
import { completedAnswers, saveDraft, useDraft, type QuoteAnswers } from "@/lib/quote-store";
import { sampleDraft } from "@/lib/sample-answers";
import { CompareDialog } from "./CompareDialog";
import { CompareTray } from "./CompareTray";
import { EmptyState } from "./EmptyState";
import { MAX_COMPARE, QuoteCard } from "./QuoteCard";
import { ResultsToolbar } from "./ResultsToolbar";

export function ResultsView() {
  return (
    <AnnouncerProvider>
      <Results />
    </AnnouncerProvider>
  );
}

function parseCover(value: string | null): CoverFilter {
  return (coverLevelIds as readonly string[]).includes(value ?? "") ? (value as CoverLevelId) : "all";
}

/** Update one query param without a navigation or a new history entry. */
function setParam(key: string, value: string, defaultValue: string) {
  const params = new URLSearchParams(window.location.search);
  if (value === defaultValue) params.delete(key);
  else params.set(key, value);
  const query = params.toString();
  window.history.replaceState(null, "", query ? `/results?${query}` : "/results");
}

function Results() {
  // Quotes come from answers in sessionStorage, so render only in the browser.
  use(browser("Quotes are calculated from answers saved in sessionStorage."));
  const draft = useDraft();
  const answers = completedAnswers(draft);
  const [focusOnShow, setFocusOnShow] = useState(false);

  if (!answers) {
    return (
      <EmptyState
        partial={draft.completed.length > 0}
        onShowSample={() => {
          setFocusOnShow(true);
          saveDraft(sampleDraft());
        }}
      />
    );
  }
  return <QuoteResults answers={answers} focusOnMount={focusOnShow} />;
}

function QuoteResults({ answers, focusOnMount }: { answers: QuoteAnswers; focusOnMount: boolean }) {
  const searchParams = useSearchParams();
  const announce = useAnnounce();
  const sort = parseSort(searchParams.get("sort"));
  const cover = parseCover(searchParams.get("cover"));

  const allQuotes = useMemo(() => getQuotes(answers), [answers]);
  const visible = sortQuotes(filterQuotes(allQuotes, cover), sort);

  const counts = useMemo(() => {
    const result = { all: allQuotes.length } as Record<CoverFilter, number>;
    for (const id of coverLevelIds) result[id] = allQuotes.filter((q) => q.coverLevel === id).length;
    return result;
  }, [allQuotes]);

  const cheapestId = sortQuotes(allQuotes, "price")[0]?.id;
  const lowestExcessId = sortQuotes(allQuotes, "excess")[0]?.id;

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const selected = selectedIds
    .map((id) => allQuotes.find((q) => q.id === id))
    .filter((q): q is Quote => Boolean(q));

  const resultsHeadingRef = useRef<HTMLHeadingElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dialogHeadingRef = useRef<HTMLHeadingElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  // Arriving from "See sample results": that button is gone, so move focus to the results.
  useEffect(() => {
    if (focusOnMount) {
      resultsHeadingRef.current?.focus();
      announce("Showing 6 sample quotes.");
    }
  }, [focusOnMount, announce]);

  // Announce result changes after sorting or filtering (not on first render).
  const summary = `Showing ${visible.length} ${visible.length === 1 ? "quote" : "quotes"}${
    cover === "all" ? "" : ` for ${coverLevelName(cover)} cover`
  }, ${sort === "price" ? "lowest price first" : "lowest total excess first"}.`;
  const previousSummary = useRef(summary);
  useEffect(() => {
    if (previousSummary.current === summary) return;
    previousSummary.current = summary;
    announce(summary);
  }, [summary, announce]);

  function toggleCompare(quote: Quote) {
    const name = quote.insurer.name;
    if (selectedIds.includes(quote.id)) {
      const next = selectedIds.filter((id) => id !== quote.id);
      setSelectedIds(next);
      announce(`${name} removed from comparison. ${next.length} of ${MAX_COMPARE} selected.`);
    } else if (selectedIds.length >= MAX_COMPARE) {
      announce(`You can compare up to ${MAX_COMPARE} quotes. Remove one to add ${name}.`);
    } else {
      const next = [...selectedIds, quote.id];
      setSelectedIds(next);
      announce(
        `${name} added to comparison. ${next.length} of ${MAX_COMPARE} selected.${
          next.length === 1 ? " Select at least one more to compare." : ""
        }`,
      );
    }
  }

  /** Remove from the tray, then put focus somewhere sensible: the quote's own checkbox if it's shown. */
  function removeFromTray(quote: Quote) {
    flushSync(() => setSelectedIds((ids) => ids.filter((id) => id !== quote.id)));
    const checkbox = document.getElementById(`compare-${quote.id}`);
    (checkbox ?? resultsHeadingRef.current)?.focus();
    announce(`${quote.insurer.name} removed from comparison.`);
  }

  function clearCompare() {
    flushSync(() => setSelectedIds([]));
    resultsHeadingRef.current?.focus();
    announce("Comparison cleared.");
  }

  function openCompare(event: MouseEvent<HTMLButtonElement>) {
    if (selected.length < 2) {
      announce("Select at least 2 quotes to compare.");
      return;
    }
    openerRef.current = event.currentTarget;
    dialogRef.current?.showModal();
    dialogHeadingRef.current?.focus();
  }

  const { vehicle, cover: coverAnswers } = answers;
  const start = parseDateParts(coverAnswers.startDate, "start date");
  const payment = coverAnswers.payment === "monthly" ? "monthly" : "annual";

  return (
    <div className={`space-y-6 ${selected.length ? "pb-4" : ""}`}>
      <p className="text-muted">
        Quotes for your{" "}
        <strong className="text-ink">
          {vehicle.year} {vehicle.make} {vehicle.model}
        </strong>
        {start.ok ? <>, with cover starting {formatLongDate(start.date)}</> : null}. Prices include the
        extras you asked for.{" "}
        <Link href="/quote?step=review" className="font-semibold text-brand-strong underline underline-offset-4">
          Change your answers
        </Link>
      </p>

      <ResultsToolbar
        sort={sort}
        cover={cover}
        counts={counts}
        onSortChange={(value: SortKey) => setParam("sort", value, "price")}
        onCoverChange={(value: CoverFilter) => setParam("cover", value, "all")}
      />

      <section aria-labelledby="results-heading" className="space-y-4">
        <h2 id="results-heading" ref={resultsHeadingRef} tabIndex={-1} className="text-xl font-bold">
          {cover === "all"
            ? `${visible.length} quotes`
            : `${visible.length} of ${allQuotes.length} quotes, ${coverLevelName(cover)} only`}
        </h2>
        <ol className="space-y-4">
          {visible.map((quote) => {
            const badges = [
              quote.id === cheapestId ? "Cheapest" : null,
              quote.id === lowestExcessId ? "Lowest excess" : null,
            ].filter((b): b is string => Boolean(b));
            const isSelected = selectedIds.includes(quote.id);
            return (
              <QuoteCard
                key={quote.id}
                quote={quote}
                payment={payment}
                chosenLevel={coverAnswers.coverLevel}
                badges={badges}
                selected={isSelected}
                blocked={!isSelected && selectedIds.length >= MAX_COMPARE}
                onToggleCompare={toggleCompare}
              />
            );
          })}
        </ol>
      </section>

      {selected.length ? (
        <CompareTray quotes={selected} onRemove={removeFromTray} onClear={clearCompare} onCompare={openCompare} />
      ) : null}

      <CompareDialog
        dialogRef={dialogRef}
        headingRef={dialogHeadingRef}
        quotes={selected}
        onClose={() => openerRef.current?.focus()}
      />
    </div>
  );
}

"use client";

import { useLayoutEffect, type ReactNode, type RefObject } from "react";
import { coverLevelName } from "@/lib/cover";
import { formatGBP, formatGBPPence } from "@/lib/format";
import type { Quote } from "@/lib/pricing";
import { ExtraStatus, Status } from "./QuoteCard";

type CompareDialogProps = {
  dialogRef: RefObject<HTMLDialogElement | null>;
  headingRef: RefObject<HTMLHeadingElement | null>;
  quotes: Quote[];
  /** Fired on every close (Close button, Esc, backdrop click). */
  onClose: () => void;
};

type Row = { label: string; cells: ReactNode[] };

function lowestMarker(values: number[], value: number) {
  return values.length > 1 && value === Math.min(...values) ? <strong className="text-brand-strong"> (lowest)</strong> : null;
}

/**
 * Comparison table in a native modal <dialog>. showModal() gives a focus
 * trap, Esc to close and an inert background for free. The parent restores
 * focus to the opening button on close.
 */
export function CompareDialog({ dialogRef, headingRef, quotes, onClose }: CompareDialogProps) {
  // Next.js keeps visited routes mounted but hidden; close the dialog when
  // this route is hidden so it isn't open when the user comes back.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    return () => dialog?.close();
  }, [dialogRef]);

  const prices = quotes.map((q) => q.annualPrice);
  const excesses = quotes.map((q) => q.totalExcess);

  const rows: Row[] = [
    { label: "Cover level", cells: quotes.map((q) => coverLevelName(q.coverLevel)) },
    {
      label: "Price per year",
      cells: quotes.map((q) => (
        <>
          {formatGBP(q.annualPrice)}
          {lowestMarker(prices, q.annualPrice)}
        </>
      )),
    },
    {
      label: "Paying monthly",
      cells: quotes.map((q) => `${formatGBPPence(q.monthlyPrice)} a month (${formatGBPPence(q.monthlyTotal)} total)`),
    },
    { label: "Compulsory excess", cells: quotes.map((q) => formatGBP(q.compulsoryExcess)) },
    { label: "Voluntary excess", cells: quotes.map((q) => formatGBP(q.voluntaryExcess)) },
    {
      label: "Total excess",
      cells: quotes.map((q) => (
        <>
          {formatGBP(q.totalExcess)}
          {lowestMarker(excesses, q.totalExcess)}
        </>
      )),
    },
    ...(quotes[0]?.extras ?? []).map((extra, i) => ({
      label: extra.requested ? `${extra.label} (you asked for this)` : extra.label,
      cells: quotes.map((q) => <ExtraStatus key={q.id} extra={q.extras[i]} />),
    })),
    {
      label: "Windscreen cover",
      cells: quotes.map((q) => (
        <Status key={q.id} available={q.insurer.windscreen}>
          {q.insurer.windscreen ? "Included" : "Not included"}
        </Status>
      )),
    },
    {
      label: "Driving in Europe",
      cells: quotes.map((q) => (q.insurer.europeDays ? `${q.insurer.europeDays} days a year` : "Not included")),
    },
    { label: "Customer rating", cells: quotes.map((q) => `${q.insurer.rating} out of 5`) },
  ];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="compare-dialog-heading"
      onClose={onClose}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-5xl rounded-xl bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/60"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-subtle bg-white px-4 py-3 sm:px-6">
        <h2 id="compare-dialog-heading" ref={headingRef} tabIndex={-1} className="text-xl font-bold">
          Compare {quotes.length} quotes
        </h2>
        <form method="dialog">
          <button
            type="submit"
            className="inline-flex min-h-11 items-center rounded-md border-2 border-brand px-4 font-semibold text-brand-strong hover:bg-brand-soft"
          >
            Close<span className="sr-only"> comparison</span>
          </button>
        </form>
      </div>

      {/* Focusable so keyboard users can scroll the table sideways on narrow screens. */}
      <div
        role="region"
        aria-label="Comparison table, scrolls sideways"
        tabIndex={0}
        className="overflow-x-auto py-4"
      >
        <table className="w-full min-w-[36rem] border-collapse text-left text-sm sm:text-base">
          <caption className="sr-only">
            Side-by-side comparison of {quotes.map((q) => q.insurer.name).join(", ")}
          </caption>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 w-48 border-b-2 border-ink bg-white py-2 pr-4 pl-4 align-bottom shadow-[inset_-1px_0_0_var(--color-subtle)] sm:pl-6">
                <span className="sr-only">Feature</span>
              </th>
              {quotes.map((q) => (
                <th key={q.id} scope="col" className="border-b-2 border-ink px-3 py-2 align-bottom text-base font-bold last:pr-4 sm:last:pr-6">
                  {q.insurer.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-subtle">
                <th scope="row" className="sticky left-0 bg-white py-3 pr-4 pl-4 align-top font-semibold shadow-[inset_-1px_0_0_var(--color-subtle)] sm:pl-6">
                  {row.label}
                </th>
                {row.cells.map((cell, i) => (
                  <td key={quotes[i].id} className="px-3 py-3 align-top last:pr-4 sm:last:pr-6">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </dialog>
  );
}

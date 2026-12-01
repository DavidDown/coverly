"use client";

import { useLayoutEffect, useRef, type MouseEvent } from "react";
import { Button } from "@/components/ui/Button";
import { CrossIcon } from "@/components/ui/Icons";
import type { Quote } from "@/lib/pricing";
import { MAX_COMPARE } from "./QuoteCard";

type CompareTrayProps = {
  quotes: Quote[];
  onRemove: (quote: Quote) => void;
  onClear: () => void;
  onCompare: (event: MouseEvent<HTMLButtonElement>) => void;
};

/**
 * Sticky bar listing the quotes picked for comparison. While it's shown,
 * html's scroll-padding-bottom tracks its real height (it grows when the
 * chips wrap on tablets), so the browser scrolls focused controls clear of
 * it and keyboard focus is never hidden behind it (WCAG 2.4.11).
 */
export function CompareTray({ quotes, onRemove, onClear, onCompare }: CompareTrayProps) {
  const trayRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const tray = trayRef.current;
    if (!tray) return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() => {
      root.style.scrollPaddingBottom = `${tray.offsetHeight + 16}px`;
    });
    observer.observe(tray);

    // Browsers don't reliably keep a focused control clear of a sticky bar:
    // they skip scrolling when it's already in the viewport, and when they do
    // scroll, it can happen after focusin. So check on the next frame, once the
    // browser's own focus scrolling is done, and nudge the page if the bar
    // still overlaps the control.
    let frame = 0;
    const onFocusIn = (event: FocusEvent) => {
      const el = event.target;
      if (!(el instanceof HTMLElement) || tray.contains(el) || el.closest("dialog")) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = el.getBoundingClientRect();
        const bar = tray.getBoundingClientRect();
        if (box.bottom > bar.top && box.top < bar.bottom) {
          window.scrollBy({ top: box.bottom - bar.top + 16, behavior: "instant" });
        }
      });
    };
    document.addEventListener("focusin", onFocusIn);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener("focusin", onFocusIn);
      root.style.removeProperty("scroll-padding-bottom");
    };
  }, []);

  const count = quotes.length;
  const canCompare = count >= 2;

  return (
    <section
      ref={trayRef}
      aria-labelledby="compare-tray-heading"
      className="sticky bottom-0 z-10 -mx-4 border-t-2 border-brand bg-white px-4 py-3 shadow-[0_-6px_16px_rgba(15,23,42,0.08)] sm:mx-0 sm:rounded-t-xl sm:border-x-2"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2 id="compare-tray-heading" className="font-semibold">
          {count} of {MAX_COMPARE} selected to compare
        </h2>

        {/* Remove buttons, from tablet width up. On phones, untick the quote instead, which keeps the bar short. */}
        <ul className="hidden flex-wrap gap-2 md:flex">
          {quotes.map((q) => (
            <li key={q.id} className="flex items-center gap-1 rounded-full bg-brand-soft py-0.5 pr-0.5 pl-3 text-sm">
              {q.insurer.name}
              <button
                type="button"
                onClick={() => onRemove(q)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-brand-strong hover:bg-white"
              >
                <CrossIcon className="h-4 w-4" />
                <span className="sr-only">Remove {q.insurer.name} from comparison</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" onClick={onClear}>
            Clear<span className="sr-only"> comparison</span>
          </Button>
          <Button
            onClick={onCompare}
            aria-disabled={!canCompare || undefined}
            aria-describedby={canCompare ? undefined : "compare-need-more"}
            className="aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
          >
            Compare quotes
          </Button>
        </div>
      </div>
      {!canCompare ? (
        <p id="compare-need-more" className="mt-1 text-sm text-muted">
          Select at least 2 quotes to compare.
        </p>
      ) : null}
    </section>
  );
}

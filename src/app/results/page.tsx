import type { Metadata } from "next";
import { Suspense } from "react";
import { ResultsView } from "@/components/results/ResultsView";
import { pageMetadata } from "@/lib/seo";

// Results depend on answers held in this browser tab, so keep them out of search indexes.
export const metadata: Metadata = pageMetadata({
  title: "Your quotes",
  description: "Compare mock car insurance quotes from six fictional insurers: sort by price or excess, filter by cover level, and compare up to three side by side.",
  path: "/results",
  index: false,
});

function ResultsFallback() {
  return (
    <div className="space-y-4" aria-hidden="true">
      <div className="h-5 w-3/4 rounded bg-subtle" />
      <div className="h-28 rounded-xl bg-surface" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-56 rounded-xl border-2 border-subtle" />
      ))}
    </div>
  );
}

export default function ResultsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Your quotes</h1>
      <noscript>
        <p className="mt-6 rounded-md border-2 border-danger bg-danger-soft p-4 font-semibold">
          Quotes need JavaScript. Turn it on in your browser settings to continue.
        </p>
      </noscript>
      <div className="mt-6">
        <Suspense fallback={<ResultsFallback />}>
          <ResultsView />
        </Suspense>
      </div>
    </div>
  );
}

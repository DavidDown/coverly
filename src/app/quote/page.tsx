import type { Metadata } from "next";
import { Suspense } from "react";
import { QuoteWizard } from "@/components/quote/QuoteWizard";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Get a car insurance quote",
  description:
    "Get car insurance quotes from six insurers in four short steps: your vehicle, the main driver, the cover you want, and a final check. Coverly is a fictional portfolio demo.",
  path: "/quote",
});

function WizardFallback() {
  return (
    <div className="space-y-4" aria-hidden="true">
      <div className="h-4 w-24 rounded bg-subtle" />
      <div className="h-2 rounded-full bg-subtle" />
      <div className="h-8 w-56 rounded bg-subtle" />
      <div className="h-64 rounded-lg bg-surface" />
    </div>
  );
}

export default function QuotePage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Get a car insurance quote</h1>
      <p className="mt-3 text-muted">
        Four short steps. Your answers stay in this browser tab and are cleared when you close it.
      </p>
      <noscript>
        <p className="mt-6 rounded-md border-2 border-danger bg-danger-soft p-4 font-semibold">
          The quote form needs JavaScript. Turn it on in your browser settings to continue.
        </p>
      </noscript>
      <div className="mt-8">
        <Suspense fallback={<WizardFallback />}>
          <QuoteWizard />
        </Suspense>
      </div>
    </div>
  );
}

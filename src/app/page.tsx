import type { Metadata } from "next";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";
import { CheckIcon, ChevronIcon, CrossIcon } from "@/components/ui/Icons";
import { coverFeatures, coverLevels } from "@/lib/cover";
import { faqs } from "@/lib/faq";
import { landingJsonLd, pageMetadata, serializeJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: `${site.name}: ${site.tagline}`,
  absoluteTitle: true,
  description: site.description,
  path: "/",
});

const steps = [
  {
    title: "Tell us about your car",
    body: "Enter a registration to look it up, or add the make, model and year yourself.",
  },
  {
    title: "Add the main driver",
    body: "Age, licence, claims history and no-claims discount. You only enter each answer once.",
  },
  {
    title: "Compare six quotes",
    body: "Sort by price or excess, filter by cover level, and put up to three side by side.",
  },
] as const;

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(landingJsonLd()) }}
      />

      {/* Hero */}
      <section aria-labelledby="hero-heading" className="bg-brand-soft">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.2fr_1fr] md:py-20">
          <div>
            <h1 id="hero-heading" className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">
              Car insurance quotes, compared in minutes
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              Answer four short steps and see quotes from six insurers. Then sort by price or
              excess, filter by cover level, and compare up to three side by side.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/quote" className={buttonStyles({ size: "lg" })}>
                Start your quote
              </Link>
              <Link href="#how-it-works" className={buttonStyles({ variant: "secondary", size: "lg" })}>
                How it works
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              {["About 3 minutes", "6 insurers compared", "No sign-up needed"].map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <CheckIcon className="h-4 w-4 text-brand" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Decorative preview of a results card. Purely illustrative, so hidden from assistive tech. */}
          <div aria-hidden="true" className="hidden md:block">
            <div className="rotate-1 rounded-xl border border-subtle bg-white p-6 shadow-lg">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted">Harbourline Insurance</p>
                  <p className="font-semibold">Comprehensive</p>
                </div>
                <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-strong">
                  Cheapest
                </span>
              </div>
              <p className="mt-4 text-3xl font-bold">
                £412<span className="text-base font-normal text-muted"> a year</span>
              </p>
              <p className="text-sm text-muted">or £36.50 a month · £250 total excess</p>
              <ul className="mt-4 space-y-1.5 text-sm">
                {["Courtesy car", "Windscreen cover", "Legal expenses"].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <CheckIcon className="h-4 w-4 text-brand" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <div className="-mt-4 ml-8 -rotate-2 rounded-xl border border-subtle bg-white p-5 opacity-90 shadow">
              <p className="text-sm text-muted">Northgate Motor</p>
              <p className="text-2xl font-bold">
                £468<span className="text-base font-normal text-muted"> a year</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" aria-labelledby="how-heading" className="scroll-mt-4">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 id="how-heading" className="text-3xl font-bold tracking-tight">
            How it works
          </h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className="rounded-xl border border-subtle p-6">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-lg font-bold text-white"
                >
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-semibold">
                  <span className="sr-only">Step {i + 1}: </span>
                  {step.title}
                </h3>
                <p className="mt-2 text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Cover levels */}
      <section id="cover-levels" aria-labelledby="cover-heading" className="scroll-mt-4 bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 id="cover-heading" className="text-3xl font-bold tracking-tight">
            Choose your level of cover
          </h2>
          <p className="mt-3 max-w-2xl text-muted">
            Every quote is for one of three standard UK cover levels. You can filter by cover level on
            the results page.
          </p>
          <ul className="mt-8 grid gap-6 md:grid-cols-3">
            {coverLevels.map((level) => (
              <li key={level.id} className="flex flex-col rounded-xl border border-subtle bg-white p-6">
                <h3 className="text-lg font-semibold">{level.name}</h3>
                <p className="mt-2 text-muted">{level.summary}</p>
                <ul className="mt-5 space-y-2 text-sm">
                  {coverFeatures.map((feature) => {
                    const included = (level.includes as readonly string[]).includes(feature.id);
                    return (
                      <li key={feature.id} className="flex gap-2">
                        {included ? (
                          <CheckIcon className="h-5 w-5 shrink-0 text-brand" />
                        ) : (
                          <CrossIcon className="h-5 w-5 shrink-0 text-line" />
                        )}
                        <span className={included ? "" : "text-muted"}>
                          <span className="sr-only">{included ? "Included: " : "Not included: "}</span>
                          {feature.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-4">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <h2 id="faq-heading" className="text-3xl font-bold tracking-tight">
            Frequently asked questions
          </h2>
          <div className="mt-8 divide-y divide-subtle border-y border-subtle">
            {faqs.map((faq) => (
              <details key={faq.question} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <ChevronIcon className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180" />
                </summary>
                <p className="pb-5 text-muted">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section aria-labelledby="cta-heading" className="px-4 sm:px-6">
        <div className="mx-auto max-w-6xl rounded-2xl bg-brand px-6 py-12 text-center text-white">
          <h2 id="cta-heading" className="text-3xl font-bold tracking-tight">
            Ready to compare?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-soft">
            Four short steps, six quotes. No sign-up, and nothing leaves your browser.
          </p>
          <Link
            href="/quote"
            className="mt-8 inline-flex min-h-12 items-center justify-center rounded-md bg-white px-6 text-lg font-semibold text-brand-strong hover:bg-brand-soft focus-visible:outline-white"
          >
            Start your quote
          </Link>
        </div>
      </section>
    </>
  );
}

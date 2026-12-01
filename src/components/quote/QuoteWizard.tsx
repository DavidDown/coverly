"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { use, useEffect, useRef, useState } from "react";
import { browser } from "react-dom";
import { Button } from "@/components/ui/Button";
import { AnnouncerProvider, useAnnounce } from "@/components/ui/LiveRegion";
import {
  allSteps,
  clearDraft,
  completedAnswers,
  formSteps,
  furthestStepIndex,
  saveDraft,
  saveStep,
  useDraft,
  type FormStepId,
  type QuoteDraft,
} from "@/lib/quote-store";
import { sampleDraft } from "@/lib/sample-answers";
import { QuoteProgress } from "./QuoteProgress";
import { goToStep, parseStep, stepMeta } from "./steps";
import { CoverStep } from "./steps/CoverStep";
import { DriverStep } from "./steps/DriverStep";
import { ReviewStep } from "./steps/ReviewStep";
import { VehicleStep } from "./steps/VehicleStep";

export function QuoteWizard() {
  return (
    <AnnouncerProvider>
      <Wizard />
    </AnnouncerProvider>
  );
}

function Wizard() {
  // Answers live in sessionStorage, so render only in the browser. The server
  // prerenders the Suspense fallback in /quote/page.tsx instead.
  use(browser("The quote form restores saved answers from sessionStorage."));

  const router = useRouter();
  const searchParams = useSearchParams();
  const announce = useAnnounce();
  const draft = useDraft();
  // Bumped when answers are replaced wholesale (sample answers, start again)
  // so the step form remounts with the new values.
  const [generation, setGeneration] = useState(0);

  // You can't skip ahead: show the requested step only if every earlier step is complete.
  const furthest = furthestStepIndex(draft.completed);
  const requested = parseStep(searchParams.get("step"));
  const stepIndex = Math.min(requested ? allSteps.indexOf(requested) : furthest, furthest);
  const step = allSteps[stepIndex];
  const fromReview = searchParams.get("from") === "review" && step !== "review";

  // Next.js keeps this route mounted but hidden after you navigate away, and
  // re-runs effects when it's shown again. On re-show, remount the step form
  // so it reflects answers changed elsewhere (e.g. sample answers on /results).
  // Nothing is lost: every change is already saved.
  const hasMounted = useRef(false);
  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    setGeneration((g) => g + 1);
  }, []);

  // Keep the URL in line with the step actually shown.
  useEffect(() => {
    if (searchParams.get("step") !== step) goToStep(step, { replace: true, fromReview });
  }, [searchParams, step, fromReview]);

  // On step change: update the title, move focus to the new heading, and announce it.
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(step);
  useEffect(() => {
    const position = `Step ${stepIndex + 1} of ${allSteps.length}`;
    document.title = `${stepMeta[step].title} (${position}) | Get a quote | Coverly`;
    if (previousStep.current === step) return;
    previousStep.current = step;
    headingRef.current?.focus();
    announce(`${position}: ${stepMeta[step].title}`);
  }, [step, stepIndex, announce]);

  function handleSubmit<S extends FormStepId>(stepId: S) {
    return (values: QuoteDraft[S]) => {
      const saved = saveStep(stepId, values, true);
      const allDone = formSteps.every((s) => saved.completed.includes(s));
      goToStep(fromReview && allDone ? "review" : allSteps[allSteps.indexOf(stepId) + 1]);
    };
  }

  function handleChange<S extends FormStepId>(stepId: S) {
    return (values: QuoteDraft[S]) => {
      saveStep(stepId, values, false);
    };
  }

  function goBack() {
    goToStep(allSteps[Math.max(0, stepIndex - 1)]);
  }

  function applySampleAnswers() {
    saveDraft(sampleDraft());
    setGeneration((g) => g + 1);
    goToStep("review");
  }

  function startAgain() {
    clearDraft();
    setGeneration((g) => g + 1);
    goToStep("vehicle");
  }

  const answers = completedAnswers(draft);
  const key = `${step}-${generation}`;

  return (
    <div className="space-y-8">
      <QuoteProgress current={step} furthest={furthest} />

      <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-bold tracking-tight sm:text-3xl">
        {stepMeta[step].title}
      </h2>

      {step === "vehicle" && !fromReview && draft.completed.length === 0 ? (
        <aside
          aria-labelledby="demo-shortcut-heading"
          className="rounded-lg border-2 border-dashed border-brand bg-brand-soft p-4"
        >
          <h3 id="demo-shortcut-heading" className="font-semibold">
            Just looking around?
          </h3>
          <p className="mt-1 text-sm text-muted">
            Fill every step with sample answers and go straight to the review.
          </p>
          <Button variant="secondary" className="mt-3" onClick={applySampleAnswers}>
            Use sample answers
          </Button>
        </aside>
      ) : null}

      {step === "vehicle" && (
        <VehicleStep
          key={key}
          defaultValues={draft.vehicle}
          onSubmit={handleSubmit("vehicle")}
          onChange={handleChange("vehicle")}
          fromReview={fromReview}
        />
      )}
      {step === "driver" && (
        <DriverStep
          key={key}
          defaultValues={draft.driver}
          onSubmit={handleSubmit("driver")}
          onChange={handleChange("driver")}
          onBack={goBack}
          fromReview={fromReview}
        />
      )}
      {step === "cover" && (
        <CoverStep
          key={key}
          defaultValues={draft.cover}
          onSubmit={handleSubmit("cover")}
          onChange={handleChange("cover")}
          onBack={goBack}
          fromReview={fromReview}
        />
      )}
      {step === "review" && answers && (
        <ReviewStep
          key={key}
          answers={answers}
          onSubmit={() => router.push("/results")}
          onBack={goBack}
          onStartAgain={startAgain}
        />
      )}
    </div>
  );
}

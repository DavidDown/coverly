"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { use, useEffect, useRef, useState } from "react";
import { browser } from "react-dom";
import { AnnouncerProvider, useAnnounce } from "@/components/ui/LiveRegion";
import { Button } from "@/components/ui/Button";
import {
  allSteps,
  clearDraft,
  completedAnswers,
  emptyDraft,
  formSteps,
  furthestStepIndex,
  loadDraft,
  saveDraft,
  type FormStepId,
  type QuoteDraft,
} from "@/lib/quote-store";
import { sampleDraft } from "@/lib/sample-answers";
import { stepSchemas } from "@/lib/schemas";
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
  // `generation` is bumped when answers are replaced wholesale (sample answers,
  // start again). Step forms are keyed on it so they remount with new
  // defaults, and late saves from a replaced form are ignored.
  const [state, setState] = useState(() => ({ draft: loadDraft(), generation: 0 }));
  const { draft, generation } = state;

  // You can't skip ahead: show the requested step only if every earlier step is complete.
  const furthest = furthestStepIndex(draft.completed);
  const requested = parseStep(searchParams.get("step"));
  const stepIndex = Math.min(requested ? allSteps.indexOf(requested) : furthest, furthest);
  const step = allSteps[stepIndex];
  const fromReview = searchParams.get("from") === "review" && step !== "review" && furthest === allSteps.length - 1;

  // Persist every change.
  useEffect(() => saveDraft(draft), [draft]);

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

  /** Save a step's values. A step stays complete only while its values are valid. */
  function save(stepId: FormStepId, values: QuoteDraft[FormStepId], markComplete: boolean) {
    const fromGeneration = generation;
    setState((prev) => {
      if (prev.generation !== fromGeneration) return prev;
      const valid = stepSchemas[stepId].safeParse(values).success;
      const complete = markComplete || (valid && prev.draft.completed.includes(stepId));
      const completed = complete
        ? Array.from(new Set([...prev.draft.completed, stepId]))
        : prev.draft.completed.filter((s) => s !== stepId);
      return { ...prev, draft: { ...prev.draft, [stepId]: values, completed } };
    });
  }

  function replaceDraft(next: QuoteDraft) {
    setState((prev) => ({ draft: next, generation: prev.generation + 1 }));
  }

  function handleStepSubmit(stepId: FormStepId) {
    return (values: QuoteDraft[FormStepId]) => {
      save(stepId, values, true);
      const nextIndex = allSteps.indexOf(stepId) + 1;
      const updatedCompleted = new Set([...draft.completed, stepId]);
      const allDone = formSteps.every((s) => updatedCompleted.has(s));
      goToStep(fromReview && allDone ? "review" : allSteps[nextIndex]);
    };
  }

  function handleLeave(stepId: FormStepId) {
    return (values: QuoteDraft[FormStepId]) => save(stepId, values, false);
  }

  function goBack() {
    goToStep(allSteps[Math.max(0, stepIndex - 1)]);
  }

  function applySampleAnswers() {
    replaceDraft(sampleDraft());
    goToStep("review");
  }

  function startAgain() {
    clearDraft();
    replaceDraft(emptyDraft());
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
          onSubmit={handleStepSubmit("vehicle")}
          onLeave={handleLeave("vehicle")}
          fromReview={fromReview}
        />
      )}
      {step === "driver" && (
        <DriverStep
          key={key}
          defaultValues={draft.driver}
          onSubmit={handleStepSubmit("driver")}
          onLeave={handleLeave("driver")}
          onBack={goBack}
          fromReview={fromReview}
        />
      )}
      {step === "cover" && (
        <CoverStep
          key={key}
          defaultValues={draft.cover}
          onSubmit={handleStepSubmit("cover")}
          onLeave={handleLeave("cover")}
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

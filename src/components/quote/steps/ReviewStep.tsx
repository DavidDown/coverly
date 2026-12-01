"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/Button";
import { CheckboxField } from "@/components/ui/CheckboxField";
import { coverLevelName, type CoverLevelId } from "@/lib/cover";
import { formatLongDate, parseDateParts } from "@/lib/dates";
import { formatGBP, parseMoney } from "@/lib/format";
import {
  addOns,
  claimsOptions,
  fuelTypes,
  labelFor,
  licenceTypes,
  mileageBands,
  noClaimsOptions,
  parkingTypes,
  paymentOptions,
  usageTypes,
  voluntaryExcessOptions,
  yearsLicensedOptions,
} from "@/lib/options";
import type { FormStepId, QuoteAnswers } from "@/lib/quote-store";
import { reviewSchema, type ReviewValues } from "@/lib/schemas";
import type { DateParts } from "@/lib/dates";
import { StepActions } from "../StepActions";
import { goToStep, stepHref, stepMeta } from "../steps";
import { useStepForm } from "../useStepForm";

type Row = { label: string; value: string };

function dateText(parts: DateParts): string {
  const parsed = parseDateParts(parts, "date");
  return parsed.ok ? formatLongDate(parsed.date) : "Not answered";
}

function summarise(answers: QuoteAnswers): Record<FormStepId, Row[]> {
  const { vehicle, driver, cover } = answers;
  return {
    vehicle: [
      { label: "Registration", value: vehicle.registration.trim() ? vehicle.registration.toUpperCase() : "Not given" },
      { label: "Car", value: `${vehicle.year} ${vehicle.make} ${vehicle.model}` },
      { label: "Fuel type", value: labelFor(fuelTypes, vehicle.fuel) },
      { label: "Estimated value", value: formatGBP(parseMoney(vehicle.value)) },
      { label: "Use", value: labelFor(usageTypes, vehicle.usage) },
      { label: "Annual mileage", value: labelFor(mileageBands, vehicle.mileage) },
      { label: "Kept overnight", value: labelFor(parkingTypes, vehicle.parking) },
    ],
    driver: [
      { label: "Name", value: `${driver.firstName} ${driver.lastName}` },
      { label: "Date of birth", value: dateText(driver.dateOfBirth) },
      { label: "Postcode", value: driver.postcode.toUpperCase() },
      { label: "Licence", value: labelFor(licenceTypes, driver.licenceType) },
      { label: "Held for", value: labelFor(yearsLicensedOptions, driver.yearsLicensed) },
      { label: "Claims in last 5 years", value: labelFor(claimsOptions, driver.claims) },
      { label: "No-claims discount", value: labelFor(noClaimsOptions, driver.noClaimsYears) },
    ],
    cover: [
      { label: "Cover level", value: coverLevelName(cover.coverLevel as CoverLevelId) },
      { label: "Start date", value: dateText(cover.startDate) },
      { label: "Voluntary excess", value: labelFor(voluntaryExcessOptions, cover.voluntaryExcess) },
      { label: "Payment", value: labelFor(paymentOptions, cover.payment) },
      {
        label: "Optional extras",
        value: cover.addOns.length ? cover.addOns.map((a) => labelFor(addOns, a)).join(", ") : "None",
      },
    ],
  };
}

const sectionNames: Record<FormStepId, string> = {
  vehicle: "your vehicle",
  driver: "the main driver",
  cover: "your cover",
};

export function ReviewStep({
  answers,
  onSubmit,
  onBack,
  onStartAgain,
}: {
  answers: QuoteAnswers;
  onSubmit: () => void;
  onBack: () => void;
  onStartAgain: () => void;
}) {
  const {
    register,
    handleSubmit,
    formRef,
    formState: { errors },
  } = useStepForm<ReviewValues>({ resolver: zodResolver(reviewSchema), defaultValues: { confirm: false } });

  const summary = summarise(answers);

  return (
    <div className="space-y-10">
      {(Object.keys(summary) as FormStepId[]).map((step) => (
        <section key={step} aria-labelledby={`review-${step}`}>
          <div className="flex items-baseline justify-between gap-4 border-b-2 border-ink pb-2">
            <h3 id={`review-${step}`} className="text-xl font-bold">
              {stepMeta[step].title}
            </h3>
            <a
              href={stepHref(step, true)}
              onClick={(e) => {
                e.preventDefault();
                goToStep(step, { fromReview: true });
              }}
              className="inline-flex min-h-11 items-center font-semibold text-brand-strong underline underline-offset-4"
            >
              Change<span className="sr-only"> {sectionNames[step]}</span>
            </a>
          </div>
          <dl className="divide-y divide-subtle">
            {summary[step].map((row) => (
              <div key={row.label} className="grid gap-1 py-3 sm:grid-cols-[14rem_1fr] sm:gap-4">
                <dt className="font-semibold">{row.label}</dt>
                <dd className="break-words text-ink">{row.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      <form ref={formRef} noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <CheckboxField
          id="confirm"
          label="I confirm these answers are correct. (This is a demo, so nothing is sent anywhere.)"
          error={errors.confirm?.message}
          registration={register("confirm")}
        />
        <StepActions submitLabel="Get my quotes" onBack={onBack} />
      </form>

      <div className="border-t border-subtle pt-6">
        <Button variant="ghost" className="px-0!" onClick={onStartAgain}>
          Clear my answers and start again
        </Button>
      </div>
    </div>
  );
}

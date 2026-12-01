"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ChoiceGroup } from "@/components/ui/ChoiceGroup";
import { DateField } from "@/components/ui/DateField";
import { SelectField } from "@/components/ui/SelectField";
import { coverLevels } from "@/lib/cover";
import { addDays, todayUtc } from "@/lib/dates";
import { addOns, paymentOptions, voluntaryExcessOptions } from "@/lib/options";
import { coverSchema, type CoverValues } from "@/lib/schemas";
import { StepActions } from "../StepActions";
import { useStepForm } from "../useStepForm";
import { submitLabel, type StepFormProps } from "./types";

const coverOptions = coverLevels.map((c) => ({ value: c.id, label: c.name, hint: c.summary }));

export function CoverStep({ defaultValues, onSubmit, onChange, onBack, fromReview }: StepFormProps<CoverValues>) {
  const {
    register,
    handleSubmit,
    formRef,
    formState: { errors },
  } = useStepForm({ resolver: zodResolver(coverSchema), defaultValues, onChange });

  const example = addDays(todayUtc(), 7);
  const exampleText = `${example.getUTCDate()} ${example.getUTCMonth() + 1} ${example.getUTCFullYear()}`;

  return (
    <form ref={formRef} noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <ChoiceGroup
        id="coverLevel"
        type="radio"
        legend="What level of cover do you want?"
        error={errors.coverLevel?.message}
        registration={register("coverLevel")}
        options={coverOptions}
      />

      <DateField<CoverValues>
        id="startDate"
        name="startDate"
        legend="When do you want cover to start?"
        hint={`Within the next 30 days. For example, ${exampleText}`}
        error={errors.startDate?.message}
        register={register}
      />

      <SelectField
        id="voluntaryExcess"
        label="Voluntary excess"
        hint="What you agree to pay towards a claim, on top of the insurer’s compulsory excess. A higher amount usually lowers your price."
        error={errors.voluntaryExcess?.message}
        registration={register("voluntaryExcess")}
        options={voluntaryExcessOptions}
        placeholder="Select an amount"
        widthClass="w-full sm:w-60"
      />

      <ChoiceGroup
        id="payment"
        type="radio"
        legend="How would you like to pay?"
        error={errors.payment?.message}
        registration={register("payment")}
        options={paymentOptions}
      />

      <ChoiceGroup
        id="addOns"
        type="checkbox"
        legend="Optional extras"
        hint="Select all that you want included. Quotes will show which insurers include them and what they cost."
        error={errors.addOns?.message}
        registration={register("addOns")}
        options={addOns}
      />

      <StepActions
        submitLabel={submitLabel(fromReview)}
        onBack={fromReview ? undefined : onBack}
      />
    </form>
  );
}

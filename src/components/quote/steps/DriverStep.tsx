"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ChoiceGroup } from "@/components/ui/ChoiceGroup";
import { DateField } from "@/components/ui/DateField";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { claimsOptions, licenceTypes, noClaimsOptions, yearsLicensedOptions } from "@/lib/options";
import { driverSchema, type DriverValues } from "@/lib/schemas";
import { StepActions } from "../StepActions";
import { useStepForm } from "../useStepForm";
import { submitLabel, type StepFormProps } from "./types";

export function DriverStep({ defaultValues, onSubmit, onChange, onBack, fromReview }: StepFormProps<DriverValues>) {
  const {
    register,
    handleSubmit,
    formRef,
    formState: { errors },
  } = useStepForm({ resolver: zodResolver(driverSchema), defaultValues, onChange });

  return (
    <form ref={formRef} noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <p className="text-muted">Tell us about the person who will drive the car most often.</p>

      <div className="grid gap-6 sm:grid-cols-2">
        <TextField
          id="firstName"
          label="First name"
          error={errors.firstName?.message}
          registration={register("firstName")}
          autoComplete="given-name"
          spellCheck={false}
        />
        <TextField
          id="lastName"
          label="Last name"
          error={errors.lastName?.message}
          registration={register("lastName")}
          autoComplete="family-name"
          spellCheck={false}
        />
      </div>

      <DateField<DriverValues>
        id="dateOfBirth"
        name="dateOfBirth"
        legend="Date of birth"
        hint="For example, 27 3 1990"
        error={errors.dateOfBirth?.message}
        register={register}
        autoCompletePrefix="bday"
      />

      <TextField
        id="postcode"
        label="Postcode where the car is kept"
        error={errors.postcode?.message}
        registration={register("postcode")}
        widthClass="w-40 uppercase"
        autoComplete="postal-code"
        autoCapitalize="characters"
        spellCheck={false}
      />

      <ChoiceGroup
        id="licenceType"
        type="radio"
        legend="What type of driving licence do you hold?"
        error={errors.licenceType?.message}
        registration={register("licenceType")}
        options={licenceTypes}
      />

      <SelectField
        id="yearsLicensed"
        label="How long have you held this licence?"
        error={errors.yearsLicensed?.message}
        registration={register("yearsLicensed")}
        options={yearsLicensedOptions}
        placeholder="Select years"
      />

      <ChoiceGroup
        id="claims"
        type="radio"
        legend="How many claims have you made in the last 5 years?"
        hint="Include claims that weren’t your fault"
        error={errors.claims?.message}
        registration={register("claims")}
        options={claimsOptions}
        inline
      />

      <SelectField
        id="noClaimsYears"
        label="Years of no-claims discount"
        hint="Your current or most recent insurer can tell you this"
        error={errors.noClaimsYears?.message}
        registration={register("noClaimsYears")}
        options={noClaimsOptions}
        placeholder="Select years"
      />

      <StepActions
        submitLabel={submitLabel(fromReview)}
        onBack={fromReview ? undefined : onBack}
      />
    </form>
  );
}

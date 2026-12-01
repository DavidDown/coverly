"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ChoiceGroup } from "@/components/ui/ChoiceGroup";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { fuelTypes, makes, mileageBands, parkingTypes, usageTypes } from "@/lib/options";
import { vehicleSchema, type VehicleValues } from "@/lib/schemas";
import { exampleRegistrations, lookupVehicle, normaliseRegistration } from "@/lib/vehicles";
import { StepActions } from "../StepActions";
import { useStepForm } from "../useStepForm";
import { submitLabel, type StepFormProps } from "./types";

export function VehicleStep({ defaultValues, onSubmit, onChange, fromReview }: StepFormProps<VehicleValues>) {
  const {
    register,
    handleSubmit,
    formRef,
    getValues,
    setValue,
    setError,
    clearErrors,
    setFocus,
    formState: { errors, isSubmitted },
  } = useStepForm({ resolver: zodResolver(vehicleSchema), defaultValues, onChange });

  const [lookupMessage, setLookupMessage] = useState("");

  function findVehicle() {
    const registration = getValues("registration").trim();
    if (!registration) {
      setLookupMessage("");
      setError("registration", { message: "Enter a registration number to look up your car" });
      setFocus("registration");
      return;
    }
    const vehicle = lookupVehicle(registration);
    if (!vehicle) {
      setLookupMessage("");
      setError("registration", {
        message: "We couldn’t find a car with that registration. Check it, or enter the details yourself below",
      });
      setFocus("registration");
      return;
    }
    clearErrors("registration");
    const options = { shouldDirty: true, shouldValidate: isSubmitted };
    const formatted = normaliseRegistration(registration);
    setValue("registration", `${formatted.slice(0, -3)} ${formatted.slice(-3)}`, options);
    setValue("make", vehicle.make, options);
    setValue("model", vehicle.model, options);
    setValue("year", vehicle.year, options);
    setValue("fuel", vehicle.fuel, options);
    setValue("value", vehicle.value, options);
    setLookupMessage(
      `We found a ${vehicle.year} ${vehicle.make} ${vehicle.model} and filled in its details below. Check they’re correct.`,
    );
  }

  return (
    <form ref={formRef} noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <TextField
        id="registration"
        label="Registration number"
        hint={`Optional. Try ${exampleRegistrations.join(", ")} to see the lookup, or fill in the details yourself.`}
        error={errors.registration?.message}
        registration={register("registration")}
        widthClass="w-44 uppercase"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        addon={
          <Button variant="secondary" onClick={findVehicle}>
            Find car
          </Button>
        }
      />
      {/* Status message (WCAG 4.1.3): announced politely when the lookup fills the form. */}
      <div
        role="status"
        className="rounded-md bg-brand-soft px-4 py-3 font-semibold text-brand-strong empty:hidden"
      >
        {lookupMessage}
      </div>

      <section aria-labelledby="vehicle-details-heading" className="space-y-6">
        <h3 id="vehicle-details-heading" className="text-xl font-bold">
          Car details
        </h3>
        <SelectField
          id="make"
          label="Make"
          error={errors.make?.message}
          registration={register("make")}
          options={makes}
          placeholder="Select make"
        />
        <TextField
          id="model"
          label="Model"
          hint="For example, Fiesta 1.0 EcoBoost"
          error={errors.model?.message}
          registration={register("model")}
          widthClass="w-full sm:w-96"
          autoComplete="off"
        />
        <TextField
          id="year"
          label="Year of manufacture"
          hint="For example, 2019"
          error={errors.year?.message}
          registration={register("year")}
          widthClass="w-28"
          inputMode="numeric"
          maxLength={4}
          autoComplete="off"
        />
        <ChoiceGroup
          id="fuel"
          type="radio"
          legend="Fuel type"
          error={errors.fuel?.message}
          registration={register("fuel")}
          options={fuelTypes}
          inline
        />
        <TextField
          id="value"
          label="Estimated value"
          hint="In pounds. Roughly what you could sell it for today."
          error={errors.value?.message}
          registration={register("value")}
          prefix="£"
          widthClass="w-40"
          inputMode="numeric"
          autoComplete="off"
        />
      </section>

      <section aria-labelledby="vehicle-use-heading" className="space-y-6">
        <h3 id="vehicle-use-heading" className="text-xl font-bold">
          How you use it
        </h3>
        <ChoiceGroup
          id="usage"
          type="radio"
          legend="What do you use the car for?"
          error={errors.usage?.message}
          registration={register("usage")}
          options={usageTypes}
        />
        <SelectField
          id="mileage"
          label="Estimated annual mileage"
          hint="Personal and work driving together"
          error={errors.mileage?.message}
          registration={register("mileage")}
          options={mileageBands}
          placeholder="Select mileage"
        />
        <ChoiceGroup
          id="parking"
          type="radio"
          legend="Where is the car kept overnight?"
          error={errors.parking?.message}
          registration={register("parking")}
          options={parkingTypes}
        />
      </section>

      <StepActions submitLabel={submitLabel(fromReview)} />
    </form>
  );
}

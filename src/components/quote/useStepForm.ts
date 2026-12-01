"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import { useForm, type DefaultValues, type FieldValues, type Resolver } from "react-hook-form";

/**
 * Shared React Hook Form setup for each quote step.
 *
 * - Validates on submit, then re-validates as the user corrects each field.
 * - After a failed submit, moves focus to the first invalid control in DOM
 *   order. RHF's built-in shouldFocusError cannot reach group-level errors
 *   such as a whole date, so controls are marked with data-invalid instead.
 * - Saves the current values (valid or not) when the step unmounts, so
 *   answers survive the browser back button and changing route.
 */
export function useStepForm<T extends FieldValues>({
  resolver,
  defaultValues,
  onLeave,
}: {
  resolver: Resolver<T>;
  defaultValues: T;
  onLeave?: (values: T) => void;
}) {
  const form = useForm<T>({
    resolver,
    defaultValues: defaultValues as DefaultValues<T>,
    mode: "onSubmit",
    reValidateMode: "onChange",
    shouldFocusError: false,
  });
  const formRef = useRef<HTMLFormElement>(null);
  const { submitCount } = form.formState;

  useEffect(() => {
    if (submitCount === 0) return;
    formRef.current?.querySelector<HTMLElement>("[data-invalid]")?.focus();
  }, [submitCount]);

  const leave = useEffectEvent(() => onLeave?.(form.getValues()));
  useEffect(() => () => leave(), []);

  return { ...form, formRef };
}

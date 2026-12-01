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
 * - Reports every change through `onChange`, so the draft is saved as the
 *   user types: answers survive Back, the browser back button, a refresh and
 *   a visit to another route.
 */
export function useStepForm<T extends FieldValues>({
  resolver,
  defaultValues,
  onChange,
}: {
  resolver: Resolver<T>;
  defaultValues: T;
  onChange?: (values: T) => void;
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
  const { subscribe, getValues } = form;

  useEffect(() => {
    if (submitCount === 0) return;
    formRef.current?.querySelector<HTMLElement>("[data-invalid]")?.focus();
  }, [submitCount]);

  const persist = useEffectEvent(() => onChange?.(getValues()));
  useEffect(
    () => subscribe({ formState: { values: true }, callback: () => persist() }),
    [subscribe],
  );

  return { ...form, formRef };
}

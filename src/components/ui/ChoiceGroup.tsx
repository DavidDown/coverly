import type { ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import type { Option } from "@/lib/options";
import { describedBy, ErrorMessage, FieldGroup, fieldIds, Hint, invalidProps, legendClass } from "./Field";

type ChoiceGroupProps = {
  id: string;
  type: "radio" | "checkbox";
  legend: ReactNode;
  hint?: ReactNode;
  error?: string;
  registration: UseFormRegisterReturn;
  options: readonly Option[];
  /** Lay short options out in a row on wider screens. */
  inline?: boolean;
};

/**
 * A radio or checkbox group in a fieldset. Following the GOV.UK pattern, the
 * group's hint and error are tied to the fieldset with aria-describedby, and
 * each option's own hint is tied to its input.
 */
export function ChoiceGroup({
  id,
  type,
  legend,
  hint,
  error,
  registration,
  options,
  inline = false,
}: ChoiceGroupProps) {
  const ids = fieldIds(id);
  const invalid = Boolean(error);

  return (
    <FieldGroup invalid={invalid}>
      <fieldset aria-describedby={describedBy(hint && ids.hint, invalid && ids.error)}>
        <legend className={`${legendClass} mb-2`}>{legend}</legend>
        <div className="space-y-2">
          <Hint id={ids.hint}>{hint}</Hint>
          <ErrorMessage id={ids.error} message={error} />
          <div className={inline ? "flex flex-wrap gap-x-6 gap-y-1" : "space-y-1"}>
            {options.map((option) => {
              const optionId = `${id}-${option.value}`;
              const optionHintId = `${optionId}-hint`;
              return (
                <div key={option.value} className="flex items-start gap-3 py-1">
                  <input
                    id={optionId}
                    type={type}
                    value={option.value}
                    aria-describedby={option.hint ? optionHintId : undefined}
                    {...invalidProps(invalid)}
                    className="mt-0.5 h-7 w-7 shrink-0 accent-brand"
                    {...registration}
                  />
                  <div>
                    <label htmlFor={optionId} className="inline-block min-h-8 cursor-pointer py-0.5">
                      {option.label}
                    </label>
                    {option.hint ? (
                      <p id={optionHintId} className="text-sm text-muted">
                        {option.hint}
                      </p>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </fieldset>
    </FieldGroup>
  );
}

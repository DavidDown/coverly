import type { ReactNode } from "react";
import type { UseFormRegister, FieldValues, Path } from "react-hook-form";
import { describedBy, ErrorMessage, FieldGroup, fieldIds, Hint, inputClass, invalidProps, legendClass } from "./Field";

type DateFieldProps<T extends FieldValues> = {
  id: string;
  name: Path<T>;
  legend: ReactNode;
  hint?: ReactNode;
  error?: string;
  register: UseFormRegister<T>;
  /** Use "bday" for a date of birth so browsers can autofill it (WCAG 1.3.5). */
  autoCompletePrefix?: "bday";
};

/**
 * GOV.UK-style memorable date: three labelled number inputs in a fieldset.
 * This is more predictable for keyboard and screen reader users than
 * <input type="date">, whose behaviour varies a lot between browsers.
 */
export function DateField<T extends FieldValues>({
  id,
  name,
  legend,
  hint,
  error,
  register,
  autoCompletePrefix,
}: DateFieldProps<T>) {
  const ids = fieldIds(id);
  const invalid = Boolean(error);
  const parts = [
    { key: "day", label: "Day", width: "w-16", maxLength: 2 },
    { key: "month", label: "Month", width: "w-16", maxLength: 2 },
    { key: "year", label: "Year", width: "w-24", maxLength: 4 },
  ] as const;

  return (
    <FieldGroup invalid={invalid}>
      <fieldset aria-describedby={describedBy(hint && ids.hint, invalid && ids.error)}>
        <legend className={`${legendClass} mb-2`}>{legend}</legend>
        <div className="space-y-2">
          <Hint id={ids.hint}>{hint}</Hint>
          <ErrorMessage id={ids.error} message={error} />
          <div className="flex gap-4">
            {parts.map((part) => (
              <div key={part.key}>
                <label htmlFor={`${id}-${part.key}`} className="block">
                  {part.label}
                </label>
                <input
                  id={`${id}-${part.key}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={part.maxLength}
                  autoComplete={autoCompletePrefix ? `${autoCompletePrefix}-${part.key}` : "off"}
                  {...invalidProps(invalid)}
                  className={inputClass(invalid, part.width)}
                  {...register(`${name}.${part.key}` as Path<T>)}
                />
              </div>
            ))}
          </div>
        </div>
      </fieldset>
    </FieldGroup>
  );
}

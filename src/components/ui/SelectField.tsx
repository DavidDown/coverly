import type { ReactNode, SelectHTMLAttributes } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import type { Option } from "@/lib/options";
import {
  describedBy,
  ErrorMessage,
  FieldGroup,
  fieldIds,
  Hint,
  inputClass,
  invalidProps,
  labelClass,
} from "./Field";

type SelectFieldProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "id" | "name"> & {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  registration: UseFormRegisterReturn;
  options: readonly Option[] | readonly string[];
  placeholder?: string;
  widthClass?: string;
};

export function SelectField({
  id,
  label,
  hint,
  error,
  registration,
  options,
  placeholder = "Select an option",
  widthClass = "w-full sm:w-80",
  ...selectProps
}: SelectFieldProps) {
  const ids = fieldIds(id);
  const invalid = Boolean(error);
  const normalised = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));

  return (
    <FieldGroup invalid={invalid}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <Hint id={ids.hint}>{hint}</Hint>
      <ErrorMessage id={ids.error} message={error} />
      <div className={`relative ${widthClass}`}>
      <select
        id={id}
        aria-describedby={describedBy(hint && ids.hint, invalid && ids.error)}
        {...invalidProps(invalid)}
        className={inputClass(invalid, "w-full appearance-none pr-10")}
        {...selectProps}
        {...registration}
      >
        <option value="">{placeholder}</option>
        {normalised.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted">
          <path d="M5 8l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </FieldGroup>
  );
}

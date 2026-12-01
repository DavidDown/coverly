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
      <select
        id={id}
        aria-describedby={describedBy(hint && ids.hint, invalid && ids.error)}
        {...invalidProps(invalid)}
        className={inputClass(invalid, widthClass)}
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
    </FieldGroup>
  );
}

import type { InputHTMLAttributes, ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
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

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "name" | "prefix"> & {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  registration: UseFormRegisterReturn;
  /** Visual prefix such as "£". It is decorative, so say the unit in the label or hint too. */
  prefix?: string;
  widthClass?: string;
  /** Rendered beside the input, e.g. a lookup button. */
  addon?: ReactNode;
};

export function TextField({
  id,
  label,
  hint,
  error,
  registration,
  prefix,
  widthClass = "w-full",
  addon,
  type = "text",
  ...inputProps
}: TextFieldProps) {
  const ids = fieldIds(id);
  const invalid = Boolean(error);
  const input = (
    <input
      id={id}
      type={type}
      aria-describedby={describedBy(hint && ids.hint, invalid && ids.error)}
      {...invalidProps(invalid)}
      className={inputClass(invalid, `${widthClass} ${prefix ? "rounded-l-none" : ""}`)}
      {...inputProps}
      {...registration}
    />
  );

  return (
    <FieldGroup invalid={invalid}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <Hint id={ids.hint}>{hint}</Hint>
      <ErrorMessage id={ids.error} message={error} />
      <div className="flex flex-wrap items-start gap-3">
        {prefix ? (
          <div className="flex">
            <span
              aria-hidden="true"
              className="flex min-h-11 items-center rounded-l-md border-2 border-r-0 border-line bg-surface px-3 font-semibold"
            >
              {prefix}
            </span>
            {input}
          </div>
        ) : (
          input
        )}
        {addon}
      </div>
    </FieldGroup>
  );
}

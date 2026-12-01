import type { ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { describedBy, ErrorMessage, FieldGroup, fieldIds, invalidProps } from "./Field";

/** A single standalone checkbox, such as a declaration. */
export function CheckboxField({
  id,
  label,
  error,
  registration,
}: {
  id: string;
  label: ReactNode;
  error?: string;
  registration: UseFormRegisterReturn;
}) {
  const ids = fieldIds(id);
  const invalid = Boolean(error);
  return (
    <FieldGroup invalid={invalid}>
      <ErrorMessage id={ids.error} message={error} />
      <div className="flex items-start gap-3">
        <input
          id={id}
          type="checkbox"
          aria-describedby={describedBy(invalid && ids.error)}
          {...invalidProps(invalid)}
          className="mt-0.5 h-7 w-7 shrink-0 accent-brand"
          {...registration}
        />
        <label htmlFor={id} className="cursor-pointer py-0.5">
          {label}
        </label>
      </div>
    </FieldGroup>
  );
}

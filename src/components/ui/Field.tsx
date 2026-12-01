import type { ReactNode } from "react";

/** Join ids for aria-describedby, dropping empty ones. */
export function describedBy(...ids: unknown[]): string | undefined {
  const joined = ids.filter((id): id is string => typeof id === "string" && id.length > 0).join(" ");
  return joined || undefined;
}

export const fieldIds = (id: string) => ({ hint: `${id}-hint`, error: `${id}-error` });

/**
 * Attributes for any control that can be invalid. `data-invalid` lets the form
 * find the first invalid control in DOM order and move focus to it after a
 * failed submit, including radios and date parts.
 */
export function invalidProps(invalid: boolean) {
  return invalid ? ({ "aria-invalid": true, "data-invalid": "" } as const) : {};
}

export function Hint({ id, children }: { id: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} className="text-sm text-muted">
      {children}
    </p>
  );
}

export function ErrorMessage({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="font-semibold text-danger">
      <span className="sr-only">Error: </span>
      {message}
    </p>
  );
}

/** Wraps a question; shows a red rule beside it when invalid (colour is never the only cue). */
export function FieldGroup({
  invalid,
  className = "",
  children,
}: {
  invalid: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`space-y-2 ${invalid ? "border-l-4 border-danger pl-4" : ""} ${className}`.trim()}
    >
      {children}
    </div>
  );
}

export function inputClass(invalid: boolean, extra = "") {
  return (
    "block min-h-11 rounded-md border-2 bg-white px-3 py-2 text-base text-ink " +
    (invalid ? "border-danger " : "border-line ") +
    extra
  ).trim();
}

export const labelClass = "block font-semibold";
export const legendClass = "font-semibold";

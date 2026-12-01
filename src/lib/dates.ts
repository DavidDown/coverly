/** Day/month/year date handling for the memorable-date inputs. */
export type DateParts = { day: string; month: string; year: string };

export const emptyDate: DateParts = { day: "", month: "", year: "" };

type ParseResult = { ok: true; date: Date } | { ok: false; message: string };

/**
 * Parse separate day/month/year inputs into a Date (UTC midnight). Error
 * messages say which part is missing or wrong.
 * `label` is used mid-sentence, e.g. "your date of birth".
 */
export function parseDateParts(parts: DateParts, label: string): ParseResult {
  const day = parts.day.trim();
  const month = parts.month.trim();
  const year = parts.year.trim();
  const Label = label.charAt(0).toUpperCase() + label.slice(1);

  if (!day && !month && !year) return { ok: false, message: `Enter ${label}` };

  const missing = [!day && "day", !month && "month", !year && "year"].filter(Boolean) as string[];
  if (missing.length) {
    return { ok: false, message: `${Label} must include a ${missing.join(" and ")}` };
  }

  if (!/^\d{1,2}$/.test(day) || !/^\d{1,2}$/.test(month) || !/^\d+$/.test(year)) {
    return { ok: false, message: `${Label} must be a real date` };
  }
  if (year.length !== 4) return { ok: false, message: "Year must include 4 numbers" };

  const d = Number(day);
  const m = Number(month);
  const y = Number(year);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) {
    return { ok: false, message: `${Label} must be a real date` };
  }
  return { ok: true, date };
}

/** Today's date at UTC midnight, using the local calendar day. */
export function todayUtc(now = new Date()): Date {
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 86_400_000);
}

/** Whole years between two dates (an age on `on`). */
export function yearsBetween(from: Date, on: Date): number {
  let years = on.getUTCFullYear() - from.getUTCFullYear();
  const beforeBirthday =
    on.getUTCMonth() < from.getUTCMonth() ||
    (on.getUTCMonth() === from.getUTCMonth() && on.getUTCDate() < from.getUTCDate());
  if (beforeBirthday) years -= 1;
  return years;
}

export function toDateParts(date: Date): DateParts {
  return {
    day: String(date.getUTCDate()),
    month: String(date.getUTCMonth() + 1),
    year: String(date.getUTCFullYear()),
  };
}

export function formatLongDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

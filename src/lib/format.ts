const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });
const gbpPence = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** £1,234 */
export function formatGBP(amount: number): string {
  return gbp.format(amount);
}

/** £36.50 */
export function formatGBPPence(amount: number): string {
  return gbpPence.format(amount);
}

/** Parse a user-entered money string such as "£9,500" into a number. */
export function parseMoney(input: string): number {
  return Number(input.replace(/[£,\s]/g, ""));
}

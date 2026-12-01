/**
 * Option lists for the quote form. Values are stable ids stored in the draft;
 * labels are what people see on the form, the review page and the results.
 */
export type Option<V extends string = string> = { value: V; label: string; hint?: string };

function opts<const V extends string>(list: readonly Option<V>[]) {
  return list;
}

export const makes = [
  "Audi", "BMW", "Citroën", "Fiat", "Ford", "Honda", "Hyundai", "Kia", "Mazda", "Mercedes-Benz",
  "MINI", "Nissan", "Peugeot", "Renault", "SEAT", "Skoda", "Tesla", "Toyota", "Vauxhall",
  "Volkswagen", "Volvo",
] as const;

export const fuelTypes = opts([
  { value: "petrol", label: "Petrol" },
  { value: "diesel", label: "Diesel" },
  { value: "hybrid", label: "Hybrid" },
  { value: "electric", label: "Electric" },
]);

export const usageTypes = opts([
  { value: "social", label: "Social only", hint: "Shopping, visiting friends, days out" },
  { value: "commuting", label: "Social and commuting", hint: "Also driving to a regular place of work" },
  { value: "business", label: "Business use", hint: "Also driving for work, for example to visit clients" },
]);

export const mileageBands = opts([
  { value: "5000", label: "Up to 5,000 miles" },
  { value: "8000", label: "5,001 to 8,000 miles" },
  { value: "12000", label: "8,001 to 12,000 miles" },
  { value: "20000", label: "More than 12,000 miles" },
]);

export const parkingTypes = opts([
  { value: "garage", label: "Locked garage" },
  { value: "driveway", label: "Private driveway" },
  { value: "street", label: "On the street" },
]);

export const licenceTypes = opts([
  { value: "full-uk", label: "Full UK licence" },
  { value: "provisional", label: "Provisional UK licence" },
  { value: "eu", label: "EU licence" },
  { value: "international", label: "Other international licence" },
]);

export const yearsLicensedOptions = opts([
  { value: "0", label: "Less than 1 year" },
  ...Array.from({ length: 9 }, (_, i) => ({
    value: String(i + 1),
    label: i === 0 ? "1 year" : `${i + 1} years`,
  })),
  { value: "10", label: "10 years or more" },
]);

export const claimsOptions = opts([
  { value: "0", label: "None" },
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3", label: "3 or more" },
]);

export const noClaimsOptions = opts([
  { value: "0", label: "None" },
  ...Array.from({ length: 8 }, (_, i) => ({
    value: String(i + 1),
    label: i === 0 ? "1 year" : `${i + 1} years`,
  })),
  { value: "9", label: "9 years or more" },
]);

export const voluntaryExcessOptions = opts([
  { value: "0", label: "£0" },
  { value: "100", label: "£100" },
  { value: "250", label: "£250" },
  { value: "500", label: "£500" },
  { value: "750", label: "£750" },
  { value: "1000", label: "£1,000" },
]);

export const paymentOptions = opts([
  { value: "annual", label: "Pay once a year", hint: "Usually the cheapest way to pay" },
  { value: "monthly", label: "Pay monthly", hint: "Spread the cost, usually with interest" },
]);

export const addOns = opts([
  { value: "breakdown", label: "Breakdown cover", hint: "Roadside assistance and recovery" },
  { value: "courtesyCar", label: "Guaranteed courtesy car", hint: "While yours is being repaired" },
  { value: "legal", label: "Motor legal expenses", hint: "Help recovering costs that weren’t your fault" },
  { value: "protectedNcd", label: "Protected no-claims discount", hint: "Keep your discount after a claim" },
]);

export type AddOnId = (typeof addOns)[number]["value"];

export const optionValues = <V extends string>(list: readonly Option<V>[]) =>
  list.map((o) => o.value) as [V, ...V[]];

export function labelFor(list: readonly Option[], value: string | undefined): string {
  return list.find((o) => o.value === value)?.label ?? "Not answered";
}

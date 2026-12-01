import { addDays, toDateParts, todayUtc } from "./dates";
import { formSteps, type QuoteDraft } from "./quote-store";

/**
 * A complete, valid set of answers, so portfolio reviewers can skip to the
 * review step. The start date is relative to today so it always passes.
 */
export function sampleDraft(): QuoteDraft {
  return {
    vehicle: {
      registration: "CV19 RLY",
      make: "Ford",
      model: "Fiesta 1.0 EcoBoost",
      year: "2019",
      fuel: "petrol",
      value: "9500",
      usage: "commuting",
      mileage: "8000",
      parking: "driveway",
    },
    driver: {
      firstName: "Alex",
      lastName: "Morgan",
      dateOfBirth: { day: "14", month: "6", year: "1990" },
      postcode: "BS1 4DJ",
      licenceType: "full-uk",
      yearsLicensed: "10",
      claims: "0",
      noClaimsYears: "6",
    },
    cover: {
      coverLevel: "comprehensive",
      startDate: toDateParts(addDays(todayUtc(), 1)),
      voluntaryExcess: "250",
      payment: "annual",
      addOns: ["breakdown"],
    },
    completed: [...formSteps],
  };
}

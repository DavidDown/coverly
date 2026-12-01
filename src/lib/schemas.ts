import { z } from "zod";
import { coverLevelIds } from "./cover";
import { addDays, parseDateParts, todayUtc, yearsBetween, type DateParts } from "./dates";
import {
  addOns,
  claimsOptions,
  fuelTypes,
  licenceTypes,
  makes,
  mileageBands,
  noClaimsOptions,
  optionValues,
  parkingTypes,
  paymentOptions,
  usageTypes,
  voluntaryExcessOptions,
  yearsLicensedOptions,
} from "./options";
import { normaliseRegistration } from "./vehicles";

/*
 * Every form value is stored as the string the user entered (or picked), so
 * drafts can be saved, restored and re-validated without lossy conversions.
 * The schemas validate those strings; `toQuoteProfile` in pricing.ts turns a
 * complete set of answers into typed numbers.
 *
 * Messages follow GOV.UK error message conventions: say what went wrong and
 * how to fix it, in plain language.
 */

const required = (message: string) => z.string().trim().min(1, message);

/** A string that must be one of a fixed list. Kept as z.string() so "" is a valid unanswered state. */
const oneOf = (values: readonly string[], message: string) =>
  z.string().refine((v) => values.includes(v), { message });

const MIN_DRIVER_AGE = 17;
const MAX_DRIVER_AGE = 99;
const MAX_START_DAYS = 30;

const dateParts = z.object({ day: z.string(), month: z.string(), year: z.string() });

/* ---------------------------------------------------------------- vehicle */

export const vehicleSchema = z.object({
  registration: z
    .string()
    .trim()
    .refine((v) => v === "" || /^[A-Z0-9]{2,7}$/.test(normaliseRegistration(v)), {
      message: "Enter a registration number in the correct format, like CV19 RLY",
    }),
  make: oneOf(makes, "Select the make of your car"),
  model: required("Enter the model of your car").max(40, "Model must be 40 characters or fewer"),
  year: required("Enter the year your car was made")
    .regex(/^\d{4}$/, "Year must include 4 numbers, like 2019")
    .superRefine((v, ctx) => {
      // Read the year at validation time, not module load, so it never goes stale.
      const currentYear = new Date().getFullYear();
      if (Number(v) < 1980 || Number(v) > currentYear) {
        ctx.addIssue({ code: "custom", message: `Year must be between 1980 and ${currentYear}` });
      }
    }),
  fuel: oneOf(optionValues(fuelTypes), "Select the fuel type"),
  value: required("Enter the estimated value of your car")
    .refine((v) => /^\d+$/.test(v.replace(/[£,\s]/g, "")), {
      message: "Estimated value must be a whole number of pounds, like 8500",
    })
    .refine(
      (v) => {
        const n = Number(v.replace(/[£,\s]/g, ""));
        return n >= 500 && n <= 250_000;
      },
      { message: "Estimated value must be between £500 and £250,000" },
    ),
  usage: oneOf(optionValues(usageTypes), "Select how you use your car"),
  mileage: oneOf(optionValues(mileageBands), "Select your estimated annual mileage"),
  parking: oneOf(optionValues(parkingTypes), "Select where your car is kept overnight"),
});

export type VehicleValues = z.infer<typeof vehicleSchema>;

export const emptyVehicle: VehicleValues = {
  registration: "",
  make: "",
  model: "",
  year: "",
  fuel: "",
  value: "",
  usage: "",
  mileage: "",
  parking: "",
};

/* ----------------------------------------------------------------- driver */

const nameField = (label: string) =>
  required(`Enter your ${label}`)
    .max(50, `${label.charAt(0).toUpperCase() + label.slice(1)} must be 50 characters or fewer`)
    .regex(/^[\p{L}][\p{L}'’ .-]*$/u, {
      message: `${label.charAt(0).toUpperCase() + label.slice(1)} must only include letters, spaces, hyphens and apostrophes`,
    });

/** Age today for a valid date of birth, or null. */
export function driverAge(dob: DateParts, today = todayUtc()): number | null {
  const parsed = parseDateParts(dob, "date of birth");
  return parsed.ok ? yearsBetween(parsed.date, today) : null;
}

export const driverSchema = z
  .object({
    firstName: nameField("first name"),
    lastName: nameField("last name"),
    dateOfBirth: dateParts.superRefine((value, ctx) => {
      const parsed = parseDateParts(value, "your date of birth");
      if (!parsed.ok) {
        ctx.addIssue({ code: "custom", message: parsed.message });
        return;
      }
      const today = todayUtc();
      if (parsed.date > today) {
        ctx.addIssue({ code: "custom", message: "Date of birth must be in the past" });
        return;
      }
      const age = yearsBetween(parsed.date, today);
      if (age < MIN_DRIVER_AGE) {
        ctx.addIssue({ code: "custom", message: `You must be ${MIN_DRIVER_AGE} or older to get a quote` });
      } else if (age > MAX_DRIVER_AGE) {
        ctx.addIssue({
          code: "custom",
          message: `Enter a date of birth for someone aged ${MAX_DRIVER_AGE} or younger`,
        });
      }
    }),
    postcode: required("Enter your postcode").regex(/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i, {
      message: "Enter a real postcode, like SW1A 1AA",
    }),
    licenceType: oneOf(optionValues(licenceTypes), "Select the type of driving licence you hold"),
    yearsLicensed: oneOf(optionValues(yearsLicensedOptions), "Select how long you’ve held your licence"),
    claims: oneOf(optionValues(claimsOptions), "Select how many claims you’ve made in the last 5 years"),
    noClaimsYears: oneOf(optionValues(noClaimsOptions), "Select your years of no-claims discount"),
  })
  // Cross-field rules. Zod runs these only once every field above is valid.
  .superRefine((v, ctx) => {
    const age = driverAge(v.dateOfBirth);
    if (age === null) return;
    const maxYears = Math.max(0, age - MIN_DRIVER_AGE);
    const licensed = Number(v.yearsLicensed);
    if (licensed > maxYears) {
      ctx.addIssue({
        code: "custom",
        path: ["yearsLicensed"],
        message:
          maxYears === 0
            ? "At your age you can only have held a licence for less than 1 year"
            : `At your age you can only have held a licence for up to ${maxYears} ${maxYears === 1 ? "year" : "years"}`,
      });
    }
    if (Number(v.noClaimsYears) > licensed) {
      ctx.addIssue({
        code: "custom",
        path: ["noClaimsYears"],
        message: "Years of no-claims discount can’t be more than the years you’ve held a licence",
      });
    }
  });

export type DriverValues = z.infer<typeof driverSchema>;

export const emptyDriver: DriverValues = {
  firstName: "",
  lastName: "",
  dateOfBirth: { day: "", month: "", year: "" },
  postcode: "",
  licenceType: "",
  yearsLicensed: "",
  claims: "",
  noClaimsYears: "",
};

/* ------------------------------------------------------------------ cover */

export const coverSchema = z.object({
  coverLevel: oneOf(coverLevelIds, "Select the level of cover you want"),
  startDate: dateParts.superRefine((value, ctx) => {
    const parsed = parseDateParts(value, "the date you want cover to start");
    if (!parsed.ok) {
      ctx.addIssue({ code: "custom", message: parsed.message });
      return;
    }
    const today = todayUtc();
    if (parsed.date < today) {
      ctx.addIssue({ code: "custom", message: "Cover start date must be today or in the future" });
    } else if (parsed.date > addDays(today, MAX_START_DAYS)) {
      ctx.addIssue({
        code: "custom",
        message: `Cover start date must be within the next ${MAX_START_DAYS} days`,
      });
    }
  }),
  voluntaryExcess: oneOf(optionValues(voluntaryExcessOptions), "Select a voluntary excess"),
  payment: oneOf(optionValues(paymentOptions), "Select how you want to pay"),
  addOns: z.array(z.string()).refine((list) => list.every((v) => (optionValues(addOns) as readonly string[]).includes(v)), {
    message: "Select only the extras listed",
  }),
});

export type CoverValues = z.infer<typeof coverSchema>;

export const emptyCover: CoverValues = {
  coverLevel: "",
  startDate: { day: "", month: "", year: "" },
  voluntaryExcess: "",
  payment: "",
  addOns: [],
};

/* ----------------------------------------------------------------- review */

export const reviewSchema = z.object({
  confirm: z.boolean().refine((v) => v, {
    message: "Confirm that your answers are correct",
  }),
});

export type ReviewValues = z.infer<typeof reviewSchema>;

export const stepSchemas = {
  vehicle: vehicleSchema,
  driver: driverSchema,
  cover: coverSchema,
} as const;

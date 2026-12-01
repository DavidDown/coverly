import { describe, expect, it } from "vitest";
import { sampleDraft } from "@/lib/sample-answers";
import {
  coverSchema,
  driverSchema,
  emptyCover,
  emptyDriver,
  emptyVehicle,
  reviewSchema,
  vehicleSchema,
  type CoverValues,
  type DriverValues,
  type VehicleValues,
} from "@/lib/schemas";
import { withFixedClock } from "./clock";

withFixedClock(); // 1 December 2026

/** First error message per field path, as the form shows them. */
function errorsOf(result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) {
  const out: Record<string, string> = {};
  for (const issue of result.error?.issues ?? []) {
    const key = issue.path.join(".");
    out[key] ??= issue.message;
  }
  return out;
}

const sample = () => sampleDraft();

describe("sample answers", () => {
  it("pass every step's schema (start date is relative to today)", () => {
    const d = sample();
    expect(vehicleSchema.safeParse(d.vehicle).success).toBe(true);
    expect(driverSchema.safeParse(d.driver).success).toBe(true);
    expect(coverSchema.safeParse(d.cover).success).toBe(true);
  });
});

describe("vehicleSchema", () => {
  const valid = (): VehicleValues => sample().vehicle;

  it("reports a message for every required field when empty", () => {
    expect(errorsOf(vehicleSchema.safeParse(emptyVehicle))).toEqual({
      make: "Select the make of your car",
      model: "Enter the model of your car",
      year: "Enter the year your car was made",
      fuel: "Select the fuel type",
      value: "Enter the estimated value of your car",
      usage: "Select how you use your car",
      mileage: "Select your estimated annual mileage",
      parking: "Select where your car is kept overnight",
    });
  });

  it("treats the registration as optional but checks its format", () => {
    expect(vehicleSchema.safeParse({ ...valid(), registration: "" }).success).toBe(true);
    expect(vehicleSchema.safeParse({ ...valid(), registration: "cv19 rly" }).success).toBe(true);
    expect(errorsOf(vehicleSchema.safeParse({ ...valid(), registration: "CV19-RLY!" })).registration).toBe(
      "Enter a registration number in the correct format, like CV19 RLY",
    );
  });

  it("accepts a value typed with £ and commas, within bounds", () => {
    expect(vehicleSchema.safeParse({ ...valid(), value: "£12,500" }).success).toBe(true);
    expect(errorsOf(vehicleSchema.safeParse({ ...valid(), value: "12.5k" })).value).toBe(
      "Estimated value must be a whole number of pounds, like 8500",
    );
    expect(errorsOf(vehicleSchema.safeParse({ ...valid(), value: "400" })).value).toBe(
      "Estimated value must be between £500 and £250,000",
    );
  });

  it("limits the year of manufacture to 1980 to this year", () => {
    expect(vehicleSchema.safeParse({ ...valid(), year: "2026" }).success).toBe(true);
    expect(errorsOf(vehicleSchema.safeParse({ ...valid(), year: "2027" })).year).toBe("Year must be between 1980 and 2026");
    expect(errorsOf(vehicleSchema.safeParse({ ...valid(), year: "19" })).year).toBe("Year must include 4 numbers, like 2019");
  });

  it("rejects values outside the option lists", () => {
    expect(errorsOf(vehicleSchema.safeParse({ ...valid(), fuel: "steam" })).fuel).toBe("Select the fuel type");
  });
});

describe("driverSchema", () => {
  const valid = (): DriverValues => sample().driver;
  const dob = (day: string, month: string, year: string) => ({ ...valid(), dateOfBirth: { day, month, year } });

  it("reports a message for every required field when empty", () => {
    expect(errorsOf(driverSchema.safeParse(emptyDriver))).toEqual({
      firstName: "Enter your first name",
      lastName: "Enter your last name",
      dateOfBirth: "Enter your date of birth",
      postcode: "Enter your postcode",
      licenceType: "Select the type of driving licence you hold",
      yearsLicensed: "Select how long you’ve held your licence",
      claims: "Select how many claims you’ve made in the last 5 years",
      noClaimsYears: "Select your years of no-claims discount",
    });
  });

  it("accepts names with typographic or straight apostrophes and hyphens", () => {
    for (const lastName of ["O’Neill", "O'Neill", "Smith-Jones", "Núñez"]) {
      expect(driverSchema.safeParse({ ...valid(), lastName }).success, lastName).toBe(true);
    }
    expect(errorsOf(driverSchema.safeParse({ ...valid(), lastName: "R2-D2" })).lastName).toBe(
      "Last name must only include letters, spaces, hyphens and apostrophes",
    );
  });

  it("requires the driver to be 17 to 99", () => {
    // 1 Dec 2026: born 2 Dec 2009 is 16, born 1 Dec 2009 is 17.
    expect(errorsOf(driverSchema.safeParse(dob("2", "12", "2009"))).dateOfBirth).toBe("You must be 17 or older to get a quote");
    expect(driverSchema.safeParse({ ...dob("1", "12", "2009"), yearsLicensed: "0", noClaimsYears: "0" }).success).toBe(true);
    expect(errorsOf(driverSchema.safeParse(dob("1", "1", "1920"))).dateOfBirth).toBe(
      "Enter a date of birth for someone aged 99 or younger",
    );
    expect(errorsOf(driverSchema.safeParse(dob("1", "1", "2030"))).dateOfBirth).toBe("Date of birth must be in the past");
  });

  it("checks UK postcode format", () => {
    for (const postcode of ["SW1A 1AA", "bs1 4dj", "M1 1AE", "B338TH"]) {
      expect(driverSchema.safeParse({ ...valid(), postcode }).success, postcode).toBe(true);
    }
    expect(errorsOf(driverSchema.safeParse({ ...valid(), postcode: "12345" })).postcode).toBe(
      "Enter a real postcode, like SW1A 1AA",
    );
  });

  it("limits years licensed by age (cross-field)", () => {
    // Age 21 on 1 Dec 2026, so at most 4 years licensed.
    const young = { ...dob("1", "6", "2005"), yearsLicensed: "10", noClaimsYears: "0" };
    expect(errorsOf(driverSchema.safeParse(young))).toEqual({
      yearsLicensed: "At your age you can only have held a licence for up to 4 years",
    });
    expect(driverSchema.safeParse({ ...young, yearsLicensed: "4" }).success).toBe(true);
  });

  it("uses 'less than 1 year' wording for a 17-year-old", () => {
    const seventeen = { ...dob("1", "1", "2009"), yearsLicensed: "1", noClaimsYears: "0" };
    expect(errorsOf(driverSchema.safeParse(seventeen)).yearsLicensed).toBe(
      "At your age you can only have held a licence for less than 1 year",
    );
  });

  it("limits no-claims years to years licensed (cross-field)", () => {
    expect(errorsOf(driverSchema.safeParse({ ...valid(), yearsLicensed: "3", noClaimsYears: "5" }))).toEqual({
      noClaimsYears: "Years of no-claims discount can’t be more than the years you’ve held a licence",
    });
  });

  it("only runs cross-field rules once the fields themselves are valid", () => {
    const errors = errorsOf(driverSchema.safeParse({ ...valid(), postcode: "", yearsLicensed: "10", noClaimsYears: "9" }));
    expect(errors).toEqual({ postcode: "Enter your postcode" });
  });
});

describe("coverSchema", () => {
  const valid = (): CoverValues => sample().cover;
  const start = (day: string, month: string, year: string) => ({ ...valid(), startDate: { day, month, year } });

  it("reports a message for every required field when empty", () => {
    expect(errorsOf(coverSchema.safeParse(emptyCover))).toEqual({
      coverLevel: "Select the level of cover you want",
      startDate: "Enter the date you want cover to start",
      voluntaryExcess: "Select a voluntary excess",
      payment: "Select how you want to pay",
    });
  });

  it("allows a start date from today up to 30 days ahead", () => {
    expect(coverSchema.safeParse(start("1", "12", "2026")).success).toBe(true);
    expect(coverSchema.safeParse(start("31", "12", "2026")).success).toBe(true);
    expect(errorsOf(coverSchema.safeParse(start("30", "11", "2026"))).startDate).toBe(
      "Cover start date must be today or in the future",
    );
    expect(errorsOf(coverSchema.safeParse(start("1", "1", "2027"))).startDate).toBe(
      "Cover start date must be within the next 30 days",
    );
  });

  it("accepts no extras, and rejects unknown ones", () => {
    expect(coverSchema.safeParse({ ...valid(), addOns: [] }).success).toBe(true);
    expect(errorsOf(coverSchema.safeParse({ ...valid(), addOns: ["jetpack"] })).addOns).toBe("Select only the extras listed");
  });
});

describe("reviewSchema", () => {
  it("requires the declaration to be ticked", () => {
    expect(errorsOf(reviewSchema.safeParse({ confirm: false })).confirm).toBe("Confirm that your answers are correct");
    expect(reviewSchema.safeParse({ confirm: true }).success).toBe(true);
  });
});

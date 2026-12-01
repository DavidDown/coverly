/**
 * Mock vehicle lookup. A real site would call a DVLA-backed API; here a few
 * made-up registrations resolve to vehicles so the lookup can be demonstrated.
 */
export type VehicleLookup = {
  make: string;
  model: string;
  year: string;
  fuel: "petrol" | "diesel" | "hybrid" | "electric";
  value: string;
};

const mockVehicles: Record<string, VehicleLookup> = {
  CV19RLY: { make: "Ford", model: "Fiesta 1.0 EcoBoost", year: "2019", fuel: "petrol", value: "9500" },
  LB21KTA: { make: "Tesla", model: "Model 3 Long Range", year: "2021", fuel: "electric", value: "26000" },
  YD68HNP: { make: "Volkswagen", model: "Golf 2.0 TDI", year: "2018", fuel: "diesel", value: "11000" },
  MA70VXE: { make: "Toyota", model: "Yaris 1.5 Hybrid", year: "2020", fuel: "hybrid", value: "13500" },
  BT23OZW: { make: "Kia", model: "Niro EV", year: "2023", fuel: "electric", value: "24000" },
};

export const exampleRegistrations = ["CV19 RLY", "LB21 KTA", "YD68 HNP"] as const;

export function normaliseRegistration(input: string): string {
  return input.replace(/\s+/g, "").toUpperCase();
}

export function lookupVehicle(registration: string): VehicleLookup | null {
  return mockVehicles[normaliseRegistration(registration)] ?? null;
}

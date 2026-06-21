/**
 * Emissions calculation engine.
 *
 * Converts logged activities into estimated CO2e (carbon dioxide equivalent,
 * in kilograms). Emission factors are kept in one place, versioned, and
 * sourced from publicly citable datasets so every number a user sees can be
 * traced back to its origin.
 *
 * Sources (illustrative, representative of publicly available factors):
 * - Transport: UK DEFRA Greenhouse Gas Conversion Factors
 * - Diet: Poore & Nemecek (2018), Science — per-meal estimates by diet type
 * - Home energy: EPA eGRID average US grid intensity (kg CO2e per kWh)
 * - Goods/shopping: EPA Waste Reduction Model (WARM), category averages
 *
 * This module is intentionally framework-free (no Next.js / React / DB
 * imports) so it can be unit tested in isolation and audited independently
 * of the rest of the app.
 */

export const EMISSION_FACTORS_VERSION = "2026.1";

/**
 * Social cost of carbon, in INR per kg CO2e.
 *
 * Used to translate an abstract CO2e number into a rupee figure that's
 * intuitively meaningful, so a user can see "this trip cost ₹4.30 in
 * carbon damage" alongside "0.86 kg CO2e".
 *
 * Reference point: ~₹2,500 per tonne CO2e (≈ $30/tonne USD), broadly in
 * line with World Bank carbon pricing dashboard figures and the range
 * discussed for India's emerging Carbon Credit Trading Scheme (CCTS)
 * floor price. This is a planning estimate, not an official government
 * figure — kept as a single named constant so it is easy to audit,
 * cite, or replace if a more authoritative India-specific number
 * becomes available.
 */
export const SOCIAL_COST_OF_CARBON_INR_PER_KG = 2.5;

/** Converts a kg CO2e amount into its INR social-cost equivalent. */
export function toInr(co2eKg: number): number {
  return Math.round(co2eKg * SOCIAL_COST_OF_CARBON_INR_PER_KG * 100) / 100;
}

export type ActivityCategory = "transport" | "food" | "energy" | "shopping";

export type TransportMode =
  | "car_petrol"
  | "car_diesel"
  | "car_electric"
  | "bus"
  | "train"
  | "bike"
  | "walk"
  | "flight_short_haul"
  | "flight_long_haul";

export type FoodType =
  | "beef_meal"
  | "lamb_meal"
  | "pork_meal"
  | "chicken_meal"
  | "fish_meal"
  | "vegetarian_meal"
  | "vegan_meal";

export type ShoppingCategory =
  | "clothing"
  | "electronics"
  | "furniture"
  | "general_goods";

/** kg CO2e per passenger-km, by transport mode. */
export const TRANSPORT_FACTORS: Record<TransportMode, number> = {
  car_petrol: 0.171,
  car_diesel: 0.168,
  car_electric: 0.053,
  bus: 0.105,
  train: 0.041,
  bike: 0,
  walk: 0,
  flight_short_haul: 0.151,
  flight_long_haul: 0.195
};

/** kg CO2e per meal, by diet type (production + supply chain average). */
export const FOOD_FACTORS: Record<FoodType, number> = {
  beef_meal: 6.61,
  lamb_meal: 5.25,
  pork_meal: 2.27,
  chicken_meal: 1.57,
  fish_meal: 1.85,
  vegetarian_meal: 0.84,
  vegan_meal: 0.55
};

/** kg CO2e per kWh, average grid intensity. */
export const ENERGY_FACTOR_PER_KWH = 0.42;

/**
 * kg CO2e per rupee spent (INR), by shopping category.
 *
 * Derived from EPA WARM USD-per-category factors, converted to an
 * INR basis (rough USD→INR purchasing-power scaling, ~83x nominal rate
 * adjusted down for relative price levels) so a ₹2,000 clothing purchase
 * lands in a believable range rather than the unscaled USD figure.
 * This is a planning-grade estimate for relative comparison between
 * categories, not an audited national figure.
 */
export const SHOPPING_FACTORS: Record<ShoppingCategory, number> = {
  clothing: 0.018,
  electronics: 0.026,
  furniture: 0.014,
  general_goods: 0.011
};

export interface TransportActivityInput {
  category: "transport";
  mode: TransportMode;
  distanceKm: number;
}

export interface FoodActivityInput {
  category: "food";
  foodType: FoodType;
  meals: number;
}

export interface EnergyActivityInput {
  category: "energy";
  kwh: number;
}

export interface ShoppingActivityInput {
  category: "shopping";
  shoppingCategory: ShoppingCategory;
  amountSpent: number;
}

export type ActivityInput =
  | TransportActivityInput
  | FoodActivityInput
  | EnergyActivityInput
  | ShoppingActivityInput;

export class InvalidActivityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidActivityError";
  }
}

function assertNonNegativeFinite(value: number, fieldName: string): void {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new InvalidActivityError(`${fieldName} must be a finite number`);
  }
  if (value < 0) {
    throw new InvalidActivityError(`${fieldName} cannot be negative`);
  }
}

/**
 * Calculates estimated CO2e (kg) for a single activity.
 * Throws InvalidActivityError for malformed input rather than silently
 * returning 0 or NaN, so calculation errors surface immediately.
 */
export function calculateEmissions(activity: ActivityInput): number {
  switch (activity.category) {
    case "transport": {
      assertNonNegativeFinite(activity.distanceKm, "distanceKm");
      const factor = TRANSPORT_FACTORS[activity.mode];
      if (factor === undefined) {
        throw new InvalidActivityError(`Unknown transport mode: ${activity.mode}`);
      }
      return round2(activity.distanceKm * factor);
    }
    case "food": {
      assertNonNegativeFinite(activity.meals, "meals");
      const factor = FOOD_FACTORS[activity.foodType];
      if (factor === undefined) {
        throw new InvalidActivityError(`Unknown food type: ${activity.foodType}`);
      }
      return round2(activity.meals * factor);
    }
    case "energy": {
      assertNonNegativeFinite(activity.kwh, "kwh");
      return round2(activity.kwh * ENERGY_FACTOR_PER_KWH);
    }
    case "shopping": {
      assertNonNegativeFinite(activity.amountSpent, "amountSpent");
      const factor = SHOPPING_FACTORS[activity.shoppingCategory];
      if (factor === undefined) {
        throw new InvalidActivityError(
          `Unknown shopping category: ${activity.shoppingCategory}`
        );
      }
      return round2(activity.amountSpent * factor);
    }
    default: {
      const exhaustiveCheck: never = activity;
      throw new InvalidActivityError(
        `Unknown activity category: ${JSON.stringify(exhaustiveCheck)}`
      );
    }
  }
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Computes a personalized weekly carbon budget (kg CO2e) from onboarding
 * answers. Baseline is a national-average-derived starting point, adjusted
 * by household size and commute pattern. This is intentionally a simple,
 * transparent linear model rather than a black box, so the result is
 * explainable to the user.
 */
export interface BudgetInputs {
  householdSize: number;
  primaryCommute: TransportMode;
  weeklyCommuteDistanceKm: number;
  dietType: "high_meat" | "moderate_meat" | "vegetarian" | "vegan";
}

const DIET_WEEKLY_BASELINE: Record<BudgetInputs["dietType"], number> = {
  high_meat: 46,
  moderate_meat: 33,
  vegetarian: 20,
  vegan: 13
};

export function calculateWeeklyBudget(inputs: BudgetInputs): number {
  if (inputs.householdSize < 1) {
    throw new InvalidActivityError("householdSize must be at least 1");
  }
  const commuteFactor = TRANSPORT_FACTORS[inputs.primaryCommute];
  if (commuteFactor === undefined) {
    throw new InvalidActivityError(`Unknown commute mode: ${inputs.primaryCommute}`);
  }

  const commuteEmissions = inputs.weeklyCommuteDistanceKm * commuteFactor;
  const dietEmissions = DIET_WEEKLY_BASELINE[inputs.dietType];
  const homeEnergyShare = 70 / Math.sqrt(inputs.householdSize); // economies of scale

  const total = commuteEmissions + dietEmissions + homeEnergyShare;
  return round2(total);
}
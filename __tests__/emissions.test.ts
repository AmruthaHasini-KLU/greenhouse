import {
  calculateEmissions,
  calculateWeeklyBudget,
  InvalidActivityError,
  TRANSPORT_FACTORS,
  FOOD_FACTORS,
  ENERGY_FACTOR_PER_KWH,
  SHOPPING_FACTORS
} from "@/lib/emissions";

describe("calculateEmissions — transport", () => {
  it("calculates emissions for a petrol car trip", () => {
    const result = calculateEmissions({ category: "transport", mode: "car_petrol", distanceKm: 10 });
    expect(result).toBeCloseTo(10 * TRANSPORT_FACTORS.car_petrol, 5);
  });

  it("returns zero emissions for walking", () => {
    const result = calculateEmissions({ category: "transport", mode: "walk", distanceKm: 20 });
    expect(result).toBe(0);
  });

  it("returns zero emissions for biking", () => {
    const result = calculateEmissions({ category: "transport", mode: "bike", distanceKm: 15 });
    expect(result).toBe(0);
  });

  it("handles zero distance", () => {
    const result = calculateEmissions({ category: "transport", mode: "car_petrol", distanceKm: 0 });
    expect(result).toBe(0);
  });

  it("rejects negative distance", () => {
    expect(() =>
      calculateEmissions({ category: "transport", mode: "car_petrol", distanceKm: -5 })
    ).toThrow(InvalidActivityError);
  });

  it("rejects NaN distance", () => {
    expect(() =>
      calculateEmissions({ category: "transport", mode: "car_petrol", distanceKm: NaN })
    ).toThrow(InvalidActivityError);
  });

  it("rejects an unknown transport mode", () => {
    expect(() =>
      // @ts-expect-error — intentionally invalid input to test runtime validation
      calculateEmissions({ category: "transport", mode: "teleporter", distanceKm: 5 })
    ).toThrow(InvalidActivityError);
  });

  it("electric car emits less than petrol car for the same distance", () => {
    const electric = calculateEmissions({ category: "transport", mode: "car_electric", distanceKm: 100 });
    const petrol = calculateEmissions({ category: "transport", mode: "car_petrol", distanceKm: 100 });
    expect(electric).toBeLessThan(petrol);
  });
});

describe("calculateEmissions — food", () => {
  it("calculates emissions for beef meals", () => {
    const result = calculateEmissions({ category: "food", foodType: "beef_meal", meals: 2 });
    expect(result).toBeCloseTo(2 * FOOD_FACTORS.beef_meal, 5);
  });

  it("vegan meal emits less than beef meal", () => {
    const vegan = calculateEmissions({ category: "food", foodType: "vegan_meal", meals: 1 });
    const beef = calculateEmissions({ category: "food", foodType: "beef_meal", meals: 1 });
    expect(vegan).toBeLessThan(beef);
  });

  it("rejects negative meal count", () => {
    expect(() => calculateEmissions({ category: "food", foodType: "beef_meal", meals: -1 })).toThrow(
      InvalidActivityError
    );
  });
});

describe("calculateEmissions — energy", () => {
  it("calculates emissions proportional to kWh", () => {
    const result = calculateEmissions({ category: "energy", kwh: 10 });
    expect(result).toBeCloseTo(10 * ENERGY_FACTOR_PER_KWH, 5);
  });

  it("rejects negative kWh", () => {
    expect(() => calculateEmissions({ category: "energy", kwh: -1 })).toThrow(InvalidActivityError);
  });
});

describe("calculateEmissions — shopping", () => {
  it("calculates emissions proportional to amount spent", () => {
    const result = calculateEmissions({ category: "shopping", shoppingCategory: "electronics", amountSpent: 100 });
    expect(result).toBeCloseTo(100 * SHOPPING_FACTORS.electronics, 5);
  });

  it("rejects negative amount spent", () => {
    expect(() =>
      calculateEmissions({ category: "shopping", shoppingCategory: "clothing", amountSpent: -10 })
    ).toThrow(InvalidActivityError);
  });
});

describe("calculateWeeklyBudget", () => {
  it("produces a positive budget for typical inputs", () => {
    const budget = calculateWeeklyBudget({
      householdSize: 2,
      primaryCommute: "car_petrol",
      weeklyCommuteDistanceKm: 100,
      dietType: "moderate_meat"
    });
    expect(budget).toBeGreaterThan(0);
  });

  it("vegan diet produces a lower budget than high-meat diet, all else equal", () => {
    const base = {
      householdSize: 1,
      primaryCommute: "car_petrol" as const,
      weeklyCommuteDistanceKm: 50
    };
    const vegan = calculateWeeklyBudget({ ...base, dietType: "vegan" });
    const highMeat = calculateWeeklyBudget({ ...base, dietType: "high_meat" });
    expect(vegan).toBeLessThan(highMeat);
  });

  it("larger households get a lower per-person home energy share, reducing total less than linearly", () => {
    const solo = calculateWeeklyBudget({
      householdSize: 1,
      primaryCommute: "walk",
      weeklyCommuteDistanceKm: 0,
      dietType: "vegan"
    });
    const family = calculateWeeklyBudget({
      householdSize: 4,
      primaryCommute: "walk",
      weeklyCommuteDistanceKm: 0,
      dietType: "vegan"
    });
    expect(family).toBeLessThan(solo);
  });

  it("rejects household size below 1", () => {
    expect(() =>
      calculateWeeklyBudget({
        householdSize: 0,
        primaryCommute: "car_petrol",
        weeklyCommuteDistanceKm: 10,
        dietType: "vegan"
      })
    ).toThrow(InvalidActivityError);
  });
});

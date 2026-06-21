import { rankSuggestions, SUGGESTION_CATALOG } from "@/lib/recommendations";

describe("rankSuggestions", () => {
  it("returns the requested number of suggestions", () => {
    const result = rankSuggestions({ transport: 10, food: 5, energy: 2, shopping: 1 }, 3);
    expect(result).toHaveLength(3);
  });

  it("never returns more suggestions than exist in the catalog", () => {
    const result = rankSuggestions({ transport: 1, food: 1, energy: 1, shopping: 1 }, 100);
    expect(result.length).toBeLessThanOrEqual(SUGGESTION_CATALOG.length);
  });

  it("ranks results in descending priority order", () => {
    const result = rankSuggestions({ transport: 20, food: 5, energy: 2, shopping: 1 }, 5);
    for (let i = 1; i < result.length; i++) {
      expect(result[i - 1].priorityScore).toBeGreaterThanOrEqual(result[i].priorityScore);
    }
  });

  it("weights priority score upward as a category's footprint share grows", () => {
    const transportHeavy = rankSuggestions({ transport: 100, food: 1, energy: 1, shopping: 1 }, SUGGESTION_CATALOG.length);
    const balanced = rankSuggestions({ transport: 25, food: 25, energy: 25, shopping: 25 }, SUGGESTION_CATALOG.length);

    const carpoolHeavy = transportHeavy.find((s) => s.id === "carpool")!;
    const carpoolBalanced = balanced.find((s) => s.id === "carpool")!;

    expect(carpoolHeavy.priorityScore).toBeGreaterThan(carpoolBalanced.priorityScore);
  });

  it("falls back to sensible suggestions for a brand-new user with no logged activity", () => {
    const result = rankSuggestions({ transport: 0, food: 0, energy: 0, shopping: 0 }, 3);
    expect(result).toHaveLength(3);
    result.forEach((s) => expect(s.priorityScore).toBeGreaterThan(0));
  });

  it("every suggestion includes a positive estimated saving", () => {
    const result = rankSuggestions({ transport: 5, food: 5, energy: 5, shopping: 5 }, SUGGESTION_CATALOG.length);
    result.forEach((s) => expect(s.estimatedSavingKg).toBeGreaterThan(0));
  });
});

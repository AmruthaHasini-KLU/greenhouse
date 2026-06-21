/**
 * Recommendation engine.
 *
 * Given a user's recent footprint composition (kg CO2e by category) and a
 * fixed catalog of candidate actions, ranks suggestions by estimated impact
 * (kg CO2e saved per use) weighted toward categories where the user's
 * footprint is actually concentrated. This directly addresses the
 * "misallocated effort" problem: a user whose footprint is dominated by
 * transport sees transport suggestions ranked first, not generic tips.
 */

import { ActivityCategory } from "./emissions";

export interface SuggestionTemplate {
  id: string;
  category: ActivityCategory;
  title: string;
  description: string;
  /** Estimated kg CO2e saved per single use, relative to a typical baseline action. */
  estimatedSavingKg: number;
  /** Rough effort score, 1 (trivial) to 5 (major lifestyle change). Used to break ties. */
  effort: number;
}

export const SUGGESTION_CATALOG: SuggestionTemplate[] = [
  {
    id: "bike-commute",
    category: "transport",
    title: "Bike or walk a short trip instead of driving",
    description: "Swap a car trip under 5 km for biking or walking.",
    estimatedSavingKg: 0.85,
    effort: 2
  },
  {
    id: "public-transit",
    category: "transport",
    title: "Take public transit instead of driving",
    description: "Swap a car commute for bus or train.",
    estimatedSavingKg: 1.3,
    effort: 2
  },
  {
    id: "carpool",
    category: "transport",
    title: "Carpool for your next commute",
    description: "Share a ride instead of driving alone.",
    estimatedSavingKg: 0.9,
    effort: 1
  },
  {
    id: "plant-based-dinner",
    category: "food",
    title: "Swap dinner to a plant-based meal",
    description: "Replace a beef meal with a vegetarian or vegan one.",
    estimatedSavingKg: 5.77,
    effort: 1
  },
  {
    id: "chicken-over-beef",
    category: "food",
    title: "Choose chicken or fish over red meat",
    description: "Swap a beef or lamb meal for chicken or fish.",
    estimatedSavingKg: 4.5,
    effort: 1
  },
  {
    id: "reduce-food-waste",
    category: "food",
    title: "Plan meals to cut food waste",
    description: "Reduce spoiled groceries by planning portions ahead.",
    estimatedSavingKg: 1.2,
    effort: 2
  },
  {
    id: "lower-thermostat",
    category: "energy",
    title: "Lower the thermostat by 2 degrees",
    description: "Small heating adjustment, applied overnight.",
    estimatedSavingKg: 1.2,
    effort: 1
  },
  {
    id: "unplug-standby",
    category: "energy",
    title: "Unplug devices left on standby",
    description: "Cut phantom power draw from idle electronics.",
    estimatedSavingKg: 0.3,
    effort: 1
  },
  {
    id: "led-bulbs",
    category: "energy",
    title: "Switch to LED bulbs",
    description: "Replace incandescent or CFL bulbs with LEDs.",
    estimatedSavingKg: 0.4,
    effort: 2
  },
  {
    id: "buy-less-clothing",
    category: "shopping",
    title: "Buy one fewer fast-fashion item this week",
    description: "Skip an impulse clothing purchase.",
    estimatedSavingKg: 4.0,
    effort: 3
  },
  {
    id: "repair-not-replace",
    category: "shopping",
    title: "Repair an item instead of replacing it",
    description: "Extend the life of something you already own.",
    estimatedSavingKg: 3.0,
    effort: 3
  }
];

export interface FootprintComposition {
  transport: number;
  food: number;
  energy: number;
  shopping: number;
}

export interface RankedSuggestion extends SuggestionTemplate {
  /** Relative priority score; higher means show first. */
  priorityScore: number;
}

/**
 * Ranks the suggestion catalog for a given user footprint composition.
 *
 * Score = estimatedSavingKg * categoryShare / effort
 * - categoryShare weights toward categories that dominate the user's
 *   footprint, so the highest-leverage category surfaces first.
 * - Dividing by effort breaks ties in favor of easier actions when impact
 *   is similar (impact-per-effort, not impact alone).
 */
export function rankSuggestions(
  composition: FootprintComposition,
  limit = 3
): RankedSuggestion[] {
  const total =
    composition.transport + composition.food + composition.energy + composition.shopping;

  // Avoid division by zero for brand-new users with no logged activity yet:
  // fall back to equal weighting so suggestions still display sensibly.
  const shareOf = (value: number): number => (total > 0 ? value / total : 0.25);

  const categoryShares: Record<ActivityCategory, number> = {
    transport: shareOf(composition.transport),
    food: shareOf(composition.food),
    energy: shareOf(composition.energy),
    shopping: shareOf(composition.shopping)
  };

  const ranked = SUGGESTION_CATALOG.map((suggestion) => {
    const share = categoryShares[suggestion.category];
    const priorityScore =
      Math.round(((suggestion.estimatedSavingKg * (0.4 + share)) / suggestion.effort) * 1000) /
      1000;
    return { ...suggestion, priorityScore };
  });

  ranked.sort((a, b) => b.priorityScore - a.priorityScore);

  return ranked.slice(0, limit);
}

"use client";

import { useState, FormEvent } from "react";

const TRANSPORT_MODES = [
  { value: "car_petrol", label: "Petrol car" },
  { value: "car_diesel", label: "Diesel car" },
  { value: "car_electric", label: "Electric car" },
  { value: "bus", label: "Bus" },
  { value: "train", label: "Train" },
  { value: "bike", label: "Bike" },
  { value: "walk", label: "Walk" },
  { value: "flight_short_haul", label: "Short-haul flight" },
  { value: "flight_long_haul", label: "Long-haul flight" }
];

const FOOD_TYPES = [
  { value: "beef_meal", label: "Beef" },
  { value: "lamb_meal", label: "Lamb" },
  { value: "pork_meal", label: "Pork" },
  { value: "chicken_meal", label: "Chicken" },
  { value: "fish_meal", label: "Fish" },
  { value: "vegetarian_meal", label: "Vegetarian" },
  { value: "vegan_meal", label: "Vegan" }
];

const SHOPPING_CATEGORIES = [
  { value: "clothing", label: "Clothing" },
  { value: "electronics", label: "Electronics" },
  { value: "furniture", label: "Furniture" },
  { value: "general_goods", label: "General goods" }
];

type Category = "transport" | "food" | "energy" | "shopping";

interface LogActivityFormProps {
  onLogged: () => void;
}

export default function LogActivityForm({ onLogged }: LogActivityFormProps) {
  const [category, setCategory] = useState<Category>("transport");
  const [mode, setMode] = useState("car_petrol");
  const [distanceKm, setDistanceKm] = useState(5);
  const [foodType, setFoodType] = useState("beef_meal");
  const [meals, setMeals] = useState(1);
  const [kwh, setKwh] = useState(5);
  const [shoppingCategory, setShoppingCategory] = useState("clothing");
  const [amountSpent, setAmountSpent] = useState(20);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  function buildPayload() {
    switch (category) {
      case "transport":
        return { category, mode, distanceKm };
      case "food":
        return { category, foodType, meals };
      case "energy":
        return { category, kwh };
      case "shopping":
        return { category, shoppingCategory, amountSpent };
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload())
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Could not log activity.");
        return;
      }

      setSuccessMessage(`Logged — ${data.activity.emissions_kg} kg CO₂e added.`);
      onLogged();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" aria-label="Log a new activity">
      <fieldset>
        <legend className="mb-1 block text-sm font-medium text-ink">Category</legend>
        <select
          aria-label="Activity category"
          value={category}
          onChange={(e) => setCategory(e.target.value as Category)}
          className="w-full rounded-lg border border-[#B4B2A9] px-3 py-2 text-ink"
        >
          <option value="transport">Transport</option>
          <option value="food">Food</option>
          <option value="energy">Home energy</option>
          <option value="shopping">Shopping</option>
        </select>
      </fieldset>

      {category === "transport" && (
        <>
          <div>
            <label htmlFor="mode" className="mb-1 block text-sm font-medium text-ink">
              Mode
            </label>
            <select
              id="mode"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="w-full rounded-lg border border-[#B4B2A9] px-3 py-2 text-ink"
            >
              {TRANSPORT_MODES.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="distance" className="mb-1 block text-sm font-medium text-ink">
              Distance (km)
            </label>
            <input
              id="distance"
              type="number"
              min={0}
              max={20000}
              step="0.1"
              value={distanceKm}
              onChange={(e) => setDistanceKm(Number(e.target.value))}
              className="w-full rounded-lg border border-[#B4B2A9] px-3 py-2 text-ink"
            />
          </div>
        </>
      )}

      {category === "food" && (
        <>
          <div>
            <label htmlFor="foodType" className="mb-1 block text-sm font-medium text-ink">
              Meal type
            </label>
            <select
              id="foodType"
              value={foodType}
              onChange={(e) => setFoodType(e.target.value)}
              className="w-full rounded-lg border border-[#B4B2A9] px-3 py-2 text-ink"
            >
              {FOOD_TYPES.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="meals" className="mb-1 block text-sm font-medium text-ink">
              Number of meals
            </label>
            <input
              id="meals"
              type="number"
              min={0}
              max={50}
              value={meals}
              onChange={(e) => setMeals(Number(e.target.value))}
              className="w-full rounded-lg border border-[#B4B2A9] px-3 py-2 text-ink"
            />
          </div>
        </>
      )}

      {category === "energy" && (
        <div>
          <label htmlFor="kwh" className="mb-1 block text-sm font-medium text-ink">
            Energy used (kWh)
          </label>
          <input
            id="kwh"
            type="number"
            min={0}
            max={10000}
            step="0.1"
            value={kwh}
            onChange={(e) => setKwh(Number(e.target.value))}
            className="w-full rounded-lg border border-[#B4B2A9] px-3 py-2 text-ink"
          />
        </div>
      )}

      {category === "shopping" && (
        <>
          <div>
            <label htmlFor="shoppingCategory" className="mb-1 block text-sm font-medium text-ink">
              Category
            </label>
            <select
              id="shoppingCategory"
              value={shoppingCategory}
              onChange={(e) => setShoppingCategory(e.target.value)}
              className="w-full rounded-lg border border-[#B4B2A9] px-3 py-2 text-ink"
            >
              {SHOPPING_CATEGORIES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="amountSpent" className="mb-1 block text-sm font-medium text-ink">
              Amount spent
            </label>
            <input
              id="amountSpent"
              type="number"
              min={0}
              max={100000}
              step="0.01"
              value={amountSpent}
              onChange={(e) => setAmountSpent(Number(e.target.value))}
              className="w-full rounded-lg border border-[#B4B2A9] px-3 py-2 text-ink"
            />
          </div>
        </>
      )}

      <div role="status" aria-live="polite">
        {error && (
          <p role="alert" className="rounded-md bg-[#FCEBEB] px-3 py-2 text-sm text-[#791F1F]">
            {error}
          </p>
        )}
        {successMessage && (
          <p className="rounded-md bg-[#EAF3DE] px-3 py-2 text-sm text-forest">{successMessage}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-forest px-4 py-2.5 font-medium text-white transition hover:bg-[#2d5a0d] disabled:opacity-60"
      >
        {submitting ? "Logging…" : "Log activity"}
      </button>
    </form>
  );
}

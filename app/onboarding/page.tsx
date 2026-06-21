"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

const COMMUTE_OPTIONS = [
  { value: "car_petrol", label: "Petrol car" },
  { value: "car_diesel", label: "Diesel car" },
  { value: "car_electric", label: "Electric car" },
  { value: "bus", label: "Bus" },
  { value: "train", label: "Train" },
  { value: "bike", label: "Bike" },
  { value: "walk", label: "Walk" }
];

const DIET_OPTIONS = [
  { value: "high_meat", label: "Meat most meals" },
  { value: "moderate_meat", label: "Meat a few times a week" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "vegan", label: "Vegan" }
];

export default function OnboardingPage() {
  const router = useRouter();
  const [householdSize, setHouseholdSize] = useState(1);
  const [primaryCommute, setPrimaryCommute] = useState("car_petrol");
  const [weeklyCommuteDistanceKm, setWeeklyCommuteDistanceKm] = useState(50);
  const [dietType, setDietType] = useState("moderate_meat");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          householdSize,
          primaryCommute,
          weeklyCommuteDistanceKm,
          dietType
        })
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Could not save your answers.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main id="main-content" className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-6 py-16">
      <h1 className="mb-2 text-2xl font-bold text-ink">Let&rsquo;s set your weekly budget</h1>
      <p className="mb-6 text-sm text-muted">
        Four quick questions. We&rsquo;ll calculate a personalized starting budget &mdash; you can
        always adjust it later as your footprint data builds up.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div>
          <label htmlFor="household" className="mb-1 block text-sm font-medium text-ink">
            Household size
          </label>
          <input
            id="household"
            type="number"
            min={1}
            max={12}
            required
            value={householdSize}
            onChange={(e) => setHouseholdSize(Number(e.target.value))}
            className="w-full rounded-lg border border-[#B4B2A9] px-3 py-2 text-ink"
          />
        </div>

        <fieldset>
          <legend className="mb-1 block text-sm font-medium text-ink">Primary commute mode</legend>
          <select
            aria-label="Primary commute mode"
            value={primaryCommute}
            onChange={(e) => setPrimaryCommute(e.target.value)}
            className="w-full rounded-lg border border-[#B4B2A9] px-3 py-2 text-ink"
          >
            {COMMUTE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </fieldset>

        <div>
          <label htmlFor="distance" className="mb-1 block text-sm font-medium text-ink">
            Weekly commute distance (km)
          </label>
          <input
            id="distance"
            type="number"
            min={0}
            max={2000}
            required
            value={weeklyCommuteDistanceKm}
            onChange={(e) => setWeeklyCommuteDistanceKm(Number(e.target.value))}
            className="w-full rounded-lg border border-[#B4B2A9] px-3 py-2 text-ink"
          />
        </div>

        <fieldset>
          <legend className="mb-1 block text-sm font-medium text-ink">Typical diet</legend>
          <select
            aria-label="Typical diet"
            value={dietType}
            onChange={(e) => setDietType(e.target.value)}
            className="w-full rounded-lg border border-[#B4B2A9] px-3 py-2 text-ink"
          >
            {DIET_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </fieldset>

        {error && (
          <p role="alert" className="rounded-md bg-[#FCEBEB] px-3 py-2 text-sm text-[#791F1F]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-forest px-4 py-2.5 font-medium text-white transition hover:bg-[#2d5a0d] disabled:opacity-60"
        >
          {submitting ? "Calculating…" : "Calculate my budget"}
        </button>
      </form>
    </main>
  );
}

"use client";

import { RankedSuggestion } from "@/lib/recommendations";

interface SuggestionsListProps {
  suggestions: RankedSuggestion[];
  loading: boolean;
}

const CATEGORY_LABEL: Record<string, string> = {
  transport: "Transport",
  food: "Food",
  energy: "Home energy",
  shopping: "Shopping"
};

export default function SuggestionsList({ suggestions, loading }: SuggestionsListProps) {
  if (loading) {
    return (
      <p className="text-sm text-muted" aria-live="polite">
        Loading suggestions…
      </p>
    );
  }

  if (suggestions.length === 0) {
    return <p className="text-sm text-muted">Log a few activities to get personalized suggestions.</p>;
  }

  return (
    <ul className="flex flex-col gap-3" aria-label="Suggested actions ranked by estimated impact">
      {suggestions.map((s) => (
        <li
          key={s.id}
          className="flex items-start justify-between gap-3 rounded-lg border border-[#E5E2D9] bg-white px-4 py-3"
        >
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-moss">
              {CATEGORY_LABEL[s.category] ?? s.category}
            </p>
            <p className="font-medium text-ink">{s.title}</p>
            <p className="text-sm text-muted">{s.description}</p>
          </div>
          <span className="whitespace-nowrap rounded-full bg-[#EAF3DE] px-3 py-1 text-sm font-medium text-forest">
            −{s.estimatedSavingKg.toFixed(1)} kg
          </span>
        </li>
      ))}
    </ul>
  );
}

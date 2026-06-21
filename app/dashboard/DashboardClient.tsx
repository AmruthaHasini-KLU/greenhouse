"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BudgetRing from "@/components/BudgetRing";
import CategoryBreakdown from "@/components/CategoryBreakdown";
import LogActivityForm from "@/components/LogActivityForm";
import SuggestionsList from "@/components/SuggestionsList";
import { RankedSuggestion } from "@/lib/recommendations";
import { ActivityRow } from "@/types/database";

interface DashboardClientProps {
  email: string;
  weeklyBudgetKg: number;
}

interface Composition {
  transport: number;
  food: number;
  energy: number;
  shopping: number;
}

const EMPTY_COMPOSITION: Composition = { transport: 0, food: 0, energy: 0, shopping: 0 };

function startOfWeek(): Date {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Monday as start of week
  const monday = new Date(now.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

export default function DashboardClient({ email, weeklyBudgetKg }: DashboardClientProps) {
  const router = useRouter();
  const [activities, setActivities] = useState<ActivityRow[]>([]);
  const [suggestions, setSuggestions] = useState<RankedSuggestion[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(true);
  const [loadingActivities, setLoadingActivities] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadActivities = useCallback(async () => {
    setLoadingActivities(true);
    try {
      const res = await fetch("/api/activities?limit=100");
      if (!res.ok) throw new Error("Failed to load activities");
      const data = await res.json();
      setActivities(data.activities ?? []);
    } catch {
      setLoadError("Could not load your activity history.");
    } finally {
      setLoadingActivities(false);
    }
  }, []);

  const loadSuggestions = useCallback(async () => {
    setLoadingSuggestions(true);
    try {
      const res = await fetch("/api/suggestions");
      if (!res.ok) throw new Error("Failed to load suggestions");
      const data = await res.json();
      setSuggestions(data.suggestions ?? []);
    } catch {
      setLoadError((prev) => prev ?? "Could not load suggestions.");
    } finally {
      setLoadingSuggestions(false);
    }
  }, []);

  useEffect(() => {
    loadActivities();
    loadSuggestions();
  }, [loadActivities, loadSuggestions]);

  function handleLogged() {
    loadActivities();
    loadSuggestions();
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const weekStart = startOfWeek();
  const thisWeekActivities = activities.filter((a) => new Date(a.logged_at) >= weekStart);

  const usedKg = thisWeekActivities.reduce((sum, a) => sum + Number(a.emissions_kg), 0);

  const composition = thisWeekActivities.reduce<Composition>((acc, a) => {
    acc[a.category] += Number(a.emissions_kg);
    return acc;
  }, { ...EMPTY_COMPOSITION });

  return (
    <main id="main-content" className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-ink">GreenPulse</h1>
          <p className="text-sm text-muted">{email}</p>
        </div>
        <button
          onClick={handleLogout}
          className="rounded-lg border border-[#B4B2A9] px-4 py-2 text-sm font-medium text-ink hover:bg-white"
        >
          Log out
        </button>
      </div>

      {loadError && (
        <p role="alert" className="mb-6 rounded-md bg-[#FCEBEB] px-3 py-2 text-sm text-[#791F1F]">
          {loadError}
        </p>
      )}

      <section aria-labelledby="budget-heading" className="mb-8 rounded-xl bg-[#F1EFE8] p-6">
        <h2 id="budget-heading" className="sr-only">
          Your weekly carbon budget
        </h2>
        {loadingActivities ? (
          <p className="text-center text-sm text-muted">Loading your budget…</p>
        ) : (
          <BudgetRing usedKg={usedKg} budgetKg={weeklyBudgetKg} />
        )}
      </section>

      <section aria-labelledby="breakdown-heading" className="mb-8">
        <h2 id="breakdown-heading" className="mb-3 text-sm font-medium text-muted">
          This week by category
        </h2>
        <CategoryBreakdown composition={composition} />
      </section>

      <section aria-labelledby="suggestions-heading" className="mb-8">
        <h2 id="suggestions-heading" className="mb-3 text-sm font-medium text-muted">
          Suggested actions, ranked by impact
        </h2>
        <SuggestionsList suggestions={suggestions} loading={loadingSuggestions} />
      </section>

      <section aria-labelledby="log-heading" className="rounded-xl border border-[#E5E2D9] bg-white p-6">
        <h2 id="log-heading" className="mb-4 text-sm font-medium text-muted">
          Log an activity
        </h2>
        <LogActivityForm onLogged={handleLogged} />
      </section>
    </main>
  );
}

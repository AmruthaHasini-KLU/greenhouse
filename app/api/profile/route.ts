import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { calculateWeeklyBudget, InvalidActivityError, TransportMode } from "@/lib/emissions";

const VALID_DIETS = ["high_meat", "moderate_meat", "vegetarian", "vegan"] as const;

export async function GET() {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const { data, error } = await supabase.from("profiles").select("*").eq("id", user.id).single();

  if (error) {
    return NextResponse.json({ error: "Could not load profile." }, { status: 500 });
  }

  return NextResponse.json({ profile: data });
}

export async function PATCH(request: NextRequest) {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { householdSize, primaryCommute, weeklyCommuteDistanceKm, dietType } =
    body as Record<string, unknown>;

  if (
    typeof householdSize !== "number" ||
    householdSize < 1 ||
    typeof primaryCommute !== "string" ||
    typeof weeklyCommuteDistanceKm !== "number" ||
    weeklyCommuteDistanceKm < 0 ||
    typeof dietType !== "string" ||
    !VALID_DIETS.includes(dietType as never)
  ) {
    return NextResponse.json({ error: "Invalid onboarding data." }, { status: 400 });
  }

  let weeklyBudgetKg: number;
  try {
    weeklyBudgetKg = calculateWeeklyBudget({
      householdSize,
      primaryCommute: primaryCommute as TransportMode,
      weeklyCommuteDistanceKm,
      dietType: dietType as (typeof VALID_DIETS)[number]
    });
  } catch (err) {
    if (err instanceof InvalidActivityError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Could not calculate budget." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("profiles")
    .update({
      household_size: householdSize,
      primary_commute: primaryCommute,
      weekly_commute_distance_km: weeklyCommuteDistanceKm,
      diet_type: dietType,
      weekly_budget_kg: weeklyBudgetKg,
      onboarded: true
    })
    .eq("id", user.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: "Could not update profile." }, { status: 500 });
  }

  return NextResponse.json({ profile: data });
}

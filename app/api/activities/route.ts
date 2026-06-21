import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  ActivityInput,
  FoodType,
  ShoppingCategory,
  TransportMode,
  calculateEmissions,
  InvalidActivityError
} from "@/lib/emissions";

const VALID_CATEGORIES = ["transport", "food", "energy", "shopping"] as const;

function buildLabel(activity: ActivityInput): string {
  switch (activity.category) {
    case "transport":
      return `${activity.distanceKm} km by ${activity.mode.replace(/_/g, " ")}`;
    case "food":
      return `${activity.meals} ${activity.meals === 1 ? "meal" : "meals"} (${activity.foodType.replace(/_/g, " ")})`;
    case "energy":
      return `${activity.kwh} kWh home energy`;
    case "shopping":
      return `${activity.shoppingCategory.replace(/_/g, " ")} purchase`;
    default:
      return "Activity";
  }
}

function parseActivityInput(body: Record<string, unknown>): ActivityInput {
  const category = body.category;
  if (typeof category !== "string" || !VALID_CATEGORIES.includes(category as never)) {
    throw new InvalidActivityError("category must be one of: transport, food, energy, shopping");
  }

  switch (category) {
    case "transport":
      return {
        category: "transport",
        mode: body.mode as TransportMode,
        distanceKm: Number(body.distanceKm)
      };
    case "food":
      return {
        category: "food",
        foodType: body.foodType as FoodType,
        meals: Number(body.meals)
      };
    case "energy":
      return {
        category: "energy",
        kwh: Number(body.kwh)
      };
    case "shopping":
      return {
        category: "shopping",
        shoppingCategory: body.shoppingCategory as ShoppingCategory,
        amountSpent: Number(body.amountSpent)
      };
    default:
      throw new InvalidActivityError("Unsupported category");
  }
}

export async function GET(request: NextRequest) {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const limitParam = Number(searchParams.get("limit") ?? "50");
  const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 200) : 50;

  const { data, error } = await supabase
    .from("activities")
    .select("*")
    .eq("user_id", user.id)
    .order("logged_at", { ascending: false })
    .limit(limit);

  if (error) {
    return NextResponse.json({ error: "Could not load activities." }, { status: 500 });
  }

  return NextResponse.json({ activities: data });
}

export async function POST(request: NextRequest) {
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

  let activityInput: ActivityInput;
  let emissionsKg: number;

  try {
    activityInput = parseActivityInput(body as Record<string, unknown>);
    // Emissions are always calculated server-side from the emission-factor
    // engine — the client never sends a CO2e number directly, so a user
    // cannot spoof a fake low/high emissions value via the API.
    emissionsKg = calculateEmissions(activityInput);
  } catch (err) {
    if (err instanceof InvalidActivityError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Could not process activity." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("activities")
    .insert({
      user_id: user.id,
      category: activityInput.category,
      label: buildLabel(activityInput),
      emissions_kg: emissionsKg,
      metadata: activityInput
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: "Could not save activity." }, { status: 500 });
  }

  return NextResponse.json({ activity: data }, { status: 201 });
}

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { rankSuggestions, FootprintComposition } from "@/lib/recommendations";
import { ActivityRow } from "@/types/database";

const LOOKBACK_DAYS = 30;

export async function GET() {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const since = new Date();
  since.setDate(since.getDate() - LOOKBACK_DAYS);

  const { data, error } = await supabase
    .from("activities")
    .select("category, emissions_kg")
    .eq("user_id", user.id)
    .gte("logged_at", since.toISOString());

  if (error) {
    return NextResponse.json({ error: "Could not load activity history." }, { status: 500 });
  }

  const composition: FootprintComposition = { transport: 0, food: 0, energy: 0, shopping: 0 };
  for (const row of data as Pick<ActivityRow, "category" | "emissions_kg">[]) {
    composition[row.category] += Number(row.emissions_kg);
  }

  const suggestions = rankSuggestions(composition, 3);

  return NextResponse.json({ suggestions, composition });
}

import { ActivityCategory } from "@/lib/emissions";

export interface Profile {
  id: string;
  email: string;
  household_size: number;
  primary_commute: string;
  weekly_commute_distance_km: number;
  diet_type: "high_meat" | "moderate_meat" | "vegetarian" | "vegan";
  weekly_budget_kg: number;
  onboarded: boolean;
  created_at: string;
}

export interface ActivityRow {
  id: string;
  user_id: string;
  category: ActivityCategory;
  label: string;
  emissions_kg: number;
  metadata: Record<string, unknown>;
  logged_at: string;
}

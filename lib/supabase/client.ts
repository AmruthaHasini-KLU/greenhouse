import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser-side Supabase client. Uses the public *publishable* key only —
 * never the secret key — so it is safe to import into client components.
 * Row Level Security (see supabase/schema.sql) enforces that this client
 * can only ever read or write rows belonging to the signed-in user.
 *
 * Note: Supabase's newer projects issue "publishable" / "secret" keys
 * (sb_publishable_... / sb_secret_...) instead of the older JWT-style
 * "anon" / "service_role" keys. Both pairs serve the same role — this
 * client only ever uses the publicly-safe one.
 */
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Missing Supabase environment variables. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (see .env.example)."
    );
  }

  return createBrowserClient(url, publishableKey);
}
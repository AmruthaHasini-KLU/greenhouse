import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Server-side Supabase client for use inside API routes, route handlers,
 * and server components. Reads/writes the user's session via HTTP-only
 * cookies (handled by @supabase/ssr) so the session token never needs to
 * touch client-side JavaScript or localStorage.
 *
 * Like the browser client, this uses the public *publishable* key, never
 * the secret key. Row Level Security policies (supabase/schema.sql) are
 * what actually restrict data access per-user — this client carries the
 * signed-in user's identity via their session cookie, it does not bypass
 * RLS.
 */
export function createClient() {
  const cookieStore = cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Missing Supabase environment variables. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (see .env.example)."
    );
  }

  return createServerClient(url, publishableKey, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value;
      },
      set(name: string, value: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value, ...options });
        } catch {
          // Setting cookies from a Server Component (not a Route Handler)
          // throws in Next.js; safe to ignore when middleware refreshes
          // the session on every request.
        }
      },
      remove(name: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value: "", ...options });
        } catch {
          // See note above.
        }
      }
    }
  });
}
# GreenPulse

A carbon footprint awareness platform that helps individuals understand, track, and reduce their carbon footprint through simple actions and personalized insights.

Built for **Challenge 3 — Carbon Footprint Awareness Platform**.

## The problem

People want to act on climate but face three structural gaps:

1. **Invisibility** — there's no everyday equivalent of a bank balance for carbon, so footprint is impossible to track day to day.
2. **Misallocated effort** — people focus on highly visible, low-impact habits while high-impact decisions (flights, red meat, heating, car dependency) go unexamined.
3. **No feedback loop** — even motivated people rarely learn whether a change worked, so habits don't reinforce and motivation fades within weeks.

## The approach

GreenPulse reframes carbon as a **weekly budget you spend down**, not a guilt counter that only climbs. Every user gets:

- A personalized weekly CO₂e budget, calculated from a 2-minute onboarding quiz
- A visual budget ring that updates immediately when an activity is logged
- A category breakdown so users see where their footprint actually concentrates
- Ranked, specific suggestions (with an exact estimated kg CO₂e saving) instead of generic tips

## How it works

```
                 ┌─────────────────┐
  Browser  ───►  │  Next.js routes  │  ───►  Supabase (Postgres + Auth)
 (React UI)      │  + API handlers  │        Row Level Security enforced
                 └────────┬─────────┘
                          │
                 ┌────────▼─────────┐
                 │  Emissions engine │  lib/emissions.ts — pure functions,
                 │  + Recommendation │  unit tested, no framework deps
                 │  engine           │  lib/recommendations.ts
                 └───────────────────┘
```

- **`lib/emissions.ts`** — converts a logged activity (a trip, a meal, a kWh reading, a purchase) into kg CO₂e using versioned, documented emission factors. Pure functions with no framework dependencies, so the calculation logic is independently testable and auditable.
- **`lib/recommendations.ts`** — ranks a fixed catalog of suggested actions by `estimated saving × category share ÷ effort`, so the suggestions a user sees are weighted toward whichever part of their footprint is actually largest.
- **`app/api/*`** — Next.js Route Handlers. Emissions are always calculated server-side; the client never sends a CO₂e number directly, so a user cannot spoof their own footprint.
- **`supabase/schema.sql`** — Postgres schema with Row Level Security policies, so even with the public anon key, a user can only ever read or write their own rows. Enforced by Postgres itself, not application code.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router), TypeScript, React 18 |
| Styling | Tailwind CSS |
| Auth & database | Supabase (Postgres + email/password auth, Row Level Security) |
| Testing | Jest + Testing Library |
| CI | GitHub Actions (lint, test, build on every push) |
| Hosting | Vercel |

## Getting started locally

### 1. Clone and install

```bash
git clone <this-repo-url>
cd greenpulse
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a free project.
2. In the SQL Editor, run the contents of [`supabase/schema.sql`](./supabase/schema.sql) — this creates the `profiles` and `activities` tables, enables Row Level Security, and sets up a trigger that creates a profile row on signup.
3. Go to **Settings → API** and copy your project URL and anon public key.

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in `.env.local` with your Supabase URL and anon key.

### 4. Run the app

```bash
npm run dev
```

Visit `http://localhost:3000`.

### 5. Run tests

```bash
npm test            # run once
npm run test:watch  # watch mode
npm run test:coverage
```

## Deploying to Vercel

1. Push this repo to GitHub.
2. Import it in [Vercel](https://vercel.com/new).
3. Add the two environment variables from `.env.local` in the Vercel project settings (**Settings → Environment Variables**).
4. Deploy. Vercel builds and hosts the Next.js app (frontend + API routes) as a single project — no separate backend hosting needed.

## Project structure

```
app/
  api/
    auth/          signup, login, logout route handlers
    activities/     log + list activities (server-side emissions calc)
    profile/        onboarding answers → personalized weekly budget
    suggestions/    ranked recommendations for the signed-in user
  dashboard/        main app screen (budget ring, breakdown, suggestions, log form)
  onboarding/       2-minute quiz that sets the weekly budget
  login/ signup/    auth pages
  page.tsx          landing page
components/          presentational React components (BudgetRing, forms, etc.)
lib/
  emissions.ts       emission-factor calculation engine (pure, unit tested)
  recommendations.ts impact-ranked suggestion engine (pure, unit tested)
  supabase/          browser + server Supabase clients
__tests__/           Jest unit tests for lib/
supabase/schema.sql  database schema + Row Level Security policies
```

## Security notes

- Passwords are never stored or handled by application code — Supabase Auth manages them.
- The Supabase **service role key** is never used anywhere in this codebase; only the public anon key is used, scoped down by Row Level Security.
- All activity inputs are validated and emissions are recalculated server-side on every request — client-submitted CO₂e values are never trusted.
- Auth error messages are generic ("Invalid email or password") to avoid user-enumeration.
- Session cookies are HTTP-only, managed by `@supabase/ssr`; tokens are never exposed to client-side JavaScript directly.

## Accessibility notes

- Every form input has an associated `<label>`; selects and fieldsets use `aria-label`/`<legend>`.
- The budget ring exposes its value via `role="img"` and a full text `aria-label`, so the visual progress ring is fully readable by screen readers.
- Live regions (`aria-live`, `role="alert"`) announce form errors and success states.
- Visible focus rings on every interactive element; a skip-to-content link on every page.
- Respects `prefers-reduced-motion`.

## Roadmap

- **Phase 1 (this submission):** onboarding, manual activity logging, budget ring, category breakdown, ranked suggestions.
- **Phase 2:** auto-import via bank/card transaction categories and smart meter APIs.
- **Phase 3:** opt-in household/team challenges, local benchmarks, public API.

## License

MIT — see [LICENSE](./LICENSE).

import Link from "next/link";

export default function HomePage() {
  return (
    <main id="main-content" className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
      <div className="mb-3 inline-flex w-fit items-center gap-2 rounded-full bg-[#EAF3DE] px-3 py-1 text-sm font-medium text-forest">
        <span aria-hidden="true">●</span> Carbon footprint awareness platform
      </div>

      <h1 className="mb-4 text-4xl font-bold leading-tight text-ink sm:text-5xl">
        See your carbon footprint like a budget, not a guilt score.
      </h1>

      <p className="mb-8 max-w-xl text-lg text-muted">
        GreenPulse gives you a personalized weekly CO₂e budget, lets you log the activities that
        actually matter, and ranks specific actions by how much they&rsquo;ll save &mdash; so you
        always know what to do next.
      </p>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/signup"
          className="rounded-lg bg-forest px-6 py-3 font-medium text-white transition hover:bg-[#2d5a0d]"
        >
          Create your free account
        </Link>
        <Link
          href="/login"
          className="rounded-lg border border-[#B4B2A9] px-6 py-3 font-medium text-ink transition hover:bg-white"
        >
          Log in
        </Link>
      </div>

      <dl className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div>
          <dt className="text-sm font-medium text-muted">Step 1</dt>
          <dd className="mt-1 text-ink">Answer a 2-minute quiz to set your personal weekly budget.</dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-muted">Step 2</dt>
          <dd className="mt-1 text-ink">Log trips, meals, energy use, and purchases in seconds.</dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-muted">Step 3</dt>
          <dd className="mt-1 text-ink">Get ranked suggestions and watch your budget ring respond.</dd>
        </div>
      </dl>
    </main>
  );
}

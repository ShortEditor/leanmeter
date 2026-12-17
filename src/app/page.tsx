import { Planner } from "@/components/Planner";

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-10 sm:py-16">
      <header>
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">Leanmeter</p>
        <h1 className="mt-3 text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
          Most LLM bills are a few cheaper models away from half the price.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
          Describe what you send to a model. Leanmeter shows what it costs at list price today, which
          cheaper models could do the same job, and what prompt caching and batch pricing would add on
          top. No account, no card, nothing to install.
        </p>
      </header>

      <Planner />

      <section aria-labelledby="how-heading" className="mt-14 border-t border-line pt-8">
        <h2 id="how-heading" className="text-lg font-semibold tracking-tight">
          How the numbers work
        </h2>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
          <li>
            Every price is the provider&apos;s own published list rate, read from their pricing page and
            dated. The source list lives in the repository.
          </li>
          <li>
            Caching is priced as a cache read plus a small share of cache writes, and it only ever applies
            to the share of input you say repeats.
          </li>
          <li>
            Batch pricing only applies to the share of requests that can wait. If a provider publishes no
            batch tier, the saving is zero rather than invented.
          </li>
          <li>The arithmetic is deterministic code. No model writes a number in this report.</li>
        </ul>
      </section>

      <footer className="mt-14 border-t border-line pt-6 text-sm text-muted">
        <p>
          Leanmeter is a free tool built for Meterline, a fictional company used for a hiring assignment.
          Meterline sells committed-use model capacity at a discount.
        </p>
      </footer>
    </main>
  );
}

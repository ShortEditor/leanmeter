# Leanmeter

Leanmeter tells you what your LLM workload actually costs, which cheaper model
would do the same job, and what prompt caching and batch pricing are leaving on
the table. Describe a workload in a form (or in plain English), and get a
per-line breakdown with the monthly and annual saving. It is free, needs no
account, and is built for engineers and founders who picked one model at launch
and never revisited it.

Built for Meterline, a fictional company that sells committed-use model capacity
at a discount, as a six-day take-home assignment.

## Live

**https://leanmeter.vercel.app**

Lighthouse mobile on the deployed URL, final run on 2026-12-21: **Performance
100, Accessibility 100, Best Practices 96, SEO 100.** The shared report page
scores the same. The brief asks for 85, 90 and 90. Earlier runs during the week
came in lower on performance (93) on a cold deployment; the number above is the
last measurement, not the best one.

![The workload form](docs/screenshots/home.png)

![A shared report](docs/screenshots/shared-report.png)

That screenshot is a real shared report, and the saving is 99% because the
workload is deliberately wasteful: a nightly ticket-tagging job on a frontier
model, 120,000 requests a month, marked "cheapest that works". The engine moved
it to a 3B model and batched it. Point the same tool at a workload that is
already sensibly configured and it says so, in as many words.

![The form on a phone](docs/screenshots/home-mobile.png)

**Demo video:** [docs/leanmeter-demo.mp4](docs/leanmeter-demo.mp4) (56 seconds,
recorded off the live site: the plain-English intake, the report with the lever
table, and the lead form). If GitHub's player does not start it, the file
downloads from that page.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm run test       # unit tests (cost engine + pricing table)
npm run lint
npm run typecheck
```

Environment variables (all optional; the app degrades rather than fails without
them):

| Variable | What it does | Without it |
| --- | --- | --- |
| `INTAKE_PROVIDER` | `groq` or `mock` | Picks `groq` when a key exists, else `mock` |
| `GROQ_API_KEY` | The plain-English reader | The reader falls back to the mock |
| `INTAKE_MODEL` | Which model the reader uses | `openai/gpt-oss-20b` |
| `SUPABASE_URL` | Durable spend counter and report storage | An in-memory counter that resets on restart |
| `SUPABASE_SERVICE_ROLE_KEY` | Same | Same |
| `EMAIL_FROM` | Verified sending address | Resend's test sender, which only reaches the account owner |
| `RESEND_API_KEY` | Sends the report email | The lead is stored and the page says the email did not go out |

No secret is read by the browser: every one of these is used in a server route.

Deployment target is Vercel, from `main`, with no build configuration beyond
`next build`.

## Decisions

1. **The maths is deterministic code, and the LLM only reads English.** Cost,
   downgrade candidates, caching and batch savings are pure functions over a
   typed pricing table. A model is used in exactly one place, turning a sentence
   into structured workload lines, and its output is validated against the same
   schema the manual form uses. If that call fails, times out or returns
   anything off-schema, the form takes over and the tool still works.

2. **Prices are a typed data file with a source URL and a checked date on every
   row, not a runtime scrape.** A cost report that cannot say where a number
   came from is not worth showing to an engineer with a budget. The trade-off is
   that prices go stale; a scheduled refresh job is the fix, and until then the
   `checkedAt` date is printed next to the number.

3. **Next.js App Router, TypeScript, Tailwind.** One deployable for the page and
   the server routes, so the LLM key never reaches the browser, and no second
   service to keep alive during a six-day build. Tailwind rather than a component
   library because the results page is the product and it should not look like a
   dashboard template.

4. **Form state lives in `localStorage`, not a database.** The brief asks for the
   form to survive a reload and for no login. A database would add a cookie
   banner, a cleanup problem and a failure mode for a feature nobody asked for.
   The report itself gets a real store later, because a shared URL has to work on
   someone else's browser.

5. **Levers are applied in a fixed order, and each one is priced on the running
   total.** Caching, then batch, then downgrade, then routing, then the
   committed-use discount. That ordering is what stops the report from
   double-counting: a lever only takes credit for what is still on the table, and
   a test asserts the per-lever savings sum to the total saving.

6. **Quality tiers come from public benchmarks, not from price or from a
   provider's own positioning.** That sounds obvious and it is not: it moved
   recommendations in ways I did not expect. Mistral Large 4 measures 26 on the
   Artificial Analysis intelligence index, below the mid-tier floor, so Mistral's
   flagship cannot be recommended for a line that needs frontier quality. DeepSeek
   Flash measures 41 against V4 Pro's 23 at a fifth of the price. A tool that
   ranked by price or by name recognition would have got both wrong, and
   confidently. MODEL_TIERS.md has every placement with its number and its source.

## Lead capture

The report page ends with one field: an email address, and a link to the report.
Behind it, in order: schema validation (an address that is not an address is
refused before anything is written), a honeypot field that only a script fills,
three submissions an hour per address, a row in the `leads` table, and then the
transactional email. The reply the visitor sees is the result of all five, not a
guess: `emailed` is the provider's answer. The `leads` table's SQL is in
`src/lib/leads/store.ts`; with no database configured the store falls back to
memory and the response says `durable: false` rather than implying otherwise.

![The lead form after a submission](docs/screenshots/lead-form.png)

That screenshot is a real submission on the live site, with the reply it actually
gave: the lead was stored, and the email did not go out because no sending key is
set in this deployment. The page says so instead of claiming an email is on its
way.

## What the share link contains

A shared report lives in its own URL, so it works without a database. The payload
is **encoded, not encrypted**: anyone who opens the link can decode it. What is in
it is the workload you typed, line by line: the label, the model, the request
count, the token counts, the task type, the quality requirement, and the cache and
batch shares. Totals are never in the link; the page recomputes them.

What is not in it: your email address, your account, anything from the lead form,
and the sentence you typed into the plain-English box. The one piece of free text
is the line label, which the form fills from that sentence, so a link shows the
same short labels the report page shows.

## Known limitations in this deployment

- **Transactional email reaches the account owner only.** No sending domain is
  verified yet, so the app sends from Resend's test sender, which delivers to the
  account owner and no one else. The code reads `EMAIL_FROM`, so verifying a
  domain switches it with no code change. The report page says so plainly rather
  than letting a visitor type their address and wait for nothing.
- **The spend counter is in memory until the database env vars are set.** The
  code has a durable implementation, and the API response reports which store it
  used (`durable: true` or `false`), so the difference is visible rather than
  assumed.

## Links

- Repository: <https://github.com/ShortEditor/leanmeter>
- Live demo: <https://leanmeter.vercel.app>

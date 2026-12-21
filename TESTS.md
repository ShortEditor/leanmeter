# Tests

63 tests in 7 files, all runnable with no network, no database and no API key.

```bash
npm install
npm run test          # vitest run, about 2 seconds
npm run test -- --reporter=verbose   # one line per test
```

CI runs the same command on every push to `main`
(`.github/workflows/ci.yml`), alongside `npm run lint` and `npm run typecheck`.

| File | Tests | What it covers |
| --- | --- | --- |
| `tests/engine.test.ts` | 8 | The cost engine: prices, caching, batch, and the rule that levers cannot double-count |
| `tests/report.test.ts` | 9 | The recommendation layer: tiers, routing, the committed discount, and totals |
| `tests/intake.test.ts` | 13 | The LLM intake: schema validation, the mock provider, the real provider against a fake fetch, rate limiting, the spend cap |
| `tests/pricing.test.ts` | 6 | The pricing table's integrity: six providers, sources, dates, no impossible rates |
| `tests/tiers.test.ts` | 6 | The quality tier table: every model placed, every placement sourced |
| `tests/email.test.ts` | 8 | Sending identity, delivery limits, and every failure path of the email send |
| `tests/leads.test.ts` | 13 | Lead capture: address validation, the honeypot, the rate limit, and a store that admits when it failed |

## The five that matter most

The brief asks for at least five on the cost engine, including one proving the
levers are not double-counted, and at least two on validating LLM output. Those
are these:

1. **`engine.test.ts` → "never double-counts: the steps add up to the total
   saving"**. Runs the lever sequence and asserts the per-lever savings sum
   exactly to `baseline - optimised`. If any two levers ever claim the same
   dollar, this fails.
2. **`engine.test.ts` → "gives a later lever less credit once an earlier one has
   taken the savings"**. Batch is worth 25% of the post-caching bill, not 25% of
   the baseline, and this pins that down.
3. **`engine.test.ts` → "only discounts the repeated prefix, and pays a write for
   it"**. The cache saving applies to the prefix share only, and the write share
   is charged, with the arithmetic done by hand in the assertion.
4. **`intake.test.ts` → "rejects a model id that is not in the priced list"**. A
   hallucinated model is a hard failure, not a substitution, because the whole
   point of the closed list is that it cannot reach the pricing table.
5. **`intake.test.ts` → "treats prose where JSON should be as invalid output, not
   as a crash"** and **"rejects a share outside 0 to 1 rather than clamping it"**.
   The two ways a model reply goes wrong in practice, both landing in the same
   clean fallback.

## Every test, by file

### `tests/engine.test.ts` (cost engine)

- prices input and output at list rates
- is zero, not NaN, when a line has no traffic
- only discounts the repeated prefix, and pays a write for it
- saves nothing when a provider publishes no cache pricing
- discounts only the share of requests that can wait
- never double-counts: the steps add up to the total saving
- gives a later lever less credit once an earlier one has taken the savings
- clamps shares outside 0..1 instead of producing nonsense

### `tests/report.test.ts` (recommendations)

- only recommends a model whose tier meets the line's requirement
- recommends the cheapest qualifying model, not the cheapest model overall
- leaves a line alone when it is already the cheapest model that qualifies
- does not route a line that must stay frontier
- routes the easy share of a classification line to a small model
- takes exactly Meterline's discount off the running total, last
- keeps the levers additive: the steps sum to the line's total saving
- adds the lines up into the headline totals
- reports zero savings for a line with no traffic instead of NaN

### `tests/intake.test.ts` (LLM output validation and limits)

- accepts a well-formed reply and keeps the inferred markers
- rejects a model id that is not in the priced list
- rejects a share outside 0 to 1 rather than clamping it
- rejects a reply with no lines
- produces a draft with no network and marks the fields it guessed
- returns drafts and a non-zero cost on a good reply
- treats prose where JSON should be as invalid output, not as a crash
- reports a provider error on a non-200 and on a thrown request
- allows the budget then refuses with a retry time
- refuses a call that would take the day past the cap
- keeps a day's spend and starts fresh the next day
- fills typical token counts instead of pricing the line at zero
- keeps the model's own numbers when it gave them

### `tests/pricing.test.ts` (pricing table)

- covers the six providers the brief asks for
- has flagship, mid and smallest models for every provider except the documented exception
- dates every price and points every price at an https source
- has positive rates and no cached rate above the list input rate
- keeps model ids unique and resolvable
- converts a model to a price card without losing a published rate

### `tests/tiers.test.ts` (quality tiers)

- places every model in the pricing table
- gives every placement a public source
- only overrides the task types that have a task-specific suite
- reads the base tier for chat and the override where one exists
- treats an unplaced model as the cheapest class rather than trusting it
- maps a quality requirement to the highest tier it accepts

### `tests/leads.test.ts` (lead capture)

- accepts a normal address and a normal report link
- trims the address rather than storing the spaces
- refuses something that is not an address, before any row is written
- refuses an address longer than an address can be
- refuses a report link that is not a link
- treats a filled honeypot as a bot and says nothing useful back
- keeps a negative or missing saving as no saving, not as zero
- allows three an hour and then refuses with a retry time
- counts each address separately
- writes the address, the report and the saving
- says it is not durable when the database is not configured
- uses the database when it is configured, and says so
- reports a failed write instead of pretending the lead was kept

### `tests/email.test.ts` (transactional email)

- falls back to the provider test sender when nothing is configured
- uses a verified sending domain the moment one is configured, with no code change
- ignores an empty setting rather than sending from an empty address
- carries the report link in both the html and the text part
- rejects an address that is not one, before spending a request
- reports a missing key instead of throwing
- never calls the provider for an invalid address
- returns the provider id on success and a reason on failure

## What is not tested, and why

- **The React components.** The cost engine is where a wrong number costs
  somebody money, and it is pure functions, so that is where the tests went.
  Component tests would mostly assert that markup exists.
- **The live provider.** The real Groq call is exercised by hand against the
  deployed endpoint, not in CI, because a test suite that needs a key and a
  network is a test suite that fails for the wrong reasons. The provider's
  request and response handling is covered against a fake fetch instead.

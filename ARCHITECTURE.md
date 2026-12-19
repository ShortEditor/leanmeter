# Architecture

## System

```mermaid
flowchart TD
    A[Visitor] -->|describes workload| B{Intake}
    B -->|plain English| C[/api/intake/]
    C -->|LLM call, schema-validated| D[Workload lines]
    C -->|failure, timeout, bad JSON| E[Manual form]
    B -->|manual| E
    E --> D
    D --> F[Cost engine, pure functions]
    P[(Pricing table<br/>sourced + dated)] --> F
    T[(Tier table<br/>per task type)] --> F
    F --> G[Report]
    G --> H[Results page]
    G --> I[Public report URL + OG image]
    G --> J[Lead capture]
    J --> K[(Postgres)]
    J --> L[Transactional email]
```

## Data flow, plain English to final report

1. The visitor describes a workload, either in the form or in a sentence.
2. A sentence goes to a server route. The route calls the model with a JSON
   schema, parses the reply, and validates it against the same Zod schema the
   form uses. Anything invalid is rejected and the visitor is dropped into the
   form with the fields they did write already filled in.
3. The visitor reviews and edits every inferred field. Nothing is priced until
   they have seen it.
4. The cost engine takes the lines, looks up each line's price card and quality
   tier, and applies the levers in order, recording what each one was worth on
   the running total.
5. The report is rendered, stored, and given a public URL with an Open Graph
   image built from the savings figure.

## Why this stack

- **Next.js (App Router)**: one deployable holds the page and the server route
  that owns the API key. The brief's hard constraint is that no secret reaches
  the client bundle, and a single Next app makes that a routing decision rather
  than a second service.
- **TypeScript, strict**: the engine's contract is numbers in, numbers out, and
  `strict` plus `noUncheckedIndexedAccess` catches the class of bug that would
  otherwise show up as a wrong dollar figure in a screenshot.
- **Tailwind**: the results page is the product. A utility layer keeps the design
  decisions in the component instead of in a theme someone else chose.
- **Vitest**: the engine is pure functions, so the tests need no DOM, no mocks
  and no database, and they run in about a second.

## The plain-English intake

The model is behind one interface (`src/lib/intake/provider.ts`) with two
implementations: Groq over its OpenAI-compatible endpoint, and a mock that runs
the same pipeline with no network. Which one is live is a single environment
variable, and a missing key resolves to the mock rather than an error, so the
feature degrading is a normal state rather than an outage. The mock is also what
the tests run against, which means the fallback path is exercised on every push.

The model returns form fields, never prices, costs or recommendations. Its reply
is validated against a schema that only accepts model ids from the priced table;
an invented model, a share outside 0 to 1, or prose where JSON should be is a
rejection, not something to repair. Nothing reaches the form until the visitor
has seen which fields were inferred and pressed a button.

## Keeping LLM cost and latency bounded

- The LLM is called in exactly one route, for intake, and never for arithmetic.
- Input is capped by length before the call, and the schema caps every number it
  can return.
- Per-IP rate limiting on both the intake route and the lead form.
- A hard daily spend cap is enforced in code, in this order: per-address rate
  limit, then a 1200-character input ceiling, then the day's spend against a $5
  cap, and only then the model. A request that cannot be served costs nothing.
  The counter is an interface with a durable Supabase implementation and an
  in-memory fallback, and the API response says which one was used, because an
  in-memory counter resets on every cold start and that is exactly when a runaway
  loop would get a second wind.
- **What happens when the cap is hit:** the reader stops for the day, and the
  visitor is told so in one sentence: the plain-English reader is off until
  midnight UTC, and the manual form produces an identical report. Nothing else in
  the tool is affected, because nothing else in the tool calls a model.
- Timeouts on the call, and a fallback that needs no model at all.

## What changes at 10,000 reports a day

- Reports move from a single Postgres table to a write-behind queue with an
  idempotency key per report, so a retry cannot double-write.
- The pricing table becomes a cached read with a version stamp; reports record
  the pricing version they were computed with, so a report does not silently
  change under a shared link.
- The intake route gets a token-bucket per IP in Redis rather than in memory,
  and the daily cap moves to a shared counter.
- The results page is statically cached per report and revalidated on pricing
  changes, and the OG image is generated once per report rather than per request.

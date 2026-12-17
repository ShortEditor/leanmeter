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

## Keeping LLM cost and latency bounded

- The LLM is called in exactly one route, for intake, and never for arithmetic.
- Input is capped by length before the call, and the schema caps every number it
  can return.
- Per-IP rate limiting on both the intake route and the lead form.
- A hard daily spend cap is enforced in code: the route checks the day's spend
  counter before calling the model, and returns the manual form when the cap is
  reached. The failure mode is a slower form, never a bigger bill.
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

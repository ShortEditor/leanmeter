# Retrospective

> **Status: partly written.** Sections marked **[MINE TO ANSWER]** are personal
> reflection and are deliberately left for me to write in my own words. Nothing
> below puts an opinion in my mouth that I did not actually form.

## 1. The hardest bug you hit, and how you found it

**Facts from the build, which the history and CI logs back up:**

The hardest failure in the first two days was the form's persistence, and it was
a design problem rather than a typo. The first version read `localStorage` in a
mount effect and called `setState` from it. That is the obvious way to do it, and
it is wrong in three ways at once: it trips the React Hooks lint rule
(`react-hooks/set-state-in-effect`), it causes a second render on every page load,
and it cannot work on the server, so the first paint and the hydrated paint
disagree.

CI caught it on the first push (run 49959656781, lint step). The fix was to stop
treating the browser as something to copy into component state and to treat it as
what it is: an external store. The workload now lives behind
`useSyncExternalStore` with a server snapshot and a browser snapshot, so the server
renders a blank line, hydration agrees with it, and the stored workload takes over
immediately after.

A second, smaller one is worth recording because it shows the shape of the cost
engine: the levers have to be applied in a fixed order and each one priced on the
running total, otherwise caching and downgrade both claim the same dollars. The
test that pins this down (`tests/engine.test.ts`, "never double-counts") was
written before the fix was trusted, and it is the test I would keep if I could
keep only one.

**[MINE TO ANSWER]** What I suspected first, the wrong paths I tried before the
store approach, and how long it took me to see it.

## 2. A decision you reversed during the week, and what changed your mind

**Facts:**

- **The open-weight provider changed.** The plan was Llama on Groq or Together,
  following the brief's own example. On 2026-12-17 Groq listed Llama 3.1 8B and
  3.3 70B at "Contact Sales" with no published per-token price. A cost tool
  cannot be built on a number that does not exist, so the open-weight slot went
  to Together's openly-licensed catalogue (GLM-5.3, Muse Spark Open, Qwen3.5 9B),
  which publishes prices. Recorded in `PRICING_SOURCES.md`.
- **The form's persistence changed shape**, as described above: from component
  state mirrored into `localStorage`, to `localStorage` exposed as an external
  store.
- **I stopped treating price and provider reputation as proxies for quality.**
  The first version of the tier table was going to rank models by their position
  in the provider's line-up: flagship, mid, small. The benchmarks broke that
  assumption twice in one afternoon. Mistral Large 4, their flagship, measures 26
  on the Artificial Analysis intelligence index, below the mid-tier floor, so it
  cannot carry a line that needs frontier quality however much it costs. DeepSeek
  Flash measures 41 while V4 Pro measures 23, at a fifth of the price, so the
  cheaper model is the better one. The tiers are now built from published scores
  with the source on every row, and the two surprises are written into
  MODEL_TIERS.md rather than smoothed over.

**[MINE TO ANSWER]** Which of these I would call the real reversal, and what it
cost me.

## 3. How your intake prompt evolved

**Facts:** The intake prompt is specified in `PROMPTS.md` and lands with the
feature. The design decision already made is that the model chooses from a closed
list of model ids passed in the prompt, and its output is validated against the
same Zod schema the manual form uses, so an invented model name fails validation
instead of reaching the pricing table.

**[MINE TO ANSWER]** One input that broke an early version of the prompt, and the
change that fixed it. This has to come from the actual prompt iterations on days 4
and 5.

## 4. How you used AI coding tools

**This section is factual about how the build actually happened.**

- **What was used.** The implementation was written substantially by an AI agent
  (Instinct), working from the assignment brief under my direction. That covers
  the scaffolding, the pricing table, the cost engine, the form, the tests and
  the documentation. The agent also read the provider pricing pages and recorded
  the numbers with their source URLs and the date each was checked.
- **What it was not trusted with.** Not the arithmetic: the cost engine is
  deterministic code covered by tests, and the AI is kept out of every number in
  the report. Not the prices: no price was recalled from memory, each was read
  from the provider's own page and dated, because a model's memory of a price is
  a guess with a confident tone. Not the customer conversations, which are
  interviews with real people and cannot be generated. Not the submission itself,
  which is mine to make.
- **Where it was wrong, and what caught it.** Two of the first three pushes
  failed CI. The first was the mount-effect `setState` described in question 1.
  The second was a test importing `PROVIDER_IDS` from the module that re-exports
  types rather than the one that defines them, which type-checking caught
  immediately. Neither reached a reviewer because the workflow runs lint,
  type-check and tests on every push, which is the reason to have it on day one
  rather than day six.
- **The honest framing.** AI wrote most of the code. The judgment calls that
  shaped it were made deliberately: AI is used in exactly one place, the maths is
  deterministic, every price is sourced and dated, and the fallback path works
  with the AI switched off.

**[MINE TO ANSWER]** Which AI tools I personally used across the week, what I
chose not to hand over, and the moment I caught a tool being wrong in my own
words.

## 5. Self-rating, 1 to 10

**[MINE TO ANSWER]** Ratings for discipline, code quality, design sense,
problem-solving and product thinking, one sentence of reasoning each. Deliberately
left blank: a self-assessment written by the tool that did the work is worth
nothing to a reader.

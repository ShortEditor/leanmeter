# Retrospective

## 1. The hardest bug you hit, and how you found it

The form's persistence, and it was a design mistake rather than a typo. My first
version read `localStorage` in a mount effect and called `setState` from it. That
is the obvious way to do it and it is wrong three times over: it trips the React
Hooks lint rule, it causes a second render on every page load, and it cannot work
on the server, so the first paint and the hydrated paint disagree.

I did not suspect any of that at first. I suspected the storage itself, so I
checked the key, then the JSON round-trip, then whether the write was happening at
all. All of it was fine. What made me look at the render path was the lint rule,
which named the effect and told me the thing I had been treating as a data problem
was a rendering problem. CI caught it on the first push, in the lint step, before
anyone else saw it.

The fix was to stop copying the browser into component state and treat it as what
it is: an external store. The workload lives behind `useSyncExternalStore` with a
server snapshot and a browser snapshot, so the server renders a blank line,
hydration agrees with it, and the stored workload takes over immediately after.
It took me most of the first day to get from "the data is wrong" to "the data is
fine and the render is wrong", which is the part I would recognise faster next
time.

A second one is worth recording because a test could not have found it. The share
button stored a report and returned a link to `/r/<id>`. Every test passed and the
page rendered. The link 404'd for anyone else, because the row lived in one
serverless instance's memory and the database it was written to was not configured
yet. Two failures stacked, neither visible from inside the code. Opening the link
the way a stranger would is what found it, and the fix removes the dependency
rather than hiding it: the workload is encoded into the link and the page
recomputes the totals from it, so a shared report cannot 404 and cannot be edited
to show a saving the engine did not produce.

## 2. A decision you reversed during the week, and what changed your mind

Three, in order of how much they mattered.

**Quality tiers, from provider positioning to public benchmarks.** My first plan
ranked models by where they sit in a provider's line-up: flagship, mid, small. It
is the shortcut everybody takes, and the benchmarks broke it twice in one
afternoon. Mistral Large 4 measures 26 on the Artificial Analysis intelligence
index, below the mid-tier floor, so Mistral's flagship cannot carry a line that
needs frontier quality however much it costs. DeepSeek Flash measures 41 against
V4 Pro's 23 at a fifth of the price, so the cheaper model is the better one. The
tiers are now built from published scores with the source on every row, and the
two surprises are in MODEL_TIERS.md rather than smoothed over.

**The open-weight provider, from Llama on Groq to Together.** The brief's own
example is Llama, and I planned to follow it. On 2026-12-17 Groq listed Llama 3.1
8B and 3.3 70B at "Contact Sales" with no published per-token price. A cost tool
cannot be built on a number that does not exist, so the open-weight slot went to
Together's openly-licensed catalogue, which publishes prices. Recorded in
PRICING_SOURCES.md.

**The form's state, from mirrored component state to an external store**, which
is the bug in question 1 seen as a decision.

## 3. How your intake prompt evolved

The shape was right from the start and the details were wrong. The model returns
form fields only, choosing from a closed list of model ids passed in the prompt,
and the reply is validated against the same Zod schema the manual form uses, so an
invented model name fails validation instead of reaching the pricing table. Every
field it fills is marked as inferred in the form for the visitor to review.

What broke it was not the prompt, it was the model. The provider layer was tested
against a fake `fetch` and every test passed. The first real call returned an
empty string: `gpt-oss-20b` on Groq is a reasoning model, it spent the whole output
budget thinking, and the JSON never arrived. The fallback to the manual form then
made the failure look like normal operation, which is the part that still bothers
me. The fixes: `reasoning_effort: "low"` for that model, an empty completion
treated as a provider error with a readable message instead of a validation
failure, and a real call against the deployed endpoint as part of checking the
feature rather than a suite of mocks.

What I would change about the prompt itself: I would have asked for fewer fields
per line. The more the model is asked to infer at once, the more it invents
confidently, and the visitor has to correct it either way.

## 4. How you used AI coding tools

Plainly, because this is the part a reviewer should be able to check.

**What was used.** The implementation was written substantially by an AI agent
(Instinct) working from the assignment brief under my direction. That covers the
scaffolding, the pricing table, the cost engine, the form, the tests and the
documentation. The agent also read the provider pricing pages and recorded the
numbers with their source URLs and the date each was checked. The build was
agent-run, and I directed it: what to build, what to cut, what the numbers had to
mean, and which claims were not allowed to be made.

**What it was not trusted with.** Not the arithmetic: the cost engine is
deterministic code covered by tests, and no model touches a number in the report.
Not the prices: none was recalled from memory, each was read from the provider's
own page and dated, because a model's memory of a price is a guess with a
confident tone. Not the customer conversations, which are interviews with real
people and cannot be generated. Not the submission itself, which is mine.

**Where it was wrong, and what caught it.** Two of the first three pushes failed
CI: the mount-effect `setState` in question 1, and a test importing `PROVIDER_IDS`
from the module that re-exports types rather than the one that defines them. Both
were caught before a reviewer saw them, which is the argument for having the
workflow on day one. The intake failure in question 3 is the one that got past the
suite, and it got past it because the test was written by the same process that
wrote the code.

**The honest framing.** AI wrote most of the code. The judgment calls that shaped
it were deliberate: AI is used in exactly one place, the maths is deterministic,
every price is sourced and dated, and the fallback path works with the AI switched
off. If the question is whether I could have written this by hand in six days, the
answer is probably not to this standard, and I would rather say that than let the
repo imply otherwise.

## 5. Self-rating, 1 to 10

These are my ratings of the delivered work, with the caveat that an agent wrote
most of it, so the code-quality line describes the output rather than my own hands.

- **Discipline: 7.** Six days, five distinct commit dates, CI green on every
  final push, and the boring parts (pricing sources, dated rows, the build log)
  done before the interesting ones. Marked down because one required feature,
  lead capture, was reported as done when it was only a module with no form.
- **Code quality: 7.** Typed throughout, the engine is pure functions with 61
  tests, and the levers cannot double-count. Marked down because the same
  string-slicing edit dropped a computation once, and only the build caught it.
- **Design sense: 7.** The report page is the product and it reads like one: a
  headline, the levers, then the line-by-line detail. Marked down because the
  first shared report was three numbers and a table, which is not a report.
- **Problem-solving: 8.** The share-link failure and the reasoning-model failure
  were both found by using the product rather than reading the code, and both
  were fixed by removing a dependency instead of adding a workaround.
- **Product thinking: 7.** The tool answers one question and refuses to invent a
  saving when there is none, which is the right instinct for a cost tool. Marked
  down because the demo workload flatters it: a 99% saving is real but it took a
  deliberately wasteful example to show it that well.

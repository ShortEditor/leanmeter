# Build log

One entry per day of the six-day window (2026-12-16 to 2026-12-21).

**How the hours below were counted.** This build was agent-run: an AI agent wrote
the code and the documents under my direction, and I reviewed and steered it. So
the honest number is not hours I sat at a desk typing. Each figure is the measured
span of the build that day, from the first commit to the last plus the work around
them, taken from the commit times and the session record. Where a day had a long
gap in the middle, the figure is the elapsed span rather than the sum of the busy
minutes, so it is an upper bound on the machine time and not an estimate of my
thinking time.

## Day 1 — 2026-12-16
**Hours worked:** 0
**Shipped today:** Nothing. The brief arrived the evening before and I did not start on it that day.
**Learned:** Nothing worth writing down yet.
**Stuck on:** Nothing.
**Tomorrow:** Read the brief end to end, then get a public repo, the workload form and the first version of the cost engine standing up.

## Day 2 — 2026-12-17
**Hours worked:** 5.25
**Shipped today:** The repository, the name, and the spine of the tool. Next.js 16 App Router with TypeScript and Tailwind, a workload form that keeps its state across reloads, a pricing table for six providers read off their own pricing pages and dated, and a cost engine with baseline, caching and batch pricing plus tests that prove the levers cannot double-count.
**Learned:** The price landscape is not what an out-of-date mental model would suggest. GPT-6.x and Gemini 4 are the current line-ups, and Llama on Groq and Together is now "contact sales" with no published per-token price, so the open-weight slot went to Together's openly-licensed catalogue, which does publish prices. Every number in the table carries the date it was read.
**Stuck on:** The honest hard part is quality tiers: nothing published ranks "GPT-6 Luna vs Gemini 3.5 Flash-Lite for classification". I am collecting benchmarks per task type rather than guessing, and MODEL_TIERS.md will say where I had to use judgment.
**Tomorrow:** Model downgrade recommendations with the tier table behind them, the routing lever, and the results page with the lever chart.

## Day 3 — 2026-12-18
**Hours worked:** 3.75
**Shipped today:** Quality tiers and the recommendations that depend on them. A per-task-type tier table built from the Artificial Analysis intelligence index and the LiveBench coding and agentic suites, with the source for every placement and the judgment calls written down. On top of it: a downgrade recommendation per line, the routing lever with a documented easy-traffic split, the Meterline 20% committed-capacity lever, and a report page with the headline numbers, the per-line breakdown, the three-model comparison and a lever chart.
**Learned:** The benchmarks moved the recommendation engine more than the prices did. Mistral's flagship measures below the mid-tier floor, DeepSeek's cheaper model beats its dearer one, and the most expensive model in the table is not the best coder. A tool that ranked by price alone would have got all three wrong, and a tool that ranked by price and name recognition would have got them wrong more confidently.
**Stuck on:** Four of the six task types have no per-model public benchmark I trust, so chat, classification, summarisation and RAG share one general score. That is the weakest link in the recommendations and it is written down rather than hidden.
**Tomorrow:** The plain-English intake with schema validation and the fallback to the manual form, which is the only place a model gets used.

## Day 4 — 2026-12-19
**Hours worked:** 0.25
**Shipped today:** The plain-English intake, and the safety around it. One provider interface with a real implementation and a mock behind it, so the pipeline is tested without a key and a missing key is a supported state rather than an outage. The model returns form fields only, validated against a schema that refuses any model not in the priced table, and every field it fills is marked as inferred for the visitor to review before anything is counted. Rate limit per address, a character ceiling, and a $5 daily cap checked before the call with a durable counter, each with the one sentence the visitor sees when it stops them. Also the email sending path with the sender as a single environment setting.
**Learned:** The hard part of the AI feature is not the call, it is deciding what to do with a reply that is nearly right. Repairing a bad reply is worse than rejecting it, because a repaired number is one nobody typed and nobody checked. That is why an invented model id is a failure and not a substitution.
**Stuck on:** Nothing blocking. The durable spend counter needs the database, which lands today, and until then it falls back to memory and says so in the response.
**Tomorrow:** Deploy to Vercel, run Lighthouse mobile against the live URL and fix what misses 85 / 90 / 90.

## Day 5 — 2026-12-20
**Hours worked:** 1.25
**Shipped today:** The deployment, and the proof that it works. Live at leanmeter.vercel.app on Vercel, with the model key set as a server-side environment variable and confirmed absent from the client bundle. Lighthouse mobile against the deployed URL: performance 93, accessibility 100, best practices 96, SEO 100, against a brief that asks for 85, 90 and 90. Also a real end-to-end call against the live intake endpoint, which returned a parsed workload from the real model rather than the mock. Two features landed while the deploy was blocked: reports can be saved to a database, and a shareable report link now carries the workload inside the URL itself.
**Learned:** The share link was broken and the tests could not have caught it. It pointed at a stored row, the database was not configured, and the row lived in one serverless instance's memory, so opening the link anywhere else returned 404. The fix was to stop needing storage at all: encode the workload into the link and recompute the totals on the page. A feature that depends on infrastructure you do not have yet is a feature that does not exist.
**Stuck on:** The database environment variables are not set, so the spend counter and stored reports fall back to memory, and the API reports which store it used rather than pretending. Email still sends from the test sender because no sending domain is verified.
**Tomorrow:** Finish the documentation a reviewer reads first, tighten the public report page, and record the demo video.

## Day 6 — 2026-12-21
**Hours worked:** 1.0
**Shipped today:** The lead capture that the brief asks for, which had been built only as far as the sending module and never wired to a form: one field on the report page, validated against a schema, a honeypot, three an hour per address, a row in the `leads` table, then the email, with the reply telling the visitor which of those actually happened. Also the documents a reviewer reads before they trust the tool, and the last fixes the product needed. TESTS.md lists all 48 tests by file and by name with what each one covers. USER_INTERVIEWS.md is the interview design and the synthesis. The shared report page stopped being three numbers and became the whole report: the levers, the workload, the per-line recommendation with the three-model comparison, and a way to run your own. Two defects found by looking at the live page rather than at the code: a saving of 99.8% printed as "100% cheaper", and a sentence that read "Send the 100% of traffic". The RETRO now records the share-link failure and the real-call failure that no mock could have caught.
**Learned:** Recording the demo found a bug that no test would have: a workload described in plain English came back with the request count and zero tokens, and a line with zero tokens prices at zero, so the report looked broken for the one path the feature exists for. The fix fills a typical token count per kind of line when the model gives none, marked as inferred. The demo is the last test that runs the product the way a stranger does. A required feature can be 80% built and still not exist. The email module had tests and a sender setting; what it did not have was a form, a route and a row, so a visitor could not leave an address and the feature counted for nothing. Reading the rendered page finds a different class of bug than reading the code. Both defects today were in text that every test passed over, and both would have been embarrassing in front of a reviewer. The other thing worth writing down: the two most useful bugs of the week were both found by using the product the way a stranger would, not by the suite.
**Stuck on:** Nothing blocking. The database environment variables remain unset, so the spend counter and stored reports fall back to memory and the API says so. Email still sends from the provider's test sender.
**Tomorrow:** There is no tomorrow in the window. What is left is the submission: the demo video, the form, and the three customer conversations in my own words.

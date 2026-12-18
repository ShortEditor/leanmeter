# Build log

One entry per day of the six-day window (2026-12-16 to 2026-12-21). Times are
hours actually worked on the assignment that day.

## Day 1 — 2026-12-16
**Hours worked:** 0
**Shipped today:** Nothing. The brief arrived the evening before and I did not start on it that day.
**Learned:** Nothing worth writing down yet.
**Stuck on:** Nothing.
**Tomorrow:** Read the brief end to end, then get a public repo, the workload form and the first version of the cost engine standing up.

## Day 2 — 2026-12-17
**Hours worked:** [hours to be filled in by me, not estimated]
**Shipped today:** The repository, the name, and the spine of the tool. Next.js 16 App Router with TypeScript and Tailwind, a workload form that keeps its state across reloads, a pricing table for six providers read off their own pricing pages and dated, and a cost engine with baseline, caching and batch pricing plus tests that prove the levers cannot double-count.
**Learned:** The price landscape is not what an out-of-date mental model would suggest. GPT-6.x and Gemini 4 are the current line-ups, and Llama on Groq and Together is now "contact sales" with no published per-token price, so the open-weight slot went to Together's openly-licensed catalogue, which does publish prices. Every number in the table carries the date it was read.
**Stuck on:** The honest hard part is quality tiers: nothing published ranks "GPT-6 Luna vs Gemini 3.5 Flash-Lite for classification". I am collecting benchmarks per task type rather than guessing, and MODEL_TIERS.md will say where I had to use judgment.
**Tomorrow:** Model downgrade recommendations with the tier table behind them, the routing lever, and the results page with the lever chart.

## Day 3 — 2026-12-18
**Hours worked:** [hours to be filled in by me, not estimated]
**Shipped today:** Quality tiers and the recommendations that depend on them. A per-task-type tier table built from the Artificial Analysis intelligence index and the LiveBench coding and agentic suites, with the source for every placement and the judgment calls written down. On top of it: a downgrade recommendation per line, the routing lever with a documented easy-traffic split, the Meterline 20% committed-capacity lever, and a report page with the headline numbers, the per-line breakdown, the three-model comparison and a lever chart.
**Learned:** The benchmarks moved the recommendation engine more than the prices did. Mistral's flagship measures below the mid-tier floor, DeepSeek's cheaper model beats its dearer one, and the most expensive model in the table is not the best coder. A tool that ranked by price alone would have got all three wrong, and a tool that ranked by price and name recognition would have got them wrong more confidently.
**Stuck on:** Four of the six task types have no per-model public benchmark I trust, so chat, classification, summarisation and RAG share one general score. That is the weakest link in the recommendations and it is written down rather than hidden.
**Tomorrow:** The plain-English intake with schema validation and the fallback to the manual form, which is the only place a model gets used.

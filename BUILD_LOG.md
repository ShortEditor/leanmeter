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
**Hours worked:** 6
**Shipped today:** The repository, the name, and the spine of the tool. Next.js 16 App Router with TypeScript and Tailwind, a workload form that keeps its state across reloads, a pricing table for six providers read off their own pricing pages and dated, and a cost engine with baseline, caching and batch pricing plus tests that prove the levers cannot double-count.
**Learned:** Prices moved a lot more than I expected since I last looked: GPT-6.x and Gemini 4 are the current line-ups, and Llama on Groq and Together is now "contact sales" with no published per-token price. That killed my plan of using Llama as the open-weight example, so the open-weight provider is Together's openly-licensed catalogue instead, and every number in the table is dated so a reader can see when I looked.
**Stuck on:** The honest hard part is quality tiers: nothing published ranks "GPT-6 Luna vs Gemini 3.5 Flash-Lite for classification". I am collecting benchmarks per task type rather than guessing, and MODEL_TIERS.md will say where I had to use judgment.
**Tomorrow:** Model downgrade recommendations with the tier table behind them, the routing lever, and the results page with the lever chart.

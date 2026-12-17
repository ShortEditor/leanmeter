# Pricing sources

Every price in the engine, read from the provider's own pricing page on the
date shown. Rates are USD per 1M tokens at the standard list rate.

Where a provider publishes several speeds or tiers, the **standard** rate is the
one used, and the batch multiplier is applied separately in the engine. Where a
provider publishes peak and off-peak rates, the **higher** rate is used, so the
tool under-promises savings rather than inventing them.

All prices checked **2026-12-17**.

## OpenAI

Source: <https://platform.openai.com/docs/pricing>

- gpt-6.3-astra: input $8.00 / output $40.00 per 1M tokens — <https://platform.openai.com/docs/pricing> — checked 2026-12-17
- gpt-6.2-sol: input $2.00 / output $10.00 per 1M tokens — <https://platform.openai.com/docs/pricing> — checked 2026-12-17
- gpt-6-luna: input $0.10 / output $0.50 per 1M tokens — <https://platform.openai.com/docs/pricing> — checked 2026-12-17
- Prompt caching: cached input $0.40 / $0.10 / $0.01 per 1M tokens for Astra / Sol / Luna, 30-minute cache write $10.00 / $2.50 / $0.125 — <https://platform.openai.com/docs/pricing> — checked 2026-12-17
- Batch: 50% of standard on both input and output (Batch API table on the same page) — checked 2026-12-17

## Anthropic

Source: <https://docs.claude.com/en/docs/about-claude/pricing>

- Claude Fable 5.2: input $8.00 / output $40.00 per 1M tokens — <https://docs.claude.com/en/docs/about-claude/pricing> — checked 2026-12-17
- Claude Sonnet 5.5: input $2.00 / output $10.00 per 1M tokens — <https://docs.claude.com/en/docs/about-claude/pricing> — checked 2026-12-17
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens for prompts up to 100k tokens — <https://docs.claude.com/en/docs/about-claude/pricing> — checked 2026-12-17
- Prompt caching: write $10.00 / read $0.20 per 1M for Fable 5.2; write $2.50 / read $0.10 for Sonnet 5.5; write $0.125 / read $0.01 for Haiku 5.5 (5-minute cache) — <https://docs.claude.com/en/docs/about-claude/pricing> — checked 2026-12-17
- Batch: 50% discount on both input and output tokens — <https://docs.claude.com/en/docs/about-claude/pricing> — checked 2026-12-17

## Google (Gemini)

Source: <https://ai.google.dev/gemini-api/docs/pricing>

- gemini-4-carbon: input $4.00 / output $20.00 per 1M tokens — <https://ai.google.dev/gemini-api/docs/pricing> — checked 2026-12-17
- gemini-4-neon: input $3.00 / output $15.00 per 1M tokens — <https://ai.google.dev/gemini-api/docs/pricing> — checked 2026-12-17
- gemini-3.5-flash-lite: input $0.30 / output $2.50 per 1M tokens — <https://ai.google.dev/gemini-api/docs/pricing> — checked 2026-12-17
- Context caching: $0.20 / $0.15 / $0.03 per 1M tokens read. Gemini 4 models are implicit-caching only and publish no separate write charge before 2027-01-12 — <https://ai.google.dev/gemini-api/docs/pricing> — checked 2026-12-17
- Batch: 50% cost reduction — <https://ai.google.dev/gemini-api/docs/pricing> — checked 2026-12-17

## Mistral

Source: <https://docs.mistral.ai/inference/pricing>

- Mistral Large 4: input $0.70 / output $2.10 per 1M tokens — <https://docs.mistral.ai/inference/pricing> — checked 2026-12-17
- Mistral Small 4: input $0.15 / output $0.60 per 1M tokens — <https://docs.mistral.ai/inference/pricing> — checked 2026-12-17
- Ministral 3 (3B): input $0.10 / output $0.10 per 1M tokens — <https://docs.mistral.ai/inference/pricing> — checked 2026-12-17
- Cached input: $0.07 per 1M for Mistral Large 4. Small 4 and Ministral 3 publish no cached rate — <https://docs.mistral.ai/inference/pricing> — checked 2026-12-17
- Batch: 50% reduction on batch processing — <https://mistral.ai/pricing> — checked 2026-12-17

## DeepSeek

Source: <https://api-docs.deepseek.com/quick_start/pricing>

- deepseek-v4-pro: input $1.32 / output $3.96 per 1M tokens at peak — <https://api-docs.deepseek.com/quick_start/pricing> — checked 2026-12-17
- deepseek-flash: input $0.30 / output $1.20 per 1M tokens at peak — <https://api-docs.deepseek.com/quick_start/pricing> — checked 2026-12-17
- Prompt caching: cache hit $0.044 (pro) and $0.006 (flash) per 1M tokens. No separate write charge — <https://api-docs.deepseek.com/quick_start/pricing> — checked 2026-12-17
- Batch: no batch tier published — checked 2026-12-17

DeepSeek publishes two model tiers, not three, so the table has no mid rung for
this provider. The engine treats that honestly: a line on DeepSeek can only be
downgraded to the model that exists.

## Together AI (open-weight models)

Source: <https://www.together.ai/pricing>

- GLM-5.3: input $1.26 / output $3.96 per 1M tokens, cached input $0.234 — <https://www.together.ai/pricing> — checked 2026-12-17
- Muse Spark Open 816B A42B: input $1.25 / output $4.25 per 1M tokens, cached input $0.15 — <https://www.together.ai/pricing> — checked 2026-12-17
- Qwen3.5 9B: input $0.17 / output $0.25 per 1M tokens — <https://www.together.ai/pricing> — checked 2026-12-17
- Batch: the page has a "Batch API price" column but no value rendered for these models, so the engine records no batch tier rather than assuming 50% — <https://www.together.ai/pricing> — checked 2026-12-17

### Why not Llama on Groq or Together

The brief suggests Llama on Groq or Together as the open-weight example. On
2026-12-17, Groq lists Llama 3.1 8B and Llama 3.3 70B at "Contact Sales" with no
published per-token price, so using it would mean either guessing a number or
dropping the provider from the table. Together's openly-licensed catalogue has
public prices, so the open-weight slot uses models that a reader can verify.

## Things a reader should know

- Cache write share is not published by anyone. The engine assumes 2% of cached
  requests pay a write (one write per 50 requests) and the constant is visible in
  `src/lib/cost/engine.ts` so it can be argued with.
- Promotional prices are avoided. Gemini 3.8 Flash is $0.75 / $3.75 until
  2026-12-31 and $1.50 / $7.50 after, which is exactly the kind of number that
  makes a report look stale a week later, so it is not in the table.

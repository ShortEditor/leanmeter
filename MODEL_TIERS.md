# Quality tiers

The recommendation engine will not move a line to a cheaper model unless that
model clears the line's quality bar for the task it does. This file is where
that bar comes from.

## Method

1. **Base tier** comes from the [Artificial Analysis intelligence
   index](https://artificialanalysis.ai/leaderboards/models): **57 and above is
   tier 1, 30 to 56 is tier 2, below 30 is tier 3.** The thresholds are a
   judgment, chosen so the tier-1 line falls where the frontier models cluster.
2. **Coding and agentic** work get their own placement from the matching
   [LiveBench 2.0](https://livebench.ai/) suite (release 2026-12-16), because
   those two suites separate models that the general index puts close together.
   Coding: 80+ is tier 1, 65 to 79 is tier 2, below 65 is tier 3. Agentic: 80+
   is tier 1, 60 to 79 is tier 2, below 60 is tier 3.
3. **Chat, classification, summarisation and RAG** use the base tier. No public
   per-model suite exists for those tasks that is worth trusting, so this is the
   judgment call described at the bottom of this file.
4. A quality requirement maps to the highest tier it accepts: **must stay
   frontier** accepts tier 1 only, **good enough is fine** accepts tiers 1 and 2,
   **cheapest that works** accepts any tier.

## The table

Tier 1 = meets a frontier bar for that task. Tier 2 = solid. Tier 3 = small and
high-volume. A model that is tier 3 for a task cannot be recommended for it when
the line asks for more.

| Model | Chat | Classification | Summarisation | Code | RAG | Agentic | Placement rests on |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Claude Fable 5.2 | 1 | 1 | 1 | 2 | 1 | 1 | [AA 65](https://artificialanalysis.ai/leaderboards/models), [LiveBench coding 79.2](https://livebench.ai/) |
| GPT-6.3 Astra | 1 | 1 | 1 | 1 | 1 | 2 | [AA 64](https://artificialanalysis.ai/leaderboards/models), [LiveBench coding 88.6, agentic 74.4](https://livebench.ai/) |
| Gemini 4 Neon | 1 | 1 | 1 | 2 | 1 | 1 | [AA 62](https://artificialanalysis.ai/leaderboards/models), [LiveBench overall 85.7](https://livebench.ai/) |
| Gemini 4 Carbon | 1 | 1 | 1 | 1 | 1 | 2 | [AA 60](https://artificialanalysis.ai/leaderboards/models), [LiveBench coding 83.3, agentic 71.8](https://livebench.ai/) |
| GPT-6.2 Sol | 1 | 1 | 1 | 1 | 1 | 2 | [AA 57](https://artificialanalysis.ai/leaderboards/models), [LiveBench agentic 63.6](https://livebench.ai/) |
| Claude Sonnet 5.5 | 2 | 2 | 2 | 2 | 2 | 2 | [AA 55](https://artificialanalysis.ai/leaderboards/models), [LiveBench agentic 62.5, coding 68.7](https://livebench.ai/) |
| DeepSeek Flash (V4.1 Flash 1214) | 2 | 2 | 2 | 2 | 2 | 3 | [AA 41](https://artificialanalysis.ai/leaderboards/models), [LiveBench agentic 45.8](https://livebench.ai/) |
| Claude Haiku 5.5 | 2 | 2 | 2 | 2 | 2 | 3 | [AA 37](https://artificialanalysis.ai/leaderboards/models), [provider doc: classification, extraction, routing](https://docs.claude.com/en/docs/about-claude/pricing) |
| GLM-5.3 | 2 | 2 | 2 | 2 | 2 | 2 | [AA family: GLM-5.4 42, GLM-5.3 Flash 28](https://artificialanalysis.ai/leaderboards/models) |
| GPT-6 Luna | 3 | 3 | 3 | 3 | 3 | 3 | [AA 28](https://artificialanalysis.ai/leaderboards/models) |
| Mistral Large 4 | 3 | 3 | 3 | 3 | 3 | 3 | [AA 26](https://artificialanalysis.ai/leaderboards/models) |
| Muse Spark Open 816B | 3 | 3 | 3 | 3 | 3 | 3 | [AA 25](https://artificialanalysis.ai/leaderboards/models) |
| DeepSeek V4 Pro | 3 | 3 | 3 | 3 | 3 | 3 | [AA 23](https://artificialanalysis.ai/leaderboards/models) |
| Gemini 3.5 Flash-Lite | 3 | 3 | 3 | 3 | 3 | 3 | [AA 12](https://artificialanalysis.ai/leaderboards/models) |
| Mistral Small 4 | 3 | 3 | 3 | 3 | 3 | 3 | [AA 4](https://artificialanalysis.ai/leaderboards/models) |
| Qwen3.5 9B | 3 | 3 | 3 | 3 | 3 | 3 | Unmeasured; 9B open-weight class |
| Ministral 3 (3B) | 3 | 3 | 3 | 3 | 3 | 3 | Unmeasured; 3B edge class |

## What the table says that surprised me

- **Mistral's flagship is tier 3.** Mistral Large 4 costs $0.70 / $2.10 per 1M
  and measures 26 on the intelligence index, below the mid-tier floor. It is
  cheap, but it is not a frontier model and the report will not pretend it is.
- **DeepSeek's cheaper model is the better one.** Flash measures 41, V4 Pro 23,
  and Flash costs a fifth as much. V4 Pro is tier 3 for every task.
- **Gemini 4 Neon beats Gemini 4 Carbon on both benchmarks and costs less.**
  Carbon is the more expensive flagship; Neon scores 85.7 overall against 82.2.
- **The most expensive model is not the best coder.** Fable 5.2 leads the
  intelligence index but scores 79.2 on LiveBench coding against Astra's 88.6,
  so it is tier 2 for code.

## Where I used judgment

1. **The threshold values.** 57/30 on the intelligence index and 80/65 on
   LiveBench are chosen, not published. Different cut-offs would move models
   between tiers, and the numbers are in `src/lib/tiers/data.ts` so they can be
   argued with.
2. **Four task types share one tier.** Chat, classification, summarisation and
   RAG have no per-model public suite I trust, so they use the general index plus
   what the provider says the model is for. A model can be excellent at chat and
   mediocre at extraction, and this table would not know.
3. **Three models are placed without a measurement.** GLM-5.3 by family
   interpolation, Qwen3.5 9B and Ministral 3 by parameter count. They are marked
   `judgment` in the data file rather than given a number they do not have.
4. **One benchmark is not a proof.** LiveBench agentic puts Astra (74.4) below
   Fable (82.9) and Neon (82.6). I trust it enough to place Astra at tier 2 for
   agentic work, but a single suite is a thin basis for that, and the report says
   which suite the placement came from so a reader can disagree.

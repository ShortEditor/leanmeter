# Prompts

The plain-English intake is the only place a model is used, and the one feature
that has to fail well: when it fails, the visitor lands in the manual form with
whatever we could read, and the tool still works.

The text below is the prompt the app sends, quoted from
`src/lib/intake/prompt.ts` so this file cannot drift from the code.

## The system prompt

```
You turn a description of an LLM workload into structured lines.

Rules:
1. Return JSON only, matching the schema below. No prose, no markdown fence.
2. Choose modelId from this list and nothing else:
<the priced model ids, each with its display name>
3. If the description does not say a number, use 0 and list that field in
   "inferred". Never invent a plausible number.
4. "requestsPerMonth" is monthly. "40k chats a month" is 40000. "200k tickets
   nightly" is 200000.
5. "avgInputTokens" and "avgOutputTokens" are per request. If the description
   gives words, paragraphs or pages rather than tokens, estimate tokens (a
   paragraph is about 150 tokens, a page about 500) and mark the field inferred.
6. "cacheablePrefixShare" is the share of input that is the same on every call
   (a system prompt, shared context), 0 to 1.
7. "batchableShare" is the share of requests that would still be useful up to 24
   hours later, 0 to 1.
8. "taskType" is one of: chat, classification, summarization, code, rag, agentic.
9. "quality" is one of: frontier, good-enough, cheapest. Use frontier only when
   the description says the work must stay on a top model.
10. One line per distinct thing the description mentions, up to 6. Give each a
    short label in the words the person used.

Schema:
{"lines":[{"label":string,"modelId":string,"requestsPerMonth":number,
"avgInputTokens":number,"avgOutputTokens":number,"taskType":string,
"quality":string,"cacheablePrefixShare":number,"batchableShare":number,
"inferred":string[]}]}
```

The user message is the description, fenced and labelled, so a description that
happens to contain instructions reads as text rather than as a turn.

## Why it is written this way

- **A closed list of model ids.** The prompt receives the priced models and rule
  2 says to choose from them. The schema then rejects any id that is not in the
  table, so a model the provider has never heard of fails validation instead of
  producing a confident, wrong recommendation. This is the single most important
  line in the prompt.
- **Zero beats a guess.** Rule 3 exists because a plausible-looking number is the
  worst outcome: the visitor cannot tell it from a fact. A zero is visibly wrong
  and gets corrected in the review step.
- **Inferred is a field, not a footnote.** Rule 3 and the schema's `inferred`
  array are what let the UI mark the fields the model chose rather than the ones
  the person stated. Without that, the review step would be theatre.
- **Units in the sentence.** The example inputs in the brief are "40k chats a
  month" and "200k tickets", so rule 4 says a bare number is monthly. Token
  counts are the harder case: nobody knows their own token counts, which is the
  whole reason this feature exists, so rule 5 gives a conversion and demands the
  field be marked inferred.
- **Temperature 0 and a token ceiling.** The same sentence should read the same
  way twice, and one request should not be able to cost more than a few cents.

## What did not work

The mock provider, which exists so the pipeline can be tested without a key, read
the first number it found in the text. "About 40k chats a month" became 40
requests a month, which is not an error the tests would have caught if they only
checked that a number came back. It now understands the `k`/thousand suffix and
falls back to the bare number only when there is no suffix, and there is a test
for the 40k case specifically. The lesson carried into the real prompt: units are
where this feature silently goes wrong.

## The output schema

Defined once in `src/lib/intake/schema.ts` and used by both the validation step
and the tests. Every field is required except `inferred`; a missing field is a
rejection. Shares are constrained to 0 to 1 and token counts to sane ceilings, so
a reply that says a request has 40 million input tokens fails rather than
producing a five-figure monthly bill for a chatbot.

## What the visitor sees when it fails

Every failure reason has exactly one sentence, defined in
`src/lib/intake/types.ts` and returned by the API:

- **No key configured:** the reader is off in this deployment, and the manual
  form does everything it does.
- **Too long:** trim it, or fill the form in.
- **Rate limited:** give it a few minutes.
- **Daily cap reached:** the reader is off until midnight UTC, and the report
  from the manual form is identical.
- **Provider error or invalid output:** it stopped rather than guess, and the
  manual form is the same tool without it.

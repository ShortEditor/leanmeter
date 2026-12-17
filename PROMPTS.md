# Prompts

The plain-English intake is the only place a model is used, and it is the one
feature that must fail well: when it fails, the visitor lands in the manual form
with what we could parse, and the tool still works.

## What the model is asked to do

Turn one sentence into the same structured workload lines the form collects:

- provider and model, from a closed list we pass in
- requests per month
- average input and output tokens per request
- task type: chat, classification/extraction, summarisation, code generation,
  RAG/Q&A, agentic/multi-step
- quality requirement: must stay frontier, good enough is fine, cheapest that works
- share of input that is a repeated prefix
- share of requests that can wait up to 24 hours

The output is validated against `src/lib/workload/schema.ts`, the same schema
the manual form uses. A reply that misses a field, invents a model that is not
in the list, or returns a share outside 0 to 1 is rejected rather than repaired.

## Design intent

- **Closed lists, not free text.** The model chooses from the model ids we pass
  it. A model it invents cannot reach the pricing table, so a hallucinated model
  name fails validation instead of producing a confident wrong number.
- **Mark inferred values.** Every field the model fills is flagged in the review
  step, so the visitor knows what they are trusting.
- **Ask for units, in the sentence.** "40k chats a month" and "200k tickets" are
  the shape of the input, so the prompt says explicitly that a bare number is
  monthly and that token counts may be described as words, paragraphs or pages.

The full prompt text, the JSON schema and the failure cases we tested go here
when the feature lands on day 4.

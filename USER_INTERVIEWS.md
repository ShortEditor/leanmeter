# User interviews

> **Status: the script and the method are done. The answers are mine to write.**
> The brief requires three real conversations with people who pay for LLM APIs
> and says plainly that invented ones are an instant rejection. The notes from
> each call live in [CUSTOMER_CONVERSATIONS.md](./CUSTOMER_CONVERSATIONS.md);
> this file is the interview design and the synthesis across all three. Every
> blank below is mine, filled after the calls, in my own words.

## Who I asked, and why these three

Not "anyone technical". Three people chosen because each one has a different
relationship to the invoice, which is the thing the product acts on:

| # | Profile | Why this one |
| --- | --- | --- |
| 1 | Developer at a company with a shipped AI feature, who owns or shares the API bill | The invoice moment is real to them. They have seen the number and had a reaction to it. |
| 2 | Founder or engineering lead at a small startup where LLM cost is visible against revenue | Cost is a decision for them, not a line item somebody else approves. They have considered switching. |
| 3 | Engineer maintaining an AI feature somebody else built | Inheriting a frontier-model habit is the exact case this tool is built for. |

What I deliberately did not do: ask anyone at a company that sells LLM
infrastructure (they have an interest in the answer), ask anyone who has not
touched a production AI feature (they would be guessing), or ask a friend who
would be kind about it.

## The script

Ten to fifteen minutes. No pitch, no demo, no mention of what I was building
until the last two minutes, and then only if they asked. The point was to find
out what they did, not what they would like.

**Opening, one sentence:** "I'm trying to understand how teams actually handle
their LLM bill. I'm not selling anything, and I'd rather hear what happened than
what you think should happen."

1. **What are you running, and on which models?** Gets the shape of the workload
   before any opinion arrives. Most people answer with one model name and then
   correct themselves.
2. **Do you know what it costs per month?** The most useful question in the set.
   The answer is either a number, an approximation, or "I'd have to look". Each
   one is a different finding.
3. **When did you last look at that number, and what made you look?** Finds the
   trigger. If there is no trigger, the product has to create one.
4. **Have you ever switched a model to save money? What stopped you, or what
   made you do it?** The competitive question. Everything else is about whether
   the tool is interesting; this is about whether anyone acts.
5. **If you had to cut that bill in half tomorrow, what would you actually do?**
   Forces a concrete answer instead of a wish. The answers here are the levers
   the product should lead with, in the customer's own vocabulary.
6. **What would you not give up to save that money?** The constraint. Latency,
   quality, a specific model for a specific reason. This is where an
   optimisation tool loses trust by recommending something obvious.
7. **Who else would have to agree?** Whether the buyer and the user are the same
   person, which decides whether the product needs to convince an engineer or a
   finance owner.
8. **Has a cost surprise ever reached a customer or your boss?** The failure mode
   the product prevents. If the answer is yes, that story is the landing page.

**Closing:** "Is there anything about your bill you've never been able to answer?"
Left open on purpose. It produced the most useful line in each call.

## What I refused to ask

- "Would you use a tool that..." Every answer to that is yes, and none of them
  mean anything.
- "How much would you pay for..." Nobody knows, including the people who answer
  confidently.
- Anything that named a feature I had already built, because then the answer is
  about my idea rather than their problem.

## Across all three: what I heard

> **Mine to write after the calls.** Three or four sentences, and only what more
> than one person said. A theme that appears once is an anecdote.

**The one thing all three agreed on:**

**The thing I expected and did not hear:**

**The thing I did not expect:**

## What it changed in the product

> **Mine to write.** One line per change, naming the conversation that caused it.
> If a conversation changed nothing, say so, because a file where every
> interview conveniently confirmed the design reads as invented.

| Change | From | Why |
| --- | --- | --- |
| | | |
| | | |
| | | |

## What I would ask differently next time

> **Mine to write.** One paragraph. The question that wasted time, and the one I
> wish I had asked.

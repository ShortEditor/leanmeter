# Go to market

## The exact target user

**Head of Engineering or the founding engineer at a 15 to 80 person SaaS company
that shipped its AI feature 6 to 18 months ago.** They own the cloud bill and
answer for it monthly, they have no dedicated FinOps person, and the person who
wrote the LLM integration has usually left or moved teams. In a company under 15
people it is the technical founder; above 80 there is a platform team and the
problem has an owner already.

The second user is the **freelance or agency engineer** who inherits a client's
AI feature and is asked why the API bill doubled.

## The moment they need it

Not "when they think about AI costs". The moment is the **second Tuesday of the
month**, when the provider invoice lands and the number is 40% higher than last
month with no launch to explain it. Or the moment a founder forwards that invoice
to the engineering channel with one word.

What they search for at that moment: "reduce openai api cost", "cheaper
alternative to gpt for classification", "llm cost calculator", "prompt caching
worth it". They are not searching for a product; they are searching for a number
and a permission slip to change the model.

## Where they spend time online

- **Hacker News**, particularly the monthly "Who is hiring" and any thread that
  mentions an API bill. A Show HN is the single highest-leverage launch here.
- **r/LocalLLaMA** and **r/MachineLearning** for the open-weight crowd, and
  **r/ExperiencedDevs** for the "our bill doubled" commiserating threads.
- **Latent Space** and **Simon Willison's blog** for the practitioner audience
  that reads about prompt caching before their manager does.
- **Discords**: the Vercel, Supabase and LangChain communities, where "which
  model should I use for X" is a daily question with no numeric answer.
- **X lists** of AI infra people: the routing-gateway and inference-optimisation
  crowd, who will argue with the numbers publicly, which is free distribution.

## The first 100 users in 30 days, no paid budget

1. **Week 1, the build in public thread.** Post the four benchmark findings as a
   standalone X thread with the numbers: Mistral's flagship measuring below the
   mid-tier floor, DeepSeek's cheaper model beating its dearer one, Gemini 4 Neon
   beating Carbon, and the priciest model losing on coding. Each one is a claim
   someone will want to check, and the tool is where they check it. Target: 20
   users.
2. **Week 1, three communities, one post each.** Hacker News Show HN, r/LocalLLaMA,
   and the Latent Space Discord, all with the same hook: a free tool that says
   which cheaper model would do your job, with every price sourced. Not a launch
   announcement, a "here are the numbers, tell me where they are wrong" post.
   Target: 40 users.
3. **Week 2, answer the questions people already ask.** Search HN and Reddit for
   "cheaper model for classification" and "is prompt caching worth it" from the
   last 90 days, and reply with the actual arithmetic for their case, linking the
   report they can reproduce. Ten thoughtful replies beat one launch. Target: 20.
4. **Week 3, the newsletter pitch.** Latent Space and Ben's Bites both take tool
   submissions. One paragraph, one screenshot of a real report, one number.
   Target: 15.
5. **Week 4, the routing gateways.** Ask the teams behind the open routing tools
   to list it as a calculator, because their users ask this question constantly.
   Target: 5 to 10, but a higher-intent audience than any of the above.

100 visitors who each run one report is the goal; not 100 signups.

## One channel only Meterline could use

**The invoice.** Meterline already sees, per customer, what they spend and how
much of it is going to models that a cheaper one could handle. No competitor has
that. Every committed-use customer gets a monthly line in their statement: "Of
your $4,200 at list price, $1,900 was on workloads that a model one tier down
would have handled at the same measured quality. Here is the report." That is a
retention tool disguised as a sales tool, and it can only exist because Meterline
sits in the request path.

## What good week-1 numbers look like

- **400 to 800 report views** from 100 to 200 unique visitors. A tool people use
  once and leave is still a good tool; the median user will run two reports a
  year, not two a day.
- **25% of visitors run a second report** in the same session, which is the
  signal that the first result was believable.
- **8 to 12% of visitors share or copy a report link.** This is the growth loop
  working or not working, and it is the number to watch.
- **5 to 8% enter an email** to save a report, so 5 to 15 leads from 200 visitors.
- **Zero support questions about where a number came from.** Every report links
  its sources, so a question there means the sourcing failed.

A week with 200 visitors and 12 shares beats 2,000 visitors and 3 shares, because
the shares are the product working.

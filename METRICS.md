# Metrics

## North Star

**Reports that led to a model change within 30 days.**

Not reports run, and not daily active users. A lead-generation tool for a decision
people make twice a year has no daily habit to measure, and optimising for
sessions would push the product toward a dashboard nobody needs. What matters is
whether the number changed someone's behaviour: the model id on a line moved, a
cache was turned on, a batch job got scheduled. The tool's job is to cause that
change, and it either happened or it did not.

It is measurable without an account: the report is saved, the user comes back to
it, and a "did you make this change?" follow-up email goes to anyone who asked for
their report by email. Self-reported, imperfect, and still the closest thing to
the truth available.

## Three input metrics that drive it

1. **Report completion rate.** Visitors who finish the form divided by visitors who
   start it. If people abandon at the token fields, the intake is doing its job
   badly, and that is the single biggest product lever.
2. **Share rate.** Reports that produce a copied or shared link, divided by reports
   run. This is the growth loop, and it is also the honesty check: people share a
   number they believe.
3. **High-savings share.** Reports showing more than $1,000 a month of savings,
   divided by all reports. This is the qualification rate for the sales side. If it
   is too high the tool is flattering people, and if it is too low the traffic is
   wrong for Meterline.

## What I would instrument first

The form itself, before anything else. Where people stop, which field they go back
and change, how often the plain-English intake is used and then abandoned for the
manual form, and how long the whole thing takes. A funnel with five steps and a
drop-off per step costs an afternoon and answers the only question that matters in
week one: is this usable by someone who is not me.

Second: the share action, because it is the loop, and because a share that
produces no visit means the preview card is broken rather than the tool.

Third: the LLM intake, as a cost and a failure rate. Requests that fall back to
the manual form, requests blocked by the cap, and cost per successful reading. A
fallback rate above 10% means the prompt or the provider is wrong, and the tool
will quietly look fine while it happens.

## What number would make me change direction

**If the share rate stays under 2% after 500 reports, the growth loop is not
there** and the product is a utility rather than a distribution asset. At that
point the honest move is to stop treating it as a launch and make it a feature of
Meterline's own onboarding, where the traffic already exists.

The second tripwire is a **high-savings share below 5%**. That would mean the
audience arriving is teams too small to buy committed capacity, and the sales
funnel this exists to feed would be empty no matter how many reports run.

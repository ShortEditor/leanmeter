# Unit economics

Rough numbers, stated so they can be argued with. Every figure below is either an
assumption I have labelled or arithmetic from one.

## What a converted customer is worth

Meterline sells committed-use capacity at a discount. The margin comes from
buying wholesale and reselling with a spread, so the assumption that matters is
the gross margin on that resale.

- **Average contract: $36,000 a year.** A customer spending $3,000 a month on
  list prices, committed for a year. Small enough to be a single signature, large
  enough to matter. Committed-use deals below $1,000 a month are not worth a sales
  conversation.
- **Gross margin on the resale: 20%.** That is the same 20% the tool already
  assumes as the committed-use discount, so it is the number the product is
  built on rather than a separate one invented here.
- **Gross profit per customer: $7,200 a year.**
- **Average contract length: 2 years**, so **$14,400 of gross profit** per
  converted customer, undiscounted.

That last number is the one everything else divides by.

## Customer acquisition cost per channel

The GTM plan has five channels and one of them costs money: my time. At an
opportunity cost of $60 an hour:

| Channel | Time | CAC per lead | Leads to close | CAC per customer |
| --- | --- | --- | --- | --- |
| Build-in-public thread | 3 h, once | $180 / 20 leads = $9 | 40 | $360 |
| Show HN and two community posts | 4 h, once | $240 / 40 leads = $6 | 40 | $240 |
| Answering existing questions | 1 h per reply, 10 replies | $600 / 20 leads = $30 | 40 | $1,200 |
| Newsletter placements | 2 h | $120 / 15 leads = $8 | 40 | $320 |
| Routing-gateway listings | 3 h | $180 / 8 leads = $22 | 25 (warmer) | $900 |

Blended, assuming 100 leads across the first month: **about $1,320 of time for
100 leads, and roughly $700 of acquisition cost per paying customer** at a 40:1
lead-to-customer ratio. Against $14,400 of gross profit, that pays back on the
first customer and never looks expensive again.

The channel that should be cheapest is the one only Meterline has: the invoice
line item. It has no acquisition cost at all, because the customer is already
paying.

## The conversion rates this needs

Working backwards from the funnel the tool actually creates:

- **Report run to call booked: 3%.** This is the weakest assumption in the
  document. A free tool that shows a number has no natural hand-raise, which is
  why the "over $1,000 a month" band gets a prominent offer and the rest get a
  price-drop alert instead.
- **Call booked to paying customer: 20%.** A sales-assisted committed-use deal
  where the prospect already has a report showing their own numbers. Below 15%
  the calls are not qualified; above 30% the tool is under-offering.
- **Report run to paying customer: 0.6%** as the product of the two.

So **167 reports per paying customer**. At $7,200 of annual gross profit each,
that is **$43 of gross profit per report**, which is the number to hold against
the cost of running one. A report costs nothing to compute; the LLM intake costs
about $0.0004 and is capped at $5 a day for the whole site. The economics of the
tool itself are effectively free, which is why it can be given away.

## What would have to be true for $1M ARR in 18 months

$1M of revenue at $36,000 a year per customer is **28 customers**. Not 28,000.

- At 0.6% report-to-customer, 28 customers needs **4,700 reports** over 18
  months, or about **260 a month**, or **9 a day**.
- At 8% share rate, those 4,700 reports produce **376 shared links**, each seen by
  maybe 3 people, so about **1,100 visits** from the loop.
- So the tool needs to reach roughly **9 report runs a day**, sustained, and the
  loop needs to contribute a third of them.

That is a small number, and it is the reason this is a viable lead-generation
asset rather than a startup: 9 reports a day is one good HN post a quarter plus a
working share loop.

**What has to be true:**

1. The 40:1 lead-to-customer ratio holds. If it is 100:1, the tool needs 3x the
   traffic for the same 28 customers.
2. Average contract stays above $36,000. If the tool mostly attracts teams
   spending $400 a month, the sales cost per deal swamps the gross profit and the
   whole model breaks at the bottom.
3. Meterline's 20% resale margin is real. If committed capacity is bought at
   close to list, there is no discount to offer and no product.
4. Somebody answers the calls. 28 customers at a 20% close rate is 140 calls over
   18 months, which is less than one a week, and still needs a person.

The uncomfortable one is 2. A free tool that works will attract exactly the
small, price-sensitive teams who are least able to sign a $36,000 commitment. The
mitigation is the "under $50 a month saved" branch in the product: it tells those
users the truth and offers them an alert instead of a call, which keeps the list
clean and the sales team pointed at the $1,000-plus reports.

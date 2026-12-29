# A kitchen can be wrong at exactly 24 boxes

## What the evidence supports

The intended operator is a home cook who takes recurring orders and late changes by phone. This is desk research using published operator policies and vendor descriptions. There have been no customer interviews, production trials or independent tests of competing products.

| Source | Published behavior | Product decision |
| --- | --- | --- |
| [Jagannath’s Kitchen, Mumbai](https://jagannathskitchen.in/faq.html) | Lunch changes have a previous-evening deadline. Dinner changes have a same-day deadline. The business uses phone and messaging channels. | Keep lunch and dinner independent. Let the operator decide whether to accept a message for the selected service. |
| [Kadam’s LunchBox, Pune](https://kadamslunchbox.com/faqs/) | The business distinguishes skipped days from cancellation and describes a cancellation charge. | A one-day skip preserves the plan. Ending future service is a separate operation. Subscription balances and cancellation fees need a distinct ledger. |
| [TiffinManager](https://www.tiffinmanager.com/pricing) | Advertises subscription pauses and locked kitchen counts. | A snapshot is a starting point. Show what has changed since the cook last acted. |
| [Repeatly](https://repeatly.in/) | Describes skips before a cutoff flowing into the shop list. | Show proposed changes together before applying them. Keep the original count available for reconciliation. |
| [DailyBhojan](https://dailybhojan.com/) | Describes recurring subscriptions, pauses and renewals. | Prioritize the daily exception workflow over building another renewal screen. |

The open question is how often operators actually accept changes after prep starts. Public product pages cannot answer that question or establish that this workflow is unique. If kitchens consistently refuse late requests, a cutoff and communication tool may be more useful.

## Why compare batches twice?

Suppose a cook starts with 24 boxes. Asha skips two and Diya adds two of another meal. An alert based on total quantity sees zero. Even the net change of two extra rotis hides which batch needs them. DabbaBolo groups by meal and normalized instructions, then subtracts quantities per group. The adjustment view keeps separate preparation requirements visible. Free-text notes remain attached to their whole order and need human interpretation.

The first snapshot answers “How far did we move from the plan?” The last acknowledgement answers “What still needs doing?” Acknowledging the first swap moves only the second reference point. If Diya subsequently drops from four to three, the cook sees one Jain box to set aside. Replaying the original swap would double the work. The packing list always uses individual customers, even when their preparation groups cancel out.

The service reducer enforces the sequence. Packed orders must be unpacked before editing. A paid delivery requires reversal before moving back. A new plan cannot silently alter another service already in prep. A rejected set of proposed edits leaves persisted state unchanged. Activity records decisions, but a locally editable history cannot establish tamper resistance.

## Why limit language automation?

The high-cost error is a confident update to the wrong order, service or quantity. Each line needs one matching scheduled name. The operator explicitly selects the date and meal slot. Candidate intents compete using Dice overlap on character trigrams. A minimum score and margin gate a narrow grammar. These heuristic thresholds have no statistical calibration. The interface requires human selection even when a suggestion passes.

Quantities are absolute. “Make it 4” can be checked against a current count of four. “Add two more” can silently double an order if a message is pasted twice, so it stays manual. Questions, compound edits and ambiguous dates also need review. The synthetic examples in [the service suite](../tests/service.test.mjs) are regression cases. They cannot predict accuracy on customer conversations.

## Pilot before scaling

1. Recruit three kitchens with different cutoff policies. Ask each to reconstruct yesterday’s lunch with anonymized order cards. Record when the count became final, who could override it and how adjustments reached packing.
2. Run the existing method and the board in alternating order on matched scenarios. Include a same-count swap, a note-only change, a repeated message, two customers with the same name, a packed order and a future capacity conflict.
3. Have a second person independently prepare the expected list. Count incorrect boxes by meal and instruction, missed changes, time to reconcile, repeated work and incorrect collections. Record manual deferrals separately from wrong suggestions.
4. Only with consent, test redacted phrases from different kitchens on held-out examples. Compare the current ranker against grammar alone. Report correct proposals divided by all proposals, coverage of eligible changes and errors by language. Remove the ranker if it adds no value.
5. Pause trials on a missed dietary instruction, wrong customer update or lost record. Test backup recovery first. Use a shadow run before relying on the board for actual deliveries.

## What would change the architecture?

A second operator packing on a different phone would require shared server state, authenticated kitchen membership, role checks, revision-checked writes and duplicate request protection. Browser storage comparisons only catch some stale edits. Never rely on them for concurrent work. Validate multi-device demand before collecting customer data centrally.

If prepaid credits dominate, separate order fulfillment from a ledger of charges, credits and reversals. If partial batch instructions are common, replace free text with split portions and explicit review. These are research questions for a pilot, not claims about current functionality.

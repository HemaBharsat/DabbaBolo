# Phase 1 requirements · Order to delivery

**Status** Implemented for pilot use · **Baseline** 0.1.0 · **Reviewed** 30 December 2026

## Problem and outcome

A late change can leave the order count unchanged while altering what the cook needs to prepare. A home kitchen owner must see which meals to set aside, which to add and whether packing can proceed. The cook needs the exact instructions. The delivery worker needs an unambiguous handoff.

[Team requirements](PRD-TEAM.md) · [Research](PRODUCT.md) · [Operator walkthrough](GUIDE.md)

## Acceptance criteria

| ID | User need | Observable result | Evidence in [tests](../tests) |
| --- | --- | --- | --- |
| S1 | Schedule regulars | Each selected date fits capacity. Skipping one lunch leaves later dates and dinner intact. | service.test.mjs, browser_smoke.py |
| S2 | Review short messages | Exact names and supported changes produce unchecked options. Ambiguity, dates and duplicate proposals stay out. Editing returns the draft. | review.test.mjs, browser_smoke.py |
| S3 | Protect work in progress | Starting prep locks portions. A meal or note change shows the difference from the last confirmation and pauses forward movement. | service.test.mjs |
| S4 | Track handoffs | Pack precedes delivery. Delivery precedes full payment. A paid order cannot move backwards before reversal. | service.test.mjs, browser_smoke.py |
| S5 | Recover local records | A reload preserves state. Restore checks the candidate before replacing records. | browser_smoke.py and manual check |
| S6 | Work on phone and desktop | Dates work across leap day. Intro can be skipped and replayed. Reduced motion bypasses the sequence. | browser_smoke.py and manual check |

## Reference scenario

From fresh demo Lunch, start prep. Accept Asha's skip and Diya's increase, leaving Kabir unchanged. The revised value is ₹2,600 versus ₹2,570 originally. Both counts are 24.

| Sample adjustment | Rotis | Dry rice | Cooked dal | Cooked sabzi |
| --- | ---: | ---: | ---: | ---: |
| Set aside 2 Homestyle | 4 | 180 g | 260 g | 320 g |
| Add 2 Jain | 6 | 160 g | 240 g | 340 g |

Check the onion instruction separately. These portions are examples. Meal changes retain the agreed per-box price.

## Pilot checks

[Automated results and anonymous human trial protocol](LATE-SWAP-TRIAL.md)

- Export a disposable demo and change a copy's version to 99. Check it and verify that orders remain available. Restore the original to the disposable demo.
- In a fresh profile with reduced motion, confirm immediate board access. In another profile, watch the intro, reload, then replay it from How it works.
- [Run the trial](https://github.com/HemaBharsat/DabbaBolo/issues/7) before calling this workflow field-tested. Measure time to identify both batches, incorrect selections and missed instructions. Stop on an incorrect application, missed note or lost record.

Payment processing, partial collections, automatic cutoffs, stock control, allergen verification, direct chat ingestion and route optimization are outside Phase 1.

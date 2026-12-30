# Phase 2 · Voice orders for a working kitchen

**Proposed for review · 30 December 2026 · No implementation started**

[Product backlog](ROADMAP.md) · [Service rules](PRD.md) · [Team permissions](PRD-TEAM.md) · [Operator guide](GUIDE.md) · [Architecture](ARCHITECTURE.md)

## The outcome

An owner preparing lunch can speak several changes in Marathi, Hindi, English or a mixture, check what the kitchen will make, and approve the correct orders in one place. Success means fewer mistakes and less time away from cooking. A plausible transcript alone does not establish success.

**Constraints** Keep Vercel Hobby and Firebase Spark. Require no payment method, paid inference, hosted model server or metered fallback. Keep typing available throughout. This document proposes tests and targets. It reports no voice benchmark results.

## Walk through a real decision

On 30 December, the owner is looking at today's lunch. Assume tomorrow's fictional lunch includes Rahul, Asha and Neha.

> उद्या राहुलला दोन डबे पाठव, आशाचा डबा बंद ठेव आणि नेहाला कांदा नको.

1. The owner taps **Speak order**, speaks and taps **Stop**. Show recording progress, cancel and a clear microphone indicator. Stop after 20 seconds for the first pilot. Flag truncated speech for review.
2. Show the transcript beside three editable requests. Resolve tomorrow to **31 December 2026** in Asia/Kolkata. Ask **Lunch or Dinner?** The current board is a hint. The speaker did not specify the meal.
3. After the owner chooses Lunch, load that service's orders. Never match against today's roster. Show the exact date and meal again above the review.

| Heard | Proposed review | What needs a decision |
| --- | --- | --- |
| राहुलला दोन डबे | Rahul, 1 → 2 boxes | If two Rahuls exist, show both with route and current order. Require an explicit choice. |
| आशाचा डबा बंद ठेव | Asha, possible skip | Ask whether this means only tomorrow. Never end a recurring plan by voice. |
| नेहाला कांदा नको | Neha, add “No onion” | Keep existing instructions visible. Require separate confirmation of the note and flag conflicts. |

4. Offer optional local read-back of the selected changes, including service, names and quantities. Stop listening during playback. If no suitable local voice exists, use the visible summary. A spoken “yes” cannot save an order.
5. Start with all rows unchecked. Let the owner correct, select or discard each row. Show the net box count **and** the changed meals and notes. Apply only selected, valid changes after a final tap. Unresolved rows stay visible. Show what was saved and where to correct it.

**Counterexample** “Kal Rahul ko do nahi, teen dabbe” requires a date check and confirmation of the corrected quantity. “Kabir ka order cancel mat karna” must never produce a selectable cancellation. Noise or silence produces no draft action.

## Scope and sequence

| Work | Depends on | Deliverable and acceptance check |
| --- | --- | --- |
| V1 · Establish a baseline | Fictional service fixtures and volunteer consent | Record time and errors using existing manual controls. Define expected actions and hold reasons before scoring recordings. Keep the [open human trial](https://github.com/HemaBharsat/DabbaBolo/issues/7) separate from automated results. |
| V2 · Measure speech feasibility | V1 fixtures and two physical Android phones | Compare two multilingual model sizes on identical clips. Document cold download, memory, latency, heat and errors. Choose a model only if it passes the gates below. |
| V3 · Interpret requests | V1 text fixtures, independent of model choice | Split clauses, normalize spoken numbers and scripts, retain negation, propose dates and match a service-specific roster. Every clause yields a candidate or a visible reason to check it. Test text before audio. |
| V4 · Build the owner review flow | V2 and V3 | Add a primary voice action to Board, accessible capture states, correction, read-back and confirmation. Test one-handed use, large text, reduced motion, both themes and denied microphone access. |
| V5 · Protect the order book | V4, existing service and team checks | Revalidate selections on save, reject stale drafts, check capacity and preserve kitchen adjustments. Verify local and shared modes in browser and emulator tests. |
| V6 · Pilot and decide | V5 and the evaluation report | Compare voice and manual entry with unfamiliar speakers. Publish anonymized aggregate results, limitations and a short fictional demo. Decide to expand, narrow or stop. |

**Later scope** For a new customer, offer a prefilled existing New order form with missing fields highlighted. Never invent route, meal, price or recurrence. Require separate submission. Defer hands-free commits, payments, role changes, always-on listening, WhatsApp ingestion and automatic allergy decisions.

## How a request reaches the order book

- **Capture** Request microphone access only after a tap. Release the microphone on stop, interruption, cancellation or leaving the screen. Offer typing immediately when blocked. Keep the Board usable during model loading.
- **Recognition** Evaluate quantized multilingual Whisper tiny and base with Transformers.js in a browser worker. Test WebAssembly first and WebGPU where available. Compare automatic language detection with an optional language hint. Test mixed speech independently. A first download needs network access. Do not promise offline use until a cached reload is tested.
- **Parsing** Keep the raw clause in memory for correction. Map number words, regional variations and owner-approved aliases to candidates. Distinguish an absolute quantity from “two more”. Never apply the latter as a total. Similarity can rank names for a human, never select an identity. Do not treat a similarity score as a calibrated probability.
- **Draft contract** Each clause carries its source span, service date and meal, candidate order IDs, requested operation, old and proposed values, hold reason, selection state and originating book revision. Bind it to the current kitchen and account. Invalidate selections after edits. Separate different services into independent reviews.
- **Reuse Phase 1** [suggest.js](../dist/suggest.js) handles narrow, single-line requests. Preserve its date and duplicate guards. Resolve context explicitly before passing compatible changes into [the review flow](../dist/kitchen.js). Route unsupported notes and new orders through the existing edit forms. Do not strip uncertain words to force a match.
- **Commit** Recheck identity, role, revision, stage, payment, duplicates and combined capacity on the authoritative book. If any selected row fails, reject the selection and refresh the preview. Use one validated change set per service or restrict confirmation to one change until atomicity is proven. Disable repeat submissions. After a lost response, reconcile with the book before retrying.
- **Kitchen impact** After prep starts, show additions, removals and changed instructions even when the net quantity is unchanged. Preserve the existing adjustment acknowledgement before packing. Check that a book revision invalidates previously issued route sheets.

## Permissions, privacy and cost

| Actor | Allowed voice behaviour |
| --- | --- |
| Local operator | Draft and confirm against the local book only. Never silently copy into a shared kitchen. |
| Verified owner | Review and approve changes within their own kitchen using existing permissions. |
| Kitchen staff | See approved preparation changes through existing screens. No voice order writes. |
| Delivery staff and external drivers | No voice capture or order edits. Preserve the distinction between trusted staff and restricted route sheets. |

Treat speech and transcripts as untrusted text. Display them as text, never executable instructions. Discard audio after recognition and drafts on dismissal, sign-out or kitchen change. Exclude audio, transcripts and customer dictionaries from analytics, error reports, backups and network requests. Verify with a network trace using fictional names. Record accepted changes through existing Activity events. A voice-origin label needs a separate compatibility review for replay, old backups and Firebase rules.

Before any model distribution, record the artifact source, exact revision, size, checksum, license and redistribution terms. Include runtime dependencies and model provenance in the release inventory. Show download size before opt-in. Estimate bandwidth from actual artifact bytes multiplied by uncached loads. If free limits are insufficient, keep voice opt-in or disable it. No automatic billing upgrade. A model failure always returns the operator to manual entry.

## Evaluation and release decision

**Proposed pilot design** Start with 120 consented, fictional utterances from at least six speakers. Balance Marathi, Hindi, English and mixed speech across quiet rooms, ordinary kitchen noise and competing speech. Reserve at least two speakers for evaluation only. Use a separate set of silence, interruptions, wrong names, negations, ambiguous dates and duplicate requests. Keep recordings out of Git. Agree on retention and deletion before recording.

| Measure | Proposed gate for a limited pilot |
| --- | --- |
| Exact request match | At least 90% of unambiguous held-out clauses correct across customer, service, operation, quantity and relevant notes. Count abstentions as misses here. Report counts by language and noise level. |
| Dangerous proposals | Zero selectable wrong-customer changes, inverted negations or wrong-service changes in the safety suite. One failure blocks that capability. |
| Write integrity | Zero unconfirmed, unauthorized, stale or duplicate writes in browser and emulator scenarios. Confirm unchanged unrelated records. |
| Device usability | On each named target phone, aim for p95 under 5 seconds from stopping a 10-second clip to preview with a warm model. Report at least 30 runs per phone, cold start separately, and any crashes. |
| Operator benefit | Compare matched three-change tasks in alternating order. Target 20% lower median completion time including corrections, with no increase in final order errors. Report raw counts and participant number. |
| Privacy and spend | No audio or transcript egress, no retained recordings from normal use and no paid services. |

Report both **candidate accuracy before review** and **correct orders after confirmation**. Report missed clauses and unnecessary holds separately. Small samples cannot establish universal accuracy. If results vary by language, expose only validated modes and label the others experimental. If on-device inference is too slow, keep the manual workflow and revisit the model choice.

**Regression scenarios** Include midnight rollover, two same-name customers, a cooker whistle masking a number, three clauses with one unresolved name, an unchanged total after a late swap, conflicting food notes, a revoked role during review, a second tab packing an order, a disconnected save and a double tap. Verify the final book and Activity history in every case.

**Release and rollback** Start in demo-only mode with fictional orders. Move to opt-in owner use only after the gates pass. Document the supported browser and device matrix, update the guide and SBOM, and retain a switch to disable capture without changing existing orders. Roll back the frontend if necessary. Never restore an older order book as part of a UI rollback.

## Decision references

- [OpenAI Whisper model card](https://github.com/openai/whisper/blob/main/model-card.md) for multilingual model limitations.
- [Transformers.js](https://huggingface.co/docs/transformers.js/en/index) for browser inference options.
- [Wispr Flow API access](https://api-docs.wisprflow.ai/quickstart) requires approval. The pilot must work without it.

**Decision requested at review** Approve or revise the proposed device targets, language coverage, confirmation policy and pilot thresholds before development begins.

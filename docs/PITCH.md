# DabbaBolo — pitch content draft
## 1. Problem and solution
Home tiffin cooks handle cooking and incoming orders simultaneously. Orders captured in scattered notes and messages create repeated administrative work.
DabbaBolo turns a spoken order into a reviewable record, supports spoken quantity correction, and produces a cooking list and payment ledger.
Hypothesis, not yet validated: this reduces recording time and missed order details.

## 2. Who it is for
Initial users: independent home tiffin cooks and small meal businesses serving students and office workers in Pune.
Initial proposed pilot: 5–10 cooks. This is a recruitment target, not an existing user count.
A credible addressable market estimate requires sourced local/national data and interviews; no unsupported market-size claim is included.

## 3. Working prototype
Speech → visible transcript → extracted order → review/correction → confirmation → saved order.
Cooking totals, pending payments, backup and manual fallback are functional.
Phrase matching is constrained and requires human review; this is not general conversational AI.

## 4. Dependencies and risks
Browser speech recognition and synthesis provide voice. No paid AI API is required.
Speech availability, language accuracy and network dependence are outside the app's control.
Fallback: typed commands and manual fields; future provider abstraction could allow alternate speech services.
Data is browser-local. Backup/export is implemented; accounts and cloud sync are future work.
No audio recording is stored by the application.

## 5. Launch plan
Recruit 5–10 Pune home cooks through local referrals and tiffin communities.
Observe daily order entry with consent and fictional data first; pilot real use only after understanding privacy needs.
Measure order-entry time, correction rate, missed details and repeat use.
Improve the most common phrases and names from consented feedback.
Expand through referrals only after the core workflow is reliable.

## 6. Finale scope
Evaluate Indian-language speech providers with real speakers and kitchen noise.
Add isolated accounts, a durable database, recoverable sync and tested backup.
Consider recurring orders and customer contacts after validating demand.
These items are planned, not implemented.

The final submission requires exporting a text-readable PDF and recording the working demo.

## Wispr Flow usage
The prototype now has an explicit Wispr Flow desktop mode: focus the command field, dictate using the separately installed Flow app, then review and confirm in DabbaBolo.
This is desktop dictation compatibility, not an embedded Wispr API or SDK.
The app cannot verify the source of text. Flow must be installed and configured separately; its account, service availability and plan limits apply.
Browser speech recognition is a clearly labelled alternative. Real Flow dictation on the demo device remains to be validated.

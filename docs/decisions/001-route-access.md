# Decision 001 · Access for an external driver

30 December 2026 · [Issue #8](https://github.com/HemaBharsat/DabbaBolo/issues/8) · Phase 2

**Decision before implementation.** No-go for giving an external driver the existing Delivery role. Go for a separate, read-only route sheet on Spark, subject to emulator verification and separate deployment of database rules. No automatic migration. No launch to real drivers until a two-account check on the target environment passes.

## Alternatives

| Option | Access and revocation | Freshness and cost | Decision |
| --- | --- | --- | --- |
| Existing trusted Delivery role | Reads all events. Removing membership blocks future reads but cannot recall copies. | Existing stream updates in real time. Full history grows with the kitchen. | Keep for trusted employees who need to mark deliveries. |
| Filter the full book in the browser | The browser still receives notes, unrelated routes and amounts. | Same full-history download. | Reject. |
| Dedicated owner-published sheet | An independent verified account can read its own sheet for one owner. No book membership. Owner may replace or remove it. | Small additional write and read per assignment. Every book revision invalidates the sheet. | Use for external drivers. |

## Contract

A sheet carries the service date, meal slot, route, revision, expiry and a list of packed stops. Each stop has only the customer label and box count. The driver already knows the route and handoff points. No addresses are collected by the board. Never put contact details or instructions into names. No payment, phone, meal variant, notes, prices, internal order IDs, membership list or owner history. Collection stays with the owner. The driver reports the handoff separately. Trusted staff or the owner confirm delivery in Dispatch.

The owner publishes one sheet per driver account. Replacing it removes the old assignment. A driver must have a separate verified account with no trusted membership in this kitchen. The owner may revoke at any time. Only current sheets are readable. A revision change anywhere in the book forces a new publish, even for a different service. This conservative rule trades convenience for freshness. Expiry bounds the lifetime even without an edit. No system can recall copies already seen.

## Test plan and launch gate

- Deny anonymous, unverified, unassigned and wrong-driver reads. Reject listing the parent. Check the driver cannot read the book, private fields, membership list or another assignment.
- Reject driver writes, unknown fields, prices, notes, excessive lifetimes and stale revisions. Confirm revocation, replacement and revision changes with separate emulator identities.
- Test only packed orders in the selected route, including duplicate customer names. Verify the owner still sees all orders and trusted Delivery remains unchanged.
- Use fictional records in separate profiles on the target environment. Check access after disconnect, expiry and revocation. If any unrelated data is returned, withdraw assignments and keep the feature off.
- No server functions or billing upgrade. Check Spark usage before broadening access. If quotas interrupt reads, stop dispatch from the sheet and verify with the owner.

## Operator procedure

The owner opens **Dispatch → Route sheets** in their own connected cloud kitchen after packing. Choose a route and enter the verified driver's account ID. Review names and counts before publishing. Do not grant that account a team role. Revoke even an expired sheet before granting trusted team membership.

The driver signs in to the website from the local workspace, chooses **Open assigned route**, then enters the owner's account ID. The view is read only. An owner can replace the sheet by publishing another or remove it through **Route sheets → Revoke sheet**. A book edit invalidates all sheets. The metadata listener sees the current revision number only while the sheet is valid. Expired records remain until replaced or revoked.

Use [the team setup](../TEAM.md) to publish the reviewed database rules separately. Older rules deny all sheet operations. Never replace the trusted-staff warning with a promise that the existing Delivery role is restricted.

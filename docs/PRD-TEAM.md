# Phase 1 requirements · Team kitchens

**Status** Implemented for trusted teams · [Service requirements](PRD.md) · [Setup and emulator](TEAM.md)

## Goal

A cook and a delivery worker can update the owner's book from separate devices. The owner controls orders, prices, payments and membership. Local use remains possible without an account or a billing plan.

## Access boundary

A verified user can own a kitchen and hold a role in another owner's kitchen. All members can read the complete book. Delivery permissions limit writes. They do not provide route privacy. [Operator permissions](GUIDE.md#who-can-do-what)

| ID | Scenario | Acceptance condition |
| --- | --- | --- |
| T1 | Sign-in | Unverified and unrelated accounts cannot read the owner's book. Local orders stay local. |
| T2 | Membership | Only the owner grants or revokes membership. The recipient connects with the owner's ID. Revocation denies subsequent access. |
| T3 | Kitchen | Staff can start prep, confirm adjustments and pack. They cannot deliver or record payment. |
| T4 | Delivery | Staff can mark a packed order delivered. They cannot pack, undo, edit prices or grant roles. |
| T5 | Simultaneous saves | A single next revision is accepted. The other operator checks Activity and refreshes before retrying. |
| T6 | Network loss | Editing pauses while disconnected. The operator checks Activity before retrying a pending save. |
| T7 | Export | A team owner can restore operational events to My kitchen. Membership and cloud accounts stay separate. |

## Verification

- Check [authorization mapping](../tests/sync.test.mjs) and [database rules](../tests/database-emulator.mjs) for T1–T5. Review both rule denials and client rejection of invalid stage changes.
- Run [account flows](../tests/account_smoke.py) on desktop and phone. These use a simulated provider.
- In an isolated kitchen with synthetic orders, use separate profiles for T5–T7. Confirm the losing write did not duplicate a payment. Test revocation before onboarding. Record the environment and result in the release PR.

Membership changes lack a separate audit log. Measure full-history replay before increasing team size. The [route sheet decision](decisions/001-route-access.md) separates external drivers from trusted members. Keep real drivers out until rule deployment and target verification.

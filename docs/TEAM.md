# Team kitchens on Firebase Spark

## Provisioning

The web client uses DabbaBolo's public Firebase Web configuration. It is loaded on demand. Keep the project on Spark without linking a billing account. No Firebase Hosting, Cloud Functions, SMS or Analytics are required.

1. In [Authentication](https://console.firebase.google.com/project/dabbabolo/authentication/providers) enable Email/Password and Google, choose the support email, and add the actual deployment hostname to Authorized domains. Add localhost separately for local Google testing.
2. In [Realtime Database](https://console.firebase.google.com/project/dabbabolo/database) create the default database in us-central1 in **locked mode**. Confirm the URL matches [cloud.js](../dist/cloud.js). Change it before deploying if another region is used.
3. Publish [database.rules.json](../database.rules.json) from the Rules tab of this new database. Alternatively, from a signed-in Firebase CLI run `firebase deploy --only database --project dabbabolo`. Never use test mode. A merge does not publish database rules.
4. Start the site with `npm start`. Use two independent browser profiles and fictional data to verify team membership, updates, revocation, email verification and recovery. Keep the prior local order book intact. The standalone HTML intentionally omits sign-in.

## Access model

Sign in, verify the email and choose **Open my cloud kitchen**. Each verified account owns a kitchen keyed by its Firebase UID. For a second operator, obtain their account ID directly and verify it with them. Grant a role in **Manage my team**. Give them your owner ID to enter under **Open another kitchen**. No invite email is sent. Removing membership prevents subsequent authorized reads and writes. It cannot erase data a person has already seen or saved.

| Role | Allowed updates |
| --- | --- |
| Owner | Orders, portions, payments, team membership and all operational changes |
| Kitchen | Start prep, acknowledge changes and pack |
| Delivery | Mark a packed order delivered |

All three roles can read the entire kitchen ledger including names, notes and amounts. Grant access only to trusted collaborators. This version is inappropriate for drivers who should see only assigned routes. Demo and personal local workspaces stay on the device, accessible to anyone using the same browser profile. Signing out clears the team view. No local orders are uploaded automatically.

## Consistency and limits

An atomic database update advances the revision by one and appends an immutable entry. Two devices using the same revision cannot both commit. Reload the service before retrying a rejected write. A pending write can finish after a network interruption. Confirm its disposition in Activity.

Rules check verified membership, operation class, actor, timestamp and sequence. Staff operations have restricted payloads. The client reducer checks order transitions during replay. Invalid entries are counted and skipped, with no partial batch. This provides deterministic application behavior, not server-side verification of business semantics. The owner controls membership. Membership changes have no separate audit trail.

The browser loads the ledger for one kitchen into memory. This suits a small pilot. Long histories increase bandwidth and replay costs. Spark has quotas and can suspend access. Export regularly from the owner menu. Backups are plaintext and replay into the local personal workspace only. They do not preserve cloud identity or team permissions.

## Verification

- `npm test` covers state, authorization mapping, invalid entries, payment separation and deterministic replay.
- `python tests/account_smoke.py` uses mock Firebase SDK modules with Chrome and Playwright. It tests the UI without credentials.
- With Node 22 and Java 21, run `npm install --no-save --ignore-scripts firebase-tools@14 firebase@12 @firebase/rules-unit-testing@5`, then `npx firebase emulators:exec --project demo-dabbabolo --only database "node tests/database-emulator.mjs"`. This uses an isolated local demo database.

[Firebase Spark](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) · [Database rules](https://firebase.google.com/docs/database/security) · [Firebase client keys](https://firebase.google.com/docs/projects/api-keys)

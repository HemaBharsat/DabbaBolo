# DabbaBolo

**A tiffin order board for home kitchens.** Plan recurring meals, review late requests and track each box through packing, delivery and payment.

[Open the app](https://dabbabolo.vercel.app/) · [Illustrated guide](docs/GUIDE.md) · [Roadmap](docs/ROADMAP.md) · [Architecture](docs/ARCHITECTURE.md)

![Lunch board with 12 orders and 24 boxes across three routes](docs/kitchen.png)

## Why the box count can be misleading

Asha cancels two Homestyle boxes. Diya adds two Jain boxes. The total stays at **24**, but the cook needs six more Jain rotis and four fewer Homestyle rotis. DabbaBolo compares the revised meals and packing notes with the last batch the kitchen confirmed. Packing pauses until the cook reviews the difference.

### Try it without an account

1. Open **Demo kitchen** on **Lunch**. Choose **Start prep** and confirm.
2. Go to **Board → Review messages → Load sample → Preview changes**.
3. Select Asha and Diya. Leave Kabir’s ambiguous request for a follow-up. Choose **Apply selected changes**.
4. In **Kitchen → Review adjustments**, check the portions. Choose **Kitchen has adjusted**. Continue to **Dispatch** to pack, deliver and record payment.

<img src="docs/requests.png" alt="Two selected changes leave the total at 24 boxes" width="245"> <img src="docs/guide/adjust.png" alt="Kitchen compares Homestyle and Jain portions" width="245"> <img src="docs/guide/deliver.png" alt="Packed order awaiting delivery" width="245">

## Choose a workspace

| Workspace | Who uses it | Where records live |
| --- | --- | --- |
| Demo kitchen | Anyone exploring the sample week | This browser |
| My kitchen | One operator using one editing tab | This browser and site address |
| Team kitchen | Verified owner, kitchen and delivery staff | Firebase Realtime Database |

**Every team member can read all orders, prices, notes and history.** Roles limit changes. [Compare permissions](docs/GUIDE.md#who-can-do-what) before inviting anyone.

## Run locally

Use Node.js 22 or newer. The local application needs no package installation or credentials.

```sh
git clone https://github.com/HemaBharsat/DabbaBolo.git
cd DabbaBolo
npm start
```

Open [localhost:3000](http://localhost:3000). Alternatively, run `docker compose up --build`. For a portable demo, run `node scripts/standalone.mjs` and open `DabbaBolo.html` in Chrome. Team sign-in and the classic order book require the served app.

Run `npm test` to check service rules, replay and the dependency inventories. See [contributing](CONTRIBUTING.md) for browser and emulator checks.

## Scope and documentation

Phase 1 is a working pilot. Staff review dietary instructions, confirm ambiguous requests and record full payments manually. DabbaBolo does not process payments, connect to WhatsApp or enforce ordering cutoffs.

| For | Start here |
| --- | --- |
| Operators | [Screenshot guide](docs/GUIDE.md) · [Original voice order book](docs/CLASSIC.md) |
| Product reviewers | [Service requirements](docs/PRD.md) · [Team requirements](docs/PRD-TEAM.md) · [Research](docs/PRODUCT.md) |
| Engineers | [Architecture](docs/ARCHITECTURE.md) · [Firebase setup](docs/TEAM.md) · [Software inventories](sbom/README.md) |
| Maintainers | [Backlog](docs/ROADMAP.md) · [Change log](CHANGELOG.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) |

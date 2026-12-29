# DabbaBolo

**Lunch still says 24 boxes. The cook needs six more Jain rotis.**

DabbaBolo is a kitchen board with local and optional team workspaces for a home tiffin business. Schedule regulars, review pasted changes, compare prep batches and follow each order through packing, delivery and collection.

![DabbaBolo lunch service with 12 orders, 24 planned boxes and eight spaces left](docs/kitchen.png)

## Two services, two palettes

Switch from Lunch to Dinner for the evening board. The palette follows the selected service across prep, dispatch, activity and dialogs. It never changes automatically by clock time. The motion button in the footer saves a local preference, and system reduced motion takes precedence.

![Dinner service with six orders and thirteen boxes](docs/dinner.png)

[Phone layout at dinner](docs/dinner-mobile.png)

![Lunch and Dinner illustrations for each tab](docs/scenes.png)

## Wall calendar

Open the date beside the service switch or the last delivery date in a repeating order. A pencil circle marks the selection and a dot marks today in India. Use the arrow keys to move between days, Page Up or Page Down to change months, and Enter to choose. Escape leaves the date unchanged.

<img src="docs/calendar-day.png" alt="Lunch calendar" width="285"> <img src="docs/calendar-night.png" alt="Dinner calendar" width="285">

## Work through a service

- **Board** — Press `/` to search names, areas, meals or notes. Combine an area and an order filter to see the matching box count and value. Sort by a column heading on desktop.
- **Kitchen** — Compare ingredients across meal types. On a phone, expand an ingredient for its breakdown. Check packing notes separately.
- **Dispatch** — Filter to orders waiting for packing, handoff or collection. Printing includes the full service.
- **Activity** — Review changes for the selected meal and date.

[Phone layout](docs/mobile.png)

## Team access

Choose **Sign in** to use an independent cloud workspace with verified accounts, role-based updates and live synchronization. Requires [Firebase Spark configuration](docs/TEAM.md). The local demo works without registration or Firebase.

## Try the late swap

Use Node 22+ and run `npm start`. Open [localhost:3000](http://localhost:3000) in a fresh browser profile. No packages, account or API key required. Docker users can run `docker compose up --build`.

1. Start in **Demo kitchen** on Lunch. Choose **Start prep** and confirm. The kitchen now has a record of its first 24 boxes.
2. Go to **Board → Review messages → Load sample → Preview changes**. Asha skips two Homestyle boxes. Diya changes her Jain order from two to four. Kabir’s “kal nahi” needs clarification.
3. Check both supported requests and apply. The count stays at **24**. The value moves from **₹2,570 to ₹2,600**. Dispatch waits for the kitchen.
4. Open **Kitchen → Review adjustments**. Compare the two batches below, check the onion instruction and confirm. Then use **Dispatch** to pack, deliver and record collection. Check **Activity** and tomorrow’s schedule.

| Example portions | Rotis | Dry rice | Cooked dal | Cooked sabzi |
| --- | ---: | ---: | ---: | ---: |
| Set aside 2 Homestyle | 4 | 180 g | 260 g | 320 g |
| Add 2 Jain | 6 | 160 g | 240 g | 340 g |

These are illustrative portions. Configure them per service before prep. The operator reviews dietary instructions and decides whether a change can be accepted. A meal change retains the agreed per-box price.

## Inside the implementation

- [Service rules](dist/service.js) expand weekly plans for a date and meal slot. Exceptions affect one service. Every occurrence is checked for capacity when creating a plan.
- [Message review](dist/suggest.js) ranks short phrases locally by character trigram similarity, then checks the exact customer and allowed wording. A suggestion needs explicit selection. No WhatsApp access or external model.
- [Kitchen board](dist/kitchen.js) compares the current meal and note groups with both the original and most recently acknowledged batches. The same rules govern manual changes and replay of backups.
- [Product research](docs/PRODUCT.md) explains the choice of workflow, competing approaches, unresolved risks and a field test.

## Verify

Run `npm test` for the Node suite. For the optional UI checks, install Google Chrome and run `python -m pip install playwright` followed by `python tests/browser_smoke.py`. The test serves local assets through Playwright interception and checks desktop and phone layouts, the swap, dispatch, reload, backup replay, date exceptions and the classic page. The Node suite exercises the HTTP handler separately.

Run `node scripts/standalone.mjs` for a portable `DabbaBolo.html` demo. Open it in Chrome. Use the served app for persistent work and access to the classic page.

## Data and boundaries

**My kitchen** starts empty. Records live in this browser profile at this origin. Use one editing tab. Anyone with access to that profile or a downloaded JSON backup can read the records. Export from the workspace menu before clearing storage. Restore replaces the selected workspace after validation and confirmation. Restore limits are 12 MB and 20,000 events. Browser quotas may be smaller.

The [original order book](dist/classic.html) is under the workspace menu when served. Its [original guide](docs/CLASSIC.md) applies at `/classic.html`. Copy eligible unpaid Veg or Jain orders individually on the same origin. Check details before saving. The two books do not sync. Optional speech recognition depends on the browser and may send audio to its provider.

The local kitchen supports a single operator. Collection records a full payment manually. Payment processing, automatic cutoff enforcement, stock tracking and allergy verification are outside this version.

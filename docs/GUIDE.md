# Running a service in DabbaBolo

A **service** means one date and one meal, such as Tuesday lunch. A **box** is one meal portion. One customer can order several boxes.

[Open DabbaBolo](https://dabbabolo.vercel.app/) · [Permissions](#who-can-do-what) · [Set up a team](#set-up-a-team) · [Fix a mistake](#fix-a-mistake)

The screenshots use fictional orders. Dates change with the sample week. On a phone, use the tabs along the bottom. On a computer, use the left side. **Skip intro** opens the board immediately. **How it works → Replay intro** is available when motion is enabled.

## Who can do what

In Demo kitchen or My kitchen, one operator can perform every service task. This table applies to shared kitchens.

| Task | Owner | Kitchen | Delivery |
| --- | :---: | :---: | :---: |
| Read all orders, notes, prices and history | Yes | Yes | Yes |
| Add, edit or skip orders and review messages | Yes | — | — |
| Set capacity and portions | Yes | — | — |
| Start prep and confirm batch changes | Yes | Yes | — |
| Pack boxes | Yes | Yes | — |
| Mark a packed order delivered | Yes | — | Yes |
| Undo a stage or record and reverse payment | Yes | — | — |
| Manage access and download the team backup | Yes | — | — |

**Delivery staff can see every route.** If someone should see only their own stops, keep them outside the shared kitchen.

### External drivers

For a driver who should see one route, **do not grant a team role**. Use an independent verified account. The owner chooses **Dispatch → Route sheets**, enters the driver's ID and picks a packed route. Check the names before **Publish sheet**. Only names and box counts appear for that route and service.

After signing in, the driver selects **Open assigned route** from Team kitchens and enters the owner's ID. Report delivery directly to the owner. The sheet is read only and expires after 30 minutes or the next change to the kitchen book. The owner can revoke it from Route sheets. [Requirements and limitations](decisions/001-route-access.md)

## 1. Choose the right kitchen and date

Start in **Demo kitchen** to practise. For your own local orders, open **Demo kitchen → Switch to my kitchen**. The empty list is expected. Signing in opens a separate team area and leaves local orders where they are.

Tap the date. The circle marks the selected day and the dot marks today in India. Choose **Lunch** or **Dinner**. Check both the date and meal before entering requests.

<img src="mobile.png" width="245" alt="Lunch board with date and workspace controls"> <img src="calendar-day.png" width="245" alt="Lunch date picker with a circled date"> <img src="calendar-night.png" width="245" alt="Dinner calendar with the same date controls">

Use the arrows to move by day, Page Up or Page Down to change months, Enter to choose and Escape to cancel. Press `/` on the Board to search.

## 2. Take an order

**Owner.** On **Board**, choose **New order**. Enter the customer, delivery area, meal, boxes and price per box. Put requests such as “one without onion” in **Packing instructions**. Confirm dietary needs directly with the customer.

For a regular customer, select **Repeat every week**. All weekdays start selected. Clear the days they do not want, check the last delivery date and choose **Save order**. The starting weekday stays selected. Check the next scheduled day on the Board.

<img src="guide/order.png" alt="Weekly order with weekday choices and last delivery date" width="285">

To practise the example below, use the original demo orders. **Demo kitchen → Reset demo orders → Reset demo** discards your demo edits. It leaves My kitchen alone.

## 3. Start cooking and handle a late request

**Owner or Kitchen.** In **Kitchen**, check ingredients and special instructions. On a phone, tap an ingredient for its breakdown. Only the owner can **Edit portions**. Do this before **Start prep**. Confirm the starting count to lock portions.

**Owner.** Return to **Board → Review messages**. Enter one line per customer using the exact scheduled name. Check dates with the sender before removing date words. For a practice run, choose **Load sample** in the Lunch demo.

```text
Asha Patil: skip
Diya Jain: make it 4
Kabir Shah: kal nahi
```

Choose **Preview changes**. Check Asha and Diya, then compare the count and value. Kabir’s request needs clarification and cannot be selected. **Edit messages** returns to the draft. **Apply selected changes** saves only the checked changes for this service.

<img src="inbox.png" width="248" alt="Message entry with Load sample"> <img src="requests.png" width="248" alt="Two selectable requests and one held for review"> <img src="guide/adjust.png" width="248" alt="Set aside two Homestyle and add two Jain meals">

**Kitchen.** The demo stays at 24 boxes and the value changes from ₹2,570 to ₹2,600. Open **Review adjustments**. Set aside the two Homestyle portions and add two Jain portions. Check the onion note separately. Once the cook has made the change, choose **Kitchen has adjusted**. Packing can resume.

## 4. Pack, deliver and collect

1. **Kitchen** opens **Dispatch → To pack**. Match the name, area, meal, count and notes on each order. Select **Pack** when ready.
2. **Delivery** opens **Dispatch → To deliver**. Select **Deliver** after handing the order to the customer.
3. **Owner** opens **To collect**. After receiving the full amount, select **Collect** and **Mark received**. This records the payment. No money moves through the app.
4. **Anyone on the team** can check **Activity** for the service history. The newest change appears first.

<img src="guide/deliver.png" width="265" alt="Dispatch shows Meera’s packed order in To deliver"> <img src="guide/activity.png" width="265" alt="Activity with payment, delivery and packing in reverse order">

## Set up a team

Use the website. Each person signs in separately with Google or creates an email account, verifies their email and chooses **Check verification**. Never share passwords.

1. The staff member copies their account ID from **Team kitchens** and gives it directly to the owner.
2. The owner opens **Manage my team**, verifies the ID with the person and selects Kitchen or Delivery. Choose **Review access → Grant access**.
3. The owner shares their own account ID. The staff member chooses **Open another kitchen**, enters the owner's ID and selects **Connect**. No invitation email is sent.
4. Check the workspace name and role. The owner can remove access through **Manage my team → Revoke → Revoke access**.

<img src="guide/role.png" width="275" alt="Manage my team showing a fictional Kitchen member, the role selector and Revoke">

This screenshot uses a simulated account. Removing access cannot recall copies already downloaded. [Administrator setup and limits](TEAM.md)

## Back up your work

In the workspace menu, choose **Download backup**. Keep the JSON file private. Export before clearing browser data or changing devices. A team owner can choose **Download kitchen backup**.

To restore, first export the destination as a precaution. In the matching local workspace choose **Restore a backup**, select the file and choose **Check backup**. Verify the plan and event counts before **Replace workspace**. This replaces the destination. Demo files restore to Demo kitchen. Personal and team exports restore to My kitchen. A team export does not restore cloud permissions or sign-in details.

<img src="guide/backup.png" width="270" alt="Workspace menu with backup download, file picker and validation button">

## Fix a mistake

| What you see | What to do |
| --- | --- |
| An order is missing | Check workspace, day and meal. Clear search and route filters. Check Skipped. |
| The request is held | Check the name and date, remove duplicates or edit the order directly after confirming with the customer. |
| Packing is paused | Ask Kitchen to review the changed batches. Check that prep has started. |
| An order is already paid or delivered | The owner reverses payment first, then uses Undo one stage at a time before editing. |
| A team save was interrupted | Wait for connection, check Activity and reload before retrying. A pending save may have succeeded. |
| Restore fails | Use the matching workspace type and a version 2 export under 12 MB with at most 20,000 events. Keep the original file. |

[Back to the project](../README.md)

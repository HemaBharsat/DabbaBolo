# How a change reaches the kitchen

The standalone demo, local browser and team view use the same service rules. The Node server serves files and a health endpoint. Orders live in the browser or the selected Firebase kitchen.

```mermaid
flowchart TD
  M[Message suggestions] -->|Operator selects changes| UI[Service tabs]
  UI --> R[Service rules]
  R --> L[Browser storage]
  R --> S[Team adapter]
  S --> F[Firebase Auth and Database]
  F -->|Revision stream| P[Replay events]
  L -->|Local restore| P
  P --> R
```

## Follow a request

1. [kitchen.js](../dist/kitchen.js) scopes the view to a date in India and Lunch or Dinner. [intro.js](../dist/intro.js) runs independently of order processing.
2. [suggest.js](../dist/suggest.js) ranks phrases by character trigram similarity, then checks allowed wording and exact customer names. The UI excludes duplicate proposed changes and requires explicit selection.
3. [service.js](../dist/service.js) expands recurring plans and applies exceptions for one service. It checks capacity and transitions. It retains the initial prep count for history and compares the current batch with the last acknowledged one before packing.
4. Local writes stay under the current browser origin. Restore rebuilds a candidate book before replacement. Use one editing tab. The [classic order book](CLASSIC.md) has separate storage and supports a manual copy of eligible orders.
5. [sync.js](../dist/sync.js) maps team actions to events. [cloud.js](../dist/cloud.js) appends the event and advances the revision together. [Database rules](../database.rules.json) check membership, operation class, actor, timestamp and sequence. The client checks business meaning during replay. Invalid entries are skipped and counted.

## Trade-offs

| Decision | Benefit | Cost |
| --- | --- | --- |
| Local demo with no runtime install | Try the workflow without credentials | Profile users can see records and clearing browser data removes them |
| Explicit message review | Unclear dates stay with the owner | Limited vocabulary and exact names |
| Append-only team history | Devices reconstruct changes in order | Full-history reads grow over time and all members see the book |
| Manual payment records | Owner reconciles after delivery | No gateway, partial payments or refunds |

[Access and recovery](TEAM.md) · [Security](../SECURITY.md) · [Inventories](../sbom/README.md)

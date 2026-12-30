# Product backlog

[Open issues](https://github.com/HemaBharsat/DabbaBolo/issues) track work. [Pull requests](https://github.com/HemaBharsat/DabbaBolo/pulls) contain review evidence. This page records priorities, not delivery dates.

## Phase 1 · Implemented

- [Team kitchens and access checks](https://github.com/HemaBharsat/DabbaBolo/pull/4)
- [Lunch and Dinner workspaces](https://github.com/HemaBharsat/DabbaBolo/pull/5)
- [Message review, first visit and calendar](https://github.com/HemaBharsat/DabbaBolo/pull/6)

Implementation is separate from field validation. [Service criteria](PRD.md) and [team criteria](PRD-TEAM.md) define expected behaviour.

## Next iteration · Proposed

| Priority | Work | Decision at review |
| --- | --- | --- |
| P1 | [#7 Run a fictional late-swap trial](https://github.com/HemaBharsat/DabbaBolo/issues/7) | Can the cook identify both changed batches without missing instructions? |
| P1 | [#8 Assess route-only access](https://github.com/HemaBharsat/DabbaBolo/issues/8) | Can a driver see just their route within the no-billing constraint? |
| P2 | [#9 Make tooling reproducible](https://github.com/HemaBharsat/DabbaBolo/issues/9) | Can a clean environment repeat the browser and emulator checks? |

Do not onboard route-restricted drivers while #8 is unresolved. Payment processing and automatic message ingestion remain outside the planned iteration.

## Working agreement

At planning, choose a single user outcome and assign an owner once someone takes the work. Open issues without an assignee form the backlog. Use an assigned issue for active work, a linked PR for review and a closed issue for accepted work. Record blockers and dependencies on the issue. Close investigations with a written decision. Close implementation tasks with tested changes.

At review, run the acceptance scenario, compare the result with the requirement and record one change for the following iteration. Use [the release checklist](../CONTRIBUTING.md#release-checklist) before announcing availability.

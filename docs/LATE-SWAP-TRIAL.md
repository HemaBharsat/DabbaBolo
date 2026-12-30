# Late changes during Lunch · Trial record

30 December 2026 · [Issue #7](https://github.com/HemaBharsat/DabbaBolo/issues/7) · [Service requirements S2–S5](PRD.md)

## Automated rehearsal

Two pages in a disposable Chrome profile represented the owner and cook on the same local demo. One page wrote at a time. Requests outside the local fixture were blocked. This tests the operational handoff, not cloud permissions or human comprehension.

Run `python tests/late_swap.py` with the [browser prerequisites](../CONTRIBUTING.md). Each run starts with fresh fictional orders. Assertions stop the exercise on a missed instruction, unexpected request, blocked handoff or missing record.

| Chrome 159.0.8154.113 | Time to verify both batches | Incorrect selections | Kabir held | Onion instruction | Reload |
| --- | ---: | ---: | --- | --- | --- |
| Desktop 1380 × 900 | 2,395 ms | 0 | Yes | Present | Passed |
| Phone viewport 390 × 900 | 2,421 ms | 0 | Yes | Present | Passed |

Each time is one observation from pressing Apply selected changes through opening the cook's adjustment dialog and verifying both batches. It includes browser automation and machine scheduling. It is neither a performance threshold nor the time a person would take.

The total stayed at 24 while value increased from ₹2,570 to ₹2,600. The cook saw two Homestyle boxes to set aside including the onion note, and two Jain boxes to add. Packing resumed after acknowledgement. The two edits and acknowledgement survived reload. No production data or rollout was involved.

## Human trial still required

Use a fresh demo. Ask a cook to start prep. Have the owner [load the Lunch sample](GUIDE.md#3-start-cooking-and-handle-a-late-request) and decide what to accept. Do not tell the cook the expected answer. Start the timer when the owner applies the changes. Stop when the cook describes both batches and the instruction. If the wrong order changes, a note is missed or a record disappears, stop immediately. Record the last successful step, reproduction and expected result before retrying.

| Anonymous run | Seconds | Wrong selections | Kabir unchanged | Onion note identified | Result and next action |
| --- | --- | --- | --- | --- | --- |
| Pending | — | — | — | — | — |

**Decision.** Retain explicit confirmation and the packing pause. Do not roll this out based on automated timings. If operators miss the swap despite a flat total, test a more prominent meal difference before repeating the trial. Record only anonymous results.

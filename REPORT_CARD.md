# Engineering Report Card

| Field | Assessment |
|---|---|
| Repository | `dcleung/duck-race` |
| Audit baseline | `c28657bd3964146620efeb6c9ee040b3d1ef6883` |
| Review date | 2026-09-23 |
| Prototype value | **7/10** |
| Engineering readiness | **5/10** |
| Current disposition | Good small demo; do not present its finish order as auditable or frame-rate independent yet. |

The score describes this repository snapshot, not who authored any individual line.

## Strengths

- Focused React/TypeScript scope with a clear setup, countdown, race, and result journey.
- Animation teardown and the overall state flow are reasonably contained for a browser demo.
- The product has a simple, testable fairness contract once randomness and frame timing are made injectable.

## Required work

### DUCK-001 — Remove lane-order bias from same-frame finishes

- **Priority:** Medium
- **Status:** Open
- **Owner:** Unassigned
- **Dependency:** A deterministic clock and movement/randomness seam for testing.
- **Target:** Unscheduled
- **Type:** Correctness / fairness
- **Evidence:** `src/components/RaceScreen.tsx:79` advances ducks by mapping the original lane array; at `src/components/RaceScreen.tsx:108`, places are assigned immediately in that iteration order. `src/components/RaceScreen.tsx:128` then sorts by the already assigned place. Two ducks that cross during one animation frame are therefore ranked by lane order rather than their fractional crossing time.
- **Impact:** The selected draft or game order can change with frame cadence and original array order, so results are not defensibly fair.
- **Acceptance criteria:**
  - For each crossing duck, compute an interpolated crossing time within the frame from its previous position, new position, and finish line.
  - Sort all same-frame finishers by that crossing time before assigning places.
  - Define and test an explicit tie-break rule for mathematically equal crossings.
  - A seeded race produces the same ranking at different simulated frame intervals.
- **Verification:** Use a fake clock and deterministic movement source to run identical races at 16 ms, 33 ms, and a deliberately long frame. Assert identical results and include a reversed-lane-order test proving lane position does not break the tie implicitly.

### DUCK-002 — Make mute apply to the result fanfare

- **Priority:** Medium
- **Status:** Open
- **Owner:** Unassigned
- **Dependency:** None.
- **Target:** Unscheduled
- **Type:** User preference / accessibility
- **Evidence:** `src/App.tsx:55` passes the global sound setting to countdown and race, but the result render at `src/App.tsx:68-72` omits it. `src/components/ResultsScreen.tsx:34` calls `playFanfare()` unconditionally.
- **Impact:** Users who explicitly mute the experience can still receive unexpected audio at the loudest celebratory moment.
- **Acceptance criteria:**
  - The same global sound preference controls countdown, race audio, and result fanfare.
  - Toggling mute before or during a race prevents future audio playback without requiring a reload.
  - The preference behavior is documented consistently in accessible labels.
- **Verification:** Mock the audio layer, render a muted race through results, and assert no playback call. Repeat unmuted and assert exactly the intended fanfare call.

### DUCK-003 — Add reproducible quality gates

- **Priority:** Medium
- **Status:** Open
- **Owner:** Unassigned
- **Dependency:** DUCK-001 and DUCK-002 define the first required regression cases.
- **Target:** Unscheduled
- **Type:** Quality gate
- **Evidence:** `package.json:6` provides no test, lint, or explicit typecheck target, and the audited snapshot contains no tests.
- **Impact:** Fairness, audio preference, and animation lifecycle regressions lack automated detection.
- **Acceptance criteria:**
  - Add non-interactive `test`, `typecheck`, and `lint` scripts.
  - CI runs those commands plus a production build from the committed lockfile.
  - Random number generation and time are injectable or seedable for behavioral tests.
  - Tests cover finish ordering, tie behavior, mute, cancellation/unmount, and race completion.
- **Verification:** Execute the documented pipeline from a clean checkout. Deliberately restore lane-order ranking and confirm the fairness test fails, then restore the fix and record a passing run.

## Evaluation rules

- **PV (prototype value):** usefulness and completeness of the demonstrated experience. **ER (engineering readiness):** correctness, security, reproducibility, and enforced release evidence.
- Priorities are `Critical` (do not expose), `High` (release blocker), `Medium` (required hardening/correctness), and `Low` (polish).
- Status must be one of `Open`, `In progress`, `Fixed pending verification`, `Verified`, `Accepted risk`, or `Not reproducible`. Only independent evidence moves an item to `Verified`.
- A fix is complete only when its acceptance criteria pass from a clean checkout. A generated audit, test count, or model assertion is supporting material, not proof.
- Re-score ER after DUCK-001 is behaviorally verified and DUCK-003 enforces the regression suite.
- Evidence locations refer to the audit baseline and may move in later commits. This was a source-level review; no live exploit or deployment mutation was performed.

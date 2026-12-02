# 05 — Build order and acceptance checklist

Timeboxes are estimates for coding with Codex on the supplied baseline, not guaranteed completion times. Stop expanding scope if behind. No npm installs required. Keep last runnable state at every milestone.

## P0.1 (target 0–15 min): integrity and session history
- Run baseline `node test.cjs`; inspect game and current reset/comparison behavior.
- Add immutable session history, undo, distinct reset, log and pure awards. Fix stale result on rewind. Ensure no timer leaks.
- Test exact previous world restored including totals, events and controls; replay same action gives identical result; branching truncates active future; terminal stops.

## P0.2 (15–40 min): local planner and matched comparison
- Add strict validator, bounded planner, inspectable candidate trace, one-turn and auto-run controls. Compare two independent histories under equal constraints.
- Test all candidates valid, invalid inputs rejected, planner does not mutate input, deterministic tie break, candidate count bounded, one turn advances one day, same conditions, no hidden advantage, output trace reconciles. Test pause and termination.
- **Demo gate:** show human and planner branches working. If only this milestone and baseline work, it is still a coherent demo. Do not claim a live LLM.

## P0.3 (40–60 min): scenario mechanisms and comedy
- Implement minimal distinct scenario options with actual economic cost/tradeoff. Preserve baseline disabled behavior. Add event-based chat/meme and awards; voice selection and mute.
- Test scenario options alter intended model or economics; actual contributor sum matches cost; unavailable speech does not block play; no awards or world changes on voice switch; event counts match state.

## P0.4 (60–75 min): research and UI
- Show assumptions, model version, branch labels, inspectable drivers, JSON/CSV export, improved layout. Research mode toggle if time.
- Test export parsing/reconciliation, scenario reset, UI keyboard navigation, graph selection, comparison no mutation, no dependency fetches. Label model projections and limitations.

## Verification (75–90 min)
- Re-run all automated tests. Browser smoke test in Chrome/Chromium, using existing browser tooling if available; otherwise manually record steps or mark unverified. Do not spend time installing heavy test frameworks.
- Browser checklist: fresh load; all scenarios; step; pause; rewind; reset; apocalypse card; apology; citizen selection; planner step; planner auto-run; human comparison; terminal action disabled; export; voice/mute; mobile widths; research mode; offline reload. Verify console errors and no external requests required.
- If browser unavailable, still test pure functions with Node and explicitly document limitation. Do not claim tested voice audio unless actually heard.
- Rehearse docs/06_DEMO.md. Update STATUS.md, README and actual implementation flags.

## Additional regression tests to add
| Test | Expected |
|---|---|
| Agent count and links | 144 unique IDs; valid distinct links; six profiles represented |
| Bounded state | trust/rumour finite in [0,1]; buy+wait+boycott=144 |
| Arithmetic | round contribution equals sum over actual buyers; total equals committed history sum; score formula independent check |
| Synchronous update | old state immutable; agent loop order does not alter outcomes if output IDs preserved |
| Determinism | same seed, same schedule and same actions give identical world/history |
| Input boundary | reject string numbers, NaN, Infinity, invalid options, unknown keys, unauthorized shocks |
| Planner | valid action, deterministic, <=72 candidates, <=2 round lookahead; preview no mutation |
| Match fairness | common initial snapshot, schedule, constraints and equal horizon |
| Undo | exact state and visible metrics/log restored; no post-undo timer tick |
| Commentary isolation | voice/mute/research toggle leaves scientific state identical |
| Export | parse JSON/CSV; rows and totals reconcile, synthetic flag included |
| Terminal | no extra rounds, no changes at day 10 |

## P1 / P2 only when P0 is stable
Courtroom, richer negotiation, multi-seed sensitivity, replay of explicitly logged peer inputs, optional local sound effects, more scenarios. Video and live LLM remain out of scope regardless of time.

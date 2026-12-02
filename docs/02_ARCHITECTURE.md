# 02 — Technical architecture and contracts

## Minimal implementation
Keep `index.html` as static entry point. Existing pure functions `createWorld`, `stepWorld`, `stats`, `branches`, `report`, `normalize` are the foundation. `test.cjs` extracts script and executes it using Node VM. If separating code, update the runner and preserve browser launch without a bundler; avoid ES module file:// restrictions or document local HTTP launch. Prefer adding small pure functions over architectural rewrites.

Data flow: UI/manual action OR planner → strict action validator → pure stepWorld → authoritative world snapshot → stats + structured events → view, commentary, export. Planner simulations operate only on clones/read-only snapshots. Presentation never feeds back into model except through explicitly validated game actions.

## State contract
Existing world: `{seed, agents, day, total, events, last, scenario, changes}`. Agent: `{id,t,profile,x,y,trust,bias,sensitivity,state,rumour,peer,score,drivers,links}`. Agent state is buy/wait/boycott. Preserve existing fields unless intentional migration. Add session wrapper `{scenarioId, seed, shockSchedule, history, actions, traces, eventLog, awards}`. `history[0]` is immutable day zero. Each entry includes world, applied action and resulting stats. Derive current world from history tail. Rewind truncates active future (optionally archive it), stops timer, restores controls/log/awards consistently. Reset is separate. Presentation settings (voice, mute, layout) are not world state.

## Validation
`validateAction(raw, scenario, context)` returns `{ok,action}` or `{ok:false,error}`. Require actual finite numeric values and exact allowlisted keys; reject arrays, strings, NaN, unknown actions, out-of-range amounts, invalid scenario option and user/agent-controlled exogenous shocks. Current `normalize` clamps input; retain for legacy tests but do not rely on it for planner trust boundary. Fee 0..60 INR, credit 0..30 INR, explain 0..100 percent, scenario constraints may narrow. Shocks come from scenario schedule or explicitly logged manual sandbox action, not planner choice. Only apply validated actions. Avoid unsafe HTML interpolation of user strings.

## Local planner (P0)
- `observe(world, scenario)` returns day, seed, aggregated metrics, group metrics, model assumptions and valid policy options. It contains no real personal data.
- `enumerateActions(scenario)` bounded grid e.g. fee [0, defaultFee/2 rounded, defaultFee, min(60,defaultFee*2)], explain [20,70,100], credit [0,5,10], option off/on if applicable; deduplicate and validate. Max 72 candidates.
- For each candidate, evaluate through real `stepWorld` on immutable state, horizon min(2, days remaining), applying the same next scheduled exogenous shocks. Do not inspect hidden future shock values in competitive mode unless both sides can see them; use no-shock projection otherwise.
- Choose highest projected mandate score, then projected cumulative contribution, then lower net fee, then canonical action key. Tie break deterministic. Use no random external provider. Clearly label as bounded lookahead, not globally optimal strategy. Score projections are model evaluations, not observed outcomes.
- `plan(world,scenario,context)` returns action, candidate count, top 3 candidate evaluations, projected horizon and rationale based on computed values. `executeAgentTurn` calls strict validator and same step function as manual play exactly once, recording resulting metrics. On invalid result, stop without state mutation and show error.
- One click executes one turn; auto-run has maximum remaining rounds, cancel support and no overlapping timers. Candidate search synchronous if fast; yield between rounds for UI responsiveness. Test no mutation during search.

## Matched comparison
Freeze starting snapshot/seed, scenario ID, action ranges, objective, horizon and shock schedule. Human and planner branches each get own state. Run planner from day zero, not user's terminal state. Compare equal elapsed days or complete both ten-round runs; report incomplete if unequal. Show per-day action log and outcome. Manual chaos cards change controlled shocks; either treat as shared exogenous shocks in both histories or disable in matched mode. No hidden asymmetry. Fixed-policy presets are a separate comparison mode, explicitly labelled.

## Event contract
`{id,day,type,actorIds,actionId,metricBefore,metricAfter,details}` with deterministic IDs (scenario/branch/day/ordinal). Store only actual observed events or labelled synthetic scenario shocks. Events for participation change, boycott joins/returns, rumour threshold, trust drop/recovery, negative contribution and game result. Store peer exposure evidence if implementing network replay; do not infer a unique causal sender from aggregate data. Commentary consumes event and stats without modifying state; award predicate is evaluated once on commit. Render headline and caption separately from numeric facts.

## Export
JSON: schemaVersion, synthetic flag, seed, scenario parameters, formula version, shock schedule, action list, per-round metrics/events, planner trace where present, comparison branches and limitations. CSV one row per day per branch: branch, day, fee_inr, credit_inr, explain_pct, shock, buy, wait, boycott, trust_0_1, rumour_0_1, contribution_inr, cumulative_contribution_inr, score. Add scenario option columns if implemented. Escape CSV values; quote commas and quotes, neutralise spreadsheet formula prefixes in text fields. Export via Blob download and revoke URL. No user data transmission.

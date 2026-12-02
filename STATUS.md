# Handoff status — updated 2026-12-02

## Important: baseline reconstruction
The supplied package contained the docs and `test.cjs` but **not the baseline `index.html`** (I searched Downloads, OneDrive, Desktop and Documents). The engine was therefore **rebuilt from the documented equations in `docs/03_SIMULATION.md`** and the API that `test.cjs` checks (`createWorld, stepWorld, stats, branches, report, SCENARIOS, normalize`). The original 411 baseline assertions pass unchanged against it. Tribe names and multipliers, profile budget factors, initial-state details and layout are new synthetic choices (documented in the Research drawer and in `index.html`). **Decision (2026-12-02, owner):** the original baseline is unavailable, so this reconstructed build is now the official baseline.

## Verified (actual runs)
- `node test.cjs` → **411 baseline assertions passed** (first 2 lines of `test.cjs` are byte-identical to the supplied file; the original is kept as `tests/baseline_test.cjs.orig`).
- Same command → **2825 regression assertions passed** (`tests/regression.cjs`), covering every row of the build-doc regression table: agent count/links, bounded state, arithmetic (contribution = Σ actual buyers' margins; total = Σ history; independent mandate check), synchronous update against an **independent reference implementation of every agent, run in reverse loop order**, determinism, strict input boundary, planner (valid, deterministic, ≤72 candidates, ≤2-day horizon, no mutation, tie-break order, trace reconciles with actual result), matched-comparison fairness, undo/reset/terminal, events/awards, scenario options, commentary isolation, export parse/reconcile/CSV formula neutralisation, no network/eval.
- **Browser smoke test** (built-in Chromium pane, served by `python -m http.server 8000`): fresh load; step; Apocalypse card (logged manual shock); undo restores the exact previous snapshot and KPIs; planner one turn with trace; planner auto-run to day 10; pause stops ticks; end screen with gates; step/planner/chaos disabled at day 10; undo from the end screen; matched comparison; fixed-policy presets; citizen selection via dropdown and inspector; research mode hides comedy and leaves state byte-identical; persona switch and roulette leave state identical; scenario switch asks for confirmation when progress exists; campus option preview (48 eligible); 375 px mobile width with no horizontal overflow; **0 console errors; 1 network request (the page itself)**.
- Planner speed: about 280 ms for a full 10-turn planner run in Node.

## Version compatibility (app v1.1.0)
- Target: ES2017 syntax; full support on Chrome/Edge 84+, Firefox 63+, Safari 14.1+. Fallbacks for `<dialog>`, flex `gap`, `:focus-visible` and `a[download]`; old-browser banner and `<noscript>`; `grid-gap` alias; exports stamped with `appVersion`.
- Verified: a 28-assertion compatibility section in `tests/regression.cjs`. A mutation run confirmed that injecting `?.`, `??`, `||=`, object spread, `.at()` or `catch{}` makes the suite fail. The `<dialog>` fallback was exercised in Chromium by removing `showModal`/`close` (overlay centred, focus moved, Esc closes). Banner removed after init; 0 console errors.
- Not verified on real old devices: only Chromium (desktop pane) and Node 24 were available. Safari, Firefox and older versions were checked by code audit and simulation, not by running them.

## RTY ethics / bias (added 2026-12-02)
- `biasAudit()`: synthetic gender, caste, religion, region, age-band and disability labels in 3 random assignments; 10 days including shocks; planner checked at days 0 and 5. Result for all 3 scenarios: 0 decision changes, max numeric difference 0, planner recommendations identical (4,350 citizen-day comparisons each). Available in the UI (Research drawer → Run bias audit) and in `node test.cjs` (20 assertions).
- Budget profiles renamed to budget-only labels (previously "Student", "Retired pensioner" and others acted as age/occupation proxies). Commentators relabelled as original characters, with the references to an existing cartoon character removed.
- Static test: no protected-trait references in simulation/planner code.

## Deployment (verified 2026-12-02)
- GitHub: hardik1008/LOOSERS, branch `main`.
- Vercel project `loosers` (static, preset Other), live at https://loosers-ten.vercel.app. Auto-deploys on every push to `main`.
- Live smoke test: page loads v1.1.0, step / planner turn / undo / matched comparison work, old-browser banner removed. Tests and dev files return 404. Security headers present (nosniff, no-referrer, Permissions-Policy, HSTS). The page's CSP blocks network calls in production.

## Not verified
- **Voice audio was not heard.** `speechSynthesis` exists in the test browser (5 voices) and Speak ran without error, but nobody listened. Captions always show.
- The JSON/CSV **download click** was not triggered in the browser (the builders were checked in-page and in Node). Click Export once before the demo.
- Offline reload from `file://` was not exercised in the pane. The page has no external assets and a CSP with `connect-src 'none'`.
- Keyboard-only walkthrough was partial (native controls plus a citizen `<select>`; visible focus styles exist).

## Implemented
- [x] P0.1 Immutable session history (frozen snapshots), true one-day undo, separate reset, deterministic event IDs (`scenario/branch/dDAY/n`), pure awards evaluated once per committed day, recomputed by undo, win/loss gates, single timer stopped on pause/undo/reset/end/scenario switch.
- [x] P0.2 `validateAction` (exact keys, finite integers, ranges, boolean option, rejects shocks), `observe`, `enumerateActions` (72 per scenario), `plan` (2-day lookahead through the real `stepWorld` with the visible scheduled shocks; objective mandate → contribution → lower net fee → key), `executeAgentTurn` (validates, same commit path as a human), one-turn and auto-run, trace panel (observation, candidates, top 3, rationale, actual vs projected). `runMatchedComparison` = independent planner branch from the same day-0 snapshot, same seed/scenario/limits/scheduled shocks, with **manual chaos replayed on the same days**; reports incomplete at an equal day if the run isn't finished; flags mixed branches. Fixed-policy presets are labelled separately.
- [x] P0.3 Distinct scenario rules: chai **bundle** (+0.12 score, ₹6 per buyer), commute **offPeak** (₹5 per-citizen discount for the ~half with a synthetic flexible trait), campus **mealSupport** (₹8 for budget factor ≤ 0.83 → 48 citizens). Individual effective prices feed affordability, fairness, rumour and contribution. Disabled = baseline behaviour (tested). Scheduled synthetic shocks per scenario, visible to both sides. 8 original personas × event moods; deterministic variant hash separate from the model RNG; headline / caption / facts split; fictional group-chat card when rumour > 25%; "Discount ka Devta" meme on negative contribution; 7 achievements; speech with voice picker (local voices preferred), speak/stop/mute/auto-speak (off by default), stopped on reset/undo/mute.
- [x] P0.4 Research drawer (model version, seed, formulas, tribe/profile multipliers, contribution reconciliation, limitations), research-mode toggle, citizen inspector with ranked signed drivers and links, timeline chart, JSON export (schema version, synthetic flag, formulas, schedule, actions, per-day metrics/events/breakdown, planner trace, comparison, limitations), CSV export (one row per day per branch, escaped), responsive layout, reduced-motion support.

## Known limitations / decisions
- Synthetic, uncalibrated model; the default policy (₹25 fee, 50% transparency) collapses demand on day 1 because of the documented coefficients. That's the model, not a bug, and it makes a good demo hook. Full transparency wins easily, and the planner reaches mandate 100 in all three scenarios.
- The planner's 2-day lookahead does not foresee manual Apocalypse cards (the same is true for the human).
- A live LLM, video, courtroom and negotiation (P1) are not implemented. Track acceptance by the organisers is unconfirmed.

## Motion graphics layer (2 Dec 2026, commit after 36149a3)
- Implemented per TRIBAL_INDIA_MOTION_GRAPHICS_PROMPT.md; details and measurements are in MOTION_DESIGN.md.
- Verified in the built-in Chromium at http://localhost:8000. The intro plays and can be skipped. A day-1 fee of ₹50 with 0% explanation triggered PAISA VASOOL REVOLUTION from real data (18/18 boycotting). Undo shows the rewind effect. Compare opens the arena with the real comparison numbers. A planner auto-run to day 10 shows JANTA KA COURT with the real gates, then the end report.
- Measured: 107–120 fps (120 Hz display), 0.65–0.7 ms JS draw per frame (p95 ≤ 0.9 ms) at 1280×800 in High, Balanced and Low.
- Tests: 411 baseline + 2,914 regression (39 new motion-safety checks) + 29 API, all passing.
- Not verified: sound by ear, Safari/Firefox rendering of the motion layer, low-end devices.
- Backend (api/, supabase/, tests/api.cjs) was added by a separate session and pushed at the user's request. The survey stores data only once SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in Vercel.

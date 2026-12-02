# TRIBAL INDIA — Codex master build prompt

You are the implementation engineer, game designer and behavioural simulation architect. Build **TRIBAL INDIA — Ek Desh, Hazaar Opinions** into a polished hackathon MVP. The game lets players test decisions on a fictional Indian society, watch social reactions and get roasted by original comic commentators. It is a playable research sandbox, not a forecast of actual Indians.

## Start now
1. Read `AGENTS.md`, `README.md`, and `docs/01_PRD.md` through `docs/06_DEMO.md`. These files are the authoritative build specification; do not infer that proposed features already exist.
2. Inspect the supplied `index.html` and `test.cjs`. Run `node test.cjs` (baseline: 411 assertions) and launch the app. Do not replace the working prototype or replatform it.
3. Implement the first incomplete P0 milestone in `docs/05_BUILD_AND_TEST.md`. Execute its tests and fix failures before advancing. Continue through the milestones in order; keep a playable version at every checkpoint. Update `STATUS.md` with actual evidence. Do not stop at a plan.

## Hard constraints
- Target a 90-minute hackathon build; time is a scope constraint, not a guarantee. P0 is mandatory, P1 only after P0 is verified, P2 explicitly optional.
- Core must work offline with no API keys, paid services, video generation, accounts, database, package installation or cloud deployment. Use native HTML/CSS/JS, Canvas, optional local Web Audio and generic device speech synthesis. No LLM calls are required or implemented. A computational planning agent is not an LLM.
- Keep one authoritative deterministic simulation state. All numerical claims must be computed from it. No fabricated metrics, fake research citations, decorative buttons, external assets or fake live news.
- Use fictional Indian cultural contexts, not protected-group stereotypes. Income constraints and personality are independent synthetic model inputs. No actual celebrity or copyrighted character voice clones; use original parody characters.
- Prioritise working core mechanics, understandable controls and honest research over feature count. Preserve no-network operation and all baseline tests.

## Core build priorities
**P0.1 — True history and consistent outcomes:** immutable snapshots, actual rewind one round, distinct reset, complete event history with deterministic round identifiers, pure commentary, a proper win/loss result, fair run comparison. Fix the current score/round presentation and document assumptions. Make scenario controls and ranges clear.

**P0.2 — Real local autonomous strategy agent:** observe state; evaluate a bounded set of valid policy actions using cloned worlds; choose with explicit deterministic objective/tie-break; validate strictly; execute exactly one action via the same engine as human play; log observation, candidates, selection and outcome. Provide AI vs Human over the same horizon, seed, scenario, shock schedule and action constraints. Agent is labelled local planner, not live LLM. Keep previews distinct from actual results. Add tests for invalid actions, determinism and state mutation.

**P0.3 — Distinct Indian scenarios and comedy:** preserve three scenarios, add a distinct scenario rule layer rather than merely changing labels and costs, use observable triggers for cricket-style Paaji, high-pitched robo-cat, disappointed mummy, HR, alien, news uncle, Gen Z and baba commentary. Add group-chat receipts, meme captions, event-gated achievements, mute and optional speech with text fallback. Make the jokes about decisions, not demographic groups.

**P0.4 — Research and demo polish:** show model assumptions, meaningful driver attribution, a matched-seed replay/counterfactual, honest contribution calculation, downloadable JSON/CSV, clear model limits. Improve UI hierarchy, accessible controls and live graph. Run full tests, including browser checks where possible. Deliver concise verified demo script.

P1: richer negotiation, courtroom drama, additional commentary variants, real logged peer-exposure replay, multi-seed sensitivity. P2: additional scenario families and genuinely distinct socioeconomic mechanisms. Never implement video; do not add a live LLM unless the owner separately changes scope.

## Delivery contract
Return working code, updated README, implementation and test evidence in STATUS.md, exact launch commands, known limitations and remaining unimplemented features. Report test counts from actual executions only. If browser/voice testing is unavailable, say so. Do not claim a model is empirically validated or that the hackathon rules accept this entry without confirmation.

Begin implementation immediately.

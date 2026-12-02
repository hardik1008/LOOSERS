# TRIBAL INDIA — Ek Desh, Hazaar Opinions

**roadtoycmu** · RTY Buildathon #2 · Team **LOOSERS** · Track **02 Research**

**▶ Live link: https://loosers-ten.vercel.app**

**🎬 Demo video: _add the link here ("Anyone with the link: Viewer")_**

> **📝 Note: we will be using Ollama (a free, local LLM) for the commentary.** The app can send each simulated day's facts to Ollama running on the same computer (`http://127.0.0.1:11434`, model `llama3.2` by default). Ollama writes funny Hinglish commentary and the citizens' reactions, which are spoken aloud and shown as speech bubbles on the city map.
> - **Setup:** install Ollama from ollama.com, then run `ollama pull llama3.2` and `ollama serve`. Start the app locally with `python -m http.server 8000`, open http://localhost:8000, and in the Newsroom set **Writer → Ollama local LLM**.
> - **What the LLM does and doesn't do:** Ollama only writes the jokes. The simulation, the planner agent, the scores and the bias audit are deterministic code; the LLM's text never goes back into them. Numbers in the commentary come from the simulation log.
> - **Guardrails:** replies must be valid JSON, are length-capped and are shown as text only. A reply that mentions protected traits (gender, caste, religion, region, age, disability) or real people is rejected. If Ollama is off, slow or unsafe, the app switches automatically to the built-in offline jokes. No cloud LLM, no API key, no cost.
> - **Status:** the Ollama path is built, and its fallback is tested. It was not run against a live Ollama model on the build machine, where Ollama wasn't installed. The built-in jokes work everywhere, including the live link.

**In one line:** test a pricing decision on a simulated society of 144 synthetic citizens, watch it spread through their social network, and let a local planning agent find a better policy, before you try it on real people.

- **Team:** LOOSERS. Members: Kenil Dholakiya, Hardik Nagpal, Kunal Nath
- **Track:** 02 Research (the output is an actionable recommendation, compared fairly against your own choices)
- **Brief:** [RTY-BRIEF.md](RTY-BRIEF.md) (unchanged) · start record: [START.md](START.md). Disclosure: START.md records honestly that the brief was **not** the agent's first prompt; see that file.
- **Repo:** https://github.com/hardik1008/LOOSERS

## The problem
Small Indian businesses (a chai-delivery app, an e-rickshaw shuttle, a campus canteen) change prices and policies by gut feel. A surcharge that looks harmless can set off rumours in group chats and a boycott that spreads through social ties. Real A/B tests on customers are slow, risky and unfair to the people in the "bad" arm. This sandbox lets you break a **fictional** society first, rewind, and compare strategies under identical conditions. An agent is needed because the space of fee × transparency × credit × scenario-option choices, repeated over 10 days with feedback, is too big to explore by hand. The planner searches it, checks its predictions against what actually happens, and you can audit every step.

## How the harness works
**Agent = model + harness.** The "model" here is a transparent, deterministic behavioural simulation, not an LLM. The harness around it:

| Part | What it is in this build |
|---|---|
| **Tools** | `observe(world)` (aggregate metrics, per-tribe stats, visible shock schedule); `enumerateActions` (≤72 valid candidates); `evaluateCandidate` (runs the real engine on a copy up to 2 days ahead); `validateAction` (strict allowlist); `commitTurn` (the single engine entry point used by humans and the agent alike); `runMatchedComparison`; `biasAudit`; JSON/CSV export. |
| **Memory** | Immutable, frozen session history: every day's world snapshot, action, actor, shocks, events, awards and planner trace. Undo restores the exact previous snapshot; the event log and exports come from this memory, never from the UI. |
| **Loop** | Observe → enumerate → simulate each candidate → rank (mandate, then contribution, then lower net fee, then a deterministic key) → validate → execute exactly one day → record the outcome next to the prediction. Auto-run repeats this until day 10 with a single cancellable timer. The trace panel shows projected vs actual, so the agent checks its own work every turn. |
| **Guardrails** | Strict input validation (rejects strings, NaN, out-of-range values and unknown keys; actors can never choose shocks); bounded search (≤72 candidates, ≤2-day horizon); no network (CSP `connect-src 'none'`), no keys, no spending; a human can pause, undo or reset at any time; no actions after day 10; comedy can't change the simulation (tested); a bias audit (below); everything labelled synthetic, and projections kept separate from observed results. |

The **matched comparison** replays the planner from the same day-0 snapshot, seed, scheduled shocks and your manual "Apocalypse" shocks, under identical action limits, so "you vs agent" is a fair counterfactual, not a cherry-picked one.

## How we checked it for bias
- **Design:** citizens have only behavioural traits (8 tribes, e.g. "Bargain Brigade", "Fairness Warriors") and 6 **budget-only** profiles ("Tight budget A" … "Comfortable budget B"). None is derived from, or named after, gender, caste, religion, race, region, age or disability. Profiles are assigned by citizen index.
- **Test (live in the app and in CI):** `biasAudit` attaches synthetic gender, caste, religion, region, age-band and disability labels to every citizen in 3 different random assignments. It replays the same 10 days (including shocks) and the planner, and checks for zero changes against the unlabelled run. **Result: 0 decision changes, max numeric difference 0, planner recommendations identical, across 4,350 citizen-day comparisons per scenario, all 3 scenarios.** Open the Research drawer and click **⚖ Run bias audit** to see it live.
- **Static check:** the tests fail if the simulation or planner code ever references these traits, if a budget profile uses an identity-style name, or if a commentator is a parody of a real person.
- **Limit (stated honestly):** this proves the simulation and agent ignore protected traits. It does not make the fictional population representative of India; coefficients are illustrative and uncalibrated.
- **Commentary:** 8 original fictional characters roast **decisions**, never groups of people. Facts in captions come from the simulation log.

## How to run
- **Online:** https://loosers-ten.vercel.app (no login, no install).
- **Locally:** double-click `index.html`, or run `python -m http.server 8000` and open http://localhost:8000.
- **Tests:** `node test.cjs` (Node 16+, no npm install). It runs 411 baseline + 2,926 regression assertions, including the bias audit and checks that the motion layer cannot change simulation state.

## Motion graphics (game feel)
A living procedural Indian city replaces the dot graph by default (the raw network is one click away in **Research network**). 144 animated characters mirror each citizen's recorded state. Rumour and boycott pulses travel along recorded social links. Event-driven cinematics (tribe entrances, Paisa Vasool Revolution, MBA Degree Cancelled, Mummy Disappointment, WhatsApp University, Redemption Arc, Janta Ka Court) use only facts from the log. There is also a Human-vs-Algorithm fighting-game arena built from the matched comparison, a multiverse rewind effect, Web Audio SFX and a skippable intro. Graphics modes are High, Balanced and Low (Low is the default under reduced motion). Animation can't touch the simulation (tested). Details and measured frame rates: [MOTION_DESIGN.md](MOTION_DESIGN.md).

## Live commentary (optional local LLM)
After every simulated day, the commentator you pick (10 **original** fictional characters, such as Shayari Singh (thoko-taali shayari), Roast Raja (deadpan stand-up), Cricket Paaji, Mummy and Robo-Cat) speaks a funny line in the background. Up to 3 real citizens whose recorded state changed react in speech bubbles on the city map. Toggle: **🎙 Live commentary** in the Newsroom.
- **Writer: Built-in jokes** (default, offline) or **Ollama local LLM**. To use Ollama, install it, run `ollama pull llama3.2` and `ollama serve`, open the app locally (`python -m http.server 8000`), and pick Ollama. The app calls only `http://127.0.0.1:11434` (a fixed address, allowed in the CSP).
- **Guardrails:** the LLM only writes jokes. It gets the day's facts from the simulation log, and its text never goes back into the simulation or the planner. Replies must be valid JSON. They are length-capped, shown as text only, and rejected (falling back to built-in lines) if they mention protected traits or real people, or if Ollama is slow or offline.
- Commentators are deliberately **not** real celebrities: impersonating real people breaks the RTY ethics rules.
- Not verified: Ollama was not installed on the build machine, so the LLM path is tested only for the fallback. Using it from the https Vercel site also needs `OLLAMA_ORIGINS=https://loosers-ten.vercel.app`, and the browser may still block it.

## What we used
Plain HTML, CSS and JavaScript (ES2017), Canvas 2D, CSS animations, Web Audio (synthesised SFX), and the browser's built-in `speechSynthesis` (optional). **No libraries, no frameworks, no hosted LLM.** Optional: a local Ollama LLM for commentary jokes only (off by default). The backend uses the free World Bank API and Supabase storage. Built with Claude Code (claude-opus-5-5) as the coding agent. Hosted on Vercel (static).

## What is implemented (see STATUS.md for evidence)
144 synthetic citizens in 8 behavioural tribes and 6 budget profiles; seeded social graph; three scenarios, each with its own rule (chai value bundle, commute off-peak discount for flexible riders, campus meal support for tight-budget citizens) and a visible scheduled shock; 10-day mandate with win/loss gates; true one-day undo plus separate reset; immutable history and event log; a local bounded planner agent (1 turn or auto-run) with an inspectable trace; a matched Human-vs-Planner comparison and labelled fixed-policy presets; 8 original comic commentators, group-chat and meme cards, achievements, optional device speech with mute; citizen inspector with signed model drivers; research drawer with bias audit; JSON/CSV export.

Note: the team's original baseline `index.html` was not in the package, so the engine was rebuilt from `docs/03_SIMULATION.md`. All 411 original assertions pass. No live LLM, no video, no empirical validation.

## Deployment
Hosted on Vercel as a static site (project `loosers`, preset "Other", no build step; see `vercel.json`). Every push to `main` on GitHub (hardik1008/LOOSERS) redeploys production automatically. `.vercelignore` keeps tests and dev tooling off the live site. The page loads no third-party resources, so it works the same locally and on Vercel.

## Compatibility (app v1.1.0)
| Environment | Support |
|---|---|
| Chrome / Edge 84+, Firefox 63+, Safari 14.1+ (desktop, Android, iPhone/iPad) | Full |
| Older ES2017 browsers (Chrome 61+, Firefox 60+, Safari 11+) | Playable with fallbacks: end screen overlay without `<dialog>`, margin spacing without flex `gap`, focus ring without `:focus-visible`, export opens in a new tab where `download` is unsupported |
| Internet Explorer / pre-2017 browsers | Not supported. A banner explains this instead of showing a blank page |
| Node.js for tests | 16+ (`node:` imports and `assert/strict`); tested on 24.19 |
| Launch | Double-click `index.html` (`file://`, no ES modules) or `python -m http.server 8000` (Python 3) |

Code is limited to ES2017 syntax, and `node test.cjs` fails if newer syntax (optional chaining, `??`, object spread, `.at()` and similar) or a missing fallback creeps in. Exports carry `schemaVersion` and `appVersion`. Device speech depends on the voices installed; captions always work.

## File map
- `START_HERE.md`: master instruction to paste into Codex.
- `AGENTS.md`: persistent repository guardrails.
- `index.html`: the whole app (engine + UI, single file).
- `test.cjs`: baseline automated tests (unchanged) + runs `tests/regression.cjs`.
- `docs/01_PRD.md`: requirements and priority scope.
- `docs/02_ARCHITECTURE.md`: state, functions and planner contract.
- `docs/03_SIMULATION.md`: math, scenario rules and integrity.
- `docs/04_UI_COMEDY.md`: interaction design, jokes and accessibility.
- `docs/05_BUILD_AND_TEST.md`: execution milestones and acceptance tests.
- `docs/06_DEMO.md`: three-minute pitch and contingency plan.
- `STATUS.md`: verification evidence and known limitations.
- `RTY-BRIEF.md` / `START.md`: buildathon brief (unchanged) and start record.

## Cost and limitations
Free to run; no paid services. Speech depends on installed voices and some voices may need network; prefer local voices and always keep captions. The population is synthetic and evenly distributed by design, not representative Indian demographic statistics. Browser smoke-tested in Chromium; speech audio not verified by ear.

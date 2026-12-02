# TRIBAL INDIA — Developer starter kit

> **roadtoycmu** · RTY Buildathon #2 · Team **LOOSERS** · Track **02 Research**
> Members: Kenil Dholakiya, Hardik Nagpal, Kunal Nath
> Brief: [RTY-BRIEF.md](RTY-BRIEF.md) · Start record: [START.md](START.md)

**Ek desh, hazaar opinions. Janta maaf nahi karegi, but the rewind button will.**

**Live demo:** https://loosers-ten.vercel.app · **Repo:** https://github.com/hardik1008/LOOSERS

A game-shaped research sandbox: manage a fictional Indian society, observe simulated citizen reactions, compare policies and enjoy humorous commentary grounded in the simulation.

## Start in under one minute
1. Extract the ZIP into an ordinary local folder.
2. Open `index.html` in Chrome to play the existing prototype. No installation or API key needed.
3. Open the extracted folder in Codex. Paste the text in `START_HERE.md` (or tell Codex to read it and implement P0).
4. Run `node test.cjs` with Node.js 18+; no npm install. Optionally run `python -m http.server 8000` and open `http://localhost:8000` (Python 3). Stop the server with Ctrl+C.

## What is implemented (see STATUS.md for evidence)
144 synthetic citizens in 8 behavioural tribes and 6 budget profiles; seeded social graph; three scenarios, each with its own rule (chai value bundle, commute off-peak discount for flexible riders, campus meal support for low-budget citizens) and a visible scheduled shock; 10-day mandate with win/loss gates; true one-day undo plus separate reset; immutable history and event log; a local bounded planner agent (1 turn or auto-run) with an inspectable trace; a matched Human-vs-Planner comparison and labelled fixed-policy presets; 8 original comic commentators, group-chat and meme cards, achievements, optional device speech with mute; citizen inspector with signed model drivers; research drawer; JSON/CSV export.

Note: the original baseline `index.html` was not in the package, so the engine was rebuilt from `docs/03_SIMULATION.md`. All 411 original assertions pass. No live LLM, no video, no network, no empirical validation.

## Launch
```
python -m http.server 8000
```
Then open http://localhost:8000 (or just double-click `index.html`). Tests: `node test.cjs` (baseline + regression suite).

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
- `index.html`: working baseline prototype.
- `test.cjs`: baseline automated tests (unchanged) + runs `tests/regression.cjs`.
- `docs/01_PRD.md`: requirements and priority scope.
- `docs/02_ARCHITECTURE.md`: state, functions and planner contract.
- `docs/03_SIMULATION.md`: math, scenario rules and integrity.
- `docs/04_UI_COMEDY.md`: interaction design, jokes and accessibility.
- `docs/05_BUILD_AND_TEST.md`: execution milestones and acceptance tests.
- `docs/06_DEMO.md`: three-minute pitch and contingency plan.
- `STATUS.md`: handoff verification and implementation checklist.

## Cost and limitations
No mandatory usage cost for local execution. Codex access itself may be limited by the user's subscription/quota. Speech depends on installed voices and some voices may need network; prefer local voices and always keep captions. The population is synthetic and evenly distributed by design, not representative Indian demographic statistics. Browser smoke-tested in Chromium; speech audio not verified by ear.

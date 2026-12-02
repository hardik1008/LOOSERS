# 01 — Product requirements document

## Product
TRIBAL INDIA is a single-player decision sandbox for a fictional Indian society. A player acts as manager, experiments with policies, sees citizen decisions spread through a network and competes with a local autonomous planner. The comedy is the entry point; counterfactual modelling is the research value. Audience: hackathon judges, students, educators, early-stage business teams exploring hypothetical decisions. Not for automated real-world decisions or forecasting actual groups.

## Golden flow (P0)
Choose scenario → see the mandate and population → set policy or use a chaos challenge → advance a day → see changed citizen states, trust, contribution and event-driven joke → inspect a citizen → rewind and test a different action → finish ten rounds → compare with local planner and export results. A judge should reach first decision in <=30 seconds in a rehearsed demo. No login.

## Requirements
| ID | Priority | Requirement | Acceptance |
|---|---|---|---|
| G01 | P0 | Three contexts: chai delivery, commute, campus canteen | Scenario-specific parameters and at least one documented distinct mechanism each; changing scenarios resets state after confirmation if progress exists |
| G02 | P0 | Manual policies | Fee, transparency, credit and scenario-specific option use validated constraints; visible INR/percent units |
| G03 | P0 | Run/pause/step/reset/rewind | Exactly one tick per step; no background tick after pause; rewind restores exact previous snapshot and its derived UI |
| G04 | P0 | 10-day win/loss | Score, trust, participation, cumulative contribution and boycott gates visible; no post-game action |
| G05 | P0 | Network and individual inspection | 144 agents, links, states, trust and ranked model drivers; keyboard alternative |
| A01 | P0 | Autonomous local planner | Observes, chooses, validates, executes and logs each real action; no API or human input required for auto play |
| A02 | P0 | Human versus planner | Identical scenario, initial world, objective, rounds, permitted actions and external shocks; compare final metrics and traces |
| R01 | P0 | Model transparency | Visible synthetic assumptions, formulas, units and scope limits |
| R02 | P0 | Counterfactual | Compare same seed and common shock schedule; label constant-policy vs replay branch |
| R03 | P0 | Export | JSON full trace and CSV per-round aggregates from state; files parse and metrics reconcile |
| E01 | P0 | Original commentators | Eight baseline personalities, event-linked jokes, roulette, captions, mute and optional speech |
| E02 | P0 | News/chat/memes | Actual log-driven fictional headlines and chat receipts; at least 3 event types; no false counts |
| E03 | P0 | Achievements | Trigger once per branch based on explicit predicates; changing voice cannot grant award |
| U01 | P0 | Premium responsive UI | Live network, compact metrics, action controls, commentary, research drawer; usable 1366×768 and mobile width |
| R04 | P1 | Research mode | Disable comedy without affecting simulation; model-level peer exposure replay; multi-seed spread |
| E04 | P1 | Courtroom and negotiation | Read-only drama unless player chooses a validated action; factual claims resolve to event IDs |
| E05 | P1 | More audio/personas | Original sound cues and alternate text styles, no identifiable voice clones |
| G06 | P2 | New scenario families | Wedding, RWA and office only if distinct rules and tests exist |

## Non-goals
Video generation, multiplayer, production deployment, LLM integration, image generation, empirical population prediction, personal data collection, political targeting. No simulated public reaction may be presented as observed real-world news.

## Success measurement
Technical: reproducible runs; no NaN or invalid actions; truthful traces; no network dependency. UX: first action easy to discover; visible reaction and explanation; fair planner comparison; clear final verdict. Demo: one memorable comic reaction, one observable agent action, one defensible research comparison. No invented win probability or claim of novelty.

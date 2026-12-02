# 03 — Simulation rules and model integrity

## Current baseline (inspected source)
144 citizens, 8 tribes of 18, six life situations of 24 each. Each citizen has seven directed links (four same tribe, three cross-tribe). Seed defaults to 2026. Initial trust is 0.69–0.91; initial participation has 0.87 probability. Traits and life situations are synthetic. Tribe multipliers describe price sensitivity, fairness and peer sensitivity; profile multipliers proxy ability to absorb price changes. Do not present this as a representative sample of India.

| Scenario | Base INR | Variable cost INR | Sensitivity scale | Default fee INR |
|---|---:|---:|---:|---:|
| Chai & snacks delivery | 120 | 95 | 24 | 25 |
| Daily commute crisis | 40 | 32 | 13 | 15 |
| Campus canteen chaos | 80 | 62 | 18 | 20 |

All are currently identical pricing mechanics with different parameters. The following extensions are proposed, not implemented.

## Existing equations
For each synchronous tick use prior agent states, with net = (fee-credit)/scale and transparency = explain/100. Peer = fraction of linked citizens boycotting. Rumour = clamp(0.53 previous rumour + 0.34 mean linked rumour + 0.25 max(0,net)(1-transparency) + 0.5 shock - 0.24 transparency). Fairness penalty = max(0,net)(1-transparency) × tribe fairness multiplier. Trust = clamp(previous trust + 0.10(transparency-0.35) - 0.105 fairness - 0.065 rumour - 0.045 peer + 0.04 if net<=0). Decision score = 0.60 + individual bias + affordability(-0.56 net sensitivity) + fairness(-0.37 fairness) + peer(-0.58 peer × tribe peer multiplier) + rumour(-0.48 rumour) + trust(0.85(trust-0.5)) + habit(+0.10 buy, -0.12 boycott, else 0). Score >0.28 buys; score <-0.12 boycotts; otherwise waits. Clamp trust/rumour to [0,1]. No real probability calibration.

Contribution per round = buyers × (base + fee - credit - variable cost). Total = sum of committed round contributions. Not profit; no fixed costs or tax. Baseline reference = 144 × (base-cost) × elapsed rounds. Mandate = round(100 × [0.40 trust + 0.35 participation fraction + 0.25 clamp(total/reference)]). At day 10: win if mandate >=60, total >=0 and boycotters <=36. Day zero is setup; show no achieved contribution yet. For prospective candidates, calculate stats after total is updated. If changing formula, expose version and update independent tests.

## P0 distinct scenario proposals (minimal implementation)
Use one boolean option per scenario with a scenario registry of allowed actions. Incorporate options in both the actual and planner engine paths; test positive and negative tradeoffs. All coefficients below are illustrative defaults, not empirically estimated. Keep baseline behavior when disabled so old tests remain meaningful.
- Chai: `bundle` option. A value bundle adds +0.12 to decision score for all citizens and adds INR 6 variable cost per actual buyer. Tradeoff: higher participation versus lower margin. Display cost and effect before applying.
- Commute: `offPeak` option. Discount INR 5 for participating citizens with synthetic schedule flexibility (assign deterministic `flexible` trait from seed, independent of identity; e.g. roughly half). Apply individual effective net price in their affordability/fairness calculation; add resulting individual discounts to contribution arithmetic. Inflexible citizens get no discount. Show eligible count and actual discount cost. No double counting credit.
- Campus: `mealSupport` option. Target synthetic low-budget citizens using explicit affordability factor threshold (e.g. profile multiplier <=0.83, not inferred sensitive identity); add INR 8 credit for eligible buyers; compute individualized effective net and contribution. Show budget cap/range and coverage. Avoid double discount assumptions.

If implementing individualized costs takes too long, use a simpler uniform scenario mechanism and document exactly what shipped. Never label scenarios mechanically distinct if they are not. Never sacrifice baseline stability for adding scenarios.

## Rumours, memory and attribution
Current memory is path dependence via trust, rumour and habit, not stored episodic memory. Event history provides real round memory; broken-promise mechanics are P1 only. Current rumour is scalar exposure, not natural-language transmission. A chat receipt may show actual round and fictional satirical text but cannot claim an exact source unless logged. If replay is implemented, record linked IDs with their prior boycott and rumour states and each receiver's computed peer driver. Label as modelled influence, not proven real causality. For attribution use ranked score components or rerun a controlled ablation with shared starting state; do not claim stronger attribution than the method supports.

## Research validity
- Keep seed, initial state, external shocks, action constraints and horizon matched for comparisons.
- Same seed and actions must reproduce same numerical results independent of voice or render speed.
- Distinguish assumptions, outcomes, projected evaluations and external evidence. No invented sources.
- Sensitivity (optional): vary one parameter or run 10 fixed seeds; report min/median/max as model spread, not a confidence interval or prediction accuracy.
- Do not introduce real demographic data without sources, permission where relevant, and documented limitations. Do not assign traits from caste, religion, ethnicity, gender or region.

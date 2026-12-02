# MOTION_DESIGN.md: TRIBAL INDIA motion graphics layer

Real-time browser rendering only: Canvas 2D, CSS transforms and keyframes, and Web Audio. No WebGL, video, external assets, libraries or network calls. Everything is procedural and original.

## Architecture (why animation cannot change the simulation)
- The motion layer is a third `<script>` in `index.html` (an IIFE). It reads the frozen session through `window.TI` and reacts to DOM events emitted by the UI after the engine has already committed: `ti:commit`, `ti:undo`, `ti:reset`, `ti:compare`, `ti:bias`. The end screen goes through `TIMotion.beforeEnd(showEnd)`.
- It never calls an engine entry point. `node test.cjs` fails if the motion script contains `commitTurn`, `executeAgentTurn`, `undo(`, `resetSession`, `stepWorld`, `createSession`, `createWorld`, `runMatchedComparison(`, `biasAudit(` or `setPolicy(`, or assigns any simulation field. It also fails if the engine references the motion layer.
- **Negotiation** ("🤝 Negotiate: load this demand" on a tribe card) only fills the policy controls through `TI.loadPolicy`, which runs `validateAction` first. Nothing runs until the player commits a day.
- Because the engine never sees the motion layer, identical seeds and actions give identical results with graphics High, Balanced, Low or absent. The existing determinism and matched-comparison tests cover this.
- **Restart** (`ti:reset`) calls `hardReset()`. It closes cinematics and the arena, clears every pending timeout, stops every Web Audio node, and empties pulses, particles, bubbles and tweens. Rewind and new-scenario selection also reset the visual state.

## What is on screen and what triggers it
| Element | Trigger (always a recorded state or event) |
|---|---|
| Living city (World view) | Current snapshot: each of the 144 characters is one citizen. Ring under the feet: green buys, grey waits, red boycotts. Buyers walk to the venue; boycotters hold a "NO" placard at home. |
| Scenario environments | Chai: dusk sky, striped-awning chai point and market stalls. Commute: e-rickshaw stand with parking bays. Campus: canteen and college block. All three have a parallax skyline, ring road with moving auto-rickshaws, trees, streetlights and 8 tribe residential blocks with signboards. |
| Character states | Derived per citizen from the previous vs current snapshot: idle, walking (buys), happy (started buying), angry (just joined the boycott), boycotting, sharing (rumour > 0.35 and rising), confused (trust < 0.45), thinking, disappointed (stopped buying), celebrating (returned from the boycott), negotiating (tribe whose demand was loaded). Transient states last about 2.5 s and then settle to the base state. |
| Contagion pulses | Orange: a citizen's rumour rose by more than 0.05 and a **recorded link** had higher rumour the day before. Red: a citizen joined the boycott and a recorded link was already boycotting; if none was, the pulse comes from the venue, meaning the decision itself. Green: a returning citizen spreads to their links. Blue: corrections, when explanation ≥ 70% and rumour fell. Labelled on screen as *modelled influence on recorded links*. |
| Camera focus | Major contagion (≥ 10 joins or ≥ 25 rumour pulses): the camera eases to the citizen with the most outgoing pulses before propagation. Shake happens only for ≥ 20 joins or the Mummy cinematic. |
| Kinetic text, coins, rain | Kinetic text shows the recorded buy and boycott deltas. Coins burst when the day's contribution is > 0. Rain appears on recorded shock days. |
| Tribe cards ("X HAS ENTERED THE CHAT") | A tribe crosses 9 of 18 boycotting. On day 1, the tribe that lost the most buyers to the first decision. |
| PAISA VASOOL REVOLUTION | Paisa Vasool Party (Bargain Brigade) reaches 9 or more of 18 boycotting. |
| MBA DEGREE CANCELLED | `negative_contribution` event (actual ₹ shown). |
| MUMMY DISAPPOINTMENT LEVEL MAXIMUM | ≥ 25 joins in a day, or the CEO of Apocalypse award. |
| WHATSAPP UNIVERSITY | First day with a `rumour_high` event (actual exposure % shown). |
| REDEMPTION ARC | ≥ 10 returns, or the Redemption Arc award. |
| JANTA KA COURT | Day 10. Evidence cards are the three real win gates with the recorded values; the verdict follows `stats.win`. |
| Human vs Algorithm arena | ⚔ Compare. Panels, rounds and bars come straight from `runMatchedComparison` (same seed, snapshot, shocks and limits). Winner: mandate gate, then score, then contribution. "SHARMA JI KA ALGORITHM WINS" appears only when the planner genuinely wins. |
| Multiverse rewind | Undo: hue and blur distortion, backward clock, inward particles, a branching timeline and a reverse sweep sound. The exact saved snapshot is shown. |
| Opening | Skyline rises, 8 tribe emblems spring in with nicknames, links light up, letter-by-letter TRIBAL INDIA, then EK DESH. HAZAAR OPINIONS. and PLAY. Skippable at any time (button, Enter or Esc), shown once per browser session, replay with ▶ Intro. |
| Output motion | KPI count-ups that end on the exact rendered text, pop on change, entrance motion on the headline, caption, facts, trace, chat, meme, awards and the newest feed item, and an animated bias-audit result with a stamp toast. |

**Director rules:** at most one cinematic per committed day, chosen by priority (revolution 90 > tribe card 80 > MBA 75 > Mummy 70 > WhatsApp 60 > Redemption 50 > day-1 tribe intro 40). The cooldown is 2.5 s, or 6 s when days arrive less than 2 s apart (auto-run). Routine days get only character reactions, pulses and kinetic text. Cinematics are overlays inside the world panel and auto-dismiss in 3–7 s. They never pause or block the simulation timer.

## Tribe identities (original, fictional, behaviour-based, not demographic)
| Tribe (engine name) | Nickname | Mascot | Colour |
|---|---|---|---|
| Bargain Brigade | Paisa Vasool Party | 💰 | #ffb347 |
| Loyal Regulars | Roz Ka Customer Club | ☕ | #7bd389 |
| Forward Factory | WhatsApp University | 📲 | #4fc3f7 |
| Skeptical Auditors | Hisaab Kitaab Committee | 🧾 | #b39ddb |
| Budget Planners | Monthly Budget Mandal | 📒 | #ffd54f |
| Trend Chasers | Reel Life Brigade | 🤳 | #f06292 |
| Convenience Seekers | Aalsi Express | 🛋️ | #90a4ae |
| Fairness Warriors | Nyay Sena | ⚖️ | #ff8a65 |

Each tribe also has a two-note sound cue and a one-line humorous introduction. Character skin tones and accessories (cap, glasses, scarf, bag) are cosmetic variety assigned by citizen index. They never correlate with behaviour, and no demographic group is given a behavioural stereotype.

## Visual language
Comic-book "handcrafted" feel: hard offset shadows, thick outlines, conic impact lines and springy overshoot easing (`cubic-bezier(.2,1.6–1.9,.4,1)`). There are anticipation and follow-through on cards, squash and stretch on characters, staggered word and letter entrances, and layered parallax skyline. Effects are small for routine actions and large only for the event classes above. There is no constant shaking, random animation or floating cards.

## Sound (Web Audio, synthesised at runtime)
Click, impact, cash register, news alert, gavel, rumour ping, reverse sweep, victory, defeat, cricket celebration, whoosh, intro chord and the per-tribe cues. Audio starts only after a user gesture. **Sound FX** and **Mute** both silence it, and reset stops every playing node. Existing commentary voices and speech controls are unchanged.

## Performance (measured, not claimed)
- One `requestAnimationFrame` loop draws both the world and the intro. It renders only and runs no simulation ticks. It stops when the page is hidden and when the Research network view is shown.
- Static scenery is cached in an offscreen canvas per scenario and size. Particles are capped per mode (High 260, Balanced 120, Low 0), as are pulses (160, 80, 0). Device pixel ratio is capped at 2, 1.5 and 1.
- **Low** mode has no particles, pulses, cinematics (a toast instead), vehicles or steam, and the intro is a static title card. It is the default when `prefers-reduced-motion` is set.
- Live numbers are shown in the Research drawer (`#perfOut`) and from `TIMotion.perf()`.
- **Measured** on 2 Dec 2026 in the Claude desktop app's built-in Chromium on the team laptop (Windows 11), at a 1280×800 viewport, DPR 1.25, 120 Hz display. High, Balanced and Low each ran at 107–120 fps, the display's refresh rate. JavaScript draw time was 0.65–0.7 ms per frame (p95 0.8–0.9 ms) with 144 characters on screen. The intro measured 58 fps on a 60 Hz pane. This is JavaScript time only; GPU compositing time was not measured. **Not measured** on low-end laptops or phones.

## Known limitations
- Characters are small procedural vector figures, not illustrated sprites. "Pseudo-3D" means a flattened ground plane, depth sorting and parallax, not a true isometric engine.
- Pulses show modelled influence along recorded links, derived from consecutive snapshots. The engine does not log per-edge transmissions, so a pulse means "this linked citizen had higher exposure yesterday", not proven causation.
- Cinematic thresholds (9 of 18, ≥ 10 or ≥ 25 joins, rumour > 25%) are presentation choices documented here. They are not model parameters.
- Sound has not been verified by ear in this session. Visual checks were done in Chromium only; Safari and Firefox rendering of the new layer is untested.
- No comparison to any other product is claimed.

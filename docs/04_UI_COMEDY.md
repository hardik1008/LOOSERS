# 04 — UI, sound and comedy design

## Visual language
Premium control room meets Indian comedy show. Deep charcoal background (#10151c), raised slate panels, warm saffron accent (#ff9e43), mint for recovery, coral for losses; use consistent contrast, not national/political imagery. System sans-serif, tabular numerals, restrained glow, clean cards, no remote fonts or assets. Emphasise the moving society graph rather than decorative chrome.

Desktop: header with scenario, day, pause and research mode; top KPI row (buyers/144, trust %, boycott count, contribution INR, mandate /100); left action rail; centre network graph; right newsroom with caption and actual facts; bottom timeline and comparison. Mobile: stack controls, network and feed; keyboard-select citizen using dropdown or search. No fixed-height traps. Label all controls; visible focus; respect reduced motion. Never rely on colour alone.

## Interaction sequence
1. Scenario card provides role, economics, available action and win conditions. Default to chai.
2. Policy sliders and scenario option show explicit INR, transparency percentage, direct cost explanation. Apply one round. Clearly distinguish previews from committed results.
3. Graph shows citizen nodes grouped by tribe, symbols/colour for buy/wait/boycott; rumour exposure as ring. Animate transitions after commit, not on arbitrary timers. Selection displays profile, tribe, model score, top signed drivers and current links.
4. Newsroom shows one main headline, humorous caption and factual strip (day, buyer change, trust, contribution). Feed is scrollable and limited visually; full log retained for export. Offer voice choice, roulette, speak/stop, mute, captions.
5. End screen displays win/loss with unmet gates, actual cumulative contribution, branch comparison, top model drivers and original final roast. Use explicit reset vs undo. Export JSON/CSV.

## Original commentary personalities
| Persona | Negative-event line | Recovery line |
|---|---|---|
| Cricket Paaji parody | O guru, strategy boundary ke bahar, budget bhi! | Wah ji wah, comeback ka scorecard dekho! |
| Cartoon Robo-Cat | Future ka gadget bhi ye invoice nahi samajh paaya! | Friendship gadget finally worked! |
| Indian Mummy | Beta, discount dena tha, disappointment nahi. | Chalo, aaj toh sensible decision liya. |
| HR Executive | We have successfully restructured public happiness downward. | Your feedback has actually been actioned. |
| Alien Observer | Earthlings appear to pay to become angry. | Human cooperation detected. Rare specimen. |
| Gen Z | Bro cooked the budget. Negative aura. | Redemption arc unlocked. Rare W. |
| News Uncle | Desh jaana chahta hai, bill kisne approve kiya? | Breaking: management has discovered listening. |
| Refund Baba | Moh maya chhodo, refund process karo. | Shanti wapas aa rahi hai. |

These are original generic parody characters, not voice clones, real endorsements or actual news. Provide English and Hinglish text; Hindi Devanagari variants may improve local voice pronunciation. Other languages only if translations and voices work. Use browser `speechSynthesis` after user gesture, prefer localService voice when available, set pitch/rate safely, cancel before speaking, cap queue at one, handle unavailable/error with caption. Default auto-speech off. Stop on reset, rewind and mute. Speech may not work offline on all devices. No external TTS.

## Event mapping (P0)
- Boycott joins >0: cricket/news/mummy negative variant; factual count from changes.
- Boycott returns >0: redemption variant; count from transitions.
- Rumour >0.25: fictional group chat card with actual exposure %, never invent forwarding count.
- Negative contribution: meme caption 'Discount ka Devta'; facts show actual INR.
- Game end: victory/defeat roast based on gates.
- Neutral round: contextual joke with actual metrics; avoid repeated audio on repaint or voice switch.
Use deterministic variant selection from seed/day/event/persona separate from scientific RNG. Changing commentator changes display, not awards or scientific state.

## Achievements
Evaluate once per committed round; distinct IDs and predicates. Example: CEO of Apocalypse when boycott>=72; Redemption Arc when previously boycotting citizen returns; Discount ka Devta when round contribution<0; Janta Janardhan when final win. Rewind recomputes branch award set, not cumulative meta progression. Celebrations optional and short; no addictive streaks or monetisation.

## P1 drama
Courtroom: prosecutor reads a logged negative outcome; defence cites a logged intervention; verdict reports gates. No invented causal claims. Negotiation: tribe request generated from largest observed negative driver; accept only a valid existing action, with cost preview. Meme cards use text/emoji and CSS or Canvas, no image API. No video generation, celebrity voice replicas or third-party audio clips.

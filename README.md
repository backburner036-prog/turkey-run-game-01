# turkey-run-game-01

[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/backburner036-prog/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/backburner036-prog/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Dash: Turkey Escape — 3 stages, 1 farmer, 1000m to freedom.** Gobbles the turkey is on the run from Thanksgiving dinner. Farmer Gus chases him from the farmyard, through the barn, and into the kitchen — jump the spinning carving knives, dodge the hot ovens, hop the fences, grab the corn, and hide in the haystacks when Gus gets close. Run 1000 metres and Gobbles is free. Three lives, combo multipliers for clean dodges, and a named rival who chases, searches ("?") and corners you.

## How to play

- **← →** run slower / faster (faster pulls away from Gus)
- **Space / ↑** jump (over knives, ovens and fences)
- **↓** hide in a haystack (Gus stops and searches — then loses your trail)
- **P** pause · **M** mute · **R** restart · **Enter** start / run again
- Mouse works on every button (RUN, RUN AGAIN).

Scoring: distance + 25 per corn cob + 10 × combo for every hazard dodged clean. Getting hit costs 1 life and lets Gus close 150px; if he touches you, you're caught. Best score is shown for the session.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — no build step, no network, vanilla JS + canvas 2D + WebAudio synth (all sounds generated in code, no audio files).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>

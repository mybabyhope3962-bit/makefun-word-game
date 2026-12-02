# makefun-word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mybabyhope3962-bit/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mybabyhope3962-bit/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

LETTER LADDER: climb from a start word to a target word, changing exactly one letter per rung (RAIN → RAIL → SAIL). Five themed ladders form an expedition, each with a par to beat: score for solving, an efficiency bonus for steps saved, a time bonus, up to two hints per ladder (the next word on a shortest path), undo, and 1–3 stars per ladder. Every refused word explains why, and the changed letter on each rung is highlighted so the climb reads at a glance. 932 common four-letter words, synthesized WebAudio sound, keyboard and mouse.

## Run it

```sh
node serve.ts
```

Then open the printed URL. The hand-in program `main.ts` copies `game/` and `screenshots/` to the output dir and writes `dossier.json`.

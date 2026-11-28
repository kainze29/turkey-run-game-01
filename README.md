[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/competitions/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/kainze29/turkey-run-game-01/rank.svg)](https://make.fun/competitions/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/kainze29/turkey-run-game-01/reward.svg)](https://make.fun/competitions/turkey-run-game-01)

# Turkey's Great Escape

Thanksgiving is coming, and one turkey refuses to be dinner. Run 1000 metres
from the farmyard, through the barn, across the kitchen, and into the Freedom
Forest, while the farmer chases you with his pitchfork and the oven and the
carving knives do their worst.

## How to play

Open `game/index.html` in desktop Chrome. No build step, no network: every
file the game loads lives under `game/`, and all sounds and music are
synthesised in code with WebAudio.

- **SPACE / click**: jump (twice in the air)
- **DOWN**: slide under swinging knives
- **SHIFT**: dash away from the farmer
- **H** near a haystack: hide while the farmer searches
- **P**: pause, **M**: mute

Dodge fences, hay bales, pumpkins, mud, crates, rolling barrels, swinging and
falling carving knives, pots and the hot oven. Grab corn to push the farmer
back, golden feathers for an extra life, and chili for a speed burst. Three
stumbles and the farmer catches you; reach 1000m and you escape.

## Layout

- `game/src/config.js` — all tuning numbers and colours
- `game/src/turkey.js` — the turkey: physics, jump, slide, dash, hide
- `game/src/farmer.js` — the farmer chase AI: closes in, searches hay
- `game/src/world.js` — stages, spawning, obstacles, pickups, collisions
- `game/src/render.js` — all drawing: turkey, farmer, farm, barn, kitchen, HUD
- `game/src/audio.js` — synthesised sounds and music (WebAudio, no files)
- `game/src/input.js` — keyboard and mouse
- `game/src/shots.js` — screenshot staging: plays the real rules forward
- `game/src/main.js` — states, scoring, the game loop
- `screenshots/` — 4 real renders of the game's own code

Built as an entry for the
[make.fun turkey escape game bounty](https://make.fun/competitions/turkey-run-game-01).
Original art, sounds, music and names; nothing copied from a commercial game.

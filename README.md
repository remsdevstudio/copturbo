# Copturbo

Top-down driving game (a clone of *Smashy Road: Wanted 2*), built with HTML / CSS / JavaScript and Three.js. Escape the police, collect bills, unlock new cars.

## Running the game

No build step: open `index.html` in a recent browser (an internet connection is required to load Three.js and the font from a CDN).

To use a local server:

```bash
python3 -m http.server 8000
# then http://localhost:8000
```

To publish with GitHub Pages: *Settings → Pages →* branch `main`, folder `/ (root)`.

## Controls

| Key | Action |
|---|---|
| ↑ / W / Z | Accelerate |
| ↓ / S | Brake, reverse |
| ← → / A Q D | Steer |
| Space | Handbrake |
| E | Exit the vehicle; on foot, aim at the nearest car to steal it |
| Esc | Pause and settings |

**Touch screens** (detected automatically): a pixel joystick bottom-left (direction-based: the vehicle turns, and reverses if needed, to head where the stick points; on foot, the character turns toward the stick) and a car button bottom-right (same as E: exit the vehicle, or steal the nearest car). Page scrolling and pinch-zoom are locked, and the controls scale with the screen size and respect device safe areas.

## Progression

Your score raises the wanted level (up to 10 stars). New enemies appear depending on the score:

| Score | Enemy |
|---|---|
| 0 | Police |
| 500 | SWAT |
| 1000 | Army (Humvee) |
| 1350 | Helicopters |
| 2700 | Tanks |
| 4050 | UFOs |

There are 33 drivable cars (from the starter Sedan to the Rocket Car), grouped in four rarities. Every car can also be met as civilian traffic (rarer cars appear less often) and in the supply-crate "random vehicle" bonus.

Money, unlocked cars, colors, best score and settings are saved in the browser's `localStorage` (key `pr`).

When the player is logged in, money, cars, colors and best score are also saved to the account (Cloudflare Worker + KV) and restored on any device. Best score, cars and colors only ever grow when merged; for money and the selected car, the most recent save wins. On a player's first login, the progress made as a guest is merged into the account (best of both).

## Project structure

```
index.html          Page and interface (intro, HUD, menus, garage, wheel, settings)
assets/             Studio logo (remsdev studio) shown in the intro screen
worker/             Cloudflare Worker (Firebase Auth proxy + player progress in KV), deployed separately
css/style.css       Styles
js/                 Game code, one file per domain (see the order below)
```

The files in `js/` are classic scripts that **share the same global scope**. They must be loaded in this order, which is the one used by `index.html`:

| File | Contents |
|---|---|
| `core.js` | Utilities, world generation (roads, biomes, water, solid cells), palette |
| `leaderboard.js` | Leaderboard popup (🏆 button on the home screen): top 10 and the player's own rank and best score |
| `data.js` | Vehicles, enemies, player state, local save |
| `renderer.js` | Renderer, scene, camera, sun and shadow map |
| `geometry.js` | Materials, geometries, merged voxels |
| `particles.js` | Particles (InstancedMesh) |
| `world.js` | Trees, city cells, loading based on the visible area |
| `models.js` | Animated pedestrian, car bodies, helicopters, UFOs |
| `entities.js` | Global game state, entity creation, explosions |
| `physics.js` | Driving, collisions, damage |
| `effects.js` | Smoke, destruction, dust, bills, building transparency |
| `supply.js` | Supply helicopter, crates and temporary power-ups |
| `spawn.js` | Game setup, civilian and enemy spawning |
| `ai-police.js` | Police AI: line of sight, A* path, wall avoidance |
| `ai-traffic.js` | Civilian AI: lanes, intersections, right of way, overtaking |
| `game.js` | Game loop, game over, HUD, rendering |
| `ui.js` | Screen transitions, garage, cars roulette, settings, keyboard |
| `auth.js` | Login popup (email + password, Google), session and cloud save; talks to the Cloudflare Worker |
| `main.js` | Startup |

## Technical notes

- Three.js r128 is loaded from cdnjs; no npm dependency.
- The code is written as classic scripts (no ES modules), so `index.html` can be opened directly from disk.
- The main menu runs the game in the background with the player's car on autopilot (`ai-traffic.js`).

## Leaderboard

The 🏆 button on the home screen shows the 10 best scores and, below, the logged-in player's rank and best score. The worker keeps each player's name and best score as metadata on their save in KV (`/data/top` reads them all with a single `list`, cached 60 s). The public name is the Google name, otherwise the part of the email before the `@` (14 characters max). Players appear in the board after their next save.

## Missions and anti-cheat

- Three tasks are always active (two worth $50, one worth $100): crash points, cars stolen, enemy vehicles destroyed, score or bills collected, all within a single run. The task button (clipboard icon) in the menu, or in the pause screen, opens a popup with the description of each task (live progress bars during a run). A completed task pays at the end of the run and is replaced by another one. Tables: `MP` / `SL` / `MR` in `js/data.js` and `POOLS` / `SL` / `MR` in `worker/index.js` (keep them identical).
- **Accounts**: progress is held by the worker. A run is opened with `/run/start` (signed token, one live run per player) and closed with `/run/end`: the worker clamps every counter to what is possible for the real elapsed time, pays bills, airdrop cash and missions, and updates the best score. Purchases go through `/shop/color` and `/shop/spin` (prices and the random draw are decided server-side). `/data/save` only stores the equipped car and color. Editing local variables therefore changes nothing on the account.
- **Guests** keep the old local behaviour; their progress is set aside while logged in and restored on log out.
- Limits live in `LIM`, `MT` and `crates()` at the top of the rules section of `worker/index.js`; the `fl` field of a save counts the runs that had to be clamped (visible in the KV dashboard).
- Optional secret `RUN_SECRET` (`npx wrangler secret put RUN_SECRET`); without it the run tokens are signed with `FIREBASE_API_KEY`. Redeploy the worker after updating.

## Police on foot and airstrikes

- Officers who get out of their car now run after the player (line of sight, otherwise A* path) as soon as he is more than ~17 units away, and stop to shoot once within ~10. They never walk into water or walls and run slightly slower than the player on foot (speed `sp` in `dismount()`, `js/spawn.js`), so only a vehicle really outruns them. They shoot less accurately while running.
- A player nobody can reach (island, walled-in spot, standing still) is bombed: after `max(9, 24 - 1.6 * level)` seconds without taking damage (and not before 25 s of play), a bomber helicopter flies over and drops bombs on red markers that fill up in 1.3 s before the blast (radius 6.5). The aim only partly leads a moving target: standing still or crawling gets hit, driving fast dodges. A bomber drops 4 to 9 bombs, then leaves; the next one comes after at least 14 s if the player is still untouched. Everything is in `airStep`, `aiBomb` and `bombHit` (`js/spawn.js`). Bombs also hurt cars and officers nearby.

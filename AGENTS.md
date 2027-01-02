# AGENTS.md — Grub Blasters

> **MANDATORY READING.** Every AI agent and developer MUST read this file in full before touching ANY code in this repository. Violating these rules will break the game, corrupt user data, or ship broken builds to production. Treat every rule here as a hard constraint enforced by the codebase itself.

---

## TABLE OF CONTENTS

1. [Project Identity](#project-identity)
2. [Hard Rules (Non-Negotiable)](#hard-rules-non-negotiable)
3. [Repository Layout](#repository-layout)
4. [Dev Environment (Termux on Android)](#dev-environment-termux-on-android)
5. [Make Targets](#make-targets)
6. [Architecture of index.html](#architecture-of-indexhtml)
7. [Coordinate Model](#coordinate-model)
8. [Terrain & Collision System](#terrain--collision-system)
9. [Core State](#core-state)
10. [Turn Flow](#turn-flow)
11. [Gravity & Damage](#gravity--damage)
12. [Weapons System (94 weapons)](#weapons-system-94-weapons)
13. [AI System](#ai-system)
14. [Rendering Pipeline](#rendering-pipeline)
15. [Game Loop](#game-loop)
16. [Input System](#input-system)
17. [Persistence (localStorage)](#persistence-localstorage)
18. [Conventions (Code Style)](#conventions-code-style)
19. [Change Checklist (Mandatory)](#change-checklist-mandatory)
20. [Manual Smoke Test](#manual-smoke-test)
21. [Deployment](#deployment)
22. [Pitfalls](#pitfalls-things-that-have-bitten-us)
23. [Function Reference](#function-reference)
24. [Performance Budget](#performance-budget)
25. [Security & Privacy](#security--privacy)

---

## Project Identity

**Grub Blasters** is a turn-based artillery game shipped as a dependency-free multi-file shell (`index.html` + `style.css` + `js/*.js`, split mechanically in v3.0.0 from the former single file). Two to four teams of worms blast each other across procedurally generated, fully destructible terrain on a zoomable 1400–3600 × 800 logical canvas, with a fuel-limited jetpack for mobility.

- **Live:** https://mark44928.github.io/GrubBlastersHTML/
- **Repo:** https://github.com/Mark44928/GrubBlastersHTML
- **Version:** 6.0.1 (Weapon Quirks)
- **File size:** ~458 KB total (index.html ~45 KB shell + style.css + js/, no dependencies)
- **Language:** Vanilla JavaScript (ES6+), HTML5, CSS3
- **Target:** Mobile browsers (Android/iOS) + Desktop. PWA via inline `data:application/manifest+json` manifest.
- **Canvas:** 2D context, logical pixels, DPR-capped at 2

---

## Hard Rules (Non-Negotiable)

These rules are **absolute**. Violating any breaks the game or the build.

### Rule 1: Split Layout (v3.0.0) — No Build Step.
The game lives in `index.html` (shell + DOM), `style.css`, and `js/*.js` in load order: qrcode, core, audio, world, replay, worms, weapons, control, render, input, boot. The split was mechanical (v3.0.0): code lines unchanged, only relocated. Never add a CDN, font, image, or audio file. Zero dependencies, no build step, no npm, no bundler, no transpiler. Serve the folder (`make serve`) — a lone copied index.html has no scripts. New code goes in the owning js/ file; keep load order (see Makefile JSFILES).

### Rule 2: Ordered Classic Scripts, One `'use strict'`.
Eleven `<script src="js/...">` tags (no async/defer/module) in Makefile JSFILES order, plus the JSON-LD block in `<head>`. `make check` runs `node --check` on every js file, sw.js, AND their concatenation. `'use strict';` appears exactly once (top of `js/core.js`, after qrcode). `tests/test_split.mjs` guards order, DOM-before-script, and concat-parse — keep it green. Classic scripts share one global lexical scope: top-level `let`/`const` are visible to later files but NOT earlier ones at load time (TDZ), and functions hoist only within their own file. DOM ids must exist before the first `<script src>` (the records modal once sat after `</script>` and broke its wiring).

### Rule 3: Only Publish When Asked.
Do not `git commit` / `git push` unless the user explicitly asks. When asked, use `make publish MSG="..."`. Never force-push. Never amend published commits. Never push to branches other than `main`.

### Rule 4: Keep README Size Line In Sync.
README ends with "About N KB" (round(total-bytes/1024) over index.html + style.css + js/*.js). `make check` fails when it drifts. Run `make sync-size` after every game edit.

### Rule 5: Preserve Code Style.
Match surrounding style. Do not reformat. Do not "clean up" code. Do not rename variables. Do not add comments beyond section dividers. The codebase is dense and intentional.

### Rule 6: Respect Termux Rules.
No `sudo`, `systemctl`, or FHS paths. `$PREFIX=/data/data/com.termux/files/usr`.

### Rule 7: Never Commit Secrets.
No API keys, tokens, passwords, or personal data. The game has no backend and no secrets.

### Rule 8: Test Before Claiming Done.
Run `make check`. Run `make sync-size`. Verify manually. Never say "it works" without evidence. If you can't test (no browser), say so explicitly.

---

## Repository Layout

| Path | Purpose | Edit? |
|---|---|---|
| `index.html` | Shell + DOM (~45 KB). Loads style.css and the js/ scripts in order. | Yes |
| `style.css` | All game CSS, extracted verbatim in v3.0.0. | Yes |
| `js/qrcode.js`, `js/core.js`, `js/audio.js`, `js/world.js`, `js/replay.js`, `js/worms.js`, `js/weapons.js`, `js/control.js`, `js/render.js`, `js/input.js`, `js/boot.js` | Game JS in load order (see JSFILES in Makefile). Classic scripts sharing one global scope. | Yes — edits go in the owning file |
| `README.md` | Player-facing docs. | Yes — keep in sync with gameplay changes |
| `Makefile` | Dev tasks: check, serve, publish, verify. | Rarely |
| `AGENTS.md` | This file. | Yes — keep current |
| `.git/` | Git repository. | Never directly |

---

## Dev Environment (Termux on Android)

- **Platform:** Android Termux, Bionic libc, aarch64, single unprivileged user, no root.
- **$PREFIX:** `/data/data/com.termux/files/usr`
- **$HOME:** `/data/data/com.termux/files/home`
- **Required tools (all installed):** `node` (syntax check), `gh` (Pages status), `python3` (local server), `make`, `git`.
- **`gh` authenticated as:** `Mark44928`. GitHub Pages deploys from `main`.

---

## Make Targets

| Target | What it does | When to use |
|---|---|---|
| `make` / `make help` | List targets. | First time |
| `make check` | `node --check` on every js file + sw.js + concatenation, 9 tests, size + weapon-table sync. | **Before every publish. After every edit.** |
| `make syntax` | JS syntax check only. | Quick check |
| `make size` | Report file bytes/KB and what README claims. | Debugging size |
| `make sync-size` | Rewrite README "About N KB" to match the whole game. | After every game edit |
| `make serve [PORT=8080]` | Local preview server. | Testing |
| `make open` | Open the live game on the device. | Manual test |
| `make status` | Pages build status + live HTTP code. | After publish |
| `make verify` | Wait 45s for Pages, check `status: built`, curl live URL expecting `200`. | After publish |
| `make publish MSG="..."` | `check` → `git add -A` → commit → push → `verify`. | Only when user asks |
| `make clean` | Remove temp extraction. | Cleanup |

**Standard edit cycle:** edit the owning file (`index.html`/`style.css`/`js/*.js`) → `make check` → `make sync-size` → re-check → (optional) `make publish MSG="..."`.

---

## Architecture of index.html

### Layout (3 layers)
1. **`<link>` to `style.css`** — all CSS (HUD, buttons, menu, safe-area insets, themes).
2. **DOM UI** — `#c` canvas, `#ui` overlay (`#top` team HUD, `#mid` timer + wind, `#bottom` controls) plus `#banner`, `#tip`, `#menu` start card, `#help`/`#custom`/`#settings` overlays, `#schemedit` scheme editor (z-index 10), `#rot` rotate overlay.
3. **11 classic `<script src>` tags** in Makefile order (qrcode…boot); `'use strict'` once at top of `js/core.js`.

---

## Coordinate Model
- **Logical world:** `W×H` default 1400×800. `W` dynamic per map size (`MAPS`: Standard 1400 / Wide 2000 / Epic 2800 / Mega 3600; `H` stays 800). Set in `newGame()` before `resize()` + terrain/bg/scenery regeneration. **Map layouts:** `MAP_LAYOUTS` + pure `mapLayoutSpec(idx,W,H)` live in `js/core.js` inside `MAPGEN_BEGIN`/`MAPGEN_END` (tested by `tests/test_maps.mjs`). Layouts: Random (0, procedural), Twin Peaks, Fortress, Canyon, Bridge, Maze, Tunnels. `genTerrain()` fills base `pts`, then blocks, then destination-out carves/tunnels (chambers/tunnels/bridge arch), then textures; `layoutIdx` persists in `gb_layout` and setup code `ml`. Islands (`isl>0`) override layouts. Spawn placement searches nearby columns when a preferred slot lands over a gap. Daily Shot forces `layoutIdx=0` and restores via `saveDailySetup`/`restoreDailySetup`.
- **Camera:** `cam{x,y,z}` with `fit=min(innerWidth/W,innerHeight/H)` and `S()=fit*cam.z`. World→screen: `innerWidth/2+(X-cam.x)*S`. Pointer→world: `cam.x+(clientX-innerWidth/2)/S`.
- **`camClamp()`** locks view inside world when viewport smaller than map. `cam.z ∈ [1,ZMAX=6]`.
- **`camFollow(dt)`** targets active worm, midpoint of worm+target for targeted weapons, or first live non-mine projectile during settle.
- **`camManual`** pauses following. Movement input, fire, jump, charge, aim-tap and `startTurn` clear it.
- **All gameplay code speaks logical pixels only.**

---

## Terrain & Collision System
- **`genTerrain()`** rasterizes sine noise + Gaussian bumps. Ground fully solid below surface.
- **Floating islands (`isl>0`):** `islands[]` blobs with spawn slots.
- **`mask`** (`Uint8Array`, W×H) from alpha>100. `solid(x,y)` reads it.
- **`crater(x,y,r)`** — terrain removal (no-ops for `r<=0`). **`tunnel()`**/`tunnelSeg()`** — rim-less/rim-less capsule variants.
- **`hit(x,y)`** — 14-point worm hitbox (~9×16px coffin). **`wormHit(w,x,y,pad)`** — coffin expanded by pad (rockets 3, mines 8, bouncer 3).
- **`hitW(w,x,y)`** — terrain + worms + props (`propSolid()`: 18×22 barrel, armed mine ±5/±6). Used by walk/stepWorm/gravity.
- **Water:** `WATER0=725`, rises during sudden death.

---

## Core State (Module-Level Globals)
- **Entity arrays:** `worms, proj, parts, texts, tracers, crates, graves, rings, leaves, clouds, pend, rain, snow, fireflies, bolts, barrels, barFx, fires, gas`
- **`state`:** `'menu' | 'aim' | 'settle' | 'over'` · **Turn:** `turnTeam` (0–3), `cur`, `retreat`, `quiet`/`settleT` · **Teams:** `teamCount`, `TC[4]`/`TN[4]`, `aiOn[4]`, `aiDiff[4]`, `battleDiff[4]`, `battleTeams`, `battleTeamSaved`, `wins[4]`, `ammo[4]`, `lastWpn[4]`
- **Settings:** `diff, maxHP, turnSec, guide, muted, hap, radar, low, uiTheme, songOn, customs[]`, etc. (defaults live in index.html)
- **`inp`** — walk/aim booleans (+`jet`); **`paused`** — sim paused; **`dmgBoost`** — 1.5x Damage armed
- **Jetpack:** `fuel` (0–`FUEL`), `JET_T=1000`, `JET_DRAIN=55`/s · **Saucer:** `sau` (0–`SAU_F=240`), `SAU_T=1500` · **Kamikaze:** `w.kam` + charge speed 380px/s, gravity-free
- **Replay:** `rec` (20 Hz), `lastMovie`
- **Log:** `gameLog` (capped at `LOG_CAP=6000` entries), `logStart`; entries are `{sec, turn, cat, msg}`.

---

## Turn Flow
```
startTurn() → sudden-death check → rollWind() → crate spawn → restore lastWpn → refill fuel → banner
Player: walk (58 px/s) → aim (clamp −1.2…1.45 rad) → charge (0.75/s) → jet (fuel-limited) → fire
After firing: state='settle' → retreat window (0/3/6 s, skip with FIRE) → ends when quiet or 25 s cap
endTurn() → next living team → gameOver() if ≤1 team remains
```
**Sudden death:** turn ≥ sdTurn: sea +20px/turn, 5 wither/turn from turn 17 (never below 1 HP), 60% meteor from turn 19.
**Retreat:** `(wpn bouncer/stinkbug/comet/kamikaze/suicide/elder/cake/ballgun/flamer OR ai)?0:RETV[retIdx]`

### Gravity & Damage
- **`G=620`**, `GV=G*GRAVK[gravIdx]` (Low .6 / Normal 1 / High 1.5).
- **Wind:** `WIND_ACC=12` and `WIND_FACTOR` in `js/core.js`; `windFactor(type)`/`windPush(type)` in `js/world.js`; `updateProj` applies `windPush(p.type)*dt` to `p.vx` at the top of every projectile update (only while `!p.rest&&!p.stuck`). Unguided flying projectiles are wind-affected (`bazooka`, `bunker`, `grenade`, `halo`, `cluster`, `mango`, `comet`, `burrow`, `napalm`, `bundle`, `sticky`, `rubber`, `splitter`, `mortar`, `melon`, `molotov`, `baguette`, `confetti`, `lammie`, `phoenix`, `freeze`, `meatball`, `landspray`, `dynamite`, `bomb`, `carpet`, `ball` ×0.6); guided/deployed types (`homing`, `seeker`, `drone`, `drill`, `hornet`, `rope`, `rrampage`, `laser`, ground walkers) have factor 0. `arcPoints(w,dx,dy,v,wpn)` and AI `simShot(w,dx,dy,v,tg,wpn)` MUST use `windFactor(wpn)`/`WIND_ACC` so guide and solver match live physics; the guide uses exact `power`, and `GUIDE_V.molotov` matches its live `80+power*600`. `windCap()` returns `10*windK*(storm?1.6:1)`; `rollWind()` keeps integer wind within ±cap, rolls fresh on turn 1, then drifts from `wind*.55` plus random drift and a map-centre bias (`(W/2-cur.x)/(W/2)`). `hud()` scales the bar by `windCap()`. Rain, snow, leaves, gas, fire smoke, parachuting grubs and clouds all drift with the same `wind`.
- Fall damage when `vy>480`: `round((vy-480)/9)`.
- **`damageWorm(w,d,by,silent)`** — Shield absorbs one hit; `invuln` blocks all; `dmgBoost` ×1.5.
- **`killWorm(w,drown,by)`** — MUST set `w.hp=0`.
- **`explode(x,y,r,dmg,by,kb)`** — crater + radial knockback/damage (`f=1-d/(r+14)`), mine chains, shake `Math.min(26,r/4.5)`.

---

## Classic Artillery Rules & Crates
- **Ready phase:** `readySec` 0/3/5s (`gb_ready`, Customize `#ready`, setup code `rd`). `startTurn` sets `readyT=readySec`; `update` counts it down instead of `turnTime`, and `control`/`aiTurn`/`startCharge`/`fire`/`jump`/`setWpn`/aiming return while `readyT>0`; HUD shows the countdown.
- **Crates:** drop roll before each turn while fewer than 5 exist (45%, 75% with Double Crates). Types health/ammo/util. Unavailable crate types fall back to health. Health heals 35 (70 Medic) and cures poison; ammo grants +1 limited non-utility weapon; utility grants +1 limited `UTILITY_IDS` item. Frost/freezer sets `crate.frozen=4`; frozen crates cannot be collected. Explosions burst crates for 25 dmg radius 34 and ignite.
- **Low gravity / Laser Sight:** `lowGravTurn` halves `GV` via `baseGV()` until next `startTurn`; `w.laserSight` paints the trajectory red for the rest of the turn. Both reset per turn.

## GrubGameLog
- `logReset()` starts a fresh log and clock; `logEvent(cat,msg)` appends a timestamped entry (`sec`, `turn`, `cat`, `msg`), dropping the oldest past `LOG_CAP=6000`; `gameLogText()` renders the `#seq [mm:ss.SSS] [T00] [CATEGORY] message` text with header.
- Hook coverage: `newGame` (`logMatchStart`: mode/map/teams/roster/rules/modifier/bot levels), `restartMatch` (reset + snapshot-restored setup), `startTurn` (turn, statuses, sudden death, poison, wither, meteors, taunts), `fire`/weapon helpers (shots, aim/power/ammo, target, bullets, strikes, portal/swap/teleport, invalid-shot cancel), `explode` (blast radius/damage/knockback, mirror reflect, chains), `damageWorm`/`killWorm`/`freezeWorm`/`jump`/`pickCrate`/`spawnCrate`, `aiTurn` (target/reposition/plan), render hazards/timer/barrels/gas/fire, and `gameOver` (winner, final stats, MVPs).
- `#logbtn` (HUD) and `#blog` (menu) call `openGameLog()`; modal `#gamelog` has `#gamelogInfo`, scrollable `#gamelogText`, `#gamelogCopy`, `#gamelogDownload`, `#gamelogClose`. The card uses a fixed height (`min(88vh,820px)`, `overflow:hidden`) so `#gamelogText` fills the modal and scrolls the full log — without it the flex child collapses to a short preview. `openGameLog` pauses a live match with `logWasPaused` and `closeGameLog` restores it; backdrop/Esc close; the log survives quit to menu and resets on `newGame`/`restartMatch`.

---

## Weapons System (94 weapons)

| Type | Weapons |
|---|---|
| **AIMLESS** (no aim tap) | dynamite, mine, bouncer, herd, buffalo, uppercut, stinkbug, saucer, xdmg, invuln, parachute, prod, suicide, skip, shield, earthquake, vampire, girder, vacuum, frost, tesla, timebomb, elder, battleaxe, ballgun, flamer, cake, balance, heal, shieldwall, sentinel, mirror, resurrect, switch, extratime, lowgrav, lasersight, rrampage |
| **TARGETED** (tap map, then FIRE) | airstrike, halostrike, munch, teleport, homing, seeker, lightning, carpet, nuke, hornet, colossus, drone, portal, magnet, meteor, blackhole, seismic, sniper, piano, aqua, swap, minedrop, drillstrike |
| **CHARGE** (hold to charge) | bazooka, grenade, halo, cluster, bunker, homing, seeker, mango, comet, burrow, napalm, bundle, sticky, rubber, splitter, mortar, drone, melon, molotov, lammie, baguette, confetti, drill, rope, meatball, landspray |

**Aim guide:** `render.js` draws `aimPaths(w,dx,dy,wpn,power,target)`; `control.js` owns `GUIDE_META` (fuse/bounce/sticky/early caps/age limits), `traceBallistic` (mirrors `updateProj` gravity/wind/substeps/collisions/fuses/bounces/water-skip/comet taps/burrow), `guideHoming` (homing dud at 5.5s + gravity, seeker 9s/4.5rad/s/80px/20r, drone start `w.x,w.y-14`/6s/3rad/s/14r), `guideRope`, `guideLaser`, `guideDrill`, and `aimPaths` (meatball returns 3 paths; `rrampage` returns none and is no longer in `GUIDE_V`). Keep `GUIDE_META`/guide speeds/fuse/bounce numbers in sync with `fire()` and `updateProj()`; preview paths must end on the actual impact/explosion point and use `windFactor(wpn)`/`WIND_ACC`. `arcPoints` remains a thin `traceBallistic` wrapper for compatibility.

**Key behaviors:** Bazooka ∞ammo, wind-affected, 0.25s grace. Resurrector transfers up to 25 HP to a dead teammate at their grave and removes the grave; Swap Grubs moves `cur` to the next living teammate; Extra Time adds 30s; Low Gravity halves gravity for the turn; Laser Sight paints the guide path red; Land Spray creates a solid mound (`buildTerrain`, recorded as replay `m`); Mine Strike drops 6 mines; Drill Strike drops 6 mini drills. Utility weapons do not end the turn. `UTILITY_IDS` drives utility-crate rewards. Raw Expired Meatballs: 3-ball charged fan, direct hit +1 poison (cap 2, friend or foe), skips invulnerable grubs, ground/barrel splat harmless.  Bouncer/Feral Grub wander/detonate. Homing: 150px straight then track ≤3rad/s, duds after 5s. Seeker Round: r88, 9s timeout. Mango Bomb: 5 burst (30 HP minis + 10 HP core). Kamikaze: suicidal dig. Mine: 2s arm, <17px trigger, persists turns. Sticky: sticks on contact, 3.5s detonate. Granite Grub: targeted, vertical shaft, 100 dmg. **Always use `useAmmo(id)`** — direct decrement makes `NaN`.

**Damage Baseline:** Bazooka/Grenade/Homing/Bouncer-Feral Grub 50/50/50/75 · Cluster 10+30×5 · Mango 10+30×5 · Halo/Seeker 100 · Shotgun 25×2 · Dynamite/Mine 75/50 · Minigun 6×16 · Uppercut/Kamikaze/Comet/Burrow 30 · Suicide 30+poison · Blowtorch 15 · Airstrike/Carpet 30×5 · Granite Grub 100 · Barrel 60 · **Grub of Lies:** up to 6×32-wall bursts, 32 per worm contact · **v2.6.0:** Grub Elder 75 · Battleaxe ½ victim HP · Sniper 60 · Ballgun 8×~18 balls · Flamer 4/0.12s stream ~50 · Cake 75 (FIRE stops it) · Piano 80×3 bounces · Melon 30+35×5 slices · Molotov 25+fire pool · Balance Beam evens all HP.

---

## AI System
- `aiTurn(dt)` — `wait → think → (gun|strike|walk|aim→charge) → done`.
- `DIFF[diff]` — Baby/Easy/Normal/Hard/Brutal tunes aim/power error; higher levels use more solver refinement and the 3-target comparison.
- `aiTurn` uses the active team's `aiDiff[turnTeam]` (fallback `diff`) for target choice, weapon odds, aim/power error and reaction threshold; `pickTarget(w,d)` takes the level explicitly.
- **Shot solver:** `simShot(w,dx,dy,v,tg,wpn)` integrates projectile physics with the weapon's actual wind factor and gravity, terrain, water and direct target hits; `blastValue` scores expected enemy damage, kill bonuses, self-damage, friendly fire, barrels and crates; `solveShot` searches a coarse 12×9 angle/power grid then refines around the best candidate with halved steps for `rounds` rounds; `planShot` wraps 3 rounds. `chooseAttack` ranks up to 3 targets via `targetScore`/`rankTargets`, evaluates bazooka coarse plans, compares a bunker plan on the best target, then refines the winner. `walkSafe` guarantees solid ground ahead before any `walk` phase; bots avoid self-damage, respect team safety, solve Lammie shots, and use Resurrector/Swap Grubs/Extra Time when valid. Swap Grubs checks the actual next living teammate (same cycle order as `fire()`) is >20 HP healthier; when bazooka and bunker are both empty the bot falls back to any available non-targeted, non-aimless CHARGE weapon with a `GUIDE_V` speed (logged fallback) instead of passing into a draw. AI logs target switches, plan miss/score/self-risk.
- Baby/Easy: random target; Normal+: lowest-HP enemy. CPU teams: first `ceil(teamCount/2)` human.
- **Grubattle** (`newGame('battle')`, menu `#bgrubattle` → `#grubattle` modal): 2–4 AI teams (`#gbTeams`, `battleTeams`, persisted in `gb_battleTeams`; `aiOn` set for every team), each with its own difficulty (`#gbd0`–`#gbd3`, persisted in `gb_bd0`–`gb_bd3`, loaded into `battleDiff[4]`). All other Customize options (grubs/team, HP, scheme, wind, map, islands, gravity, rules, look) apply; the modal's **🎨 Customize options** button (`#gbCustomize`) hides Grubattle, opens Customize, and reopens Grubattle when Customize closes (`grubattleReturn`). `openGrubattleCustomize()` calls `restoreBattleTeams()` first so `grubattleTeamBackup` captures the saved normal team count, then sets `teamCount` to `battleTeams` in both directions so team-name/colour rows match the active bot teams; `grubattleTeamBackup`/`grubattleTeamsTouched` restore the saved normal team count if the user did not change Teams. Loading a setup code inside Grubattle Customize sets `grubattleTeamsTouched=true` so the loaded team count survives the return. While `grubattleReturn` is true, `syncCustomBattleRows()` hides the non-bot rows `#tms-row` (Teams), `#lvl-row` (Computer level) and `#ret-row` (Retreat time) and shows `#custom-battle-note`; aborts/return restore them. `openGrubattle()` itself does NOT restore the team count (the previous match may still be shown behind the menu), while `restoreBattleTeams()` runs on quit, `openGrubattleCustomize()`, `toggleCustom(true)`, and non-battle `newGame`; quit resets `gameMode='pvp'`. The modal focuses `#grubattleGo` and blocks background menu-button keyboard activation. Rematch keeps the bot count and levels. Turn banners append each bot's level. Structural Customize controls (`#tms/#cnt/#sch/#map/#isl`) are allowed in `state==='menu'` **and** `'over'`. **Spectator mode:** `newGame('battle')` toggles `body.grubattle` (quit removes it); CSS hides `#bottom` (all human control buttons/weapon shelf) and shows `#spectator` with the matchup; player hotkeys (`KM`, Space, Enter/Shift, J, 1–7, Q/E) are ignored when `gameMode==='battle'`, while pause/help/replay/minimap/camera/zoom remain available.
- **Daily Shot (`newGame('daily')`)**: pure helpers in `js/core.js` inside the `DAILY_BEGIN`/`DAILY_END` markers (`DAILY_SHOTS=5`, `dailyKey`, `dailyYesterdayKey`, `dailyHash`, `mulberry32`, `dailyWindFor`, `dailyNextResult`, `dailyShareText`) are tested by `tests/test_daily.mjs`; keep that block DOM-free. `newGame('daily')` snapshots the player's Customize setup (`saveDailySetup`/`restoreDailySetup` on quit and modal entry), swaps `Math.random` for a date-seeded PRNG during terrain/spawn setup, restores it before `startTurn`, forces 2 teams × 1 grub (player team 0 at 20% W, target team 1 at 80% W, fixed wind via `rollWind`, map Standard, Bazooka Only, no crates/barrels, sudden death off, no aim guide) and uses `shotsFired` for the 5-shot limit. `endTurn` keeps `turnTeam=0` until the target/player dies or 5 shots are used; `gameOver` records only the first result per UTC day (`gb_daily_result`) with streak via `dailyNextResult`, shows share/practice buttons and updates `#bdaily`; `#dailyBadge` in `hud()` shows shots left. No secrets are involved. **Colorblind teams** (`gb_cb`, `PAL_CB` Okabe–Ito palette) is applied through `applyColorblind` before `buildTeams`/`syncTeams`; **first-run intro** (`#intro`, `gb_intro`) opens only until dismissed and is keyboard-guarded like other modals.
- AI never gets retreat; weapon choice gated by `has(id)` + `ammoOf()>0`.
- `humanTurn()` gates player input. Count dry turns to prevent AI stall → draw.

---

## Classic Frontend (v6.0.0)
- The appended `body[class]` CSS block is the classic-artillery skin (riveted panels, brass borders, beveled buttons, segmented bars, ammo crate, forms/modals) and intentionally out-specifies the theme token blocks while every palette still works. It is backed by `tests/test_ui.mjs`.
- `#curHp` in `#top` is updated by `hud()` (hidden unless `state==='aim'` and `cur` is alive); `#time` gets `.ready` / `.retreat` / `.low` classes from `hud()`.
- Keep the old exact rules tested by `test_quirks`/`test_split` intact when editing styles: `#menu .card` scroll contract, `#gamelog .card` / `#gamelogText`, `#minimap`, `body.grubattle #bottom` / `#spectator`, `select{color-scheme:dark}`, `.hide`.

## Rendering Pipeline
Painter's order: Shake → Background → Clouds → Terrain → Graves → Crates → Barrels → Fires → Grubs → Gas → Aim aids → Projectiles → Tracers/rings → Particles → Leaves → Weather → Water → Floating texts → Crate radar → Vignette.

**High:** detailed sprites, gradient water, glow/trails, filmic vignette. **Medium:** trims particles/glow. **Low:** DPR=1, no weather/decor.

---

## Game Loop
`frame()`: `requestAnimationFrame`, `dt=min(33ms, elapsed)` scaled by `slowT>0?0.35:1`, then `update(dt)` + `draw()` + `hud()` + `songCheck()`. `paused` freezes sim, keeps rendering. Frame `catch` shows rate-limited `showError()`.

---

## Input System
- **Buttons:** `[data-k]` pointer capture. `#fire` hold. `#jump`. `#rst` restart. Shelf rebuilt by `buildWeps()`.
- **Canvas:** tap selects own worm (<22px) or aims. Drag aims. 2 pointers = pinch zoom. Right/middle drag = `panDrag`. Wheel zoom.
- **Gamepad:** left stick move/aim, A jump, RT charge/fire, LB/RB cycle (`cycleWpn`), Start pause. **Keyboard:** `KM` maps arrows/WASD; **Q/E** cycle weapons, **M** minimap, **C** camera recentre. `keyOf()` lowercases (CapsLock-proof). Space charge, Enter/Shift jump, J jetpack, 1–7 weapon, P/Esc pause, H help, R replay.
- **Backflip:** double-tap jump within 350ms → somersault. Third tap → low backflip.
- **Pause must gate:** `fire`/`startCharge`/`jump`/`setWpn`. Clear `inp` on `window blur`, `aimDrag` on `pointercancel`.

---

## Persistence (localStorage)
All reads guarded try/catch. Key entries:

| Key | Default | Notes |
|---|---|---|
| `gb_ui` | modern | modern/classic/gruvbox/tokyo/dark/nord/oled |
| `gb_diff` | 2 (Normal) | Migration via `gb_dv` |
| `gb_bd0`–`gb_bd3` | `diff` | Grubattle bot difficulties (0–4) |
| `gb_battleTeams` | 2 | Grubattle bot teams (2–4) |
| `gb_ready` | 0 | Ready phase seconds (0/3/5, setup code `rd`) |
| `gb_wnd` | 1 | Index→multiplier via `gb_wndv` (write marker!) |
| `gb_hp` | 100 | Legacy 0–2 index migration |
| `gb_tt` | 30s | Legacy 0–3 index migration |
| `gb_csch` | unset | Custom schemes JSON, max 24 |
| `gb_hap` | on | Haptics |
| `gb_barl` | on | on/oil/drum/off |
| `grub-blasters-all-time-wins-v1` | unset | All-time per-config record `{ "2-3": {wins[],draws,matches}, … }` keyed by `teamCount-perTeam`; corrupt JSON ignored, values clamped, no network |
| `gb_minimap` / `gb_adapt` / `gb_voice` | on | v3.0.0 minimap, adaptive-graphics and grub-voice toggles (setup codes carry `mm/ad/vc`) |

---

## Conventions (Code Style)
- **Compact vanilla JS:** terse names, dense one-liners, section dividers `/* --- x --- */`.
- Match surrounding style. No reformatting. No "clean up." Comments only for section dividers or *why*.
- Logical pixels everywhere. Canvas handles scaling.
- **New weapons:** append to `WEP`, add `fire()` branch, `updateProj()` + `drawProj()` handling, ammo in `SCH`, crate in `pickCrate()`, README. Utility weapons resolve inside `fire()`.
- **New settings:** `<select>` or `<input type=range>`, load in try block, handle in `selCh()` + `syncUI()`.
- **Commit messages:** one imperative summary line, details after colon.

---

## Change Checklist (Mandatory)
1. Edit the owning file (and README if features changed).
2. `make check` → `SYNTAX OK` + size sync.
3. `make sync-size` → update README size line.
4. Re-run `make check`.
5. Manual smoke test (below) for systems touched.
6. `make publish MSG="..."` (only when user asks) — `verify` must show `"status":"built"` and `live: 200`.

---

## Manual Smoke Test (Condensed)
- [ ] Both modes × every difficulty. 4 teams vs CPU → 2v2. Ammo decrements; unlimited stays unlimited.
- [ ] Schemes: Greedy, Pro Mode, Bazooka Only. Turn arrows skip dead teams. Wind bends rockets.
- [ ] Targeted flow (airstrike/teleport/etc.), Bouncer release+detonate, Mines arm/trigger/chains, Graves sink, Retreat skip.
- [ ] Pause ignores actions. PC hides touch pads, shows crosshair.
- [ ] 8px climb, worm slides through 10px holes, stand on heads, grenade rests on head, rocket contact-explodes, barrel chains, saucer boards/lands, parachute glides.
- [ ] Backflip (double-tap jump). Help/Settings pause+resume. Worm select. Jetpack fuel. Replay. Sudden death. Win/confetti/draw.
- [ ] 3-4 teams dead→endTurn skips. Scheme delete→empty editor. Import round-trips. Graphics H/M/L. Themes. Resize.

---

## Deployment
- GitHub Pages from `main`. ~30–60s after push.
- `make verify` waits 45s, checks `gh api repos/.../pages/builds/latest` for `status: built`, curls live URL expecting `200`.
- Never force-push. Deploy only from green `make check`.

---

## Pitfalls (Critical — Will Break the Game)
1. `killWorm` MUST set `w.hp=0` — ghost HP otherwise.
2. Worm mask deliberately narrow (9×16 coffin) — don't "fix" to match 17px art.
3. Use `hitW(w,…)` not `hit()` — ignores other worms and props.
4. `propSolid()` = 18×22 barrel + ±5/±6 armed mine. Mine trigger pad (8) must exceed solid half-width (5).
5. Barrels vertical-only — `updateWorld()` never moves `b.x`.
6. Crates are walk-through pickups, not solid.
7. Resting projectiles wake when support disappears (terrain/barrel/worm).
8. Keyboard through `keyOf()` — CapsLock breaks WASD without it.
9. Clear `inp` on `blur`, `aimDrag` on `pointercancel`.
10. `endTurn()` must skip dead teams — naive `%teamCount` spins with 3-4 teams.
11. Camera: no `sc`/`ox`/`oy` — always `cam.x+(clientX-innerWidth/2)/S()`.
12. `W`/`H` dynamic from `MAPS[mapIdx]` — rebuild cached state in `newGame()`.
13. Jetpack gated in `stepWorm()`: human `inp.jet && !aiOn[turnTeam]`, AI `w.aiJet>0`.
14. `startTurn()` re-clamps `wpn` from `lastWpn`.
15. Don't decrement ammo directly (`ammo[team][id]--`→`NaN`). Use `useAmmo(id)`.
16. Dropdown/keyboard 1–7 map into `wepList()`, not raw `WEP`.
17. `crater()` no-ops `r<=0`.
18. `drawReplay` skips exploded barrels: `if(!b2.dead)`.
19. `schIdx` clamped in `buildSchSel()` after deletion.
20. `cycleAmmo()` clamps to `VALS` (∞ is `VALS[0]=-1`).
21. `newGame()` resets `#msg`.
22. Charge ownership: `startCharge(src)` records `chargeHuman`/`chargeSrc`; `releaseFire(src)` refuses AI/other-device charges.
23. Explosions carry team: `explode()` pushes `{x,y,oil,by}` into `barFx`.
24. AI uses `GUIDE_V[wpn]` in `planShot`, not hardcoded bazooka speed.
25. Saucer landing: `vy=0` + `para=true` to avoid fall damage.
26. Mines detonate once: `p.struck` flag.
27. `startTurn()` with no living worm → `endTurn()`, not `return`.
28. Granite Grub uses `tunnelSeg()` per frame, never `crater()` or stacked circles.
29. `gb_wndv` marker written on every `gb_wnd` store or boot re-migrates.
30. Replays: `startRec()` BEFORE terrain changes (blaze uppercut, torch, girder, colossus).
31. Barrel push-out uses real hitbox (±9/±11), not ±14/±18.5.
32. Weapon shelf closes on `fire()`, `endTurn()`, `startTurn()` — `closeWepPan()`.
33. `targeted` weapons can't be `AIMLESS`. Don't mis-categorize.
34. `w.hp` uncapped — HUD bar width clamped, not HP.
35. Don't rename DOM ids — `$()` depends on them.
36. Team names via `innerHTML` on game-over → always `esc()`. Elsewhere `textContent`.
37. Every projectile needs `p.fuse!==undefined` check in `updateProj()`.
38. Unlimited-in-`SCH` weapons still call `useAmmo(id)`.
39. Melee/AoE skip shooter+team: `e!==w && e.team!==w.team`.
40. Pause/overlay must cancel charge: `charging=false;power=0`.
41. `localStorage` reads individually guarded (`lsGet`/`lsSet`).
42. Girder skips mask cells overlapping living worm hitboxes.
43. Settle gate ignores saucer riders: `!w.air||w.sau>0`.
44. Don't clear `w.para`/`w.chute` for airborne worms at turn start.
45. Every replay event has a handler in `tickReplay()`.
46. `cycleAmmo()` "+": skip `0` rung (∞→1). "−" on ∞: no-op.
47. Theme `.crow select`: no `background` shorthand (resets chevron).
48. `.card` needs its own surface (`var(--bg)`).
49. AI stall guard: `dryTurns` → draw.
50. Death feed: drowned/suicide need entries without kill stats.
51. `startCharge`/`releaseFire` must gate on `chargeHuman`.
52. `explode()` barrel blast carries `by` team for kill credit.
53. Mines detonate once — `chainFx` drains after `updateProj`.
54. `cycleAmmo()` imported values snapped to `VALS` (7→6, 9→8).
55. Every new projectile type MUST set `bn`/`fr` (or `rest`/`stuck`/`rocket` handling) — undefined fields NaN the physics on contact.
56. **v3.0.0 sheep id is `lammie`** — `sheep` is a legacy WEP_ALIAS source (→bouncer); reusing it breaks `tests/test_scheme_migration.mjs`.
57. **Mirror Shield** reflect lives at the top of `explode()` and returns before crater/damage — mirrored worm takes nothing, shooter takes the blast. `w.mirror` clears with `shield` at the start of the owner's turn (in the `all` loop, never the all-worm reset) so it survives to reflect the next enemy blast; spawned worms omit `mirror` (`undefined` is falsy).
58. **Sentinel** has a dedicated `updateProj` branch: it must integrate gravity until `rest` (solid/worm/barrel below); firing requires `rest` + line-of-sight scan.
59. **Match modifiers** (`matchMod`, rolled in `newGame`, banner `#mmbanner`): glass multiplies damage in `damageWorm` (after `dmgBoost`), storm scales `wind` in `startTurn`, rich changes crate cadence, lowgrav scales `GV` globally (`G*GRAVK[gravIdx]*.6` on `newGame`, `restartMatch`, `#grav`/setup-code changes — every projectile/barrel/crate/worm/guide uses it), bounty doubles kill points in the game-over MVP score (`dmg+80*kills*2`), medic doubles health crates in `pickCrate`. Snapshot stores `mod` for restart.
60. **Minimap** (`drawMinimap`/`mmRefresh`, 0.5s cached terrain scan) + **gamepad** (`pollGamepad`, edge-detected buttons, menu-safe) + **adaptive graphics** (FPS<42→Low, <28→Potato, persists `gb_low`) must never fight manual graphics choice: picking `#gfx` turns `adaptOn` off (`gb_adapt=0`), adaptive only runs while unpaused in `aim`/`settle`, and `adaptCool` gates re-triggering.
61. **Split (v3.0.0):** tests read their owning file (`test_gif`→world.js, `test_qr`→qrcode.js, `test_share_code`→world.js, `test_scheme_migration`→core+world, `test_settings_lock`→input.js, `test_megagrub`→concat, `test_quirks`→all). Moving a function means moving its test pointer too. SW precaches css+js (`grubblasters-v27`) and runtime-caches other same-origin GETs. Overlay keys: QR/export modals must stay in the button-activation guard; share-copy modal (`#shareCopy`) owns keys while visible; pointer maps clear on blur, `pointercancel`, `orientationchange` and `visibilitychange`; replay snapshots live `proj/pend/fires/gas/parts/rings/tracers/bolts/munchHelos/curBouncer/curDet` in `rep.live` and restores them in `stopReplay`; frozen AI ends its turn via `endTurn()`; detonators beat retreat-skip in `startCharge`; `lammie` is in the no-retreat list.

---

## Function Reference (Critical APIs)

**Terrain:** `solid(x,y)` | `hit(x,y)` | `hitW(w,x,y)` | `wormHit(w,x,y,pad)` | `normalAt(x,y)` | `crater(x,y,r)` | `tunnel(x,y,r)` | `tunnelSeg(x0,y0,x1,y1,r)` | `barrelAt(x,y)` | `boxNorm(o,x,y,hw,hh)` | `propSolid(x,y)`

**Grubs (internally `worms`):** `stepWorm(w,dt)` | `walk(w,dir,dt)` | `jump()` | `damageWorm(w,d,by,silent)` | `killWorm(w,drown,by)` | `wormAt(self,x,y)`

**Projectiles:** `updateProj(dt)` | `drawProj(p)` | `drawProjHi(p)` | `explode(x,y,r,dmg,by,kb)` | `fire()` | `startCharge()` | `releaseFire()`

**Rendering:** `draw()` | `drawWorm(w)`→`drawWormHi(w,d)` | `drawFire(f)`/`drawGas(g)` | `drawBarrel(b)`/`drawCrate(c)` | `mkVig()`

**Game Flow:** `newGame(mode)` | `startTurn()` | `endTurn()` | `gameOver(t)` | `restartMatch()` | `captureSnap()`

**Camera:** `camClamp()` | `panCam(dx,dy)` | `zoomBy(k)` | `camFollow(dt)` | `resize()`

**UI:** `hud()` | `banner(t,c)` | `tip(m,t)` | `buildTeams()` | `buildWeps()` | `toggleHelp/Custom/Settings(on)` | `togglePause()`

**Schemes:** `schAll()` | `wepList()` | `ammoOf(id)` | `useAmmo(id)` | `buildSchSel()` | `openScheme()`/`closeScheme()`

---

## Performance Budget
- **Target:** 60 FPS on mid-range Android.
- **Canvas:** `innerWidth*dpr × innerHeight*dpr`, DPR capped at 2 (1 in low).
- **Particles:** cap 400 (200 in low). Prune at limit.
- **Scenery:** clouds 4, leaves 12, rain 50, snow 50, fireflies 12 (0 in low). Cached cloud sprite.
- **Terrain mask:** W×H Uint8Array (~2.24 MB for 2800×800). **Replay:** 500 frames max.
- One heavy job at a time. Memory ~1.5-1.8 GB available; OOM killer terminates.

## Security & Privacy
- No backend, no server, no API calls. Pure client-side.
- No user data collected or transmitted.
- localStorage only (private-mode safe via try/catch).
- No external resources (fonts, images, scripts, audio files).
- No eval, no Function constructor, no dynamic code execution.

## History

This AGENTS.md is the **single source of truth**. If you find a discrepancy between this file and the code, the code wins — but update this file to match.

- v1.0.0 — Initial release: hot-seat, wind-blown destructible terrain, 13 weapons (incl. Feral Grub herd), aim guide, sudden death, procedural SFX.
- v1.0.1 — Solid hitboxes, optional Gemini AI, L/R weapon nav.
- v1.0.2 — Full customization (gravity, sudden death, retreat, fuel, team colors), straight kamikaze/burrow digging.
- v1.0.3 — Aimable kamikaze, burrow exit explosions, jump/backflip + footstep SFX, Real Time sky.
- v2.0.0 — The Exploding Feature Update: smooth colossus shafts, uncapped HP, installable PWA, native share.
- v2.0.1 — Aim guide for charged ballistics + per-weapon launch speeds.
- v2.0.2 — artillery damage-fidelity sweep + unified lob physics.
- v2.0.3 — Bug sweep (mine double-detonation, barrel kill credit, saucer landing, charge ownership, AI aim solver, girder placement, AI stall, turn-time migration).
- v2.5.0 — The Evergreen Update: Medium graphics tier + Everforest theme.
- v2.6.0 — The Heavy Artillery Update: 10 new weapons (Grub Elder, Battle Axe, Sniper Rifle, Ballgun, Flamethrower, Cake, Piano Strike, Watermelon, Molotov, Balance Beam) + team hats. Suite of fire()/updateProj/drawProj branches follows the established patterns.
- v2.6.1 — The Heavy Artillery Update (fixes): fixed a frame error by relocating the new-weapon projectile art from drawCrate into drawProj (crash on any non-health crate), PGLOW glows for the new projectile types, upgraded vector art for all ten, axe-slash rings + Balance Beam flash, sniper muzzle flash.
- v2.6.2 — Tip fix: hud() prioritizes manual-detonate hints over timed toasts; setWpn() clears stale tipT; comet gets an armed-state hint line.
- v2.6.3 — hud() detonate prompt now keyed off curDet.type (stinkbug/elder/cake/comet each show their own hint; other weapons no longer claim comet).
- Perf pass — frameNow (frame-scoped clock) replaces per-draw native clock calls; measureText cached for name/HP labels; killFeed uses in-place prune (no per-frame alloc); HUD team HP summed in one loop per team; water waves sampled at 44px (was 24px); glow/trail/flame/worm body gradients memoized (bounded LRU caches); no gameplay changes. v2.6.5 size ~265 KB.
- v2.6.4 — Name/HP tag moved to y-47 (was y-34) so team hats are no longer covered.
- v2.6.5 — Team hat baseline y-14 → y-9.5 (rests on head top y-8.7).

- v2.6.6 — Grubsong ’26: new weapons **🚁 Major Munch** (mark a spot, FIRE — the Grubheli flies over and drops one crew Grenade on the mark, then flies off; one per team per match) and **🌠 Halo Strike** (three consecrated bombs on the mark, TARGETED), menu rebuilt as the Grubsong ’26 hero banner with scrolling anthem marquee, original E-minor anthem, **Major Munch** SVG mascot, Story modal (📖 book button). The weapon-type table above now lists Major Munch under TARGETED; counts updated to 72.
- v2.7.0 — **Grub of Lies** 🐃: a super weapon directly riffed on *Buffalo of Lies*. Charges forward in the direction your grub faces, climbs gentle terrain, cannot jump, and barrels through steep terrain with up to six cave-in bursts (32 HP each). Each wall burst carves a tunnel; it damages enemy worms on contact, collects crates it runs over, then vanishes. Normal scheme gives 1 per team, Pro Mode leaves it out.
- v2.6.8 — After-Action Report: game-over screen now records an all-time per-configuration result under `grub-blasters-all-time-wins-v1` (wins per team, draws, matches; corrupt JSON ignored, bogus keys/values dropped; no network) and shows it alongside the Score/Kills/Damage line. New MVP line (this match: damage + 80×kills, higher remaining team HP breaks ties) and a 🔁 Rematch button (`newGame(gameMode)`, audio re-init) next to Share result. Per-match MVP stats are deltas off `mvpDmg0`/`mvpKill0` snapshots taken in `newGame()`/`restartMatch()` (session `kdmg`/`kills` are cumulative by design). Service-worker cache bumped to `grubblasters-v6`.

- v3.0.0 — MegaGrub (Mega Ultra Overhaul): 12 new weapons (**Grub Sheep** `lammie` 75 + FIRE-detonate, **Rampage Buggy** `rrampage` 3×45 + 25 ram, **Tidal Wave** `aqua` targeted 5-bomb wave, **Field Medic** `heal` +45 HP utility, **Shield Wall** `shieldwall` solid wall, **Ninja Rope** `rope` charge-swing, **Sentry Grub** `sentinel` 12s turret, **Baguette Blast** 55, **Confetti Cannon** harmless party popper, **Mirror Shield** `mirror` reflects next blast at shooter, **Mega Drill** tunnelling rocket, **Swapper** `swap` targeted place-swap) — 85 total. Mega map 3600. Minimap (`#minimap`, tap-to-jump) + match stats (`#mstats`/`openStats`) + career records modal (🏆, resettable). Gamepad polling. Adaptive graphics auto-step. Per-match modifiers (`rollMatchMod`). Storm/Candy skies (6+2), Lava/Candy/Moon terrain (4+3), Storm weather (wxIdx 4). Utility crates (+15 HP + ammo). Setup codes v1 + optional `mm/ad/vc`. Viewport no longer locks zoom (accessibility; in-game pinch camera unchanged). Auto-pause + audio suspend on `visibilitychange`. Service worker `grubblasters-v8`. Structural test `tests/test_megagrub.mjs` wired into `make check`.

*The game is one folder. The rules are absolute. The quality is non-negotiable.*

- v3.0.0 — The Split: mechanical multi-file layout (`index.html` shell + `style.css` + 11 ordered classic `js/` scripts; code lines unchanged). Records modal moved before the scripts (was unreachable). Makefile checks every file + concatenation; `tests/test_split.mjs` guards order/DOM. SW `grubblasters-v9` precaches the shell.
- v3.5.0 — Speedy Grub: deep rendering/simulation optimization pass with no gameplay changes. Visible-region cropping for bg/terrain blits and water paths, cached water/worm-shield/projectile/crate/grave gradients, row-span mask carving in crater/tunnel, half-rate minimap + gamepad polling, and change-gated HUD DOM writes. SW `grubblasters-v15`.
- Audit fix (cache `grubblasters-v12`): sentinel falls once (was ×4 gravity + sink through floors, never died in water); swap refuses solid destinations (was: worm embedded in rock, ammo spent); targeted weapons no longer mis-count shots when fired with no mark; Mirror Shield only reflects enemy blasts and splashes the whole shooter team by falloff; frozen worms can no longer charge/jump/fire (were acted through freeze); gamepad stick no longer clobbers keyboard/touch input each frame; adaptive graphics steps back up Low→Medium (was one-way ratchet); stats modal restores prior pause state (was sticky-pause); quit/restart clear replay state; SW ignores cross-origin GETs. Docs: 85-weapon counts + multi-file claims synced.

- v3.5.3 — Grubattle (cache `grubblasters-v29`): menu mode for 2–4 AI bots with per-bot difficulties (Baby–Brutal) using current Customize options. Adds `#grubattle` modal (`#gbTeams`, `#gbd0`–`#gbd3`, `#gbCustomize`, `#grubattleGo`), per-team `aiDiff`, persisted `gb_battleTeams` and `gb_bd0`–`gb_bd3`, `battleDiff`/`battleTeams`, `battleTeamSaved`/`restoreBattleTeams` so the saved team count survives, level in turn banners, keyboard/backdrop close, Customize round-trip via `grubattleReturn`, and tests for menu/modal/AI/persistence wiring.
- v3.5.4 — GrubGameLog (cache `grubblasters-v31`): detailed match log with 6,000-entry cap, `#gamelog` modal (`#logbtn`/`#blog`, copy/download/pause-restore), fixed-height scrollable preview, and hooks across setup, turns, AI, shots, blasts, damage, deaths, crates, hazards and summaries. Grubattle fixes: `grubattleReturn` resets on start; the card shows each selected bot level live; the log records bot levels and battle events.
- v5.0.1 — Menu Scroll (cache `grubblasters-v38`): `#menu .card` uses `overflow-x:hidden; overflow-y:auto` (no longer `overflow:hidden`) with `touch-action:pan-y`/`overscroll-behavior:contain` and `max-height:94dvh` so the taller menu (Daily Shot + menu grid) scrolls on short screens instead of truncating.
- v5.0.0 — Overhaul (cache `grubblasters-v37`): date-seeded Daily Shot mode with fixed wind, 5 shots, first-run score/streak persistence, live badge, share/practice flow and setup save/restore; first-run onboarding modal; Colorblind teams setting; Daily Shot menu card; 48 px coarse-pointer targets; new `tests/test_daily.mjs` pure suite.
- v4.3.2 — Grubattle Polish (cache `grubblasters-v36`): Grubattle Customize hides Teams/Computer level/Retreat rows with an explanatory note and matches team rows to the bot count; Grubattle spectator mode hides `#bottom` human controls, ignores player hotkeys, shows `#spectator` matchup badge and removes the cursor crosshair.
- v4.3.1 — Grubattle Quirks (cache `grubblasters-v35`): `openGrubattle` keeps the previous match's team count; `openGrubattleCustomize` restores the saved normal count before backing it up; setup-code loads inside Grubattle Customize keep their team count; the modal focuses Start Grubattle and blocks background button activation; AI Swap Grubs checks the actual next living mate; AI falls back to another available ballistic weapon when bazooka/bunker are dry.
- v4.3.0 — Accurate Aim (cache `grubblasters-v34`): per-weapon aim previews (`GUIDE_META`, `traceBallistic`, `guideHoming`, `guideRope`, `guideLaser`, `guideDrill`, `aimPaths`) matching live fuses, bounces, sticky stops, comet taps, water skips, burrow tunnels, meatball 3-path fan, drone start/guidance and impact points; `render.js` draws all preview paths; `rrampage` guide removed.
- v4.2.0 — Wind Rework (cache `grubblasters-v33`): shared wind model (`WIND_ACC=12`, `WIND_FACTOR`, `windFactor`/`windPush`) applied at the top of `updateProj` to all unguided flying projectiles; guide (`arcPoints`) and AI solver (`simShot`) use the same factor and exact charge power; `GUIDE_V.molotov` speed matches live physics; `windCap()`/`rollWind()` add smooth per-turn drift plus map-centre bias; HUD bar scales to `windCap()`; clouds drift with wind; AI Lammie solver now matches the wind-blown sheep.
- v4.1.0 — Smart Bot (cache `grubblasters-v32`): physical shot solver with coarse grid + refinement, blast-scored target/weapon selection (`blastValue`/`chooseAttack`), ranked targets (`targetScore`/`rankTargets`), safe walking (`walkSafe`), AI use of Resurrector/Swap Grubs/Extra Time, and Lammie solving.
- v4.0.0 — Classic Artillery Overhaul (cache `grubblasters-v32`): Ready phase (`#ready`, `gb_ready`, `readyT`), classic crate drop/cap/explosion/freeze rules, sudden-death wither capped at 1 HP, and eight new weapons/utilities (Resurrector, Swap Grubs, Extra Time, Low Gravity, Laser Sight, Land Spray, Mine Strike, Drill Strike; 94 total) wired through `fire()`, `updateProj()`, `drawProj()`, AI, schemes and `UTILITY_IDS`. Quirk sweep: post-match Customize structural controls work in `'over'`; Grubattle Customize shows all bot team rows with restore backup; quit resets `gameMode`; `#lvl` always refreshes `aiDiff`; `baseGV()` coherent after `#grav`/setup/restart; duplicate `explode` replay push removed.
- Quirk sweep (cache `grubblasters-v27`): frozen AI turns end via `endTurn`; Grub Sheep is in the no-retreat list and detonators outrank retreat-skip; Mirror Shield clears with `shield` at the owner's start of turn so it can reflect the next enemy blast; replay snapshots and restores live `proj/pend/fires/gas/parts/rings/tracers/bolts/munchHelos/curBouncer/curDet`; shield/mirror update the weapon shelf immediately; invalid teleport/portal/swap placements no longer count as shots; torch/flamer skip the shooter's team; Low Gravity scales `GV` globally; Bounty doubles MVP kill points; manual Graphics choice disables Adaptive graphics; QR/Export buttons work from the keyboard; share-copy modal owns keyboard/backdrop/Esc and blocks gamepad; pointer maps clear on `visibilitychange`/`orientationchange`; hidden inputs no longer swallow keys; setup-code loads keep crate/wind defaults; `#fire` state clears on stats/restart/new-game/quit.

- v5.1.0 — Map Pack (cache `grubblasters-v39`): adds hardcoded/scripted map layouts in `js/core.js` (`MAP_LAYOUTS`, `mapLayoutSpec`) and `genTerrain` painting/carving, Customize `#layout` selector (`gb_layout`, setup code `ml`), spawn fallback to nearest solid column, and `tests/test_maps.mjs`.

- v6.0.0 — Classic Frontend (cache `grubblasters-v40`): classic-artillery UI/UX refactor in the appended `body[class]` CSS block, menu crest/section labels, segmented team bars + active arrow, timer ready/retreat states, `#curHp` current-grub HP readout, ammo-crate weapon menu, beveled buttons/panels/forms, and `tests/test_ui.mjs`.

- v6.0.1 — Weapon Quirks (cache `grubblasters-v41`): Rampage Buggy is a direct-fire AIMLESS weapon (no dead charge/aim), turns around after wall bursts and never grants a retreat window; Grub of Lies carves its horizontal tunnel in the facing direction, initializes its hit set at launch, and both walkers tick their fuse through wall-burst pauses; Feral Grubs detonate at the collision point; Tidal Wave clamps its target and five bomb spawns inside the map. `tests/test_weapon_quirks.mjs` added to the gate.

*Last updated: 2027-01-03 — Grub Blasters v6.0.1 Weapon Quirks*

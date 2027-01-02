# Grub Blasters

[![Play: live demo](https://img.shields.io/badge/play-live_demo-ffcb3d?style=flat-square&logo=githubpages&logoColor=black)](https://mark44928.github.io/GrubBlastersHTML/)
[![GitHub stars](https://img.shields.io/github/stars/Mark44928/GrubBlastersHTML?style=flat-square)](https://github.com/Mark44928/GrubBlastersHTML/stargazers)
[![Last commit](https://img.shields.io/github/last-commit/Mark44928/GrubBlastersHTML?style=flat-square)](https://github.com/Mark44928/GrubBlastersHTML/commits/main)
[![Multi-file shell](https://img.shields.io/badge/multi--file-HTML-5fd0ff?style=flat-square)](https://github.com/Mark44928/GrubBlastersHTML)
[![Dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen?style=flat-square)](https://github.com/Mark44928/GrubBlastersHTML)
[![License: MIT](https://img.shields.io/badge/license-MIT-green?style=flat-square)](LICENSE)
[![CI](https://github.com/Mark44928/GrubBlastersHTML/actions/workflows/ci.yml/badge.svg)](https://github.com/Mark44928/GrubBlastersHTML/actions/workflows/ci.yml)

Grub Blasters is a turn-based artillery game that runs in the browser with no dependencies
and no build step: an `index.html` shell, a `style.css`, and plain scripts in `js/`. Two to
four teams of grubs take turns hurling explosives across procedurally generated or
hardcoded battlefield terrain while the wind changes every turn. The last team left wins.

<p align="center"><img src="docs/screenshot-menu.png" width="720" alt="Grub Blasters menu"></p>

**Play it now:** https://mark44928.github.io/GrubBlastersHTML/

**Play the originals:** [v0.2](https://mark44928.github.io/GrubBlastersHTML/legacy/grub-blasters.html) · [v0.1 prototype](https://mark44928.github.io/GrubBlastersHTML/legacy/4b843022-grub-blasters.html)

<!-- screenshots -->

## Screenshots

![Grub Blasters (live site)](docs/screenshot-web.png)
![Grub Blasters in-game battlefield (vs Computer)](docs/screenshot-game.png)

## Contents

- [Features](#features)
- [How to play](#how-to-play)
- [Keyboard](#keyboard)
- [Weapons](#weapons)
- [Running locally](#running-locally)
- [Tech](#tech)
- [History](#history)
- [License](#license)

## Features

### Matches

- Hot-seat play for two to four teams, or a game against the computer on Baby, Easy, Normal,
  Hard or Brutal. Your side always faces an equal number of CPU teams, so four teams means
  two against two. CPU bots simulate the real projectile physics against the terrain and wind,
  score blast damage, kill shots, self-damage and friendly fire, compare the best targets and
  bazooka/bunker plans, only walk to safe ground, and will use Resurrector, Swap Grubs
  and Extra Time when they help.
- **Grubattle**: watch 2–4 computer crews fight each other. Choose how many bot teams join,
  pick a difficulty for every bot (Baby through Brutal), and start — the battle uses your
  current Customize options (grubs per team, HP, scheme, gravity, wind, map, islands,
  barrels, crates, look), and the Grubattle card has a **🎨 Customize options** button that
  opens them without losing your bot picks. In Grubattle, the human control bar (move/jump/
  fire/weapon shelf) disappears and a spectator badge shows the bots' matchup; Customize also
  hides **Teams**, **Computer level** and **Retreat time**, since those are taken from the bot
  picks and are never used by bots, while team names/colours and all other options still work.
  Each bot keeps its own difficulty for the whole match and Rematch.
- **Daily Shot**: one seeded puzzle every UTC day — fixed map, positions, weather and wind from
  the date, Bazooka Only, no aim guide, 5 shots to destroy a 100 HP target (direct hits or a
  dunk into the sea). Same for everyone, works offline; the first result of the day is kept and
  builds a streak. A daily badge shows shots left, results can be shared, and your normal
  Customize setup is restored afterwards.
- **Welcome onboarding & accessibility**: a short first-run welcome card (Aim / Move / Wind)
  with a direct Daily Shot shortcut, a **Colorblind teams** option in Settings (Okabe–Ito safe
  palette), and 48 px minimum touch targets on coarse pointers.
- Two to eight grubs per team and a starting-health slider from 50 to 500. Health crates and
  the vampire can heal a grub past its starting HP, as in classic artillery.
- Weapon schemes: Normal, Greedy (every weapon unlimited), Pro Mode (scarce specials, no
  airstrike) and Bazooka Only. You can also build your own loadout in the 🔨 scheme editor,
  saved on the device and exportable or importable as JSON.
- Turn timer from 10 to 60 seconds, sudden death starting on turn 16 or 25 (or switched off),
  adjustable retreat time, jetpack fuel, wind strength from calm to a 2.5× storm, and gravity
  on low, normal or high.
- Sudden death raises the sea, makes grubs wither and eventually drops meteors.
- Grubs are solid bodies: they block each other, can be climbed and stood on, and fall when
  the ground they were standing on goes away.
- Tap any of your grubs mid-turn to take control of it, so you can move anyone on your team
  rather than just the next one in line. Turn **Worm Select** off in ⚙ Settings if you'd
  rather not.
- Double-tap jump for a backflip that gains height, then tap once more mid-flip for a flat
  "low backflip".

### Maps, terrain and weather

- Four map sizes: Standard, Wide, Epic and Mega (3600×800).
- **Map layouts** (Customize → Battlefield): Random keeps the procedural generator, while six hardcoded/scripted maps give every match a distinct silhouette — **Twin Peaks** (two symmetric hills over a valley), **Fortress** (twin battlement plateaus with carved chambers above a moat), **Canyon** (towering walls, a central spire and a deep valley), **Bridge** (cliffs linked by a thin stone deck over an open arch), **Maze** (tiered platforms and connectors) and **Tunnels** (a hill with a five-way cave network underground). Layouts scale with map size and carry in setup codes (`ml`).
- Floating islands mode splits the map into one to six sky islands to fight across (Islands overrides the layout selector).
- The terrain is fully destructible. Craters stay where they were blown, and grubs standing
  on the edge of one fall.
- Shifting wind drifts each turn, leans toward the map centre, and bends every unguided shell in flight; guided rounds ignore it.
- Four sky themes (day, sunset, night, dawn) with Auto rolling one per match and Real Time
  following the device clock, plus four terrain themes (grass, desert, snow, rock).
- Weather: rain, snow, and drifting fireflies on clear nights.
- Explosive barrels are scattered over the map and are solid, so you can stand on one or
  shoot it to set it off in a chain that reaches mines and other barrels. Some of them are
  oil drums that ignite the ground when they blow. Destroy the ground under a barrel and it
  drops. Barrels can be set to On (drums and oil drums), Oil only, Barrel only, or Off in
  🎨 Customize.
- Napalm and oil drums set the ground on fire, and the flames keep hurting anything standing
  in them while they burn. The stinkbug leaves a cloud of poison instead, and a health crate
  cures it.
- Parachuted supply crates follow classic artillery crate rules: up to five can wait on the map,
  a crate may drop before each turn (health, ammo or utility), and explosions make crates
  burst for 25 damage and scatter fire. Health crates heal and cure poison, ammo crates
  refill a limited weapon, and utility crates grant a random limited utility. Frost freezes
  crates shut so they cannot be collected until they thaw.
- Proximity mines arm after two seconds, sit there between turns, chain-react when shot, and
  are solid enough to bump into.
- A crate radar rings the screen edge with gold arrows pointing at off-screen crates
  (toggle in ⚙ Settings).

### Weapons and the shelf

- Ninety-four weapons in a tap-to-open shelf menu: bazooka, grenade, dynamite, shotgun, blaze
  uppercut, mine, bouncer bug, airstrike, **Halo Strike**, **Major Munch**, teleport, halo
  grenade, cluster bomb, uzi, blowtorch, homing missile, bunker buster, seeker round, mango
  bomb, comet fist, burrow bomb, lightning, flying saucer, feral grubs, minigun, kamikaze,
  1.5x damage, invulnerable, napalm strike, dynamite bundle, carpet bombing, nuke, homing
  hornet, stinkbug, parachute, prod, suicide bomber, skip, shield, earthquake, vampire,
  sticky bomb, rubber grenade, girder, granite grub, crate vacuum, splitter, mortar, frost
  bomb, drone strike, grapple hook, freeze ray, meteor swarm, portal gun, black hole, laser
  cannon, seismic charge, phoenix, tesla coil, acid spray, time bomb, magnet mine, grub
  elder, battle axe, sniper rifle, ballgun, flamethrower, cake, piano strike, watermelon,
  molotov, balance beam, grub sheep, rampage buggy, tidal wave, field medic, shield wall,
  ninja rope, sentry grub, baguette blast, confetti cannon, mirror shield, mega drill,
  swapper, raw expired meatballs, **Resurrector**, **Swap Grubs**, **Extra Time**, **Low Gravity**, **Laser Sight**, **Land Spray**, **Mine Strike** and **Drill Strike**.
- The shelf lists every weapon with its own vector icon, name, firing mode and remaining
  ammo. Weapons you have run out of stay on the shelf, greyed out with ×0, and light up
  again once you have ammo. Keyboard 1–7 selects from the shelf.
- **Weapon Codex**: menu → 📚 opens a searchable, mode-filtered gallery of all 94 weapons
  with the current scheme's ammo, icon and firing mode.
- Grenades, halo grenades, cluster bombs, mango bombs, mines and comet fists ricochet off
  grubs and barrels instead of passing through, so a bomb dropped on a grub's head sits
  there until it goes off.
- An optional aim guide runs a live per-weapon preview matching the actual shot physics:
  rockets and bombs, bouncers like grenades/halo/comet/rubber, fuse stops, split points,
  meatball's three-ball fan, burrow tunnels, guided seeker/homing missiles and the drone's
  curved chase, plus straight rope/laser reach and the drill's tunnelling path. Bounces off
  terrain, worms and barrels stop where the shot does, wind uses the same acceleration as
  live physics, and guided rounds ignore wind. The seeker round, homing missile and drone
  draw their real curved path to the marked spot (they can't be fired without one).
- Optional aim guide, FPS counter, team labels (A/B/C/D over each grub) and other overlays
  live in ⚙ Settings.

### Interface and controls

- **Classic artillery frontend**: riveted panels with brass borders, chunky beveled buttons, stencil headings, segmented team health plaques with an active-team pointer, a color-coded turn timer (green ready, yellow turn, red retreat, flashing low), classic wind gauge, current-grub HP readout, red charge-fill FIRE button and a compact ammo-crate weapon menu. Every interface palette still works on top of the same chunky frame.
- Touch-first controls with keyboard support. Desktop browsers hide the touch pads and play
  with mouse and keyboard. Fullscreen and safe-area insets are handled.
- Portrait phones and tablets get a "rotate your device" reminder that pauses the game;
  desktops are exempt.
- The camera follows the active grub and any shell in flight. Pinch or scroll to zoom, and
  two-finger drag (or right-drag on desktop) pans; moving or firing snaps back to the
  follow camera.
- Jetpack with a fuel tank: hold the jetpack button (or J) to fly, and the tank refills at
  the start of each turn. CPU teams fly too.
- 🔄 in the top-right of the HUD restarts the current match from turn one — same terrain,
  grubs and barrels — after a confirmation.
- Pause button plus ⚙ Settings: interface theme, sound, menu song, vibration, motion
  (Full / Low / Off screen-shake), team labels, FPS counter, auto replay, Worm Select, crate
  radar, graphics and fullscreen. Settings persist in localStorage.
- Built-in Help & Controls screen, from the menu button or the H key.

### Graphics and sound

- Cinematic explosions: layered boom audio, shockwave rings, fireballs, smoke, sparks, rim
  embers and dirt debris, with screen shake (and phone vibration) scaled to the size of the
  blast.
- High graphics (the default): detailed grubs with animated tails and glossy highlights,
  textured terrain with grass fringes, rock strata and pebbles, a layered sunlit sky with
  volumetric clouds, rippling water with shimmer, glow trails and gloss on projectiles,
  richer explosions, fires, gas and barrels, and a filmic vignette.
- Medium graphics: keeps the terrain texture, cloud sprites, fire and gas effects and the
  vignette, but trims particle counts, glow halos, tracer glow and rain or snow density to
  hold 60 FPS on mid-range phones.
- Low graphics: drops to 1× resolution and strips effects, scenery and weather for older
  phones.
- Eleven interface themes: the default Modern look (glassy panels, gradients, tap feedback),
  the original Classic, and nine more palettes — Gruvbox (warm retro, #fabd2f accents),
  Tokyo Night (cool neon, #7aa2f7), Dark, Nord (cool slate, #88c0d0), OLED Dark (pure black,
  #00ff88), Everforest (warm green, #a7c080), plus Greenit (#7BD88F), Bluney (#7DBBFF) and
  Yellen (#F2D14E) from the theme families. Switch any time under ⚙ Settings → Interface.
- Sound effects are synthesized at runtime with Web Audio, so there are no audio files. A
  synthesized menu theme loops on the start screen and can be switched off in ⚙ Settings.
- Native system fonts and parallax clouds.
- Grubs have opinions and will tell you about them mid-match.

### Progress, sharing and files

- The HUD keeps a live win count for the session. The game-over summary lists kills and
  damage for that match, the all-time record for the team configuration (2–4 teams, kept on
  the device), a match MVP, and a one-tap Rematch button.
- Combo kill banners call out DOUBLE KILL and TRIPLE KILL when one blast takes several
  grubs, and the shot that ends a match plays out in slow motion.
- One-tap sharing after every win, using the native share sheet on phones, and Add to Home
  Screen so the game runs fullscreen and landscape like a native app.
- Setup share codes: 🎨 Customize → Copy setup code / Load code carries teams, HP, scheme,
  wind, map size, islands, rules and interface theme. The QR button renders an offline
  scannable code for the same link.
- Turn replay: press R (or 🎬) after a shot to watch the last turn again. FIRE cycles play,
  3× speed and pause, S goes slow-motion, Esc closes. Auto Replay in ⚙ Settings plays every
  turn back for you.
- Replay export and import: save the last turn as an animated GIF (10, 15 or 20 FPS, at 320,
  480 or 640 px, as a one-shot or a looping file) or as JSON with the cached terrain, and
  load a saved replay again from ⚙ Settings → Replay.
- **GrubGameLog**: open it from the 📜 button in the HUD or the main menu for an extremely
  detailed record of the match. It logs the full setup and roster, each turn's worm/HP/wind/water/
  status, AI target/reposition/planning decisions, every shot with angle/power/ammo and target,
  bullet traces, explosions (radius, damage, knockback, boosts), each damage and HP change,
  shields/invulnerability/mirror reflections, kills and combos, crates, barrels, fire, gas,
  poison, sudden death, match modifier rolls, timer expiries, final team summaries and MVP.
  The log pauses the game while open, survives quitting to the menu, resets on a new match or
  restart, keeps the newest 6,000 entries, and can be copied or downloaded as a `.txt` file.
- Grub names turn red when health runs low, and the winner gets victory confetti.

### Under the hood

- **Offline shell**: a small service worker precaches the page, so a second visit starts
  instantly and the game works with no connection.
- **v3.5.0 Speedy Grub**: viewport-cropped sky and terrain blits, cheaper water waves, cached
  gradients for projectiles, crates, graves, grubs and shields, row-strided crater and tunnel
  mask carving, throttled minimap and gamepad polling, and HUD DOM writes that only happen
  when the values change. Smoother play, no gameplay changes.
- **v3.0.0 MegaGrub**: twelve weapons (Grub Sheep, Rampage Buggy, Tidal Wave, Field Medic,
  Shield Wall, Ninja Rope, Sentry Grub, Baguette Blast, Confetti Cannon, Mirror Shield, Mega
  Drill, Swapper) for 85 in total; the Mega map (3600×800); a minimap with tap-to-jump camera
- **v3.5.1 — Expired Meatball Diplomacy**: added Raw Expired Meatballs (86 weapons total), a thrown grub-snack that harmlessly splats on terrain but poisons any grub it directly hits — including your own teammate.
- **v3.5.2 — Meatball Volley**: upgraded Raw Expired Meatballs to a charged 3-ball fan with spin, crumbs, splat visuals and sound; each direct hit adds +1 poison (cap 2), invulnerable grubs are skipped, and ground/barrel splats remain harmless.
- **v3.5.3 — Grubattle**: a new menu mode where 2–4 computer bots battle while you watch. Pick the number of bot teams and each bot's difficulty (Baby, Easy, Normal, Hard or Brutal) in the Grubattle card; the match uses your Customize options (the card has a 🎨 Customize options button), shows each bot's level in the turn banner, remembers the picks, and keeps every level across Rematch. The AI now supports a separate difficulty per team.
- **v6.0.1 — Weapon Quirks**: Rampage Buggy is now direct-fire (tap FIRE, no pointless charge or aim), reverses after a wall burst and gets no retreat window; Grub of Lies tunnels in its actual facing direction, starts with its hit set and its fuse (like Rampage Buggy) keeps ticking during wall-burst pauses; Feral Grubs explode at the collision point; Tidal Wave clamps its target and bomb spawns inside the map. Service worker `grubblasters-v41`; new gate `tests/test_weapon_quirks.mjs`.
- **v6.0.0 — Classic Frontend**: full classic-artillery UI/UX refactor — riveted brass-bordered panels, chunky beveled arcade buttons with pressed travel, stencil display headings, menu crest and PLAY/OPTIONS section labels, segmented team health plaques with an active-team pointer, color-coded timer (green ready / yellow turn / red retreat / low), current-grub HP readout (`#curHp`), classic instrument cluster for wind/status chips, compact ammo-crate weapon grid with a gold selected slot, parchment-style tooltips, hardened form fields/modals/codex/log, and classic red charge-fill FIRE button. Service worker cache `grubblasters-v40`; new structural gate `tests/test_ui.mjs`.
- **v5.1.0 — Map Pack**: adds a **Map layout** selector with hardcoded maps (Twin Peaks, Fortress, Canyon, Bridge) and scripted maps (Maze, Tunnels) alongside Random. Pure specs live in `js/core.js` inside `MAPGEN_BEGIN`/`MAPGEN_END` (`MAP_LAYOUTS`, `mapLayoutSpec`), tested by `tests/test_maps.mjs`; the terrain painter consumes specs in `genTerrain`, adds brickwork to built maps, carves chambers/tunnels, and spawn placement searches nearby solid ground for gaps. Layouts persist in `gb_layout` and share via setup code field `ml`. Service worker cache `grubblasters-v39`.
- **v5.0.1 — Menu Scroll**: the menu card now scrolls vertically (`overflow-y:auto` + `touch-action:pan-y` + `overscroll-behavior:contain`) instead of being clipped by the old `overflow:hidden` rule, so all buttons (including Daily Shot and the bottom menu grid) stay reachable on short screens.
- **v5.0.0 — Overhaul**: adds **🎯 Daily Shot** — a date-seeded daily challenge with the same map, spawns, weather, fixed wind and shot limit for every player, a 5-shot target objective scored by shots used, persisted first-run result and win streak, a live `#dailyBadge`, shareable result and practice replay, with the player's normal Customize setup saved and restored. Adds a first-run **welcome onboarding** card (Aim / Move / Wind, with Daily Shot and Full controls links), a **Colorblind teams** setting using the Okabe–Ito palette, a new Daily Shot menu card, and 48 px touch targets on coarse pointers.
- **v4.3.2 — Grubattle Polish**: Customize opened from Grubattle now hides the three options bots ignore — **Teams** (comes from the bot count), **Computer level** (per-bot levels live on the Grubattle card) and **Retreat time** (AI never retreats) — and explains why in a note; the team-name/colour rows show exactly the active bot teams. Grubattle is now true spectator mode: the human control bar (arrows, jump, jet, FIRE, weapon shelf) is hidden and player hotkeys are ignored, replaced by a bottom **🤖 Grubattle · RED vs BLUE — bots battling** badge, while pause/restart/replay/settings/quit remain.
- **v4.3.1 — Grubattle Quirks**: opening the Grubattle card no longer resets the team count of the match shown behind the menu, and Customize now saves the normal team count before temporarily raising it to the bot count, so cancelling/reopening the card keeps the right count. Loading a setup code from Grubattle → Customize keeps its team count instead of being overwritten on return. The modal focuses Start Grubattle and blocks keyboard activation of menu buttons behind it. AI Swap Grubs now checks the actual next living teammate is healthier before switching, and bots with no bazooka/bunker ammo fall back to another available ballistic weapon instead of passing turns until a draw.
- **v4.3.0 — Accurate Aim**: the aim guide now runs a real per-weapon projectile preview instead of a generic parabola. It mirrors gravity, wind, fuse timers, bounces/ricochet (`normalAt`/`boxNorm`), sticky stops, comet tap-out, water skips, burrow tunnels and return-to-surface, meatball's three-ball fan, straight rope/laser reach, the drill's tunnelling path, and the seeker/homing/drone guidance loops exactly (including their timers and hit radii). Every dot path ends on the actual impact/explosion point; the AI and guide still share the same wind model. (`GUIDE_V.rrampage` was removed because the buggy has no aim trajectory.)
- **v4.2.0 — Wind Rework**: one shared wind model (`WIND_ACC`, `WIND_FACTOR`, `windFactor`/`windPush`) now drives live projectiles, the aim guide and the AI shot solver. Wind affects every unguided flying projectile (grenades, mortars, lammies, meatballs, confetti and the rest), not just the two rockets; guided rounds ignore it. The guide uses the exact charge power and the Molotov guide speed matches its live shot. Wind no longer jumps from edge to edge every turn: it drifts with the current wind and leans toward the map centre, and the HUD meter scales to the configured wind range. Clouds drift with the wind too, and the AI's Lammie solver now uses the same wind-blown physics as the sheep itself.
- **v4.1.0 — Smart Bot**: bots now run a fast physical shot solver (coarse angle/power grid plus refinement rounds) against terrain, water and the target; every candidate is scored for expected enemy damage, kills, self-damage, friendly fire, barrels and crates. They rank targets by health, distance, water edge and clusters, compare bazooka and bunker plans, try other targets when the blast score is better, and only reposition when `walkSafe` confirms solid ground — no more walking into the sea or off cliffs. Bots also deploy Resurrector when a teammate's grave exists, switch away from a badly hurt grub, use Extra Time when the clock runs low, and solve Lammie lobs. Difficulty still scales aim/power error and solver refinement.
- **v4.0.0 — Classic Artillery Overhaul**: added Ready phase (Off/3s/5s), classic-style crate drops with a five-crate cap and exploding/frozen crates, sudden-death withering capped at 1 HP, eight new weapons/utilities (Resurrector, Swap Grubs, Extra Time, Low Gravity, Laser Sight, Land Spray, Mine Strike, Drill Strike — 94 weapons total), and a quirk sweep: after any match ends the main-menu Customize structural controls (teams, grubs, scheme, map, islands) work again instead of being locked behind the old match state, Grubattle's Customize round-trip shows all bot teams for renaming/recoloring without losing the saved normal team count, and quitting Grubattle clears battle mode.
- **v3.5.4 — GrubGameLog**: added the detailed gameplay log modal (`📜` HUD button and menu button) with structured entries for setup, rosters, turns, AI decisions, shots, traces, blasts, damage, statuses, crates, hazards, deaths, summaries and restarts; plus Copy/Download `.txt` and pause-restore handling. Grubattle quirks fixed: the Customize-return flag resets cleanly on Start battle, the Grubattle card lists each bot's chosen level live, and the new log records bot difficulties and every battle event.
  and match stats (📊); gamepad support (left stick to move and aim, A to jump, RT to fire,
  LB/RB to cycle weapons, Start to pause); adaptive graphics that step down when the frame
  rate drops; match modifiers rolled per match (Double Crates, Storm Front, Low Gravity,
  Glass Grubs, Bounty, Medic Field); career records (🏆) you can view and reset; Storm and
  Candy skies, Lava, Candy and Moon terrain, Storm weather; utility crates; 44 px touch
  targets; page zoom re-enabled for accessibility; auto-pause when the tab is hidden.
- **Mascot**: Major Munch — three inches of grub, one enormous tooth, no sense of fear.
  His hand-drawn vector art lives in the weapon shelf and Story modal.

## How to play

- Tap or drag the map to aim.
- Hold FIRE to charge rockets and lobs, then release to shoot. Weapons that don't charge
  fire on tap.
- Walk with the arrow buttons, climb with the up and down aim buttons, and jump with the
  jump button.
- Grubs are solid, so you can't walk through one. Stand on a teammate's head to stack up,
  and anyone standing on a grub falls when it moves away.
- Double-tap jump (or Enter/Shift) for a backflip that gains height; tap jump once more
  mid-flip for a flat "low backflip".
- Hold the jetpack button (or J) to fly. The fuel bar over your grub drains as you go and
  refills at the start of your next turn.
- Pinch the map or scroll to zoom. The camera follows your grub, the shell in flight and
  your marked target. Two-finger drag (or right-drag on desktop) pans; moving or firing
  snaps the camera back.
- Tap another of your own grubs to switch to it — you can move any grub on your turn, not
  just the next in line. Turn **Worm Select** off in ⚙ Settings to disable this.
- After firing you get a short retreat window. Press FIRE during it to skip ahead and end
  your turn early.
- Airstrike, **Major Munch**, teleport, the homing missile, the seeker round, lightning, the
  carpet bombers, the nuke and the granite grub want a map target first: tap the map, then
  press FIRE.
- Release the Bouncer Bug and it walks around on its own, going off on the first grub it
  touches or after 8 seconds. Press FIRE again to detonate it early. The Comet Fist uses the
  same FIRE-to-detonate rule, and also blows after six bounces.
- The Mango Bomb splits into five mangoes that burst one after another. The Burrow Bomb digs
  in a dead-straight line the way you fired it and goes off when it breaks out of the rock,
  on a grub, after 5 seconds, or at the water line.
- The napalm strike sets the ground alight where it lands, and the flames bite anyone
  standing in them every couple of seconds; oil drums spread the fire when they blow. The
  Stinkbug sprays a tall column of poisoned gas that the wind carries — a grub caught in it
  stays poisoned for the rest of the match, losing 5 HP a turn and never dying from it, until
  a health crate cures it. The Homing Hornet ignores terrain and flies straight to the mark.
- The Blaze Uppercut punches a nearby enemy straight up (carving through terrain on the way),
  which is one way to launch a grub into mines or water.
- Invulnerable puts the active grub in a bubble for the rest of the turn: no damage, no fall
  damage, no poison — but drowning and knockback still work.
- Classic artillery rules are in: **Ready phase** (Off / 3s / 5s) holds the turn timer and locks
  movement and firing until it counts down; sudden-death withering can never drop a grub
  below 1 HP; crates drop up to five and burst into 25-damage fire when caught in a blast.
  The classic utilities keep your turn alive: **♻️ Resurrector** revives a fallen teammate
  at their grave for 25 of your HP, **🔁 Swap Grubs** hands the turn to another grub on
  your team, **⏳ Extra Time** adds 30 seconds, **🪶 Low Gravity** halves gravity for the
  turn, and **🔴 Laser Sight** paints the trajectory in red. **🏗️ Land Spray** builds solid
  terrain, **💣 Mine Strike** drops six bouncing mines, and **🪛 Drill Strike** drops six
  tunneling drills on a marked spot.
- Drop a mine and walk away. It arms after 2 seconds, waits for a grub to come close, and
  stays in place between turns. Shoot it to start a chain reaction. Armed mines are solid,
  but walking close or landing on one trips the trigger first.
- On a computer the touch pads hide themselves: aim with the mouse, click the shelf (or press
  1–7), hold Space to charge, use Enter or Shift to jump, and see the shortcuts below.
- Phones and tablets should be played in landscape; in portrait the game pauses and reminds
  you to rotate.
- Grubattle on the main menu lets 2–4 bots battle while you watch: pick how many bot teams
  fight, give each bot a difficulty (Baby through Brutal), then press Start Grubattle. It
  uses your current Customize options; tap 🎨 Customize options in the Grubattle card to
  change the match setup and come back to your bot picks.
- Open 📜 GrubGameLog from the HUD or the main menu to read, copy or download the full
  play-by-play of the match — every turn, bot decision, shot, blast, damage number and rule hint.
- Watch the wind meter in the HUD. It scales to the configured wind range and pushes
  unguided shells, slanting rain, snow, leaves, gas and clouds; wind drifts between turns
  and leans toward the map centre so edge grubs get fewer dead-into-the-wall gusts.
- Help & Controls is available from the menu button, or by pressing H.
- The 🎬 button appears after a shot lands, or press R. FIRE cycles play, 3× and pause, S
  slows it down, Esc closes it, and Auto Replay in ⚙ Settings plays every turn back
  automatically.
- 🎨 Customize sets the match itself: teams, grubs per team, HP, turn time, computer level,
  scheme, gravity, sudden death, retreat time, jetpack fuel, wind, crates, barrels, map,
  islands, ready phase, names, colors, sky, terrain, weather and aim guide. ⚙ Settings holds the
  interface theme (Modern, Classic, Gruvbox, Tokyo Night, Dark, Nord, OLED Dark, Everforest,
  Greenit, Bluney, Yellen), sound, menu song, vibration, motion, auto replay, Worm Select,
  crate radar, graphics and fullscreen. Done or Esc closes either card, and everything is
  remembered.
- Tap 🔨 next to **Weapon Scheme** in 🎨 Customize to build your own loadouts: press ＋ for a
  new scheme, name up to 24 of them, set each weapon to ∞ or 0–10 ammo, download them as
  JSON and import them on another device. Deleting the last scheme leaves the editor empty
  until you press ＋ again. Structural match settings (teams, grubs per team, map, islands)
  can only be changed from the menu, so a mid-match change can't strand a game.
- The parachute turns a fall into a glide: steer with ◀ ▶, slow the descent with ▲ or speed
  it with ▼, then land, keep your turn and fire. The prod shoves a grub sideways without
  hurting it — handy for nudging one into the sea. The suicide bomber trades a grub for a
  lingering poison cloud, and Skip hands the turn straight to the enemy.
- Not going well? The 🔄 button (top-right of the HUD) restarts from turn one with the same
  map, grubs and barrels after a quick confirmation.
- Shoot a barrel and move: the blast sets off nearby mines and barrels in a chain. Barrels
  are solid, so you can stand on one, and they drop straight down when the ground under
  them is destroyed.

### Keyboard

| Key | Action |
| --- | --- |
| Arrow keys / WASD | Walk and adjust aim |
| Space (hold) | Charge and release fire (also detonates the Bouncer Bug / Comet Fist and skips retreat) |
| Enter / Shift | Jump |
| J | Jetpack (hold) |
| + / − | Zoom in / out |
| 1–7 | Select a weapon from the shelf |
| R | Replay the last turn (FIRE cycles play / 3× / pause, S slow-mo, Esc/Enter closes) |
| H | Open Help & Controls |
| P / Esc | Pause |

- **Q / E** cycle weapons · **M** toggles minimap · **C** recentres camera · **Gamepad**:
  left stick to move and aim, A to jump, RT held to charge and fire, LB/RB to cycle weapons,
  Start to pause.

## Weapons

Ammo below is for the Normal scheme. **Greedy** makes every weapon unlimited, **Pro Mode**
keeps only one of each special (and no airstrike at all), and **Bazooka Only** strips the
shelf down to the bazooka. Custom schemes built in the 🔨 editor set their own per-weapon
ammo, ∞ or a fixed count.

| Weapon | Ammo | Notes |
| --- | --- | --- |
| Bazooka | Unlimited | Wind-affected rocket; explodes on impact |
| Grenade | Unlimited | 3 s fuse; bounces off slopes, grubs and barrels |
| Dynamite | 2 per team | Dropped at your feet; 4 s fuse; biggest blast |
| Shotgun | Unlimited | Two instant hitscan shots |
| Airstrike | 1 per team | Pick a target; five bombs rain from the sky |
| Halo Strike | 1 per team | Pick a target; three consecrated bombs drop in a line and blast a wide halo (OP) |
| Major Munch | 1 per team | Mark a target; the Grubheli flies over and Major Munch drops one Grenade on the mark, then flies off |
| Teleport | 2 per team | Warp your grub to a chosen spot |
| Bouncer Bug | 1 per team | Walks by itself until it finds a grub or is detonated |
| Feral Grubs | 1 per team | Releases three charging grubs one after another — each explodes on the first grub (friend or foe) or wall it meets, with Dynamite-strength force (75) |
| Grub of Lies | 1 per team | Sprints in the direction you face, steps over gentle terrain but detonates dead-on into walls, carving a passage; up to six bursts (32 damage each), then vanishes; collects crates on contact |
| Blaze Uppercut | Unlimited | Melee punch with heavy knockback that carves through terrain |
| Invulnerable | 2 per team | Shields the active grub in a bubble for the rest of the turn — immune to damage, fall damage and poison, but NOT drowning or knockback |
| Mine | 1 per team | Solid object; arms after 2 s; proximity trigger; chain-reacts |
| Halo Grenade | 1 per team | 3 s fuse; colossal blast with a white flash and choir tone |
| Cluster Bomb | 1 per team | Splits mid-air into five scattering bomblets (weak 10 HP core + 30 HP shrapnel each, matching classic artillery) |
| Uzi | 2 per team | Six-shot burst with spread; instant hitscan |
| Blowtorch | 1 per team | Instantly cuts a short tunnel through terrain (and anyone in it) |
| Homing Missile | 1 per team | Tap the map to mark a spot, then charge it like a bazooka and fire — it locks on and homes in, crashing into anything in the way |
| Bunker Buster | 1 per team | Drills into the ground with three stacked blasts — good against dug-in grubs |
| Seeker Round | 1 per team | Mark a target, then charge it like a bazooka — the round spirals a path to the mark and erupts with a 100 HP blast |
| Mango Bomb | 1 per team | 3 s fuse; erupts into five mangoes that burst in sequence (10 HP core + 30 HP minis each) |
| Comet Fist | 1 per team | Bounces wildly with huge knockback; press FIRE to detonate it (or after six bounces) |
| Burrow Bomb | 2 per team | Tunnels in a dead-straight line along its firing direction; explodes when it finishes digging and breaks out of the rock, on a grub, after 5 s, or at the water line |
| Lightning | 2 per team | Pick a target; five bolts crash down and strike anything in their path |
| Flying Saucer | 1 per team | Board it with FIRE for the turn — fuel-limited flight with stronger jets that even works underwater (up button to lift, walk pad to steer); FIRE again to land — you glide down and take no fall damage |
| Minigun | 1 per team | A rapid 16-shot spray of instant hitscan bullets with spread |
| Kamikaze | 2 per team | Your grub launches a suicidal charge — aim the direction first and it drills a dead-straight tunnel that way (point it up to dig diagonally); it detonates on the first grub it meets, at a map border, at the water, or after ~2 s — the kamikaze grub never survives |
| 1.5x Damage | 2 per team | Multiplies all damage you deal (and your explosion knockback) by 1.5 for the rest of the turn — stacks with nothing else, doesn't end your turn |
| Napalm Strike | 1 per team | Charged lob that bursts into burning ground — the fire keeps damaging anything standing in it |
| Dynamite Bundle | 1 per team | One bundle, three sticks: it pops open and the dynamite blows one after another |
| Carpet Bombing | 1 per team | Pick a target; five bouncing bombs cascade across the area, each blowing several times |
| Nuke | 1 per team | A shaped triple blast that leaves a smoking mushroom cloud |
| Homing Hornet | 1 per team | Pick a target and release it — the hornet flies straight through terrain and detonates on arrival (water stops it) |
| Stinkbug | 1 per team | Release it, then press FIRE to spray tall poisoned gas (wind carries it) — grubs in the cloud are poisoned; FIRE again to detonate. It picks up crates on the way |
| Parachute | 2 per team | Leap and drift down under a canopy — steer left/right, slow the fall with ▲ or dive with ▼, and land without fall damage; the turn continues, so pick a weapon and fire after landing |
| Prod | 3 per team | Harmless poke that shoves a grub sideways and slightly up — useful for nudging one into water or a mine |
| Suicide Bomber | 2 per team | Sacrifices your grub with a 30 HP blast and a lingering poison cloud, as in classic artillery; no retreat |
| Skip | Unlimited | Ends your turn immediately — the enemy calls you a coward |
| Shield | 2 per team | Raises a bubble that absorbs the next hit you take (damage, fall damage, poison) — shatters on impact |
| Earthquake | 1 per team | Shakes the ground — damages every enemy grub standing on solid ground (no crater) |
| Vampire | 2 per team | Melee strike that drains 35 HP from a nearby enemy and heals you by the same amount |
| Sticky Bomb | 2 per team | Lobbed bomb that sticks on first contact and detonates after 3.5 s |
| Rubber Grenade | 2 per team | Bouncy grenade with near-perfect restitution — ricochets wildly before blowing (4 s fuse, countdown shown) |
| Girder | 2 per team | Places a solid 80×8 wooden platform where you are aiming, lifted clear of the ground — grubs standing in the way are never trapped inside it |
| Granite Grub | 1 per team | Tap the map to drop a granite grub from the sky — it smashes down to the waterline, carving one clean straight shaft, hammering every grub in the column, shaking nearby grubs loose and setting off crates and barrels on the way (your own team is spared) |
| Crate Vacuum | 2 per team | Pulls every live supply crate toward your grub — useful for denying the enemy |
| Splitter | 2 per team | Grenade that bursts in mid-air into two scattering bomblets |
| Mortar | 2 per team | High-arcing shell with a 55 HP blast and heavy bounce |
| Frost Bomb | 2 per team | Freezes every grub in the blast on impact |
| Drone Strike | 1 per team | Mark a spot, then launch a drone that flies there and detonates |
| Grapple Hook | 2 per team | Hook a surface up to 300 px away and swing your grub onto it |
| Freeze Ray | 2 per team | Fast beam projectile that chills whatever it touches |
| Meteor Swarm | 1 per team | Mark the sky — five meteors rain down in sequence |
| Portal Gun | 2 per team | Mark a landing spot to blink your grub across the map |
| Black Hole | 1 per team | Mark a spot — it drags projectiles and crates in before collapsing |
| Laser Cannon | 2 per team | Instant hitscan beam that tunnels terrain and hits every grub along the line |
| Seismic Charge | 1 per team | Mark the ground — the charge drills straight down, cratering all the way to the waterline |
| Phoenix | 1 per team | Firebird that rebirths twice from its own blast, each arc flying lower |
| Tesla Coil | 2 per team | Deployed coil that stands still for 6 s and arcs lightning at nearby foes |
| Acid Spray | 2 per team | Melee spray that poisons grubs it touches (+2 poison) |
| Raw Expired Meatballs | 2 per team | Charged volley of 3 meatballs — direct hits are eaten for +1 poison each (friend or foe, capped at 2); ground and barrel splats are harmless |
| Time Bomb | 2 per team | Placed at your feet with a long 10 s fuse and an 80 HP blast |
| Magnet Mine | 2 per team | Mark a spot — the floating mine attracts projectiles toward it |
| Grub Elder | 1 per team | Walks with her umbrella and detonates near the enemy (75) — or press FIRE to blow her up early |
| Battle Axe | 2 per team | Melee swing that halves the victim's remaining HP, artillery style |
| Sniper Rifle | 1 per team | Tap a spot — an instant precise shot (60) punches a hole in terrain or grub |
| Ballgun | 1 per team | Sprays a stream of bouncing paint balls (8 each) for ~2 s |
| Flamethrower | 1 per team | A 2 s cone of fire that scorches anything in front of you and leaves burning ground |
| Cake | 1 per team | A birthday cake — a fast walker (75) you detonate by pressing FIRE again |
| Piano Strike | 1 per team | A grand piano falls from the sky and bounces up to 3 times, 80 per smash |
| Watermelon | 1 per team | Throw it; on detonation five juicy slices (35 each) spray the area |
| Molotov | 2 per team | Shatters on impact for 25 and leaves a pool of burning ground |
| Balance Beam | 1 per team | Evens out every living grub's HP across all teams |
| Grub Sheep | 1 per team | Charged lobbed sheep (75) — press FIRE to detonate mid-flight or on the 8 s fuse |
| Rampage Buggy | 1 per team | A weaponized buggy charges in your facing direction, ramming enemies (25 contact) and exploding up to 3 times (45 each) |
| Tidal Wave | 1 per team | Mark a spot — a wave of five bombs rolls in with a huge splash blast |
| Field Medic | 2 per team | Patch up the active grub for +45 HP (does not end your turn) |
| Shield Wall | 2 per team | Raise a solid 52×60 metal wall in front of you — blocks shots and blasts |
| Ninja Rope | 2 per team | Aim and swing — flings your grub toward any surface within range |
| Sentry Grub | 1 per team | Deploys a turret that shoots the nearest visible enemy every ~1 s for 12 s (12 damage) |
| Baguette Blast | 2 per team | A charged baguette rocket (55) that bounces before blowing |
| Confetti Cannon | 2 per team | Party popper — harmless coloured confetti burst |
| Mirror Shield | 2 per team | Reflects the next explosion that would hit you back at its shooter (one use) |
| Mega Drill | 1 per team | A drilling rocket that tunnels through terrain toward your aim point, hurting grubs it reaches |
| Swapper | 1 per team | Mark an enemy grub — swap places with it instantly |
| Resurrector | 1 per team | Revives a fallen teammate at their grave with 25 HP taken from the active grub — does not end your turn |
| Swap Grubs | 2 per team | Hands the turn to the next living teammate without ending it |
| Extra Time | 2 per team | Adds 30 seconds to the turn timer — does not end your turn |
| Low Gravity | 2 per team | Halves gravity for the rest of the turn — does not end your turn |
| Laser Sight | 1 per team | Paints the predicted trajectory red for the rest of the turn — does not end your turn |
| Land Spray | 2 per team | Charged lob that builds a solid terrain mound where it lands |
| Mine Strike | 1 per team | Mark a spot — six proximity mines drop from the sky and bounce before arming |
| Drill Strike | 1 per team | Mark a spot — six mini drills descend, tunnel and explode |

Crates drop before turns while fewer than five are on the map. Health crates heal 35 HP
(70 with Medic Field) and cure poison; ammo crates add one random limited weapon; utility
crates add one random limited utility. Explosions make crates burst for 25 damage and
scatter fire; frost freezes them shut until they thaw.

## Running locally

No build step. Open `index.html` in any modern browser, or serve the folder:

```sh
python -m http.server 8080
# open http://localhost:8080
```

Developer checks (Termux-first, no dependencies):

```sh
make check    # JS syntax + README size sync
make serve    # local preview on :8080
```

`make check` syntax-checks every `js/` file, `sw.js` and their concatenation with
`node --check`, runs the nine test scripts, and verifies that the "About N KB" line below
matches the whole game (index.html + style.css + js/).

## Tech

No dependencies: vanilla JavaScript and Canvas 2D. Since v3.0.0 the game is split out from
the old single file into `index.html` (shell and DOM), `style.css`, and eleven ordered
classic scripts in `js/` — qrcode, core, audio, world, replay, worms, weapons, control,
render, input, boot — that share one global scope exactly as the single script did. Serve
the folder (or use `make serve`); a browser can't load the sibling scripts from a lone
copied HTML file. Terrain comes from layered sine noise rasterized into a pixel mask that
drives collision, walking and cratering. A pannable, zoomable, clamped camera follows the
action across maps up to 3600×800, including the optional floating-islands mode. Sound is
synthesized at runtime with Web Audio. Weather, particles, confetti, taunts and meteors are
procedural, and the UI uses native system fonts, so there is nothing to download. Setup QR
codes use the embedded MIT-licensed `qrcode-generator` 1.4.4 encoder. About 507 KB in total.

## History

Grub Blasters was written by Mark44928 and first published in October 2026 as a single-file,
dependency-free HTML5 take on turn-based artillery. Since v3.0.0 the game is `index.html` +
`style.css` + `js/*.js`, still with zero dependencies, and it runs in any modern browser. It
is published to GitHub Pages at https://mark44928.github.io/GrubBlastersHTML/ under the MIT
License.

Releases so far:
- **v0.1–v0.2** — early experimental builds, kept in the `legacy/` folder; v1.0 was committed on Oct 17.
- **v1.0.0** — first release: local hot-seat, wind-blown destructible terrain, 13 weapons (including the Feral Grub herd), an aim guide, sudden death, and procedural Web Audio SFX.
- **v1.0.1** — solid hitboxes on throwable weapons, an optional Gemini AI (with API key), left/right weapon navigation.
- **v1.0.2** — customization suite (gravity, sudden-death timing, retreat time, jetpack fuel, team colors) and straight kamikaze and burrow digging.
- **v1.0.3** — aimable kamikaze, burrow exit explosions, jump and backflip plus footstep SFX, the "Real Time" sky theme.
- **v2.0.0 — The Exploding Feature Update** — smooth granite-grub shafts, uncapped artillery-style HP, an installable PWA (inline manifest) with Add to Home Screen and native sharing.
- **v2.0.1** — aim guide for every charged ballistic weapon, per-weapon launch speeds.
- **v2.0.2 — Fidelity Update** — classic artillery damage sweep (grenade 50, halo 100, cluster 20×5, mango 75…) and unified lob-throw physics.
- **v2.0.3** — bug sweep: mine double-detonation, barrel kill credit, saucer landing safety, charge ownership, the AI aim solver, girder placement, AI stalling on empty ammo, and legacy turn-time migration.
- **v2.5.0 — The Evergreen Update** — a Medium graphics tier between High and Low, and the Everforest interface theme.
- **v2.6.0 — The Heavy Artillery Update** — ten new weapons (Grub Elder, Battle Axe, Sniper Rifle, Ballgun, Flamethrower, Cake, Piano Strike, Watermelon, Molotov, Balance Beam), each with its own behaviour, plus team hats.
- **v2.6.1 — The Heavy Artillery Update (fixes)** — fixed a frame error ("p is not defined") caused by the new-weapon projectile art sitting inside the crate renderer, which threw on every frame a non-health crate was drawn; the art now lives in `drawProj`. Also a glow pass for the new weapons, richer vector art for all ten, the battle-axe slash burst and Balance Beam flash, a sniper muzzle flash, and watermelon slices.
- **v2.6.2 — Tip fix** — the bottom hint bar no longer shows a stale timed toast over weapon setup, weapon selection clears the toast, manual-detonate prompts (Comet Fist, Bouncer Bug, Stinkbug) take precedence, and Comet Fist shows its own detonate hint while armed.
- **v2.6.3 — Tip fix (correct)** — the manual-detonate hint now names the actual weapon, so Grub Elder and Cake no longer say "☄ detonate the Comet Fist!". Each manual-detonate weapon has its own prompt.
- **v2.6.4 — Hat clearance** — the name/HP tag moved up so team hats are no longer half-covered.
- **v2.6.5 — Hat seating** — team hats now rest directly on a grub's head.
- **v2.6.6 — Grubsong '26** — new weapon **🚁 Major Munch**: mark a target, press FIRE, and the Grubheli flies over so Major Munch can drop one crew Grenade on the spot before riding off; one per team per match. The main menu was rebuilt with the Grubsong '26 hero banner and a scrolling anthem marquee, the menu theme became an original anthemic E-minor instrumental, and a new **Story** modal (book button) tells the lore of the crew and their Major Munch. Dedicated to every grub that made it back. **Major Munch** is the game's own mascot — three inches of grub, one tooth, a rocket backpack — hand-drawn in SVG for the menu hero and filling the marquee.
- **v2.7.0 — Grub of Lies** — new weapon **🐃 Grub of Lies**, a riff on the classic charging-buffalo super weapon: it runs the way your grub faces, climbs gentle bumps, digs through steep terrain, and detonates up to six cave-in bursts (32 damage each) before vanishing. It damages anything in its path and collects crates it runs over. The Normal scheme gives one per team; Pro Mode leaves it out.
- **v2.6.8 — After-Action Report** — the game-over screen now shows an all-time record for the team configuration (2 teams × 3 grubs: wins per team, draws, matches played) under one localStorage key, shown next to the Score/Kills/Damage line and left untouched if the stored data is corrupt or tampered with. Each match also names an **MVP** team, scored on damage + 80×kills with total remaining HP as a tiebreak, and a **Rematch** button restarts a fresh match with the same settings and mode.
- **v3.0.0 — The Split (MegaGrub layout)** — the 412 KB single file was taken apart mechanically into `index.html` (~45 KB shell), `style.css`, and `js/{qrcode,core,audio,world,replay,worms,weapons,control,render,input,boot}.js`: ordered classic scripts sharing one global scope, with the code lines unchanged. This release also fixed the records modal, which sat after `</script>` and so never got its load-time wiring. `make check` now syntax-checks every file plus the concatenation, and `tests/test_split.mjs` guards load order and DOM-before-script. The service worker precaches the full shell (the cache name is bumped with each shipped change; see sw.js).
- **v3.0.0 — MegaGrub (Mega Ultra Overhaul)** — 12 new weapons (85 total), the Mega 3600×800 map, a minimap with tap-to-jump and live match stats, gamepad controls, adaptive graphics quality, per-match modifiers (Double Crates, Storm Front, Low Gravity, Glass Grubs, Bounty, Medic Field), a career records screen, Storm and Candy skies plus Lava, Candy and Moon terrain and Storm weather, utility crates, 44 px touch targets, a zoom-friendly viewport, and auto-pause when the tab is hidden.
- **v3.5.0 — Speedy Grub** — a deep performance pass with no gameplay changes: visible-region cropping for background and terrain blits, a cached water gradient and less wave trigonometry, memoized gradients for projectiles, crates, graves and invulnerability shields, row-span terrain mask carving for craters and tunnels, half-rate minimap and gamepad polling, and HUD DOM writes gated on actual changes. The service worker cache moved to `grubblasters-v15`.
- **Quirk sweep** — frozen AI turns end promptly; Grub Sheep has no retreat delay and FIRE detonates before retreat-skip; Mirror Shield clears at its owner's next turn and reflects enemy blasts as described; replay export no longer wipes live mines, fires, gas or particles; Shield and Mirror Shield refresh the weapon shelf immediately; invalid Teleport/Portal/Swapper placements no longer count as fired shots; torch and flamethrower skip the shooter's team; Low Gravity now scales all physics; Bounty doubles MVP kill points; manual Graphics selection turns Adaptive graphics off; QR/export modals work with keyboard buttons; the share-copy modal owns input and closes on Esc/backdrop; pointer state clears on rotation and tab hide; setup-code loads keep crate/wind defaults; `#fire` state resets on stats/restart/new-game/quit.
- **v2.7.1 — Match clock** — the after-action report now includes turns played, shots fired and elapsed match time, so a close match can be compared by pace as well as by score.

## 🛠 More from Mark44928

Other tools from the same family:

- [Pythonator](https://github.com/Mark44928/Pythonator) — Python rewrite of Plusalator — stdlib-only, `--eval`/`--json`
- [Solvamath](https://github.com/Mark44928/Solvamath) — terminal math puzzle game — seven puzzle types, daily seed, achievements
- [Bluney](https://github.com/Mark44928/Bluney) — blue-injected theme family — dark + light, single palette.json
- [Fluffless Prompt](https://github.com/Mark44928/FlufflessPrompt) — quiet Oh My Zsh theme — Git state, exit codes, clock
- [Weatui](https://github.com/Mark44928/Weatui) — friendly Open-Meteo weather TUI — saved cities, forecasts, no API key
- [Yellen](https://github.com/Mark44928/Yellen) — golden-yellow theme family — dark + light, single palette.json
- [Mark44928](https://github.com/Mark44928) — profile and project index
- [plusafetch](https://github.com/Mark44928/plusafetch) — C++23 fetch for Termux — ~23 ms, zero subprocesses on the default path
- [Plusalator](https://github.com/Mark44928/Plusalator) — C++17 calculator REPL — Qalculate-flavored, ghost autosuggest, 19 themes
- [SnakTUI](https://github.com/Mark44928/SnakTUI) — Snake game for the terminal — Textual + Python
- [Easy-Termux-Package-Manager](https://github.com/Mark44928/Easy-Termux-Package-Manager) — fzf-driven package manager for Termux — snapshots, audit, 194 tests
- [NoNameOS](https://github.com/Mark44928/NoNameOS) — OS simulation in a single C++17 file — virtual FS, real shell
- [Greenit](https://github.com/Mark44928/Greenit) — green-injected theme family — dark + light, single palette.json
- [CalculaHTML](https://github.com/Mark44928/CalculaHTML) — static HTML calculator — 16 themes + System mode, zero deps
- [android12-fastfetch](https://github.com/Mark44928/android12-fastfetch) — fastfetch config for Android 12 + native X11 Termux desktops
- [debloat-android-tv](https://github.com/Mark44928/debloat-android-tv) — ADB debloat for rooted Android 9+ TV sticks & boxes
- [Android9-audios](https://github.com/Mark44928/Android9-audios) — 217 stock Android 9 system sounds + per-file SHA-256

## License

MIT — free to use, modify, and share. See [LICENSE](LICENSE).

---

<div align="center">
<img width="100%" src="https://api.star-history.com/svg?repos=Mark44928/GrubBlastersHTML&amp;type=Date" alt="Star history" />
</div>

---

**More projects:** [Mark44928's hub](https://mark44928.github.io/Mark44928/) — a family of mostly small tools for Termux, Linux, and the terminal; a few TUIs lean on Textual or FTXUI.

# Grub Blasters

[![Play: live demo](https://img.shields.io/badge/play-live_demo-ffcb3d?style=flat-square&logo=githubpages&logoColor=black)](https://mark44928.github.io/GrubBlastersHTML/)
[![GitHub stars](https://img.shields.io/github/stars/Mark44928/GrubBlastersHTML?style=flat-square)](https://github.com/Mark44928/GrubBlastersHTML/stargazers)
[![Last commit](https://img.shields.io/github/last-commit/Mark44928/GrubBlastersHTML?style=flat-square)](https://github.com/Mark44928/GrubBlastersHTML/commits/main)
[![Multi-file shell](https://img.shields.io/badge/multi--file-HTML-5fd0ff?style=flat-square)](https://github.com/Mark44928/GrubBlastersHTML)
[![Dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen?style=flat-square)](https://github.com/Mark44928/GrubBlastersHTML)
[![License: MIT](https://img.shields.io/badge/license-MIT-green?style=flat-square)](LICENSE)
[![CI](https://github.com/Mark44928/GrubBlastersHTML/actions/workflows/ci.yml/badge.svg)](https://github.com/Mark44928/GrubBlastersHTML/actions/workflows/ci.yml)

Grub Blasters is a turn-based artillery game built entirely as a dependency-free web app (index.html shell + style.css + js/). Two to four teams of worms hurl explosives across procedurally generated, fully destructible terrain while the wind shifts every turn. Last team standing wins.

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

- Local hot-seat play for 2–4 teams, or fight the computer (Baby / Easy / Normal / Hard / Brutal) — your teams always face an equal number of CPU teams (4 teams = 2 vs 2)
- Installable as an Android app: open the site in Chrome and tap "Add to Home screen" — it runs fullscreen and landscape like a native app
- 2–8 worms per team with a starting-HP slider (50–500); health crates and the vampire can heal a worm above its starting HP, like classic artillery
- Weapon schemes: Normal, Greedy (every weapon unlimited), Pro Mode (scarce specials, no airstrike), and Bazooka Only — or build your own loadout with the 🔨 scheme editor, saved on the device and exportable / importable as JSON
- Four map sizes — Standard, Wide, Epic, and Mega (3600×800) — so big armies never clutter
- Floating islands mode: split the map into 1–6 sky islands that worms battle across
- Zoomable camera that follows the active worm and any shell in flight (pinch or scroll)
- Jetpack with a fuel tank — hold  to fly, fuel refills every turn, and CPU teams fly too
- One-tap sharing after every win (native share sheet on phones) and Add to Home Screen support for app-like play
- After-action report at game over: all-time score for the team configuration (kept on the device), a match MVP (damage + 80×kills, HP tiebreak), and a one-tap Rematch button
- Tap any of your worms to take control of it — move anyone, anywhere
- Double-tap jump for a backflip — a backwards somersault that gains height, plus a flat "low backflip" variant
- Solid worms — they block each other, can be climbed and stood upon (worm stacking), and fall when their footing drops away
- Big customization: team count, computer level, scheme, worm count, HP and turn timer sliders, wind strength (0–2.5× slider — calm days to full storms), gravity (low / normal / high), sudden death timing, retreat time, jetpack fuel, supply crates on/off, barrels on/off/oil-only, map size and islands — plus 🎨 Customize for team names and colors, sky, terrain, weather and the aim guide, and ⚙ Settings for interface theme, sound, menu song, vibration, motion (Full / Low / Off screen-shake), team labels (A/B/C/D over each worm), FPS counter, auto replay, Worm Select, crate radar, graphics and fullscreen
- Cinematic explosions — layered boom audio, shockwave rings, fireballs, smoke, sparks, rim embers and dirt debris, with screen shake (and phone vibration) that scales with the blast
- Combo kill banners: blow up two or more worms in one blast for DOUBLE KILL / TRIPLE KILL / chain callouts — with a slow-motion flourish when a shot ends the match
- Turn replay: press R (or the 🎬 button) right after a shot to watch the last turn play out again — FIRE cycles play / 3× speed / pause, slow-mo with S, Esc closes; Auto Replay in ⚙ Settings plays every turn back for you
- **Replay export/import** — export the last turn as **GIF** (10/15/20 FPS, 320/480/640px, once/forever) or **JSON** (including cached terrain), or load a replay file again from ⚙ Settings → Replay
- **Setup share codes + QR** — Customize → Copy setup code/Load code handles teams, HP, scheme, wind, map size, islands, rules and interface theme; the QR button renders an offline scannable code for the same link
- **Weapon Codex** — menu → 📚 Weapon Codex opens a searchable, mode-filtered gallery of all 85 weapons with their current-scheme ammo, vector icon and firing mode
- Eleven interface themes: the default Modern look (glassy panels, gradients, tap feedback), the original Classic look, and eight more palettes — Gruvbox (warm retro, #fabd2f accents), Tokyo Night (cool neon, #7aa2f7 accents), Dark (high-contrast night mode), Nord (cool slate, #88c0d0 accents), OLED Dark (pure black, #00ff88 accents), Everforest (warm green, #a7c080 accents), plus Greenit (#7BD88F), Bluney (#7DBBFF) and Yellen (#F2D14E) from the theme families — switch anytime in ⚙ Settings → Interface.
- A synthesized menu theme song loops on the start screen — turn it off in ⚙ Settings
- High-graphics mode (default) — detailed worms with animated tails and glossy highlights, textured terrain with grass fringes, rock strata and pebbles, a layered sunlit sky and volumetric clouds, rippling water with shimmer, glow trails and gloss on every projectile, richer explosions, fires, gas and barrels, plus a filmic vignette
- Medium-graphics mode — a performance middle ground: keeps the detailed terrain texture, cloud sprites, fire/gas effects and the vignette but trims particle counts, glow halos, tracer glow and rain/snow density for 60 FPS on mid-range phones
- Low-graphics mode — drops to 1× resolution and strips all effects, scenery and weather — for smoother play on older phones
- Barrels: On (a mix of drums and oil drums), Oil only (every barrel is an oil drum that ignites the ground when it blows), Barrel only (only plain drums, no oil), or Off
- Built-in Help & Controls screen (menu button or the H key)
- Fully destructible terrain — craters stay, worms fall
- Shifting wind that bends rockets mid-flight
- Eighty-five weapons in one tap-to-open shelf menu: bazooka, grenade, dynamite, shotgun, blaze uppercut, mine, bouncer bug, airstrike, **Halo Strike**, **Major Munch**, teleport, halo grenade, cluster bomb, uzi, blowtorch, homing missile, bunker buster, seeker round, mango bomb, comet fist, burrow bomb, lightning, flying saucer, feral grubs, minigun, kamikaze, 1.5x damage, invulnerable, napalm strike, dynamite bundle, carpet bombing, nuke, homing hornet, stinkbug, parachute, prod, suicide bomber, skip, shield, earthquake, vampire, sticky bomb, rubber grenade, girder, granite grub, crate vacuum, splitter, mortar, frost bomb, drone strike, grapple hook, freeze ray, meteor swarm, portal gun, black hole, laser cannon, seismic charge, phoenix, tesla coil, acid spray, time bomb, magnet mine, grub elder, battle axe, sniper rifle, ballgun, flamethrower, cake, piano strike, watermelon, molotov, balance beam, grub sheep, rampage buggy, tidal wave, field medic, shield wall, ninja rope, sentry grub, baguette blast, confetti cannon, mirror shield, mega drill, swapper
- **Offline shell** — a tiny service worker precaches the page, so after the first visit re-launches are instant and the game works offline
- **v3.5.0 Speedy Grub** — deep rendering and simulation optimizations: viewport-cropped sky/terrain blits, cheaper water waves, cached gradients for projectiles/crates/graves/worms/shields, row-strided crater and tunnel mask carving, throttled minimap/gamepad polling, and change-gated HUD DOM writes — smoother play without gameplay changes
- **v3.0.0 MegaGrub** — twelve new weapons (Grub Sheep, Rampage Buggy, Tidal Wave, Field Medic, Shield Wall, Ninja Rope, Sentry Grub, Baguette Blast, Confetti Cannon, Mirror Shield, Mega Drill, Swapper) for 85 total; **Mega map** (3600×800); **minimap** with tap-to-jump camera + match stats (📊); **gamepad** support (left stick move/aim, A jump, RT fire, LB/RB cycle weapons, Start pause); **adaptive graphics** that auto-step down if FPS drops; **match modifiers** rolled each match (Double Crates, Storm Front, Low Gravity, Glass Grubs, Bounty, Medic Field); **career records** 🏆 view/reset; Storm/Candy skies, Lava/Candy/Moon terrain, Storm weather; utility crates; bigger 44px touch targets; page zoom re-enabled for accessibility; auto-pause when the tab hides
- **Official mascot: Major Munch** — three inches of grub, one enormous tooth, zero fear. Hand-drawn vector grub in the menu hero, and headlining the Grubsong ’26 anthem
- The shelf panel shows each weapon's custom vector icon, name, firing mode and remaining ammo
- Explosive barrels scattered across the map are solid — stand on them, or shoot one to erupt it, chaining into mines and other barrels. Some are oil drums that ignite the ground when they blow. Blow the ground out from under one and it drops (toggle in 🎨 Customize)
- Napalm and oil drums set the ground on fire — flames keep damaging anything standing in them while they burn; the stinkbug's gas cloud poisons grubs, and a health crate cures them
- A crate radar rings the screen edge with gold arrows pointing to off-screen supply crates (toggle in ⚙ Settings)
- Bouncing weapons (Grenade, Halo, Cluster, Mango, Mine, Comet) ricochet off worms' bodies and barrels instead of passing through them — drop one straight onto a worm's head and it sits there until it blows, classic artillery style
- A 🔄 restart button in the top-right HUD restarts the current match from the beginning — same terrain, worms and barrels — after a quick confirmation
- Weapons you run out of ammo for stay on the shelf but grey out with ×0 — they light up again when you have ammo
- Touch-first controls with keyboard support; desktop computers hide the touch pads and play with mouse + keyboard — fullscreen and safe-area insets included
- Portrait phones and tablets get a friendly "rotate your device" reminder (desktops are exempt)
- Proximity mines that arm after 2 s, persist across turns, chain-react when shot, and are solid objects worms bump into
- Parachuted supply crates: +HP or bonus ammo
- Weather: rain, snow, and drifting fireflies on clear nights
- Grubs have opinions — they taunt during battle
- Sudden death — Standard raises the sea from turn 16, Late from turn 25 (Off disables it), worms wither, and meteors start falling
- Session scoreboard: wins shown live in the HUD; the game-over summary lists kills and damage plus an all-time per-configuration record (2–4 teams, kept on the device) and a match MVP
- Optional aim guide dotting the predicted path of every ballistic weapon you charge — bazooka, bunker buster, grenade, halo, cluster, mango, comet, burrow, napalm, bundle, seeker and homing missiles, sticky and rubber bombs, splitter, mortar, drone, laser. Wind bends the two rockets like in the game itself, and the seeker round and homing missile draw their actual curved homing path to your marked spot (no arc until a spot is marked — they can't be fired without one)
- Configurable turn timer (10–60 s slider)
- Red worm names when health runs low; victory confetti on the winner
- Four sky themes (day, sunset, night, dawn) — Auto rolls one per match, Real Time follows your device clock — and four terrain themes (grass, desert, snow, rock)
- Native system fonts and parallax clouds for a clean, pretty look
- Procedural sound effects synthesized with Web Audio — no audio files
- Pause button plus ⚙ Settings — interface theme (Modern / Classic / Gruvbox / Tokyo Night / Dark / Nord / OLED Dark / Everforest / Greenit / Bluney / Yellen), sound, menu song, vibration (haptic feedback on phones), motion (Full / Low / Off — scales screen-shake), graphics (High / Medium / Low / Ultra Low), team labels, FPS counter, auto replay, Worm Select, crate radar, graphics and fullscreen; settings persist in localStorage

## How to play

- Tap or drag the map to aim.
- Hold FIRE to charge rockets and lobs, release to shoot — other weapons fire on tap.
- Walk with the arrow buttons; climb with the up/down aim buttons; jump with the jump button.
- Grubs are solid — you can't walk through one; stand on a teammate's head to stack up, and anyone standing on a grub falls when it moves away.
- Double-tap the jump button (or Enter/Shift) to backflip — a backwards somersault that gains height; tap jump once more mid-flip for a flat "low backflip".
- Hold  to fire the jetpack and fly; the fuel bar over your worm drains as you go and refills at the start of your next turn.
- Pinch the map (or scroll) to zoom — the camera follows your worm, the shell in flight, and your marked target. Two-finger drag (or right-drag on desktop) pans the map; moving or firing snaps the camera back.
- Tap one of your other alive worms to switch to it — you can move any worm on your turn, not just the next in line.
- After firing you get a short retreat window; press FIRE during it to skip it and end your turn early.
- Airstrike, **Major Munch**, teleport, the homing missile, the seeker round, lightning, the carpet bombers, the nuke and the granite grub arm a map target first — tap the map, then press FIRE.
- Release the Bouncer Bug and it wanders on its own, blowing up on the first grub it touches (or after 8 s); press FIRE again to detonate it on command. The Comet Fist bounces on the same FIRE-to-detonate rule (it also blows after six bounces).
- The Mango Bomb bursts into five mangoes that go off one after another; the Burrow Bomb tunnels through rock in a dead-straight line in the direction you fired it and detonates the moment it finishes digging and pokes out of the rock. It also blows on a worm, after 5 seconds, or at the water line.
- The napalm strike sets the ground alight where it lands — flames bite anyone standing in them every couple of seconds, and oil drums spread the fire when they blow. The Stinkbug sprays tall poisoned gas (wind carries it): anything in the cloud gets poisoned for the rest of the match — 5 HP a turn, never fatal — until a health crate cures it. The Homing Hornet is fearless, flying straight through terrain to reach your marked spot.
- The Blaze Uppercut knocks a nearby enemy straight up into the air (and carves through terrain) — useful for launching grubs into mines or water.
- Invulnerable shields the active worm in a bubble for the rest of the turn — immune to damage, fall damage and poison, but NOT drowning or knockback.
- Drop a mine and walk away: it arms after 2 seconds, waits for any worm to come close, and survives between turns. Shoot one to set off a chain reaction. Armed mines are solid — but walking close or landing on one still trips the trigger first.
- The weapon shelf opens as a panel listing every weapon with a custom vector icon, name, firing mode and ammo; it follows your selection, and keyboard 1–7 maps to the first seven entries.
- Weapons you're out of ammo for stay on the shelf but grey out with ×0 — they light up again when you have ammo, and keyboard selection just says "Out of ammo".
- On a computer the touch pads hide themselves — aim with the mouse, click the weapon shelf (or press 1–7), hold Space to charge, Enter/Shift to jump, and use the shortcuts below.
- Phones and tablets: play in landscape — portrait shows a rotate reminder and pauses the game.
- Watch the wind meter in the HUD: it pushes rockets and slanting rain.
- Open Help & Controls from the menu button, or press H.
- Tap one of your own worms to take control of it mid-turn — turn **Worm Select** off in ⚙ Settings to disable.
- After your shot lands you can watch it again: the 🎬 button appears (or press R). FIRE cycles play / 3× / pause, S slows it down, Esc closes it, and Auto Replay in ⚙ Settings plays every turn back automatically.
- 🎨 Customize in the menu sets the match itself (teams, worms, HP, turn time, computer level, scheme, gravity, sudden death, retreat time, jetpack fuel, wind, crates, barrels, map, islands, names, colors, sky, terrain, weather, aim guide) while ⚙ Settings holds the interface theme (Modern / Classic / Gruvbox / Tokyo Night / Dark / Nord / OLED Dark / Everforest / Greenit / Bluney / Yellen), sound, menu song, vibration, motion, auto replay, Worm Select, crate radar, graphics and fullscreen — Done (or Esc) closes either card and everything persists.
- Tap 🔨 beside **Weapon Scheme** in 🎨 Customize to build custom loadouts: press ＋ for a new scheme, name up to 24 of them, set every weapon to ∞ or 0–10 ammo, download them as JSON and import them on another device; deleting the last one leaves the editor empty until you press ＋ again.
- The parachute turns a fall into a glide — steer with ◀ ▶ and slow or speed the descent with ▲ ▼, then keep your turn and fire after landing; the prod shoves a worm without hurting it (straight into the sea, if you like); the suicide bomber trades your worm for a lingering poison cloud; and Skip hands the turn straight to the enemy.
- Don't like how the match is going? The 🔄 button (top-right of the HUD) restarts it from turn 1 — the exact same map, worms and barrels — after a quick confirmation.
- Shoot an explosive barrel and run: the blast sets off mines and other barrels nearby in a chain reaction. Barrels are solid — jump on top for a perch — and drop straight down when the ground beneath is destroyed.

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

- **Q / E** cycle weapons · **M** toggles minimap · **C** recentres camera · **Gamepad**: left stick move/aim, A jump, RT hold to charge/fire, LB/RB cycle weapons, Start pause.

## Weapons

Ammo below is for the Normal scheme. **Greedy** makes every weapon unlimited, **Pro Mode** keeps only one of each special (and no airstrike at all), and **Bazooka Only** strips the shelf down to the trusty bazooka. Custom schemes built in the 🔨 editor set their own per-weapon ammo (∞ or a fixed count).

| Weapon | Ammo | Notes |
| --- | --- | --- |
| Bazooka | Unlimited | Wind-affected rocket; explodes on impact |
| Grenade | Unlimited | 3 s fuse; bounces off slopes, worms and barrels |
| Dynamite | 2 per team | Dropped at your feet; 4 s fuse; biggest blast |
| Shotgun | Unlimited | Two instant hitscan shots |
| Airstrike | 1 per team | Pick a target; five bombs rain from the sky |
| Halo Strike | 1 per team | Pick a target; three consecrated bombs drop in a line and blast a wide halo (OP) |
| Major Munch | 1 per team | Mark a target; the Grubheli flies over and Major Munch drops one Grenade on the mark, then flies off |
| Teleport | 2 per team | Warp your worm to a chosen spot |
| Bouncer Bug | 1 per team | Walks by itself until it finds a worm or is detonated |
| Feral Grubs | 1 per team | Releases three charging grubs one after another — each explodes on the first grub (friend or foe) or wall it meets, with Dynamite-strength force (75) |
| Grub of Lies | 1 per team | Sprints in the direction you face, steps over gentle terrain but detonates dead-on into walls, carving a passage; up to six bursts (32 damage each), then vanishes; collects crates on contact |
| Blaze Uppercut | Unlimited | Melee punch with heavy knockback that carves through terrain |
| Invulnerable | 2 per team | Shields the active worm in a bubble for the rest of the turn — immune to damage, fall damage and poison, but NOT drowning or knockback |
| Mine | 1 per team | Solid object; arms after 2 s; proximity trigger; chain-reacts |
| Halo Grenade | 1 per team | 3 s fuse; colossal blast with a white flash and choir tone |
| Cluster Bomb | 1 per team | Splits mid-air into five scattering bomblets (weak 10 HP core + 30 HP shrapnel each, matching classic artillery) |
| Uzi | 2 per team | Six-shot burst with spread; instant hitscan |
| Blowtorch | 1 per team | Instantly cuts a short tunnel through terrain (and anyone in it) |
| Homing Missile | 1 per team | Tap the map to mark a spot, then charge it like a bazooka and fire — it locks on and homes in, crashing into anything in the way |
| Bunker Buster | 1 per team | Drills into the ground with three stacked blasts — great against dug-in worms |
| Seeker Round | 1 per team | Mark a target, then charge it like a bazooka — the round spirals a path to the mark and erupts with a 100 HP blast |
| Mango Bomb | 1 per team | 3 s fuse; erupts into five mangoes that burst in sequence (10 HP core + 30 HP minis each) |
| Comet Fist | 1 per team | Bounces wildly with huge knockback; press FIRE to detonate it (or after six bounces) |
| Burrow Bomb | 2 per team | Tunnels in a dead-straight line along its firing direction; explodes the moment it finishes digging and pokes out of the rock, on a worm, after 5 s, or at the water line |
| Lightning | 2 per team | Pick a target; five bolts crash down and strike anything in their path |
| Flying Saucer | 1 per team | Board it with FIRE for the turn — fuel-limited flight with stronger jets that even works underwater ( to lift, walk pad to steer); FIRE again to land — you glide down and take no fall damage (arcade artillery style) |
| Minigun | 1 per team | A rapid 16-shot spray of instant hitscan bullets with spread |
| Kamikaze | 2 per team | Your worm launches a suicidal charge — aim the direction first and it drills a dead-straight tunnel that way (point it up to dig diagonally); it detonates on the first worm it meets, at a map border, at the water, or after ~2 s — the kamikaze worm never survives |
| 1.5x Damage | 2 per team | Multiplies all damage you deal (and your explosion knockback) by 1.5 for the rest of the turn — stacks with nothing else, doesn't end your turn (arcade artillery style) |
| Napalm Strike | 1 per team | Charged lob that bursts into burning ground — the fire keeps damaging anything standing in it |
| Dynamite Bundle | 1 per team | One bundle, three sticks: it pops open and the dynamite blows one after another |
| Carpet Bombing | 1 per team | Pick a target; five bouncing bombs cascade across the area, each blowing several times |
| Nuke | 1 per team | The big one — a shaped triple blast that leaves a smoking mushroom cloud |
| Homing Hornet | 1 per team | Pick a target and release it — the hornet flies straight through terrain and detonates on arrival (water stops it) |
| Stinkbug | 1 per team | Release it, then press FIRE to spray tall poisoned gas (wind carries it) — worms in the cloud are poisoned; FIRE again to detonate. It happily picks up crates on the way |
| Parachute | 2 per team | Leap and drift down under a canopy — steer left/right, slow the fall with ▲ or dive with ▼, and land without fall damage; the turn continues, so pick a weapon and fire after landing |
| Prod | 3 per team | Harmless poke that shoves a worm sideways and slightly up — perfect for nudging one into water or a mine |
| Suicide Bomber | 2 per team | Sacrifices your worm with a 30 HP blast and a lingering poison cloud, like the classic suicide bomber; no retreat |
| Skip | Unlimited | Ends your turn immediately — the enemy calls you a coward |
| Shield | 2 per team | Raises a bubble that absorbs the next hit you take (damage, fall damage, poison) — shatters on impact |
| Earthquake | 1 per team | Shakes the ground — damages every enemy worm standing on solid ground (no crater) |
| Vampire | 2 per team | Melee strike that drains 35 HP from a nearby enemy and heals you by the same amount |
| Sticky Bomb | 2 per team | Lobbed bomb that sticks on first contact and detonates after 3.5 s |
| Rubber Grenade | 2 per team | Bouncy grenade with near-perfect restitution — ricochets wildly before blowing (4 s fuse, countdown shown) |
| Girder | 2 per team | Places a solid 80×8 wooden platform where you are aiming, lifted clear of the ground — worms standing in the way are never trapped inside it |
| Granite Grub | 1 per team | Tap the map to drop a granite grub from the sky — it smashes down to the waterline, carving one clean straight shaft, hammering every worm in the column, shaking nearby worms loose and setting off crates and barrels on the way (your own team is spared) |
| Crate Vacuum | 2 per team | Pulls every live supply crate toward your worm — great for denying the enemy |
| Splitter | 2 per team | Grenade that bursts in mid-air into two scattering bomblets |
| Mortar | 2 per team | High-arcing shell with a 55 HP blast and heavy bounce |
| Frost Bomb | 2 per team | Freezes every worm in the blast on impact |
| Drone Strike | 1 per team | Mark a spot, then launch a drone that flies there and detonates |
| Grapple Hook | 2 per team | Hook a surface up to 300 px away and swing your worm onto it |
| Freeze Ray | 2 per team | Fast beam projectile that chills whatever it touches |
| Meteor Swarm | 1 per team | Mark the sky — five meteors rain down in sequence |
| Portal Gun | 2 per team | Mark a landing spot to blink your worm across the map |
| Black Hole | 1 per team | Mark a spot — it drags projectiles and crates in before collapsing |
| Laser Cannon | 2 per team | Instant hitscan beam that tunnels terrain and hits every worm along the line |
| Seismic Charge | 1 per team | Mark the ground — the charge drills straight down, cratering all the way to the waterline |
| Phoenix | 1 per team | Firebird that rebirths twice from its own blast, each arc flying lower |
| Tesla Coil | 2 per team | Deployed coil that stands still for 6 s and arcs lightning at nearby foes |
| Acid Spray | 2 per team | Melee spray that poisons worms it touches (+2 poison) |
| Time Bomb | 2 per team | Placed at your feet with a long 10 s fuse and an 80 HP blast |
| Magnet Mine | 2 per team | Mark a spot — the floating mine attracts projectile toward it |
| Grub Elder | 1 per team | Walks with her umbrella and detonates near the enemy (75) — or press FIRE to blow her up early |
| Battle Axe | 2 per team | Melee swing that halves the victim's remaining HP, artillery style |
| Sniper Rifle | 1 per team | Tap a spot — an instant precise shot (60) punches a hole in terrain or worm |
| Ballgun | 1 per team | Sprays a stream of bouncing paint balls (8 each) for ~2 s |
| Flamethrower | 1 per team | A 2 s cone of fire that scorches anything in front of you and leaves burning ground |
| Cake | 1 per team | birthday cake — a fast walker (75) you detonate by pressing FIRE again |
| Piano Strike | 1 per team | A grand piano falls from the sky and bounces up to 3 times, 80 per smash |
| Watermelon | 1 per team | Throw it; on detonation five juicy slices (35 each) spray the area |
| Molotov | 2 per team | Shatters on impact for 25 and leaves a pool of burning ground |
| Balance Beam | 1 per team | Evens out every living worm's HP across all teams |
| Grub Sheep | 1 per team | Charged lobbed sheep (75) — press FIRE to detonate mid-flight or on the 8 s fuse |
| Rampage Buggy | 1 per team | A weaponized buggy charges in your facing direction, ramming enemies (25 contact) and exploding up to 3 times (45 each) |
| Tidal Wave | 1 per team | Mark a spot — a wave of five bombs rolls in with a huge splash blast |
| Field Medic | 2 per team | Patch up the active worm for +45 HP (does not end your turn) |
| Shield Wall | 2 per team | Raise a solid 52×60 metal wall in front of you — blocks shots and blasts |
| Ninja Rope | 2 per team | Aim and swing — flings your worm toward any surface within range |
| Sentry Grub | 1 per team | Deploys a turret that shoots the nearest visible enemy every ~1 s for 12 s (12 damage) |
| Baguette Blast | 2 per team | A charged baguette rocket (55) that bounces before blowing |
| Confetti Cannon | 2 per team | Party popper — harmless coloured confetti burst, great for celebrations |
| Mirror Shield | 2 per team | Reflects the next explosion that would hit you back at its shooter (one use) |
| Mega Drill | 1 per team | A drilling rocket that tunnels through terrain toward your aim point, hurting worms it reaches |
| Swapper | 1 per team | Mark an enemy grub — swap places with it instantly |

Crates can refill **any weapon that has limited ammo in the active scheme** (the scheme editor decides which weapons that is), grant 35 HP / cure poison, or (utility crates) patch +15 HP plus a random ammo refill.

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

`make check` extracts the inline game script and runs `node --check` on it, then
verifies the "About N KB" line in this README matches the whole game (index.html + style.css + js/).

## Tech

Zero dependencies, vanilla JavaScript and Canvas 2D. Since v3.0.0 the game is split mechanically from the old single file: `index.html` (shell + DOM), `style.css`, and eleven ordered classic scripts in `js/` (qrcode, core, audio, world, replay, worms, weapons, control, render, input, boot) that share one global scope exactly as the single script did — serve the folder (or use `make serve`), because a browser cannot load sibling scripts from a lone copied HTML file. Terrain is generated from layered sine noise and rasterized into a pixel mask that powers collision, walking, and cratering. A pannable, zoomable, clamped camera follows the action across maps up to 3600×800, including the optional floating-islands mode. Sound effects are synthesized at runtime with Web Audio. Weather, particles, confetti, taunts, and meteors are all procedural, and the UI uses native system fonts — no downloads. Setup QR codes use the embedded MIT-licensed `qrcode-generator` 1.4.4 encoder. About 407 KB in total.

## History

Grub Blasters was created by Mark44928 and launched in October 2026 as a single-file, dependency-free HTML5 take on the turn-based artillery formula. The game (v3.0.0+) is `index.html` + `style.css` + `js/*.js` with zero dependencies, runs in any modern browser, and is published to GitHub Pages at https://mark44928.github.io/GrubBlastersHTML/ under the MIT License.

The project grew through a series of tagged releases:
- **v0.1–v0.2** — early experimental builds; v1.0 committed Oct 17. From legacy/ folder on source code.
- **v1.0.0** — Initial release: local hot-seat, wind-blown destructible terrain, 13 weapons (including the Feral Grub herd), an aim guide, sudden death, and procedural Web-Audio SFX.
- **v1.0.1** — Solid hitboxes on throwable weapons, optional Gemini AI (API key), left/right weapon navigation.
- **v1.0.2** — Full customization suite (gravity, sudden-death timing, retreat time, jetpack fuel, team colors), straight kamikaze/burrow digging.
- **v1.0.3** — Aimable kamikaze, burrow exit explosions, jump/backflip + footstep SFX, "Real Time" sky theme.
- **v2.0.0 — The Exploding Feature Update** — Smooth granite-grub shafts, uncapped artillery-style HP, installable PWA (inline manifest) and native Add-to-Home-Screen/share.
- **v2.0.1** — Aim guide for every charged ballistic weapon, per-weapon launch speeds.
- **v2.0.2 — Fidelity Update** — classic artillery damage sweep (grenade 50, halo 100, cluster 20×5, mango 75…) and unified lob-throw physics.
- **v2.0.3** — Bug sweep: mine double-detonation, barrel kill credit, saucer landing safety, charge ownership, AI aim solver, girder placement, AI stall on empty ammo, legacy turn-time migration.
- **v2.5.0 — The Evergreen Update** — A new Medium graphics tier between High and Low, and the Everforest interface theme.
- **v2.6.0 — The Heavy Artillery Update** — Ten new weapons (Grub Elder, Battle Axe, Sniper Rifle, Ballgun, Flamethrower, Cake, Piano Strike, Watermelon, Molotov, Balance Beam) with original behaviors, and team hats.
- **v2.6.1 — The Heavy Artillery Update (fixes)** — Fixed a frame error ("p is not defined") where the new-weapon projectile art was accidentally placed inside the crate renderer, crashing every frame a non-health crate was drawn; the new projectile art now lives in `drawProj` and renders properly. New-weapon glow pass (high/medium graphics), richer vector art for all ten new weapons, battle-axe slash burst and Balance Beam flash, sniper muzzle flash, and watermelon slices.
- **v2.6.2 — Tip fix** — The bottom hint bar no longer shows a stale timed toast over weapon setup; weapon selection clears the toast, manual-detonate prompts (Comet Fist, Bouncer Bug, Stinkbug) take precedence, and Comet Fist shows its own hold-FIRE/detonate hint while armed.
- **v2.6.3 — Tip fix (correct)** — The manual-detonate hint now names the actual weapon: Grub Elder and Cake no longer say "☄ detonate the Comet Fist!" — every manual-detonate weapon shows its own prompt (Stinkbug / Grub Elder / Cake / Comet Fist).
- **v2.6.4 — Hat clearance** — Worm name/HP tag moved up so the team hats are no longer half-covered by it.
- **v2.6.5 — Hat seating** — Team hats now rest directly on a worm's head (no gap).
- **v2.6.6 — Grubsong ’26** — New weapon **🚁 Major Munch**: mark a target, FIRE, and the Grubheli flies over the mark — Major Munch drops one crew Grenade on the spot and rides off; one per team per match. The main menu is rebuilt with the Grubsong ’26 hero banner and a scrolling anthem marquee; the menu theme is an original, anthemic E-minor instrumental, and a new **Story** modal (book button) tells the lore of the Grub crew and their own Major Munch. Dedicated to every grub that made it back. Also in v2.6.6: **Major Munch** — Grub Blasters’ own original mascot (three inches of grub, one tooth, rocket backpack), hand-drawn in SVG for the menu hero, and filling the marquee.
- **v2.7.0 — Grub of Lies** — New weapon **🐃 Grub of Lies**: a riff on the classic charging-buffalo super weapon — runs in the direction your grub faces, climbs gentle bumps but digs through steep terrain, and detonates up to six cave-in bursts (32 damage each) before vanishing. It chews through walls, damages anything in its path, and collects crates it runs over. Normal scheme gives one per team; Pro Mode leaves it out.
- **v2.6.8 — After-Action Report** — The game-over screen now shows an all-time record for the team configuration (e.g. 2 teams × 3 worms — wins per team, draws and matches played), persisted on the device under one localStorage key and shown alongside the existing Score/Kills/Damage line; the record survives corrupt or tampered storage untouched. Each match also names an **MVP** team (damage + 80×kills; higher remaining HP breaks ties), and a **Rematch** button restarts a fresh match with the same settings and mode.
- **v3.0.0 — The Split (MegaGrub layout)** — The 412 KB single file is mechanically split into `index.html` (~45 KB shell), `style.css`, and `js/{qrcode,core,audio,world,replay,worms,weapons,control,render,input,boot}.js` — ordered classic scripts sharing one global scope, code lines unchanged. Also fixes the records modal, which sat after `</script>` and hid its buttons from the load-time wiring. `make check` now syntax-checks every file plus the concatenation, and `tests/test_split.mjs` guards load order and DOM-before-script. Service worker precaches the full shell (cache name bumped with each shipped change; see sw.js).
- **v3.0.0 — MegaGrub (Mega Ultra Overhaul)** — 12 new weapons (85 total), Mega 3600×800 map, minimap with tap-to-jump + live match stats, gamepad controls, adaptive graphics auto-quality, per-match modifiers (Double Crates, Storm Front, Low Gravity, Glass Grubs, Bounty, Medic Field), career records screen, Storm/Candy sky + Lava/Candy/Moon terrain + Storm weather, utility crates, 44px touch targets, zoom-friendly viewport, and auto-pause on tab hide.
- **v3.5.0 — Speedy Grub** — deep performance pass with no gameplay changes: visible-region cropping for background and terrain blits, cached water gradient and reduced wave trig, memoized gradients (projectiles, crates, graves, invulnerability shields), row-span terrain mask carving for craters/tunnels, half-rate minimap and gamepad polling, and HUD DOM writes gated on actual changes. Service worker cache bumped to `grubblasters-v15`.
- **v2.7.1 — Match clock** — the after-action report adds turns played, shots fired and elapsed match time, so a close match can be compared by pace as well as by score.

## 🛠 More from Mark44928

Tiny tools from the same family:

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

If Grub Blasters brightened your day, a star on GitHub helps more players find it.

---

<div align="center">
<img width="100%" src="https://api.star-history.com/svg?repos=Mark44928/GrubBlastersHTML&amp;type=Date" alt="Star history" />
</div>

---

**More projects:** [Mark44928's hub](https://mark44928.github.io/Mark44928/) — a family of mostly small tools for Termux, Linux, and the terminal; a few TUIs lean on Textual or FTXUI.

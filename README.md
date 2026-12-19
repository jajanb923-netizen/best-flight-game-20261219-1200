# Ember Tide Post — archipelago airmail flight game

[![make.fun](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/jajanb923-netizen/best-flight-game-20261219-1200/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/jajanb923-netizen/best-flight-game-20261219-1200/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

Entry for the make.fun bounty: https://make.fun/bounty/best-flight-game-20261219-1200

Fly a mail seaplane through a golden-hour volcanic archipelago: **8 sorties**
(dawn mail run, harbour parcel drops, Saltspire slalom, a storm-front
divert-or-push call, night beacon chain, low-fuel ferry, Cinder rescue and the
Ember Grand Tour), **3 airframes**, ring gates with beacon pillars, parcel
drops on harbour beacons, crosswind and squall gusts, fuel burn, per-part
damage, stall buffet, flaps and gear, PAPI graded landings, a lit six-gauge
cockpit with MFD moving map, chase and cockpit cameras, procedural engine /
wind / chime audio, medals, refits and a persistent career log.

## Play

Serve `game/` with any static server and open `index.html` in desktop Chrome —
no network, no build step, no dependencies.

- ENTER fly · ↑↓ choose sortie · 1–3 airframe
- W/S throttle · A/D or ←/→ bank · ↑/↓ pitch · mouse steers
- SPACE drop parcel · F flaps · G gear · SHIFT boost
- C cockpit/chase · P pause · R restart · M mute · ESC hangar

## Layout

- `game/src/world-archipelago.js` — islands, runways, ring course, props
- `game/src/flight-model.js` — throttle/stall/wind/fuel/damage/landing judge
- `game/src/missions-sorties.js` — sorties, airframes, refits, medals, career
- `game/src/render-sky-terrain.js` — sky, ocean, terrain, rings, weather
- `game/src/render-aircraft-cockpit.js` — the seaplane and lit instrument panel
- `game/src/hud-instruments.js` — ALT/SPD/HDG HUD, horizon, menus, score card
- `game/src/input-controls.js`, `game/src/audio-procedural.js`
- `main.ts` hands `game/` + `screenshots/` in and writes the dossier.

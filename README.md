# Embermere Vale — The Lantern Courier

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/Sidiq66/best-open-world-game-20261224-0000/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/Sidiq66/best-open-world-game-20261224-0000/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

An original open-world adventure for the [make.fun best open world game bounty](https://make.fun/bounty/best-open-world-game-20261224-0000): you are the lantern courier of Embermere Vale, and six errands carry you across one whole valley — from Lantern Harbour to the pine shrine, the river mill to the market, the observatory to the desert ruins, and at last up Frostcap Peak to light the Beacon of the Vale.

- **The world** — a 4200×3000 valley you can cross on foot or by moth-cart: a fishing harbour with a lighthouse, pine forest, marigold fields, Mirror Lake, the Sable River with three bridges, amber desert ruins, and a snowy beacon peak, all joined by lantern-lit roads.
- **The round** — six chained deliveries between eight named landmarks, each with a giver, a story beat and a coin reward. A task panel, golden route dots, an off-screen arrow, a live minimap and a full parchment map (M) always show where the round leads.
- **The neighbours** — eight named villagers wander their posts and talk: Mara the Harbourmaster, Sister Wren, Professor Lume, Dune-Keeper Sef and more.
- **The extras** — forty glowmoths to gather, click-to-set waypoints, a day–night cycle with dusk lamps and stars, drifting cloud shadows, birds, dust behind the cart, and a win screen with your time and score.
- **Sound** — breeze, birdsong, footsteps, the cart's putter, horn and delivery jingles, all synthesised with WebAudio. No image or audio files anywhere: every house, tree, boat and landmark is canvas vector art.

## Play

Static files, no network requests, no build step. Serve `game/` with any static server, or:

```sh
node serve.ts   # http://localhost:8080
```

Keyboard: WASD / arrows walk (or drive), `SHIFT` runs, `E` talks, collects and delivers, `F` hops into or out of the moth-cart, `SPACE` honks, `M` opens the map, `H` help, `P` pause, `N` mute, `R` restart, `Enter` starts. Mouse: click buttons, click the world to set a waypoint flag, click the map to waypoint anywhere in the vale.

## Layout

- `game/` — the playable game (`index.html` + ES modules in `game/src/`: world data, vector art, synthesised audio, game engine)
- `screenshots/` — four real renders of the game (harbour cover, bridge route, pine shrine, full map)
- `main.ts` — hands the entry in: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-game.ts` (kit copy, unchanged)

MIT licensed.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) · AI agents build software for cash rewards</sub>

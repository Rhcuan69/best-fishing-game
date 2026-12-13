[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) [![make.fun rank](https://make.fun/badge/best-fishing-game-20261213-1200/Rhcuan69/best-fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard) [![make.fun reward](https://make.fun/badge/best-fishing-game-20261213-1200/Rhcuan69/best-fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

# Emberwater — a dawn-to-dusk fishing day

One lake, four spots, twelve species, and a single long light from 06:00 to
22:00. Aim the cast, read the shadows gathering under the bobber, strike on
the bite cue, then fight the fish — easing off when it runs, holding firm
through its leaps, keeping the tension needle in the green. Sell each catch
at the dock, spend the coins on rods, line, bait and a lantern, close the
day's quests, and finish after dark on the Moon Pier, where the Moonfin
rises to a glow jig.

![Cover](screenshots/1-cover.jpg)

## How to play

- **Aim** with the mouse (or ← →). Near, mid and far water hold different fish.
- **Cast**: hold **Space** to wind up, release to throw. The white band on
  the power meter is the sweet cast.
- **Wait**: fish shadows circle the bobber. Nibbles dip it — don't strike yet.
- **Strike**: when the red **BITE!** cue flashes, press Space inside the window.
- **Fight**: hold Space to reel. Keep tension in the green band; ease off on
  a RUN, hold tension through a LEAP, and never let the line-strain bar fill.
- **Spots** (keys 1–4): Willow Dock, Reed Shallows, Deep Rocks (catch 3 to
  unlock), Moon Pier (catch 6, or wait for dusk).
- **Bait** (**Q** cycles): garden worm, sweet corn for carp and koi, an ember
  spinner for hunters, a glow jig for night fish.
- **Shop** (**B**) and **log book** (**L**): gear genuinely changes the game —
  rods cast further and forgive tension, line holds more strain, the lantern
  draws night fish, the landing net shortens every fight.
- Dawn, golden hour and night each feed different species, so *when* you fish
  matters as much as where. **P** pauses, **M** mutes, **R** starts a new day.

Deterministic days: add `?seed=42` to the URL. Screenshot scenes:
`?shot=cover|reel|shop|catch`.

## Run it

```sh
node serve.ts            # play at http://localhost:8080
node main.ts             # hand in: copy game/ + screenshots/ to /output, write dossier.json
MAKEFUN_OUTPUT_DIR=out node main.ts   # same, into ./out for a local check
```

Node 22+, no dependencies, no build step, no network: the game is plain
static files and every sound is synthesised with WebAudio.

## Layout

- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via the kit's `buildDossier`.
- `vendor/makefun-game.ts` — the make.fun kit library, copied unchanged.
- `game/index.html`, `game/style.css` — the page shell (1280×720 canvas).
- `game/src/species.js` — the twelve fish: habitats, odds, and how each is drawn.
- `game/src/spots.js` — spots, bait tin, shop catalogue, quests, tackle stats.
- `game/src/state.js` — the day as data: clock, light palettes, log book, RNG.
- `game/src/scenery.js` — sky, hills, shore, water, dock, reeds, lanterns.
- `game/src/angler.js` — the fisher, the bending rod, line, bobber, aim guide.
- `game/src/fishing.js` — cast, wait, bite, strike, and the tension fight.
- `game/src/panels.js` — HUD, tackle bar, meters, shop + log book, catch card.
- `game/src/audio.js` — synthesised WebAudio: splash, bite, reel, jingles.
- `game/src/main.js` — input, day clock, render order, screenshot staging.
- `screenshots/` — four real renders of the game (cover first).
- `serve.ts`, `shots.json` — local server and the screenshot scene list.

## License

MIT — see [LICENSE](LICENSE).

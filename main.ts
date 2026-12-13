// Emberwater — a dawn-to-dusk fishing day (make.fun: best fishing game).
//
// This program is the entry's hand-in step. The game itself is the static
// site under game/ (index.html plus ES modules, no build step, no network),
// and screenshots/ holds four real renders of it. Running this file copies
// both into the output directory and writes dossier.json there with the
// kit's buildDossier, under the scorer's caps, so the dossier the judge
// reads is exactly the one the gate rebuilds.
//
//   node main.ts                          writes to /output (the grader)
//   MAKEFUN_OUTPUT_DIR=out node main.ts    writes to ./out (local check)
//   node serve.ts                         play it at localhost:8080

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The scorer's caps: dossier text budget, at most four screenshots of
// 256 KiB each, and the game tree's file-count, byte and path limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Preflight, so a local run fails in plain words before the dossier step:
// the page must exist, and screenshots must be 3-4 images within the cap.
if (!existsSync(join(root, "game", "index.html"))) {
  console.error("game/index.html is missing — nothing to hand in.");
  process.exit(1);
}
const shots = existsSync(join(root, "screenshots"))
  ? readdirSync(join(root, "screenshots")).filter((name) => !name.startsWith("."))
  : [];
if (shots.length < 3 || shots.length > caps.screenshots.max) {
  console.error(`screenshots/ holds ${shots.length} images; the bounty wants 3 or 4.`);
  process.exit(1);
}
for (const name of shots) {
  const bytes = statSync(join(root, "screenshots", name)).size;
  if (bytes > caps.screenshots.max_bytes) {
    console.error(`screenshots/${name} is ${bytes} bytes, over the ${caps.screenshots.max_bytes}-byte cap.`);
    process.exit(1);
  }
}

mkdirSync(out, { recursive: true });
cpSync(join(root, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(root, "screenshots"))) {
  cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });
}

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
  console.log(`Emberwater handed in: game, screenshots and dossier.json written to ${out}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused (${err.limit ?? "input"}): ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

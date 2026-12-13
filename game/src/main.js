// main.js — Emberwater's conductor: boots the canvas, routes keyboard and
// mouse, advances the day clock, draws the scene in painter's order
// (sky, shore, water, fish, dock, angler, line, interface), handles shop
// and spot actions, and stages the deterministic ?shot= scenes that the
// screenshots are taken from. The fishing rules live in fishing.js.

import { W, H, SURFACE_Y, DAY_END, createState, lightAt, say, banner } from "./state.js";
import { SPECIES, speciesById, drawFish } from "./species.js";
import { SPOTS, BAITS, GEAR, spotById } from "./spots.js";
import { drawSky, drawHillsAndShore, drawWater, drawSpotDressing, drawDock } from "./scenery.js";
import { drawAngler, rodPose, drawLine, drawBobber, drawAimGuide } from "./angler.js";
import {
  beginCharge, releaseCast, strike, updateFishing, drawParticles, splash, ripple,
} from "./fishing.js";
import {
  buttons, beginFrame, drawHud, drawBottomBar, drawSpotCard, drawMessage,
  drawBanner, drawPowerMeter, drawTensionMeter, drawBiteCue, drawLogSnippet,
  drawShopAndLog, drawLogOverlay, drawCatchCard, drawHelp, drawTitle, drawSummary,
} from "./panels.js";
import { ensureAudio, toggleMute, sfx } from "./audio.js";

const canvas = document.getElementById("lake");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 7) || 7;
let state = createState(seed);
let spaceHeld = false;
let mouseHeld = false;
let framesRendered = 0;
let birdTimer = 4;

if (params.get("shot")) stageShot(params.get("shot"));
// A read-only window for smoke tests and curious anglers in the console.
Object.defineProperty(window, "__emberwater", { get: () => state });

function held() { return spaceHeld || mouseHeld; }

function startDay() {
  state.mode = "idle";
  ensureAudio();
  say(state, "Aim with the mouse, hold SPACE to cast. Dawn fish are rising!", 4);
}

function restartDay() {
  const shot = state.shot;
  state = createState(seed + Math.floor(Math.random() * 1000));
  state.shot = shot;
  state.mode = "idle";
  say(state, "A new dawn on Emberwater. The log book is blank again.", 3.6);
}

function setSpot(id) {
  const spot = spotById(id);
  if (!spot.unlock(state)) {
    sfx.denied();
    say(state, `${spot.name}: ${spot.lockText.toLowerCase()}.`, 3);
    return;
  }
  if (state.mode !== "idle" && state.mode !== "title") {
    say(state, "Finish this cast before moving spots.", 2.4);
    return;
  }
  if (state.spotId !== id) {
    state.spotId = id;
    state.minutes += 10;
    sfx.step();
    say(state, `${spot.name} — ${spot.blurb}`, 3.4);
  }
}

function cycleBait() {
  const owned = BAITS.filter((b) => state.ownedBaits.has(b.id));
  const i = owned.findIndex((b) => b.id === state.baitId);
  const next = owned[(i + 1) % owned.length];
  state.baitId = next.id;
  sfx.plip();
  say(state, `On the hook: ${next.name}. ${next.blurb}`, 3);
}

function buyBait(id) {
  const bait = BAITS.find((b) => b.id === id);
  if (state.ownedBaits.has(id)) {
    state.baitId = id;
    sfx.plip();
    say(state, `${bait.name} on the hook.`, 2.4);
    return;
  }
  if (state.coins < bait.price) {
    sfx.denied();
    say(state, `The ${bait.name} costs ${bait.price} coins — sell a few more fish first.`, 3);
    return;
  }
  state.coins -= bait.price;
  state.ownedBaits.add(id);
  state.baitId = id;
  sfx.buy();
  banner(state, "NEW BAIT", `${bait.name} joins the tin.`, 2.2);
}

function buyGear(id) {
  const gear = GEAR.find((g) => g.id === id);
  if (state.coins < gear.price) {
    sfx.denied();
    say(state, `The ${gear.name} costs ${gear.price} coins. The lake will provide.`, 3);
    return;
  }
  state.coins -= gear.price;
  if (gear.kind === "rod") state.rodTier = gear.tier;
  if (gear.kind === "line") state.lineTier = gear.tier;
  if (gear.kind === "lantern") state.hasLantern = true;
  if (gear.kind === "net") state.hasNet = true;
  sfx.buy();
  banner(state, "NEW GEAR", `${gear.name} — ${gear.blurb}`, 2.6);
}

function handleAction(action) {
  if (!action) return;
  ensureAudio();
  switch (action.type) {
    case "start": startDay(); break;
    case "restart": restartDay(); break;
    case "spot": setSpot(action.id); break;
    case "bait": cycleBait(); break;
    case "overlay":
      state.overlay = state.overlay === action.id ? null : action.id;
      sfx.plip();
      break;
    case "buyBait": buyBait(action.id); break;
    case "buyGear": buyGear(action.id); break;
    case "dismissCatch":
      state.mode = "idle";
      say(state, "The water settles. Aim, hold SPACE, and cast again.", 3);
      break;
  }
}

function pressAction() {
  ensureAudio();
  if (state.overlay) return;
  if (state.mode === "title") return startDay();
  if (state.mode === "summary") return;
  if (state.mode === "caught") return handleAction({ type: "dismissCatch" });
  if (state.mode === "idle") return beginCharge(state);
  if (state.mode === "waiting" || state.mode === "bite") return strike(state);
}

function releaseAction() {
  if (state.mode === "charging") releaseCast(state, rodPose(state));
}

window.addEventListener("keydown", (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (event.code === "Space") {
    event.preventDefault();
    spaceHeld = true;
    pressAction();
  } else if (key >= "1" && key <= "4") {
    setSpot(SPOTS[Number(key) - 1].id);
  } else if (key === "q") cycleBait();
  else if (key === "b") handleAction({ type: "overlay", id: "shop" });
  else if (key === "l") handleAction({ type: "overlay", id: "log" });
  else if (key === "h") handleAction({ type: "overlay", id: "help" });
  else if (key === "escape") state.overlay = null;
  else if (key === "p") {
    state.paused = !state.paused;
    say(state, state.paused ? "Paused. The lake waits with you." : "Back to it.", 2);
  } else if (key === "m") {
    ensureAudio();
    say(state, toggleMute() ? "Sound off." : "Sound on.", 1.8);
  } else if (key === "r" && state.mode !== "title") restartDay();
  else if (event.key === "ArrowLeft") state.aimX = Math.max(430, state.aimX - 36);
  else if (event.key === "ArrowRight") state.aimX = Math.min(1210, state.aimX + 36);
});
window.addEventListener("keyup", (event) => {
  if (event.code === "Space") {
    spaceHeld = false;
    releaseAction();
  }
});

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}
canvas.addEventListener("mousemove", (event) => {
  const p = canvasPoint(event);
  if (p.y < H - 60) state.aimX = Math.max(430, Math.min(1210, p.x));
});
canvas.addEventListener("mousedown", (event) => {
  const p = canvasPoint(event);
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      handleAction(b.action());
      return;
    }
  }
  mouseHeld = true;
  pressAction();
});
window.addEventListener("mouseup", () => {
  if (mouseHeld) {
    mouseHeld = false;
    releaseAction();
  }
});

function update(dt) {
  state.time += dt;
  state.reelingHeld = held() && state.mode === "reeling";
  if (state.shot) return;               // staged scenes hold their pose
  if (state.paused || state.overlay) return;
  if (state.mode === "title" || state.mode === "summary") return;
  state.minutes += dt * 0.55;           // a game minute every ~1.8 seconds
  if (state.minutes >= DAY_END) {
    state.minutes = DAY_END;
    state.mode = "summary";
    state.hook = null;
    state.bobber = null;
    sfx.quest();
    return;
  }
  birdTimer -= dt;
  const phase = lightAt(state.minutes).phase;
  if (birdTimer <= 0) {
    birdTimer = 5 + state.rng() * 9;
    if (phase === "dawn" || phase === "day") sfx.bird();
  }
  updateFishing(state, dt, held());
}

function fishLength(kg) {
  return Math.min(250, 108 + kg * 26);
}

function drawAmbientFish() {
  // Background silhouettes so the cutaway water always feels inhabited.
  const swimmers = [
    { species: SPECIES[3], y: SURFACE_Y + 84, speed: 26, len: 96, off: 0 },
    { species: SPECIES[4], y: SURFACE_Y + 150, speed: -18, len: 132, off: 520 },
    { species: SPECIES[1], y: SURFACE_Y + 116, speed: 34, len: 74, off: 900 },
  ];
  for (const s of swimmers) {
    const span = 980;
    let x = 330 + ((s.off + state.time * s.speed) % span + span) % span;
    const dir = s.speed >= 0 ? 1 : -1;
    drawFish(ctx, s.species, x, s.y + Math.sin(state.time * 1.4 + s.off) * 8,
      s.len, dir, 0.12, state.time * 6 + s.off, true);
  }
}

function render() {
  beginFrame();
  const light = lightAt(state.minutes);
  drawSky(ctx, state, light);
  drawHillsAndShore(ctx, state, light);
  drawWater(ctx, state, light);
  drawAmbientFish();
  for (const sh of state.shadows) {
    drawFish(ctx, sh.species, sh.x, sh.y, sh.len, sh.dir, 0.15, sh.phase, true);
  }

  const hook = state.hook;
  const hookInWater = hook && hook.fishY > SURFACE_Y - 6;
  if (hookInWater) {
    drawFish(ctx, hook.species, hook.fishX, hook.fishY, fishLength(hook.kg),
      hook.fishDir, Math.min(1, hook.tension / 90), state.time * 11, false);
  }
  drawSpotDressing(ctx, state, light);
  drawDock(ctx, state, light);
  const pose = drawAngler(ctx, state);

  if (state.mode === "idle" || state.mode === "charging") drawAimGuide(ctx, state, pose);

  if (state.leap) {
    // Staged cover moment: a trout clear of the water on a tight line.
    const leap = state.leap;
    ctx.save();
    ctx.translate(leap.x, leap.y);
    ctx.rotate(leap.rot);
    drawFish(ctx, leap.species, 0, 0, leap.len, -1, 0.7, state.time * 9, false);
    ctx.restore();
    drawLine(ctx, pose, leap.x - leap.len * 0.42, leap.y - 18, 74);
  } else if (hook) {
    if (!hookInWater) {
      ctx.save();
      ctx.translate(hook.fishX, hook.fishY);
      ctx.rotate(hook.fishDir === 1 ? -0.5 : 0.45);
      drawFish(ctx, hook.species, 0, 0, fishLength(hook.kg), hook.fishDir,
        0.8, state.time * 13, false);
      ctx.restore();
    }
    const mouthX = hook.fishX + hook.fishDir * fishLength(hook.kg) * 0.42;
    drawLine(ctx, pose, mouthX, hook.fishY - 4, hook.tension);
  } else if (state.bobber) {
    const bob = state.bobber;
    const dip = state.pending ? state.pending.dip : 0;
    drawLine(ctx, pose, bob.x, bob.y + dip - 14, state.mode === "bite" ? 58 : 12);
    if (bob.landed || state.mode === "casting") {
      drawBobber(ctx, bob.x, bob.y, dip, state.baitId === "glow");
    }
  }

  drawParticles(ctx, state);
  drawHud(ctx, state, light);
  if (state.mode !== "title" && state.mode !== "summary") drawSpotCard(ctx, state);
  if (state.showLogSnippet) {
    const pos = state.logSnippetPos || { x: 918, y: 72, w: 346, rows: 4 };
    drawLogSnippet(ctx, state, pos.x, pos.y, pos.w, pos.rows);
  }
  drawBottomBar(ctx, state);
  if (state.mode === "charging") drawPowerMeter(ctx, state);
  if (state.mode === "reeling") drawTensionMeter(ctx, state);
  if (state.mode === "bite" && state.bobber) {
    drawBiteCue(ctx, state, state.bobber.x, state.bobber.y);
  }
  drawMessage(ctx, state);
  drawBanner(ctx, state);
  if (state.paused && !state.overlay) {
    ctx.fillStyle = "rgba(6,18,28,0.45)";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#ffe9c4";
    ctx.font = "bold 52px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("PAUSED", W / 2, H / 2);
  }
  if (state.mode === "title") drawTitle(ctx, state);
  if (state.mode === "caught") drawCatchCard(ctx, state);
  if (state.mode === "summary") drawSummary(ctx, state);
  if (state.overlay === "shop") drawShopAndLog(ctx, state);
  if (state.overlay === "log") drawLogOverlay(ctx, state);
  if (state.overlay === "help") drawHelp(ctx, state);

  framesRendered += 1;
  if (state.shot && framesRendered >= 3) window.__shotReady = true;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- deterministic screenshot staging (?shot=cover|reel|shop|catch) ----
// Each scene is a real game state, posed: same renderer, same panels,
// with the clock and log set so the frame tells the day's story.
function seedLog(entries) {
  state.log = entries;
  state.caught = entries.length;
  state.earned = entries.reduce((sum, e) => sum + e.coins, 0);
  state.speciesSeen = new Set(entries.map((e) => e.name));
  state.heaviest = Math.max(...entries.map((e) => e.kg));
  state.bestStars = Math.max(...entries.map((e) => e.stars));
  state.questsDone = new Set();
  if (state.caught >= 3) state.questsDone.add("first3");
  if (state.bestStars >= 3) state.questsDone.add("rare1");
  if (state.earned >= 500) state.questsDone.add("rich");
  if (state.heaviest >= 4) state.questsDone.add("heavy");
}

function stageShot(name) {
  state.shot = name;
  state.mode = "idle";
  if (name === "cover") {
    state.minutes = 398;                       // first light
    seedLog([
      { name: "Sunperch", kg: 0.7, coins: 18, rarity: "common", stars: 1, time: "06:31", spot: "dock" },
      { name: "Amber Carp", kg: 3.4, coins: 62, rarity: "uncommon", stars: 2, time: "06:24", spot: "dock" },
      { name: "Reedling", kg: 0.4, coins: 12, rarity: "common", stars: 1, time: "06:18", spot: "reeds" },
      { name: "Sunperch", kg: 0.5, coins: 15, rarity: "common", stars: 1, time: "06:12", spot: "dock" },
    ]);
    state.coins = 412;
    state.showLogSnippet = true;
    state.leap = { species: speciesById("crimson"), x: 792, y: 294, len: 220, rot: 0.52 };
    state.mode = "reeling";
    state.reelingHeld = true;
    splash(state, 806, SURFACE_Y + 4, 42, 1.35);
    ripple(state, 806, SURFACE_Y + 6, 96);
    ripple(state, 806, SURFACE_Y + 6, 58);
    say(state, "It leaps! Keep the tension in the green!", 99);
  } else if (name === "reel") {
    state.minutes = 1042;                      // golden hour
    state.spotId = "rocks";
    state.baitId = "spinner";
    state.ownedBaits = new Set(["worm", "corn", "spinner"]);
    state.rodTier = 2;
    seedLog([
      { name: "Amber Carp", kg: 4.1, coins: 71, rarity: "uncommon", stars: 2, time: "16:48", spot: "reeds" },
      { name: "Silverdart", kg: 0.9, coins: 44, rarity: "uncommon", stars: 2, time: "15:57", spot: "dock" },
      { name: "Ember Pike", kg: 2.8, coins: 128, rarity: "rare", stars: 3, time: "14:36", spot: "reeds" },
      { name: "Sunperch", kg: 0.6, coins: 16, rarity: "common", stars: 1, time: "13:52", spot: "dock" },
      { name: "Mudcat", kg: 2.2, coins: 34, rarity: "common", stars: 1, time: "12:41", spot: "dock" },
    ]);
    state.coins = 386;
    state.mode = "reeling";
    state.reelingHeld = true;
    state.hook = {
      species: speciesById("stonebass"), kg: 3.1, coins: 118, stars: 3,
      distance: 9.6, startDistance: 13.5, tension: 68, strain: 34, strainLimit: 100,
      phase: "run", phaseT: 1, fishX: 924, fishY: SURFACE_Y + 54, fishDir: 1,
      jumpT: 0, tiredness: 1, clickT: 0,
    };
    splash(state, 908, SURFACE_Y + 4, 26, 1.1);
    ripple(state, 908, SURFACE_Y + 6, 84);
  } else if (name === "shop") {
    state.minutes = 1158;                      // dusk
    state.spotId = "reeds";
    state.ownedBaits = new Set(["worm", "corn", "spinner"]);
    state.baitId = "spinner";
    state.rodTier = 2;
    seedLog([
      { name: "Golden Koi", kg: 2.4, coins: 224, rarity: "epic", stars: 4, time: "18:47", spot: "reeds" },
      { name: "Ember Pike", kg: 3.2, coins: 141, rarity: "rare", stars: 3, time: "17:58", spot: "reeds" },
      { name: "Amber Carp", kg: 4.6, coins: 78, rarity: "uncommon", stars: 2, time: "16:39", spot: "reeds" },
      { name: "Silverdart", kg: 0.8, coins: 41, rarity: "uncommon", stars: 2, time: "15:44", spot: "dock" },
      { name: "Stonebass", kg: 2.6, coins: 104, rarity: "rare", stars: 3, time: "14:58", spot: "rocks" },
      { name: "Sunperch", kg: 0.7, coins: 18, rarity: "common", stars: 1, time: "13:37", spot: "dock" },
      { name: "Mudcat", kg: 1.9, coins: 30, rarity: "common", stars: 1, time: "12:26", spot: "dock" },
      { name: "Reedling", kg: 0.4, coins: 12, rarity: "common", stars: 1, time: "11:48", spot: "reeds" },
    ]);
    state.coins = 386;
    state.overlay = "shop";
  } else if (name === "catch") {
    state.minutes = 1268;                      // full night
    state.spotId = "pier";
    state.ownedBaits = new Set(["worm", "corn", "spinner", "glow"]);
    state.baitId = "glow";
    state.rodTier = 2;
    state.lineTier = 2;
    state.hasLantern = true;
    seedLog([
      { name: "Moonfin", kg: 2.31, coins: 268, rarity: "epic", stars: 4, time: "21:08", spot: "pier" },
      { name: "Glass Eel", kg: 1.2, coins: 128, rarity: "rare", stars: 3, time: "20:41", spot: "pier" },
      { name: "Golden Koi", kg: 2.4, coins: 224, rarity: "epic", stars: 4, time: "18:47", spot: "reeds" },
      { name: "Ember Pike", kg: 3.2, coins: 141, rarity: "rare", stars: 3, time: "17:58", spot: "reeds" },
      { name: "Amber Carp", kg: 4.6, coins: 78, rarity: "uncommon", stars: 2, time: "16:39", spot: "reeds" },
    ]);
    state.coins = 654;
    state.mode = "caught";
    state.lastCatch = {
      species: speciesById("moonfin"), kg: 2.31, coins: 268, stars: 4, time: "21:08",
    };
    state.showLogSnippet = true;
    state.logSnippetPos = { x: 952, y: 446, w: 314, rows: 3 };
  }
}

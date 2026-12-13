// fishing.js — the act itself: winding up and throwing the cast, the bobber
// settling, shadows gathering, nibbles, the bite window, the strike, and
// the fight — tension, runs, leaps, strain, and the moment the fish lands
// or the line gives. Rendering lives elsewhere; this file only moves the
// world and says what happened.

import { SURFACE_Y, FLOOR_Y, lightAt, recordCatch, say, banner } from "./state.js";
import { pickSpecies, rollWeight, coinValue, RARITY } from "./species.js";
import { spotById, tackleStats, QUESTS } from "./spots.js";
import { sfx } from "./audio.js";

export function castZone(x) {
  if (x < 640) return "near";
  if (x < 940) return "mid";
  return "far";
}

export function beginCharge(state) {
  if (state.mode !== "idle") return;
  state.mode = "charging";
  state.power = 0;
  state.powerDir = 1;
}

export function releaseCast(state, pose) {
  if (state.mode !== "charging") return;
  const stats = tackleStats(state);
  // Power maps onto the water; the aim point biases where it lands, so a
  // gentle cast to far water falls short and a full cast overshoots near.
  const reach = 360 + (state.power / 100) * 780 * stats.castPower;
  const targetX = Math.min(1210, Math.max(420, (reach + state.aimX) / 2 + (state.power - 62) * 1.6));
  state.bobber = {
    x: pose.tipX, y: pose.tipY,
    sx: pose.tipX, sy: pose.tipY,
    tx: targetX, ty: SURFACE_Y + 4,
    t: 0, dur: 0.85 + state.power / 260, landed: false,
  };
  state.mode = "casting";
  state.casts += 1;
  state.minutes += 6;
  sfx.cast();
}

function landBobber(state) {
  const bob = state.bobber;
  bob.landed = true;
  bob.x = bob.tx;
  bob.y = bob.ty;
  const zone = castZone(bob.x);
  const light = lightAt(state.minutes);
  const species = pickSpecies(state.rng, state.spotId, light.phase, state.baitId, zone);
  const stats = tackleStats(state);
  let wait = 3.2 + state.rng() * 4.6;
  if (species.baits.includes(state.baitId)) wait *= 0.72;
  if (species.spots.includes(state.spotId)) wait *= 0.85;
  if (light.phase === "night") wait /= stats.nightBonus;
  state.pending = {
    species, zone, wait, waited: 0,
    nibbleAt: wait * (0.38 + state.rng() * 0.2),
    nibbled: false, dip: 0,
  };
  state.shadows = [];
  state.mode = "waiting";
  splash(state, bob.x, SURFACE_Y + 4, 16, 0.8);
  ripple(state, bob.x, SURFACE_Y + 6, 46);
  sfx.splash(false);
  say(state, zone === "far" ? "A long cast into deep water…" :
    zone === "near" ? "A gentle cast, close in…" : "The bobber settles. Now we wait…", 2.4);
}

export function strike(state) {
  if (state.mode === "waiting") {
    // Struck at a nibble: the shadow bolts and the swim is empty.
    state.mode = "idle";
    state.bobber = null;
    state.pending = null;
    state.shadows = [];
    state.lost += 1;
    sfx.escape();
    say(state, "Too soon! That was only a nibble — the fish bolted.", 3);
    return;
  }
  if (state.mode !== "bite" || !state.pending) return;
  const species = state.pending.species;
  const kg = rollWeight(state.rng, species);
  const stats = tackleStats(state);
  const startDistance = Math.max(4, (state.bobber.x - 330) / 52);
  state.hook = {
    species, kg, coins: coinValue(species, kg), stars: RARITY[species.rarity].stars,
    distance: startDistance, startDistance,
    tension: 46, strain: 0, strainLimit: stats.strainLimit,
    phase: "calm", phaseT: 1.6 + state.rng() * 1.6,
    fishX: state.bobber.x, fishY: SURFACE_Y + 90, fishDir: -1,
    jumpT: 0, tiredness: 0, clickT: 0,
  };
  state.pending = null;
  state.shadows = [];
  state.mode = "reeling";
  state.bites += 1;
  splash(state, state.bobber.x, SURFACE_Y + 4, 30, 1.2);
  ripple(state, state.bobber.x, SURFACE_Y + 6, 80);
  sfx.hook();
  sfx.splash(true);
  banner(state, "HOOKED!", `Something ${species.fight > 0.75 ? "strong" : "lively"} is on the line…`, 1.7);
}

function landFish(state) {
  const hook = state.hook;
  recordCatch(state, hook.species, hook.kg, hook.coins, hook.stars);
  state.minutes += 14;
  splash(state, 372, SURFACE_Y + 4, 36, 1.3);
  ripple(state, 372, SURFACE_Y + 6, 90);
  sfx.catchFish(hook.stars);
  state.hook = null;
  state.bobber = null;
  state.mode = "caught";
  checkQuests(state);
}

function loseFish(state, reason) {
  const hook = state.hook;
  state.lost += 1;
  if (reason === "snap") {
    sfx.snap();
    banner(state, "LINE SNAPPED!", `The ${hook.species.name} keeps the lure and the story.`, 2.6);
  } else {
    sfx.escape();
    banner(state, "IT SHOOK FREE", `The ${hook.species.name} slips the hook at the last moment.`, 2.6);
  }
  splash(state, hook.fishX, SURFACE_Y + 4, 28, 1.1);
  state.hook = null;
  state.bobber = null;
  state.mode = "idle";
  state.minutes += 8;
}

export function checkQuests(state) {
  for (const quest of QUESTS) {
    if (!state.questsDone.has(quest.id) && quest.done(state)) {
      state.questsDone.add(quest.id);
      state.coins += quest.reward;
      sfx.quest();
      banner(state, "QUEST DONE", `${quest.name} — +${quest.reward} coins`, 2.8);
    }
  }
}

export function updateFishing(state, dt, held) {
  updateParticles(state, dt);
  if (state.mode === "charging") {
    state.power += state.powerDir * dt * 88;
    if (state.power >= 100) { state.power = 100; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
    return;
  }
  if (state.mode === "casting" && state.bobber) {
    const bob = state.bobber;
    bob.t += dt / bob.dur;
    const t = Math.min(1, bob.t);
    bob.x = bob.sx + (bob.tx - bob.sx) * t;
    bob.y = bob.sy + (bob.ty - bob.sy) * t - Math.sin(t * Math.PI) * 190;
    if (bob.t >= 1) landBobber(state);
    return;
  }
  if (state.mode === "waiting" && state.pending) {
    updateWaiting(state, dt);
    return;
  }
  if (state.mode === "bite" && state.pending) {
    state.pending.biteLeft -= dt;
    state.pending.dip = 13 + Math.sin(state.time * 22) * 3;
    if (state.pending.biteLeft <= 0) {
      state.mode = "idle";
      state.bobber = null;
      state.pending = null;
      state.shadows = [];
      state.lost += 1;
      sfx.escape();
      say(state, "It took the bait and left. Strike faster on the cue!", 3.2);
    }
    return;
  }
  if (state.mode === "reeling" && state.hook) {
    updateFight(state, dt, held);
  }
}

function updateWaiting(state, dt) {
  const p = state.pending;
  const bob = state.bobber;
  p.waited += dt;
  p.dip *= Math.pow(0.02, dt);
  // Curious shadows slide in from the deep and circle the bobber; the one
  // that will bite is drawn from the pending species' own silhouette.
  if (state.shadows.length < 4 && state.rng() < dt * 0.9) {
    const fromRight = state.rng() > 0.35;
    state.shadows.push({
      x: fromRight ? 1260 : 360,
      y: SURFACE_Y + 70 + state.rng() * 120,
      dir: fromRight ? -1 : 1,
      speed: 46 + state.rng() * 40,
      len: 74 + state.rng() * 66,
      phase: state.rng() * 6.28,
      species: p.species,
      orbit: 60 + state.rng() * 130,
    });
  }
  for (const sh of state.shadows) {
    sh.phase += dt * 6;
    const targetX = bob.x + Math.sin(state.time * 0.55 + sh.phase) * sh.orbit;
    const dx = targetX - sh.x;
    sh.dir = dx >= 0 ? 1 : -1;
    sh.x += Math.sign(dx) * Math.min(Math.abs(dx), sh.speed * dt);
    sh.y += Math.sin(state.time * 1.3 + sh.phase) * 14 * dt;
    sh.y = Math.max(SURFACE_Y + 42, Math.min(FLOOR_Y - 36, sh.y));
  }
  if (!p.nibbled && p.waited >= p.nibbleAt) {
    p.nibbled = true;
    p.dip = 8;
    ripple(state, bob.x, SURFACE_Y + 6, 34);
    sfx.nibble();
    say(state, "A nibble… wait for the real bite.", 1.9);
  }
  if (p.waited >= p.wait) {
    state.mode = "bite";
    p.biteLeft = p.species.fight > 0.8 ? 0.85 : 1.1;
    p.dip = 14;
    splash(state, bob.x, SURFACE_Y + 4, 22, 1);
    ripple(state, bob.x, SURFACE_Y + 6, 62);
    sfx.bite();
  }
}

function updateFight(state, dt, held) {
  const hook = state.hook;
  const stats = tackleStats(state);
  const fight = hook.species.fight;
  hook.phaseT -= dt;
  if (hook.phaseT <= 0) {
    // The fish chooses: run, leap, tire, or settle — heavier, rarer fish
    // run more and tire slower. Reading the choice is the game.
    const roll = state.rng();
    if (hook.tiredness > 2.6 && roll < 0.55) {
      hook.phase = "tired";
      hook.phaseT = 1.8 + state.rng() * 1.2;
    } else if (roll < 0.34 + fight * 0.3) {
      hook.phase = "run";
      hook.phaseT = 1.1 + state.rng() * 1.1;
      sfx.strain();
    } else if (roll < 0.52 + fight * 0.22) {
      hook.phase = "jump";
      hook.phaseT = 0.95;
      hook.jumpT = 0;
      splash(state, hook.fishX, SURFACE_Y + 4, 24, 1.05);
      sfx.splash(true);
    } else {
      hook.phase = "calm";
      hook.phaseT = 1.8 + state.rng() * 1.8;
    }
    hook.tiredness += 0.55;
  }

  const running = hook.phase === "run";
  const jumping = hook.phase === "jump";
  if (held) {
    const inGreen = hook.tension >= 22 && hook.tension <= 78;
    const gain = (running ? 0.25 : hook.phase === "tired" ? 2.3 : 1.55) * (inGreen ? 1 : 0.55);
    hook.distance -= gain * dt;
    hook.tension += (running ? 58 : jumping ? 40 : 30) * (0.6 + fight * 0.7) * stats.tensionRate * dt;
    hook.clickT -= dt;
    if (hook.clickT <= 0) {
      hook.clickT = 0.09;
      sfx.reelClick(hook.tension / 100);
    }
  } else {
    hook.tension -= 40 * dt;
    if (running) hook.distance += (0.9 + fight * 0.9) * dt;
    else if (hook.phase !== "tired") hook.distance += 0.16 * dt;
  }
  hook.tension = Math.max(0, Math.min(108, hook.tension));

  if (hook.tension > 85) hook.strain += (hook.tension - 85) * 2.6 * dt;
  if (jumping && hook.tension < 24) hook.strain += 26 * dt;   // slack line, shaking head
  if (hook.tension >= 22 && hook.tension <= 80) {
    hook.strain = Math.max(0, hook.strain - 3.2 * dt);          // good handling heals a little
  }

  // Where the fish is drawn: distance becomes x, the spot sets its depth,
  // a leap arcs it clear of the surface with spray at both ends.
  const spot = spotById(state.spotId);
  hook.fishX = Math.min(1190, 352 + hook.distance * 52);
  const depthY = SURFACE_Y + 58 + spot.depth * 118 + Math.sin(state.time * 2.1) * 12;
  if (jumping) {
    hook.jumpT += dt / 0.95;
    const t = Math.min(1, hook.jumpT);
    hook.fishY = SURFACE_Y + 26 - Math.sin(t * Math.PI) * 132;
    if (t > 0.92 && !hook.splashedDown) {
      hook.splashedDown = true;
      splash(state, hook.fishX, SURFACE_Y + 4, 30, 1.2);
      ripple(state, hook.fishX, SURFACE_Y + 6, 76);
      sfx.splash(true);
    }
  } else {
    hook.splashedDown = false;
    hook.fishY += (depthY - hook.fishY) * Math.min(1, dt * 3.4);
  }
  hook.fishDir = running ? 1 : -1;

  if (hook.strain >= hook.strainLimit) return loseFish(state, "snap");
  if (hook.distance > hook.startDistance + 9) return loseFish(state, "spool");
  if (hook.distance <= stats.landAt) return landFish(state);
}

export function splash(state, x, y, count, power = 1) {
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (state.rng() - 0.5) * 1.7;
    const sp = (90 + state.rng() * 230) * power;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 0.5 + state.rng() * 0.55,
      age: 0,
      r: 1.8 + state.rng() * 3.2,
      colour: state.rng() > 0.3 ? "rgba(220,245,255,0.92)" : "rgba(160,220,245,0.9)",
      gravity: 620,
    });
  }
}

export function ripple(state, x, y, maxR) {
  state.ripples.push({ x, y, r: 6, maxR, age: 0, life: 1.5 });
}

export function sparkleBurst(state, x, y, colour = "#ffe98a") {
  for (let i = 0; i < 22; i++) {
    const a = state.rng() * Math.PI * 2;
    const sp = 40 + state.rng() * 130;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      life: 0.7 + state.rng() * 0.6, age: 0,
      r: 2 + state.rng() * 2.6, colour, gravity: -60,
    });
  }
}

function updateParticles(state, dt) {
  for (const p of state.particles) {
    p.age += dt;
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  state.particles = state.particles.filter((p) => p.age < p.life);
  for (const r of state.ripples) {
    r.age += dt;
    r.r += (r.maxR - r.r) * dt * 2.6;
  }
  state.ripples = state.ripples.filter((r) => r.age < r.life);
}

export function drawParticles(ctx, state) {
  for (const r of state.ripples) {
    ctx.globalAlpha = 0.55 * (1 - r.age / r.life);
    ctx.strokeStyle = "#eaf7ff";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.colour;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

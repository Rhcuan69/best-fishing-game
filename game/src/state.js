// state.js — one day on Emberwater as data: the clock, the light, the
// angler's purse and log book, and the seeded random source that makes
// ?seed= days repeatable. No drawing and no input live here.

export const W = 1280;
export const H = 720;
export const SURFACE_Y = 432;   // where sky hands over to water
export const FLOOR_Y = 664;     // lakebed, above the control bar
export const DAY_START = 360;   // 06:00
export const DAY_END = 1320;    // 22:00, lanterns out

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The day in six lights. Each palette paints sky top/horizon, sun, far
// hills, near shore and the water column; the renderer lerps between them
// so dawn melts into morning instead of cutting.
export const LIGHTS = [
  { at: 360, phase: "dawn", label: "Dawn",
    skyTop: "#3d5a80", skyMid: "#e88ca0", skyLow: "#ffd9a0", sun: "#fff3c4", sunY: 392,
    hills: "#4a6b7a", shore: "#2e4a3f", waterTop: "#e8a87c", waterDeep: "#1d4a5e", glow: 0.9 },
  { at: 480, phase: "day", label: "Morning",
    skyTop: "#4a90c4", skyMid: "#9fd3e8", skyLow: "#e8f6ff", sun: "#fffbe8", sunY: 210,
    hills: "#6b9a8a", shore: "#3a6b4f", waterTop: "#7fc4c9", waterDeep: "#1d5a6e", glow: 0.45 },
  { at: 780, phase: "day", label: "Midday",
    skyTop: "#2f7fc4", skyMid: "#8fd0f0", skyLow: "#eafaff", sun: "#ffffff", sunY: 120,
    hills: "#5f9a7d", shore: "#2f6247", waterTop: "#6fc7c4", waterDeep: "#175a70", glow: 0.35 },
  { at: 1020, phase: "golden", label: "Golden hour",
    skyTop: "#5a6bb0", skyMid: "#f2a65a", skyLow: "#ffe3ae", sun: "#ffdf8e", sunY: 356,
    hills: "#5a5f7a", shore: "#33473c", waterTop: "#f2b880", waterDeep: "#234a5e", glow: 1 },
  { at: 1140, phase: "dusk", label: "Dusk",
    skyTop: "#2e2a5e", skyMid: "#b04a6b", skyLow: "#ff9e6b", sun: "#ffb37a", sunY: 420,
    hills: "#3a3a5e", shore: "#22332e", waterTop: "#c97a6b", waterDeep: "#16324a", glow: 0.8 },
  { at: 1230, phase: "night", label: "Night",
    skyTop: "#0a1430", skyMid: "#1a2a52", skyLow: "#2e4470", sun: "#e8efff", sunY: 150,
    hills: "#16223c", shore: "#101f1c", waterTop: "#2e5a7a", waterDeep: "#0a2438", glow: 0.25 },
  { at: 1320, phase: "night", label: "Night",
    skyTop: "#070f28", skyMid: "#14224a", skyLow: "#24365e", sun: "#e8efff", sunY: 110,
    hills: "#111c33", shore: "#0d1a17", waterTop: "#274e6e", waterDeep: "#081e30", glow: 0.2 },
];

export function lightAt(minutes) {
  let i = 0;
  while (i < LIGHTS.length - 2 && minutes >= LIGHTS[i + 1].at) i++;
  const a = LIGHTS[i];
  const b = LIGHTS[i + 1];
  const t = Math.min(1, Math.max(0, (minutes - a.at) / (b.at - a.at)));
  const mix = (ca, cb) => mixColour(ca, cb, t);
  return {
    phase: t < 0.5 ? a.phase : b.phase,
    label: t < 0.5 ? a.label : b.label,
    skyTop: mix(a.skyTop, b.skyTop), skyMid: mix(a.skyMid, b.skyMid),
    skyLow: mix(a.skyLow, b.skyLow), sun: mix(a.sun, b.sun),
    sunY: a.sunY + (b.sunY - a.sunY) * t,
    hills: mix(a.hills, b.hills), shore: mix(a.shore, b.shore),
    waterTop: mix(a.waterTop, b.waterTop), waterDeep: mix(a.waterDeep, b.waterDeep),
    glow: a.glow + (b.glow - a.glow) * t,
    night: minutes >= 1200 ? Math.min(1, (minutes - 1200) / 60) : 0,
  };
}

export function mixColour(ca, cb, t) {
  const pa = [1, 3, 5].map((i) => parseInt(ca.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(cb.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

export function clockText(minutes) {
  const m = Math.floor(minutes);
  const hh = String(Math.floor(m / 60)).padStart(2, "0");
  const mm = String(m % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function createState(seed) {
  return {
    rng: mulberry32(seed),
    seed,
    minutes: DAY_START + 25,
    mode: "title",        // title | idle | charging | casting | waiting | bite | reeling | caught | summary
    overlay: null,        // null | shop | log | help
    paused: false,
    spotId: "dock",
    baitId: "worm",
    ownedBaits: new Set(["worm"]),
    rodTier: 1, lineTier: 1, hasLantern: false, hasNet: false,
    coins: 40,
    caught: 0, earned: 0, heaviest: 0, bestStars: 0, nightCaught: 0,
    speciesSeen: new Set(),
    log: [],              // {name, kg, coins, time, rarity, stars}
    questsDone: new Set(),
    aimX: 760,
    power: 0, powerDir: 1,
    bobber: null,         // {x, y, vx, vy, landed}
    hook: null,           // the fish on the line, while waiting/biting/reeling
    shadows: [],          // curious fish circling the bobber
    particles: [],
    ripples: [],
    message: "",
    messageUntil: 0,
    banner: null,         // {title, sub, until}
    lastCatch: null,
    shake: 0,
    time: 0,
    casts: 0, bites: 0, lost: 0,
    shot: null,
  };
}

export function say(state, text, seconds = 3.2) {
  state.message = text;
  state.messageUntil = state.time + seconds;
}

export function banner(state, title, sub, seconds = 2.6) {
  state.banner = { title, sub, until: state.time + seconds, born: state.time };
}

// Record a landed fish: log book, purse, records, and any quest it closes.
// Returns the list of quests completed by this catch.
export function recordCatch(state, species, kg, coins, stars) {
  state.caught += 1;
  state.earned += coins;
  state.coins += coins;
  state.heaviest = Math.max(state.heaviest, kg);
  state.bestStars = Math.max(state.bestStars, stars);
  state.speciesSeen.add(species.id);
  const phase = lightAt(state.minutes).phase;
  if (phase === "night") state.nightCaught += 1;
  state.log.unshift({
    name: species.name, kg, coins, rarity: species.rarity, stars,
    time: clockText(state.minutes), spot: state.spotId,
  });
  state.lastCatch = { species, kg, coins, stars, time: clockText(state.minutes) };
  return phase;
}

export function dayWorth(state) {
  return state.log.reduce((sum, entry) => sum + entry.coins, 0);
}

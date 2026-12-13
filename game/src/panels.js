// panels.js — everything the angler reads: the top HUD (clock, purse,
// catch count, the day's worth), the bottom tackle bar with its clickable
// spot and bait buttons, power and tension meters, the bite cue, and the
// overlay panels — title, tackle shop beside the log book, catch card,
// help, and the end-of-day summary. Buttons register themselves here each
// frame; main.js routes clicks to the topmost one.

import { W, H, DAY_START, DAY_END, clockText, dayWorth } from "./state.js";
import { SPOTS, BAITS, GEAR, QUESTS, spotById, baitById } from "./spots.js";
import { RARITY, drawFish } from "./species.js";
import { roundRect } from "./scenery.js";

export const buttons = [];
export function beginFrame() { buttons.length = 0; }

const INK = "#ffe9c4";
const PANEL = "rgba(10,32,44,0.88)";
const PANEL_EDGE = "rgba(255,217,160,0.55)";

export function panel(ctx, x, y, w, h, fill = PANEL) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 1.6;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
}

export function text(ctx, str, x, y, size = 18, colour = INK, align = "left", weight = "") {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Georgia, serif`.trim();
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

export function button(ctx, x, y, w, h, label, action, opts = {}) {
  const { active = false, disabled = false, size = 16, sub = null } = opts;
  ctx.fillStyle = disabled ? "rgba(70,84,94,0.55)"
    : active ? "rgba(255,177,92,0.92)" : "rgba(24,58,76,0.92)";
  roundRect(ctx, x, y, w, h, 9);
  ctx.fill();
  ctx.strokeStyle = active ? "#ffe9c4" : "rgba(255,217,160,0.45)";
  ctx.lineWidth = active ? 2.2 : 1.3;
  roundRect(ctx, x, y, w, h, 9);
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 - (sub ? 8 : 0), size,
    disabled ? "#9fb2bc" : active ? "#3a2410" : INK, "center", "bold");
  if (sub) text(ctx, sub, x + w / 2, y + h / 2 + 12, 12.5,
    disabled ? "#8296a2" : active ? "#6b4420" : "#bcd6de", "center");
  if (!disabled) buttons.push({ x, y, w, h, action });
}

export function drawHud(ctx, state, light) {
  ctx.fillStyle = "rgba(8,26,38,0.82)";
  ctx.fillRect(0, 0, W, 58);
  ctx.fillStyle = "rgba(255,217,160,0.5)";
  ctx.fillRect(0, 58, W, 2);
  text(ctx, "EMBERWATER", 22, 30, 27, "#ffd9a0", "left", "bold");
  text(ctx, "one day, one rod", 216, 32, 15, "#bcd6de", "left", "italic");

  // Clock with the day's arc beneath it.
  text(ctx, `${clockText(state.minutes)}`, 560, 24, 28, "#ffffff", "center", "bold");
  text(ctx, light.label, 640, 25, 17, "#ffd9a0", "left", "italic");
  const dayT = (state.minutes - DAY_START) / (DAY_END - DAY_START);
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  roundRect(ctx, 468, 44, 300, 7, 3.5);
  ctx.fill();
  const arc = ctx.createLinearGradient(468, 0, 768, 0);
  arc.addColorStop(0, "#ffb37a");
  arc.addColorStop(0.5, "#ffe98a");
  arc.addColorStop(1, "#8fa8ff");
  ctx.fillStyle = arc;
  roundRect(ctx, 468, 44, Math.max(7, 300 * dayT), 7, 3.5);
  ctx.fill();

  coinIcon(ctx, 838, 29);
  text(ctx, `${state.coins}`, 862, 30, 25, "#ffd166", "left", "bold");
  text(ctx, "coins", 862 + String(state.coins).length * 15 + 8, 33, 14, "#bcd6de");
  drawFishIcon(ctx, 1012, 29);
  text(ctx, `${state.caught} caught`, 1040, 30, 22, "#ffffff", "left", "bold");
  text(ctx, `day worth ${dayWorth(state)}`, 1258, 30, 17, "#8fe3a8", "right", "bold");
}

function coinIcon(ctx, x, y) {
  ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c98a2d";
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.stroke();
  text(ctx, "c", x, y + 1, 15, "#8a5a10", "center", "bold");
}

function drawFishIcon(ctx, x, y) {
  ctx.fillStyle = "#8fd0f0";
  ctx.beginPath();
  ctx.ellipse(x, y, 17, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 15, y);
  ctx.lineTo(x - 26, y - 9);
  ctx.lineTo(x - 26, y + 9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#0b2233";
  ctx.beginPath(); ctx.arc(x + 9, y - 2, 2.4, 0, Math.PI * 2); ctx.fill();
}

export function drawBottomBar(ctx, state) {
  ctx.fillStyle = "rgba(8,26,38,0.9)";
  ctx.fillRect(0, H - 56, W, 56);
  ctx.fillStyle = "rgba(255,217,160,0.5)";
  ctx.fillRect(0, H - 56, W, 2);
  let x = 14;
  for (const spot of SPOTS) {
    const open = spot.unlock(state);
    button(ctx, x, H - 48, 148, 40, `${spot.key} · ${spot.name}`,
      () => ({ type: "spot", id: spot.id }),
      { active: state.spotId === spot.id, disabled: !open, size: 15,
        sub: open ? null : spot.lockText });
    x += 156;
  }
  const bait = baitById(state.baitId);
  button(ctx, x + 4, H - 48, 168, 40, `Bait: ${bait.name}`,
    () => ({ type: "bait" }), { size: 15, sub: "Q to change" });
  x += 184;
  button(ctx, x, H - 48, 104, 40, "Shop  [B]", () => ({ type: "overlay", id: "shop" }), { size: 16 });
  button(ctx, x + 112, H - 48, 104, 40, "Log  [L]", () => ({ type: "overlay", id: "log" }), { size: 16 });
  button(ctx, x + 224, H - 48, 104, 40, "Help  [H]", () => ({ type: "overlay", id: "help" }), { size: 16 });
}

export function drawSpotCard(ctx, state) {
  const spot = spotById(state.spotId);
  const bait = baitById(state.baitId);
  panel(ctx, 16, 72, 318, 98);
  text(ctx, spot.name, 34, 94, 22, "#ffd9a0", "left", "bold");
  wrapText(ctx, spot.blurb, 34, 120, 286, 15.5, "#d8e8ee", 19);
  ctx.fillStyle = bait.colour;
  ctx.beginPath(); ctx.arc(40, 152, 6, 0, Math.PI * 2); ctx.fill();
  text(ctx, bait.name, 54, 153, 15.5, INK, "left", "bold");
  const quest = QUESTS.find((q) => !state.questsDone.has(q.id));
  if (quest) {
    panel(ctx, 16, 178, 318, 52, "rgba(10,32,44,0.72)");
    text(ctx, `Quest: ${quest.goal}`, 34, 196, 16.5, "#8fe3a8", "left", "bold");
    text(ctx, `${quest.name} · reward ${quest.reward} coins`, 34, 217, 14, "#bcd6de");
  }
}

export function drawMessage(ctx, state) {
  if (!state.message || state.time > state.messageUntil) return;
  ctx.font = "bold 21px Georgia, serif";
  const w = ctx.measureText(state.message).width + 52;
  panel(ctx, (W - w) / 2, 72, w, 46, "rgba(10,32,44,0.85)");
  text(ctx, state.message, W / 2, 96, 21, "#ffffff", "center", "bold");
}

export function drawBanner(ctx, state) {
  const b = state.banner;
  if (!b || state.time > b.until) return;
  const age = state.time - b.born;
  const scale = age < 0.18 ? 0.7 + (age / 0.18) * 0.3 : 1;
  ctx.save();
  ctx.translate(W / 2, 196);
  ctx.scale(scale, scale);
  ctx.font = "bold 54px Georgia, serif";
  const w = Math.max(ctx.measureText(b.title).width, 340) + 90;
  panel(ctx, -w / 2, -52, w, 104, "rgba(24,44,30,0.9)");
  text(ctx, b.title, 0, -14, 50, "#ffe98a", "center", "bold");
  text(ctx, b.sub, 0, 26, 20, "#d8f3dc", "center");
  ctx.restore();
}

export function drawPowerMeter(ctx, state) {
  const x = 300, y = 560, w = 34, h = 150;
  panel(ctx, x - 14, y - 44, w + 28, h + 66);
  text(ctx, "CAST", x + w / 2, y - 24, 16, "#ffd9a0", "center", "bold");
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  const fillH = (state.power / 100) * h;
  const grad = ctx.createLinearGradient(0, y + h, 0, y);
  grad.addColorStop(0, "#8fe3a8");
  grad.addColorStop(0.65, "#ffd166");
  grad.addColorStop(1, "#ff6b5e");
  ctx.fillStyle = grad;
  roundRect(ctx, x, y + h - fillH, w, fillH, 8);
  ctx.fill();
  // The sweet band: far enough for the deep zone, not into the reeds.
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.4;
  const sweetY = y + h - 0.78 * h;
  ctx.strokeRect(x - 4, sweetY - 9, w + 8, 18);
  text(ctx, `${Math.round(state.power)}%`, x + w / 2, y + h + 16, 17, "#ffffff", "center", "bold");
}

export function drawTensionMeter(ctx, state) {
  const hook = state.hook;
  if (!hook) return;
  const x = 372, y = 596, w = 560, h = 30;
  panel(ctx, x - 18, y - 58, w + 36, 118);
  text(ctx, hook.species.name, x, y - 36, 24, "#ffffff", "left", "bold");
  text(ctx, `${hook.distance.toFixed(1)} m to the dock`, x + w, y - 36, 19, "#ffd9a0", "right", "bold");
  // Zones: slack (grey), the green working band, danger (red).
  const zones = [[0, 22, "#5a6b75"], [22, 72, "#57b06a"], [72, 88, "#e8a13a"], [88, 100, "#d64541"]];
  for (const [from, to, colour] of zones) {
    ctx.fillStyle = colour;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(x + (from / 100) * w, y, ((to - from) / 100) * w, h);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = "rgba(255,233,196,0.7)";
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x, y, w, h);
  const needleX = x + (Math.min(100, hook.tension) / 100) * w;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(needleX, y - 10);
  ctx.lineTo(needleX - 8, y - 22);
  ctx.lineTo(needleX + 8, y - 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(needleX - 2, y - 4, 4, h + 8);
  text(ctx, "SLACK", x + 58, y + h / 2 + 1, 14, "#e8f2f6", "center", "bold");
  text(ctx, "REEL HERE — hold SPACE", x + w * 0.47, y + h / 2 + 1, 16, "#0e2e1a", "center", "bold");
  text(ctx, "SNAP!", x + w * 0.94, y + h / 2 + 1, 15, "#ffffff", "center", "bold");
  // Strain: how much punishment the line has left.
  const strainT = Math.min(1, hook.strain / hook.strainLimit);
  text(ctx, "line strain", x, y + h + 20, 14.5, "#bcd6de");
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  roundRect(ctx, x + 92, y + h + 13, 240, 11, 5);
  ctx.fill();
  ctx.fillStyle = strainT > 0.7 ? "#ff6b5e" : strainT > 0.4 ? "#ffb35c" : "#8fd0f0";
  roundRect(ctx, x + 92, y + h + 13, Math.max(4, 240 * strainT), 11, 5);
  ctx.fill();
  const mood = hook.phase === "run" ? "IT RUNS — ease off!" :
    hook.phase === "jump" ? "IT LEAPS — keep tension!" :
    hook.phase === "tired" ? "It tires — reel, reel!" : "Steady… read the fish";
  text(ctx, mood, x + w, y + h + 20, 17,
    hook.phase === "calm" ? "#d8e8ee" : "#ffe98a", "right", "bold");
}

export function drawBiteCue(ctx, state, x, y) {
  const pulse = 1 + Math.sin(state.time * 16) * 0.14;
  ctx.save();
  ctx.translate(x, y - 74);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = "#e63946";
  ctx.shadowColor = "rgba(230,57,70,0.8)";
  ctx.shadowBlur = 22;
  ctx.beginPath();
  ctx.arc(0, 0, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, "!", 0, 2, 40, "#ffffff", "center", "bold");
  ctx.restore();
  ctx.font = "bold 24px Georgia, serif";
  const label = "BITE! Press SPACE!";
  const w = ctx.measureText(label).width + 44;
  panel(ctx, x - w / 2, y - 132, w, 42, "rgba(120,20,28,0.92)");
  text(ctx, label, x, y - 110, 24, "#ffffff", "center", "bold");
}

export function drawLogSnippet(ctx, state, x, y, w, rows = 4) {
  const h = 54 + rows * 30;
  panel(ctx, x, y, w, h);
  text(ctx, "Catch log", x + 18, y + 26, 20, "#ffd9a0", "left", "bold");
  text(ctx, `worth ${dayWorth(state)}c`, x + w - 18, y + 26, 17, "#8fe3a8", "right", "bold");
  if (state.log.length === 0) {
    text(ctx, "No fish yet — the day is young.", x + 18, y + 62, 16, "#bcd6de");
    return h;
  }
  state.log.slice(0, rows).forEach((entry, i) => {
    const ry = y + 58 + i * 30;
    text(ctx, `${entry.time}  ${entry.name}`, x + 18, ry, 16.5, "#ffffff");
    text(ctx, `${entry.kg.toFixed(1)} kg · ${entry.coins}c`, x + w - 18, ry, 16.5,
      RARITY[entry.rarity].colour, "right", "bold");
  });
  return h;
}

export function drawShopAndLog(ctx, state) {
  shade(ctx);
  panel(ctx, 76, 74, 1128, 574);
  text(ctx, "Tackle Shop", 112, 112, 36, "#ffd9a0", "left", "bold");
  text(ctx, "Gear changes the cast, the fight and the night.", 112, 144, 17, "#bcd6de", "left", "italic");
  coinIcon(ctx, 700, 112);
  text(ctx, `${state.coins} coins`, 724, 113, 23, "#ffd166", "left", "bold");
  button(ctx, 1052, 92, 118, 38, "Close [B]", () => ({ type: "overlay", id: null }), { size: 16 });

  // Bait tin on the left, the log book on the right: what you can buy
  // beside what the day has already earned.
  text(ctx, "BAIT TIN", 112, 178, 16, "#8fd0f0", "left", "bold");
  let y = 194;
  for (const bait of BAITS) {
    const owned = state.ownedBaits.has(bait.id);
    shopRow(ctx, state, 112, y, 540, bait.name, bait.blurb,
      owned ? (state.baitId === bait.id ? "ON THE HOOK" : "Owned — use it") : `${bait.price}c`,
      owned ? state.baitId === bait.id : state.coins < bait.price,
      () => ({ type: "buyBait", id: bait.id }), bait.colour);
    y += 54;
  }
  drawLogBook(ctx, state, 688, 166, 480, 248);

  // Gear as a three-by-two grid of cards along the bottom.
  text(ctx, "GEAR", 112, 434, 16, "#8fd0f0", "left", "bold");
  GEAR.forEach((gear, i) => {
    const owned = gearOwned(state, gear);
    const next = gearIsNext(state, gear);
    const gx = 112 + (i % 3) * 364;
    const gy = 450 + Math.floor(i / 3) * 96;
    ctx.fillStyle = "rgba(255,255,255,0.055)";
    roundRect(ctx, gx, gy, 348, 86, 10);
    ctx.fill();
    text(ctx, gear.name, gx + 18, gy + 22, 18.5, "#ffffff", "left", "bold");
    wrapText(ctx, gear.blurb, gx + 18, gy + 46, 196, 13.5, "#bcd6de", 17);
    button(ctx, gx + 222, gy + 24, 112, 38,
      owned ? "OWNED" : next ? `${gear.price}c` : "locked",
      () => ({ type: "buyGear", id: gear.id }),
      { disabled: owned || !next || state.coins < gear.price, size: 15.5 });
  });
}

function gearOwned(state, gear) {
  if (gear.kind === "rod") return state.rodTier >= gear.tier;
  if (gear.kind === "line") return state.lineTier >= gear.tier;
  if (gear.kind === "lantern") return state.hasLantern;
  if (gear.kind === "net") return state.hasNet;
  return false;
}
function gearIsNext(state, gear) {
  if (gear.kind === "rod") return state.rodTier === gear.tier - 1;
  if (gear.kind === "line") return state.lineTier === gear.tier - 1;
  return true;
}

function shopRow(ctx, state, x, y, w, name, blurb, priceLabel, disabled, action, dot) {
  ctx.fillStyle = "rgba(255,255,255,0.055)";
  roundRect(ctx, x, y, w, 50, 10);
  ctx.fill();
  ctx.fillStyle = dot;
  ctx.beginPath(); ctx.arc(x + 22, y + 25, 8, 0, Math.PI * 2); ctx.fill();
  text(ctx, name, x + 42, y + 17, 18.5, "#ffffff", "left", "bold");
  text(ctx, blurb, x + 42, y + 37, 14, "#bcd6de");
  button(ctx, x + w - 158, y + 7, 146, 36, priceLabel, action,
    { disabled, size: 15.5 });
}

export function drawLogBook(ctx, state, x, y, w, h) {
  ctx.fillStyle = "rgba(255,243,214,0.07)";
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,217,160,0.4)";
  ctx.lineWidth = 1.4;
  roundRect(ctx, x, y, w, h, 12);
  ctx.stroke();
  text(ctx, "Log book", x + 20, y + 28, 24, "#ffd9a0", "left", "bold");
  text(ctx, `${state.caught} fish`, x + w - 20, y + 28, 18, "#ffffff", "right", "bold");
  let ry = y + 66;
  if (state.log.length === 0) {
    text(ctx, "Blank pages, full of promise.", x + 20, ry, 16, "#bcd6de", "left", "italic");
    ry += 34;
  }
  for (const entry of state.log.slice(0, Math.max(0, Math.floor((h - 124) / 31)))) {
    text(ctx, entry.time, x + 20, ry, 15, "#8fd0f0");
    text(ctx, entry.name, x + 78, ry, 16.5, "#ffffff", "left", "bold");
    text(ctx, "★".repeat(entry.stars), x + 78 + ctx.measureText(entry.name).width + 34, ry, 13,
      RARITY[entry.rarity].colour);
    text(ctx, `${entry.kg.toFixed(1)} kg`, x + w - 96, ry, 15.5, "#d8e8ee", "right");
    text(ctx, `${entry.coins}c`, x + w - 20, ry, 16.5, "#ffd166", "right", "bold");
    ry += 31;
  }
  ctx.strokeStyle = "rgba(255,217,160,0.45)";
  ctx.beginPath();
  ctx.moveTo(x + 20, y + h - 52);
  ctx.lineTo(x + w - 20, y + h - 52);
  ctx.stroke();
  text(ctx, "The day so far is worth", x + 20, y + h - 28, 17, "#d8e8ee");
  text(ctx, `${dayWorth(state)} coins`, x + w - 20, y + h - 28, 21, "#8fe3a8", "right", "bold");
}

export function drawLogOverlay(ctx, state) {
  shade(ctx);
  panel(ctx, 300, 84, 680, 552);
  text(ctx, "The day in the log book", 640, 126, 32, "#ffd9a0", "center", "bold");
  drawLogBook(ctx, state, 348, 158, 584, 412);
  button(ctx, 576, 588, 128, 36, "Close [L]", () => ({ type: "overlay", id: null }), { size: 16 });
}

export function drawCatchCard(ctx, state) {
  const c = state.lastCatch;
  if (!c) return;
  shade(ctx, 0.38);
  const x = 340, y = 108, w = 600, h = 452;
  panel(ctx, x, y, w, h, "rgba(12,38,52,0.94)");
  const rarity = RARITY[c.species.rarity];
  text(ctx, rarity.label.toUpperCase() + " CATCH", W / 2, y + 42, 21, rarity.colour, "center", "bold");
  text(ctx, c.species.name, W / 2, y + 84, 48, "#ffffff", "center", "bold");
  text(ctx, "★".repeat(c.stars) + "☆".repeat(5 - c.stars), W / 2, y + 122, 26, "#ffd166", "center");
  // The fish itself, big, still dripping.
  const bob = Math.sin(state.time * 2.2) * 5;
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = "#8fd0f0";
  ctx.beginPath();
  ctx.ellipse(W / 2, y + 252, 210, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawFish(ctx, c.species, W / 2, y + 222 + bob, 330, 1, 0.25, state.time * 7, false);
  for (let i = 0; i < 9; i++) {
    const dx = W / 2 - 150 + i * 38 + Math.sin(state.time * 3 + i * 2) * 4;
    const dy = y + 272 + ((state.time * 46 + i * 29) % 34);
    ctx.fillStyle = "rgba(180,230,255,0.85)";
    ctx.beginPath();
    ctx.ellipse(dx, dy, 3, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, `${c.kg.toFixed(2)} kg`, W / 2 - 150, y + 330, 30, "#ffffff", "center", "bold");
  text(ctx, "weight", W / 2 - 150, y + 358, 15, "#bcd6de", "center");
  coinIcon(ctx, W / 2 + 96, y + 330);
  text(ctx, `+${c.coins}`, W / 2 + 168, y + 330, 30, "#ffd166", "center", "bold");
  text(ctx, "sold at the dock", W / 2 + 150, y + 358, 15, "#bcd6de", "center");
  wrapText(ctx, c.species.note, W / 2, y + 392, 500, 17, "#d8e8ee", 22, "center");
  text(ctx, `Fish #${state.caught} of the day · ${c.time}`, W / 2, y + h - 24, 16, "#8fd0f0", "center", "bold");
  button(ctx, W / 2 - 110, y + h + 16, 220, 42, "Cast again  [Space]",
    () => ({ type: "dismissCatch" }), { size: 17 });
}

export function drawHelp(ctx, state) {
  shade(ctx);
  panel(ctx, 240, 76, 800, 568);
  text(ctx, "How to fish Emberwater", W / 2, 118, 34, "#ffd9a0", "center", "bold");
  const rows = [
    ["Aim", "Move the mouse (or ← →) — near, mid and far water hold different fish."],
    ["Cast", "Hold SPACE to wind up, release to throw. The white band is the sweet cast."],
    ["Wait", "Watch the shadows gather. Nibbles dip the bobber — do not strike yet."],
    ["Strike", "When the red BITE cue flashes, press SPACE inside the window."],
    ["Fight", "Hold SPACE to reel. Keep tension in the green: ease off on a RUN,"],
    ["", "hold firm through a LEAP, and never let the strain bar fill."],
    ["Spots", "Keys 1–4. Reeds for koi, deep rocks for bass, the pier after dark."],
    ["Bait", "Q cycles the tin. Corn for carp, spinner for hunters, glow at night."],
    ["Day", "06:00 to 22:00. Dawn, golden hour and night each feed different fish."],
    ["Shop", "B opens the tackle shop; L the log book. Sell fish, buy better gear."],
  ];
  let y = 164;
  for (const [key, line] of rows) {
    if (key) text(ctx, key, 300, y, 19, "#ffd166", "left", "bold");
    text(ctx, line, 408, y, 18, "#e8f2f6");
    y += 38;
  }
  text(ctx, "P pause · M mute · R restart the day", W / 2, y + 12, 17, "#bcd6de", "center", "italic");
  button(ctx, W / 2 - 64, 588, 128, 36, "Close [H]", () => ({ type: "overlay", id: null }), { size: 16 });
}

export function drawTitle(ctx, state) {
  shade(ctx, 0.3);
  text(ctx, "EMBERWATER", W / 2, 168, 92, "#fff3d6", "center", "bold");
  text(ctx, "a dawn-to-dusk fishing day", W / 2, 226, 30, "#ffd9a0", "center", "italic");
  panel(ctx, W / 2 - 330, 262, 660, 176, "rgba(10,32,44,0.82)");
  const lines = [
    "Four spots, twelve species, one long light.",
    "Read the water, time the strike, fight the fish —",
    "then sell the day at the tackle shop and fish the dark.",
  ];
  lines.forEach((line, i) => text(ctx, line, W / 2, 302 + i * 34, 21, "#e8f2f6", "center"));
  text(ctx, "Mouse aims · hold SPACE to cast · B shop · L log", W / 2, 412, 17, "#8fd0f0", "center", "bold");
  const pulse = 1 + Math.sin(state.time * 3.2) * 0.03;
  ctx.save();
  ctx.translate(W / 2, 496);
  ctx.scale(pulse, pulse);
  button(ctx, -150, -27, 300, 54, "Start fishing  [Space]", () => ({ type: "start" }), { size: 21 });
  ctx.restore();
}

export function drawSummary(ctx, state) {
  shade(ctx, 0.45);
  panel(ctx, 290, 76, 700, 568);
  text(ctx, "Lanterns out — the day is done", W / 2, 122, 34, "#ffd9a0", "center", "bold");
  const best = state.log.reduce((a, e) => (e.coins > (a?.coins ?? -1) ? e : a), null);
  const stats = [
    ["Fish caught", `${state.caught} of ${state.casts} casts`],
    ["Species in the log", `${state.speciesSeen.size} of 12`],
    ["Heaviest fish", state.heaviest ? `${state.heaviest.toFixed(2)} kg` : "—"],
    ["Best catch", best ? `${best.name} · ${best.coins}c` : "—"],
    ["Quests closed", `${state.questsDone.size} of ${QUESTS.length}`],
    ["Coins in purse", `${state.coins}`],
  ];
  let y = 176;
  for (const [label, value] of stats) {
    text(ctx, label, 380, y, 20, "#bcd6de");
    text(ctx, value, 900, y, 21, "#ffffff", "right", "bold");
    y += 40;
  }
  ctx.strokeStyle = "rgba(255,217,160,0.5)";
  ctx.beginPath(); ctx.moveTo(380, y + 2); ctx.lineTo(900, y + 2); ctx.stroke();
  text(ctx, "The day was worth", W / 2, y + 40, 22, "#d8e8ee", "center");
  text(ctx, `${dayWorth(state)} coins`, W / 2, y + 84, 46, "#8fe3a8", "center", "bold");
  const verdict = state.caught >= 10 ? "A day the dock will talk about all winter."
    : state.caught >= 6 ? "A fine day's fishing. The lake approves."
    : state.caught >= 3 ? "Supper, stories, and room to improve."
    : "The fish kept their secrets today. Tomorrow, then.";
  text(ctx, verdict, W / 2, y + 128, 19, "#ffd9a0", "center", "italic");
  button(ctx, W / 2 - 140, 576, 280, 46, "Fish a new day  [R]",
    () => ({ type: "restart" }), { size: 19 });
}

export function shade(ctx, alpha = 0.52) {
  ctx.fillStyle = `rgba(6,18,28,${alpha})`;
  ctx.fillRect(0, 0, W, H);
}

export function wrapText(ctx, str, x, y, maxW, size, colour, lineH, align = "left") {
  ctx.font = `${size}px Georgia, serif`;
  const words = str.split(" ");
  let line = "";
  let cy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxW && line) {
      text(ctx, line, x, cy, size, colour, align);
      line = word;
      cy += lineH;
    } else line = trial;
  }
  if (line) text(ctx, line, x, cy, size, colour, align);
  return cy;
}

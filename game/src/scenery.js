// scenery.js — painting Emberwater itself: sky and sun/moon, layered hills,
// the shore and its trees, the dock, reeds and rocks for each spot, the
// water surface with its sparkle path, and the cutaway world underneath
// (light rays, weed, stones) where the fish shadows swim.

import { W, H, SURFACE_Y, FLOOR_Y, mulberry32 } from "./state.js";

const rng = mulberry32(20261213);
const STARS = Array.from({ length: 150 }, () => ({ x: rng() * W, y: rng() * 360, r: 0.6 + rng() * 1.7, tw: rng() * 6.28 }));
const CLOUDS = Array.from({ length: 7 }, (_, i) => ({ x: rng() * W, y: 96 + rng() * 150, s: 0.5 + rng() * 0.75, v: 2 + i }));
const SPARKS = Array.from({ length: 90 }, () => ({ x: rng() * W, y: SURFACE_Y + 4 + rng() * 60, w: 8 + rng() * 42, ph: rng() * 6.28 }));
const WEED = Array.from({ length: 46 }, () => ({ x: 330 + rng() * 920, h: 28 + rng() * 72, ph: rng() * 6.28, lean: rng() * 14 - 7 }));
const STONES = Array.from({ length: 26 }, () => ({ x: 320 + rng() * 940, r: 8 + rng() * 30, squish: 0.4 + rng() * 0.3 }));
const TREES = Array.from({ length: 26 }, (_, i) => ({ x: 300 + i * 38 + rng() * 22, h: 46 + rng() * 62, w: 15 + rng() * 15 }));
const FIREFLIES = Array.from({ length: 26 }, () => ({ x: 120 + rng() * 1080, y: 300 + rng() * 150, ph: rng() * 6.28, sp: 0.4 + rng() * 0.8 }));

export function drawSky(ctx, state, light) {
  const grad = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  grad.addColorStop(0, light.skyTop);
  grad.addColorStop(0.55, light.skyMid);
  grad.addColorStop(1, light.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, SURFACE_Y + 2);

  if (light.night > 0.05) {
    for (const star of STARS) {
      const tw = 0.55 + 0.45 * Math.sin(state.time * 1.7 + star.tw);
      ctx.globalAlpha = light.night * tw;
      ctx.fillStyle = "#eef2ff";
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Sun by day, moon by night: one disc riding the light's arc, with a
  // halo whose strength is the hour's glow.
  const sunX = 880;
  const halo = ctx.createRadialGradient(sunX, light.sunY, 8, sunX, light.sunY, 240);
  halo.addColorStop(0, light.sun);
  halo.addColorStop(1, "rgba(255,240,200,0)");
  ctx.globalAlpha = 0.35 + light.glow * 0.45;
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 250, light.sunY - 250, 500, 500);
  ctx.globalAlpha = 1;
  ctx.fillStyle = light.sun;
  ctx.beginPath();
  ctx.arc(sunX, light.sunY, light.night > 0.6 ? 30 : 38, 0, Math.PI * 2);
  ctx.fill();
  if (light.night > 0.6) {
    ctx.fillStyle = light.skyMid;
    ctx.beginPath();
    ctx.arc(sunX + 14, light.sunY - 8, 26, 0, Math.PI * 2);
    ctx.fill();
  }

  // Clouds drift and take the sky's colour.
  ctx.fillStyle = light.night > 0.5 ? "rgba(30,42,78,0.75)" : "rgba(255,251,244,0.68)";
  for (const cloud of CLOUDS) {
    const cx = ((cloud.x + state.time * cloud.v) % (W + 320)) - 160;
    puff(ctx, cx, cloud.y, cloud.s);
  }

  // Birds at the bright hours, as two-stroke chevrons.
  if (light.night < 0.3) {
    ctx.strokeStyle = "rgba(30,44,58,0.65)";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    for (let i = 0; i < 5; i++) {
      const bx = ((i * 270 + state.time * (9 + i * 2)) % (W + 120)) - 60;
      const by = 120 + i * 34 + Math.sin(state.time * 0.9 + i * 2) * 9;
      const flap = Math.sin(state.time * 6 + i * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 13, by + flap);
      ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
      ctx.stroke();
    }
  }
}

function puff(ctx, x, y, s) {
  ctx.beginPath();
  ctx.ellipse(x, y, 62 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 38 * s, y + 7 * s, 40 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 42 * s, y + 6 * s, 44 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 4 * s, y - 13 * s, 38 * s, 17 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawHillsAndShore(ctx, state, light) {
  // Far ridge, then the tree line, then the near shore the dock stands on.
  ctx.fillStyle = light.hills;
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  const ridge = [[0, 356], [150, 292], [320, 338], [500, 262], [680, 326], [850, 276], [1030, 340], [1180, 300], [1280, 348]];
  for (const [x, y] of ridge) ctx.lineTo(x, y);
  ctx.lineTo(W, SURFACE_Y);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = light.shore;
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  ctx.lineTo(0, 398);
  ctx.quadraticCurveTo(420, 372, 780, 396);
  ctx.quadraticCurveTo(1060, 410, W, 400);
  ctx.lineTo(W, SURFACE_Y);
  ctx.closePath();
  ctx.fill();

  for (const tree of TREES) {
    const baseY = 402 - Math.sin(tree.x * 0.004) * 10;
    pine(ctx, tree.x, baseY, tree.h, tree.w, light.shore);
  }
  // The old willow over the dock: trunk, then falling curtains of leaf.
  ctx.strokeStyle = "#3d2c20";
  ctx.lineWidth = 17;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(66, 424);
  ctx.quadraticCurveTo(84, 340, 128, 292);
  ctx.stroke();
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(112, 312);
  ctx.quadraticCurveTo(190, 262, 268, 276);
  ctx.stroke();
  const leaf = light.night > 0.5 ? "#1d3a2e" : "#4a7a4f";
  ctx.strokeStyle = leaf;
  for (let i = 0; i < 34; i++) {
    const t = i / 33;
    const x = 58 + t * 250;
    const topY = 268 + Math.sin(t * Math.PI) * -26 + (i % 5) * 7;
    const sway = Math.sin(state.time * 0.8 + i * 0.7) * 6;
    ctx.lineWidth = 3.4;
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.quadraticCurveTo(x + sway, topY + 62, x + sway * 1.6, topY + 118 + (i % 4) * 14);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function pine(ctx, x, baseY, h, w, colour) {
  ctx.fillStyle = colour;
  for (let tier = 0; tier < 3; tier++) {
    const ty = baseY - (h * tier) / 3;
    const tw = w * (1 - tier * 0.26);
    ctx.beginPath();
    ctx.moveTo(x - tw, ty);
    ctx.lineTo(x, ty - h * 0.46);
    ctx.lineTo(x + tw, ty);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawWater(ctx, state, light) {
  const grad = ctx.createLinearGradient(0, SURFACE_Y, 0, FLOOR_Y + 56);
  grad.addColorStop(0, light.waterTop);
  grad.addColorStop(0.16, light.waterDeep);
  grad.addColorStop(1, "#071c2a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, SURFACE_Y, W, H - SURFACE_Y);

  // God-rays slanting from the bright surface into the deep.
  ctx.save();
  ctx.globalAlpha = 0.05 + light.glow * 0.09;
  ctx.fillStyle = "#fff3c4";
  for (let i = 0; i < 6; i++) {
    const x = 420 + i * 150 + Math.sin(state.time * 0.3 + i) * 18;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE_Y);
    ctx.lineTo(x + 54, SURFACE_Y);
    ctx.lineTo(x + 130, FLOOR_Y);
    ctx.lineTo(x + 30, FLOOR_Y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Lakebed, stones and weed.
  ctx.fillStyle = "rgba(8,26,34,0.85)";
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y + 26);
  ctx.quadraticCurveTo(420, FLOOR_Y - 6, 820, FLOOR_Y + 12);
  ctx.quadraticCurveTo(1100, FLOOR_Y + 22, W, FLOOR_Y + 4);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(90,120,130,0.5)";
  for (const stone of STONES) {
    ctx.beginPath();
    ctx.ellipse(stone.x, FLOOR_Y + 16, stone.r, stone.r * stone.squish, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = light.night > 0.5 ? "rgba(46,110,90,0.8)" : "rgba(64,150,105,0.75)";
  ctx.lineCap = "round";
  for (const weed of WEED) {
    const sway = Math.sin(state.time * 1.1 + weed.ph) * 9;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(weed.x, FLOOR_Y + 18);
    ctx.quadraticCurveTo(weed.x + weed.lean, FLOOR_Y - weed.h * 0.55, weed.x + weed.lean + sway, FLOOR_Y - weed.h);
    ctx.stroke();
  }

  // Surface: a bright skin line, the sun's glitter path, travelling waves.
  ctx.strokeStyle = "rgba(255,246,220,0.85)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = SURFACE_Y + Math.sin(x * 0.018 + state.time * 1.6) * 2.2;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  for (const spark of SPARKS) {
    const nearSun = Math.max(0, 1 - Math.abs(spark.x - 880) / 520);
    const tw = 0.5 + 0.5 * Math.sin(state.time * 2.4 + spark.ph);
    ctx.globalAlpha = (0.1 + nearSun * 0.55) * tw * (0.4 + light.glow);
    ctx.fillStyle = light.sun;
    const w = spark.w * (0.5 + nearSun);
    ctx.fillRect(spark.x - w / 2, spark.y, w, 2.4);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = "rgba(220,245,255,0.28)";
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = SURFACE_Y + 14 + row * 17;
    ctx.beginPath();
    for (let x = 300; x <= W; x += 22) {
      const yy = y + Math.sin(x * 0.02 + state.time * (1.2 + row * 0.24) + row * 2) * 2.6;
      if (x === 300) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

// Spot dressing: what changes around the angler when the spot changes.
export function drawSpotDressing(ctx, state, light) {
  const spot = state.spotId;
  if (spot === "reeds" || spot === "dock") {
    drawReeds(ctx, state, spot === "reeds" ? 1 : 0.45, light);
  }
  if (spot === "rocks") {
    ctx.fillStyle = "#54626e";
    const rocks = [[1010, 448, 120, 52], [1140, 436, 150, 70], [920, 456, 84, 38], [1240, 452, 110, 46]];
    for (const [x, y, w, h] of rocks) {
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y + 14);
      ctx.lineTo(x - w * 0.28, y - h);
      ctx.lineTo(x + w * 0.12, y - h * 1.18);
      ctx.lineTo(x + w / 2, y - h * 0.4);
      ctx.lineTo(x + w / 2, y + 14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.beginPath();
      ctx.moveTo(x - w * 0.28, y - h);
      ctx.lineTo(x + w * 0.12, y - h * 1.18);
      ctx.lineTo(x + w * 0.2, y - h * 0.5);
      ctx.lineTo(x - w * 0.05, y - h * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#54626e";
    }
  }
  if (spot === "pier" || state.hasLantern) {
    drawLantern(ctx, state, 356, 348, light);
    if (spot === "pier") drawLantern(ctx, state, 1196, 356, light);
  }
  if (light.night > 0.35) {
    for (const fly of FIREFLIES) {
      const x = fly.x + Math.sin(state.time * fly.sp + fly.ph) * 26;
      const y = fly.y + Math.cos(state.time * fly.sp * 0.8 + fly.ph * 2) * 15;
      const pulse = Math.max(0, Math.sin(state.time * 1.8 + fly.ph * 3));
      ctx.globalAlpha = light.night * pulse * 0.9;
      ctx.fillStyle = "#ffe98a";
      ctx.shadowColor = "#ffe98a";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(x, y, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
  }
}

function drawReeds(ctx, state, density, light) {
  const count = Math.floor(64 * density);
  ctx.lineCap = "round";
  for (let i = 0; i < count; i++) {
    const x = 880 + ((i * 53) % 390) + Math.sin(i * 7.3) * 9;
    const h = 92 + ((i * 37) % 78);
    const sway = Math.sin(state.time * 0.9 + i * 0.6) * 5;
    ctx.strokeStyle = light.night > 0.5 ? "#24473a" : "#4a7a4f";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE_Y + 26);
    ctx.quadraticCurveTo(x + sway * 0.4, SURFACE_Y - h * 0.55, x + sway, SURFACE_Y - h);
    ctx.stroke();
    if (i % 4 === 0) {
      ctx.fillStyle = "#7a4a2a";
      ctx.beginPath();
      ctx.ellipse(x + sway, SURFACE_Y - h - 12, 5, 17, sway * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Lily pads with one brave flower.
  ctx.fillStyle = light.night > 0.5 ? "#2a5a44" : "#4f9a62";
  for (let i = 0; i < 7; i++) {
    const x = 930 + i * 48 + Math.sin(state.time * 0.7 + i * 2.2) * 3;
    ctx.beginPath();
    ctx.ellipse(x, SURFACE_Y + 12 + (i % 3) * 9, 27, 7.5, 0, 0.35, Math.PI * 2 - 0.35);
    ctx.lineTo(x, SURFACE_Y + 12 + (i % 3) * 9);
    ctx.fill();
  }
  ctx.fillStyle = "#ffb7d5";
  for (let p = 0; p < 5; p++) {
    const a = (p / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(1026 + Math.cos(a) * 8, SURFACE_Y + 2 + Math.sin(a) * 4, 8, 5, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.arc(1026, SURFACE_Y + 2, 4.5, 0, Math.PI * 2);
  ctx.fill();
}

export function drawLantern(ctx, state, x, y, light) {
  ctx.strokeStyle = "#2c2118";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, SURFACE_Y + 8);
  ctx.lineTo(x, y + 26);
  ctx.stroke();
  const flicker = 0.85 + Math.sin(state.time * 9 + x) * 0.08 + Math.sin(state.time * 23 + x) * 0.05;
  const strength = 0.25 + light.night * 0.75;
  const halo = ctx.createRadialGradient(x, y, 4, x, y, 120);
  halo.addColorStop(0, "rgba(255,205,110,0.85)");
  halo.addColorStop(1, "rgba(255,205,110,0)");
  ctx.globalAlpha = strength * flicker;
  ctx.fillStyle = halo;
  ctx.fillRect(x - 125, y - 125, 250, 250);
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#3a2c1c";
  ctx.fillRect(x - 13, y - 20, 26, 8);
  ctx.fillRect(x - 11, y + 14, 22, 7);
  ctx.fillStyle = `rgba(255,214,130,${0.55 + strength * 0.45})`;
  ctx.fillRect(x - 9, y - 12, 18, 26);
  ctx.strokeStyle = "#3a2c1c";
  ctx.lineWidth = 2.4;
  ctx.strokeRect(x - 10, y - 13, 20, 28);
}

// The dock the angler stands on, with its tackle box, bucket and sign.
export function drawDock(ctx, state, light) {
  const deckY = 404;
  ctx.fillStyle = "#5a4030";
  for (const px of [70, 170, 270, 352]) ctx.fillRect(px, deckY, 15, 108);
  ctx.fillStyle = "rgba(20,40,52,0.35)";
  for (const px of [70, 170, 270, 352]) ctx.fillRect(px, SURFACE_Y + 4, 15, 74);
  for (let i = 0; i < 9; i++) {
    const x = 34 + i * 40;
    ctx.fillStyle = i % 2 ? "#8a6547" : "#7d5a3e";
    ctx.fillRect(x, deckY - 9, 37, 13);
    ctx.fillStyle = "rgba(255,230,190,0.14)";
    ctx.fillRect(x, deckY - 9, 37, 3);
  }
  ctx.fillStyle = "#6b4c34";
  ctx.fillRect(30, deckY + 4, 362, 9);
  // Tackle box and a bucket that fills as the log does.
  ctx.fillStyle = "#b04a3a";
  ctx.fillRect(96, deckY - 34, 54, 26);
  ctx.fillStyle = "#8f382c";
  ctx.fillRect(96, deckY - 40, 54, 9);
  ctx.strokeStyle = "#5e241c";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(123, deckY - 40, 13, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#7d8a94";
  ctx.beginPath();
  ctx.moveTo(292, deckY - 36);
  ctx.lineTo(332, deckY - 36);
  ctx.lineTo(326, deckY - 8);
  ctx.lineTo(298, deckY - 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#9fd3e8";
  ctx.fillRect(295, deckY - 34, 34, 5);
  if (state.caught > 0) {
    ctx.fillStyle = "#e8842c";
    ctx.beginPath();
    ctx.ellipse(312, deckY - 38, 15, 6, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(299, deckY - 38);
    ctx.lineTo(288, deckY - 48);
    ctx.lineTo(289, deckY - 30);
    ctx.closePath();
    ctx.fill();
  }
  // Hand-painted sign naming the lake.
  ctx.fillStyle = "#4a3524";
  ctx.fillRect(372, 330, 8, 76);
  ctx.save();
  ctx.translate(376, 322);
  ctx.rotate(-0.03);
  ctx.fillStyle = "#7d5a3e";
  roundRect(ctx, -6, -24, 158, 46, 7);
  ctx.fill();
  ctx.strokeStyle = "#4a3524";
  ctx.lineWidth = 3;
  roundRect(ctx, -6, -24, 158, 46, 7);
  ctx.stroke();
  ctx.fillStyle = "#ffe9c4";
  ctx.font = "bold 21px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("EMBERWATER", 73, 6);
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

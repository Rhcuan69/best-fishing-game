// angler.js — the fisher on the dock and the tackle in their hands: body
// pose per game state (waiting, winding up, leaning into a fight), a rod
// that bends under load, the line with its sag and tension colour, the
// bobber, and the dotted aim guide that shows where a cast will land.

import { SURFACE_Y } from "./state.js";

export const ANGLER_X = 228;
export const DECK_Y = 395;

// Rod geometry for the current pose. `bend` 0..1 comes from line tension;
// the tip is where every line in the game begins.
export function rodPose(state) {
  const t = state.time;
  let angle = -0.72;              // radians, up and to the right
  let lean = 0;
  let crouch = 0;
  if (state.mode === "charging") {
    angle = -1.15 - state.power * 0.0035;   // wound back as power grows
    lean = -4 - state.power * 0.05;
    crouch = state.power * 0.05;
  } else if (state.mode === "casting") {
    angle = -0.25;
    lean = 7;
  } else if (state.mode === "reeling" || state.mode === "bite") {
    angle = -0.95;
    lean = -7;
    crouch = 4;
  } else if (state.mode === "caught" || state.mode === "summary") {
    angle = -1.25;
    lean = -2;
  } else {
    angle = -0.72 + Math.sin(t * 0.9) * 0.03;
  }
  const bend = state.mode === "reeling"
    ? Math.min(1, (state.hook?.tension ?? 30) / 100)
    : state.mode === "bite" ? 0.55 : 0.08;
  const handX = ANGLER_X + 34 + lean;
  const handY = DECK_Y - 86 + crouch;
  const rodLen = 218;
  const tipX = handX + Math.cos(angle) * rodLen - bend * 34;
  const tipY = handY + Math.sin(angle) * rodLen + bend * 46;
  const midX = handX + Math.cos(angle) * rodLen * 0.55 - bend * 8;
  const midY = handY + Math.sin(angle) * rodLen * 0.55 + bend * 10;
  return { angle, lean, crouch, bend, handX, handY, tipX, tipY, midX, midY, rodLen };
}

export function drawAngler(ctx, state) {
  const pose = rodPose(state);
  const x = ANGLER_X + pose.lean;
  const feetY = DECK_Y;
  const hipY = feetY - 52 + pose.crouch;
  const shoulderY = hipY - 44;
  const breathe = Math.sin(state.time * 1.6) * 1.4;

  // Soft shadow on the planks.
  ctx.fillStyle = "rgba(20,26,30,0.3)";
  ctx.beginPath();
  ctx.ellipse(x + 6, feetY + 4, 46, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs in waders and boots, braced when fighting.
  ctx.strokeStyle = "#3f5a52";
  ctx.lineWidth = 15;
  ctx.lineCap = "round";
  const brace = state.mode === "reeling" ? 16 : 6;
  ctx.beginPath();
  ctx.moveTo(x - 4, hipY);
  ctx.lineTo(x - 14 - brace * 0.4, feetY - 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 8, hipY);
  ctx.lineTo(x + 20 + brace, feetY - 4);
  ctx.stroke();
  ctx.fillStyle = "#2c2118";
  ctx.fillRect(x - 30 - brace * 0.4, feetY - 8, 26, 9);
  ctx.fillRect(x + 12 + brace, feetY - 8, 28, 9);

  // Jacket torso, leaning with the pose.
  const grad = ctx.createLinearGradient(x, shoulderY, x, hipY + 12);
  grad.addColorStop(0, "#c95d3a");
  grad.addColorStop(1, "#a04a2e");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x - 19, hipY + 14);
  ctx.quadraticCurveTo(x - 23, shoulderY + 6, x - 12, shoulderY - 4 + breathe * 0.4);
  ctx.quadraticCurveTo(x + 12, shoulderY - 10 + breathe * 0.4, x + 20, shoulderY + 4);
  ctx.quadraticCurveTo(x + 23, hipY + 2, x + 17, hipY + 14);
  ctx.closePath();
  ctx.fill();
  // Vest pockets and a creel strap.
  ctx.fillStyle = "rgba(70,40,24,0.55)";
  ctx.fillRect(x - 14, hipY - 16, 13, 15);
  ctx.fillRect(x + 4, hipY - 16, 13, 15);
  ctx.strokeStyle = "#6b4c34";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 14, shoulderY + 2);
  ctx.lineTo(x + 16, hipY + 8);
  ctx.stroke();

  // Head, beard, and the lucky hat.
  const headX = x + 4;
  const headY = shoulderY - 24 + breathe * 0.5;
  ctx.fillStyle = "#e8b08a";
  ctx.beginPath();
  ctx.arc(headX, headY, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5a4030";
  ctx.beginPath();
  ctx.arc(headX + 3, headY + 8, 12, 0.15 * Math.PI, 0.95 * Math.PI);
  ctx.fill();
  ctx.fillStyle = "#2c2118";
  ctx.beginPath();
  ctx.arc(headX + 9, headY - 3, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3f6b4f";
  ctx.beginPath();
  ctx.ellipse(headX, headY - 12, 27, 7, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(headX - 1, headY - 19, 16, 11, -0.06, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(headX - 16, headY - 15, 31, 4.5);
  // A spare lure pinned to the hat band.
  ctx.fillStyle = "#ff8c42";
  ctx.beginPath();
  ctx.ellipse(headX + 12, headY - 17, 6, 3, 0.5, 0, Math.PI * 2);
  ctx.fill();

  // Arms reaching to the rod grip; the far arm reels when fighting.
  const reelSpin = state.mode === "reeling" && state.reelingHeld ? state.time * 14 : 0.6;
  ctx.strokeStyle = "#b05234";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x + 12, shoulderY + 8);
  ctx.quadraticCurveTo(x + 34, shoulderY + 26, pose.handX, pose.handY);
  ctx.stroke();
  ctx.strokeStyle = "#9c4a2f";
  ctx.beginPath();
  ctx.moveTo(x + 6, shoulderY + 12);
  ctx.quadraticCurveTo(x + 26, shoulderY + 40,
    pose.handX - 16 + Math.cos(reelSpin) * (state.mode === "reeling" ? 9 : 2),
    pose.handY + 16 + Math.sin(reelSpin) * (state.mode === "reeling" ? 9 : 2));
  ctx.stroke();
  ctx.fillStyle = "#e8b08a";
  ctx.beginPath();
  ctx.arc(pose.handX, pose.handY, 7, 0, Math.PI * 2);
  ctx.fill();

  drawRod(ctx, state, pose);
  return pose;
}

function drawRod(ctx, state, pose) {
  // Cork grip, reel, then the blank tapering to a bent tip, with guides.
  ctx.strokeStyle = "#8a6547";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(pose.handX - Math.cos(pose.angle) * 34, pose.handY - Math.sin(pose.angle) * 34);
  ctx.lineTo(pose.handX + Math.cos(pose.angle) * 16, pose.handY + Math.sin(pose.angle) * 16);
  ctx.stroke();
  ctx.fillStyle = "#37424c";
  ctx.beginPath();
  ctx.arc(pose.handX - 4, pose.handY + 15, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c8d4dc";
  ctx.beginPath();
  ctx.arc(pose.handX - 4, pose.handY + 15, 5, 0, Math.PI * 2);
  ctx.fill();

  const blank = ctx.createLinearGradient(pose.handX, pose.handY, pose.tipX, pose.tipY);
  blank.addColorStop(0, state.rodTier >= 3 ? "#7a3a5e" : state.rodTier === 2 ? "#8a6547" : "#5a6b52");
  blank.addColorStop(1, "#2e3a34");
  ctx.strokeStyle = blank;
  for (let i = 0; i < 7; i++) {
    const t0 = i / 7;
    const t1 = (i + 1) / 7;
    ctx.lineWidth = 6.5 - i * 0.75;
    ctx.beginPath();
    const p0 = rodPoint(pose, t0);
    const p1 = rodPoint(pose, t1);
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.stroke();
  }
  ctx.fillStyle = "#d8e4ea";
  for (const t of [0.3, 0.55, 0.78, 0.96]) {
    const p = rodPoint(pose, t);
    ctx.beginPath();
    ctx.arc(p.x, p.y + 4, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function rodPoint(pose, t) {
  const x = (1 - t) * (1 - t) * pose.handX + 2 * (1 - t) * t * pose.midX + t * t * pose.tipX;
  const y = (1 - t) * (1 - t) * pose.handY + 2 * (1 - t) * t * pose.midY + t * t * pose.tipY;
  return { x, y };
}

// The line from rod tip to a point in the world. Slack line sags in a
// catenary-ish curve; a fighting line pulls straight and shifts colour
// from pale to warning amber to snap-red as tension climbs.
export function drawLine(ctx, pose, toX, toY, tension) {
  const taut = Math.min(1, tension / 85);
  const sag = (1 - taut) * 64 + 4;
  const midX = (pose.tipX + toX) / 2;
  const midY = (pose.tipY + toY) / 2 + sag;
  ctx.strokeStyle = tension > 82 ? "rgba(255,92,72,0.95)"
    : tension > 62 ? "rgba(255,196,96,0.95)"
    : "rgba(245,250,255,0.88)";
  ctx.lineWidth = tension > 62 ? 2.6 : 2;
  ctx.beginPath();
  ctx.moveTo(pose.tipX, pose.tipY);
  ctx.quadraticCurveTo(midX, midY, toX, toY);
  ctx.stroke();
  if (tension > 78) {
    // Strain shiver: a second, offset ghost of the line.
    ctx.strokeStyle = "rgba(255,120,90,0.4)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(pose.tipX, pose.tipY + 2);
    ctx.quadraticCurveTo(midX + 3, midY + 2, toX, toY + 2);
    ctx.stroke();
  }
}

export function drawBobber(ctx, x, y, dip, glowBait) {
  ctx.save();
  ctx.translate(x, y + dip);
  if (glowBait) {
    ctx.shadowColor = "#8ff5e2";
    ctx.shadowBlur = 18;
  }
  ctx.fillStyle = "#e63946";
  ctx.beginPath();
  ctx.arc(0, 0, 9, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(30,40,50,0.5)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#37424c";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.lineTo(0, -19);
  ctx.stroke();
  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.arc(0, -21, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Dotted arc from rod tip to the aim point, with a landing ring whose
// label names the zone (near / mid / far) the cast will fish.
export function drawAimGuide(ctx, state, pose) {
  const x = state.aimX;
  const y = SURFACE_Y + 6;
  ctx.save();
  ctx.strokeStyle = "rgba(255,233,196,0.75)";
  ctx.lineWidth = 2.4;
  ctx.setLineDash([2, 10]);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(pose.tipX, pose.tipY);
  ctx.quadraticCurveTo((pose.tipX + x) / 2, Math.min(pose.tipY, y) - 130, x, y);
  ctx.stroke();
  ctx.setLineDash([]);
  const pulse = 1 + Math.sin(state.time * 4) * 0.12;
  ctx.strokeStyle = "#ffe9c4";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(x, y, 30 * pulse, 8 * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y, 15 * pulse, 4.5 * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

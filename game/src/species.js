// species.js — the twelve fish of Emberwater: where they live, when they
// feed, what they take, how hard they fight, and how each one is drawn.
// Every species carries its own silhouette knobs (body depth, snout, tail
// fork, fin size) and paint (back, belly, accent, pattern) so a catch reads
// as that fish, not a recoloured generic shape.

export const RARITY = {
  common:   { label: "Common",   colour: "#cfd8dc", stars: 1 },
  uncommon: { label: "Uncommon", colour: "#8fe3a8", stars: 2 },
  rare:     { label: "Rare",     colour: "#6fc3ff", stars: 3 },
  epic:     { label: "Epic",     colour: "#d29bff", stars: 4 },
  legend:   { label: "Legend",   colour: "#ffd166", stars: 5 },
};

// spots: dock | reeds | rocks | pier      times: dawn|day|golden|dusk|night
// baits: worm | corn | spinner | glow     zone: near | mid | far (cast length)
export const SPECIES = [
  { id: "sunperch", name: "Sunperch", rarity: "common", kg: [0.2, 0.9], coins: 14,
    spots: ["dock", "reeds"], times: ["dawn", "day", "golden"], baits: ["worm", "corn"],
    zone: "near", fight: 0.25, depth: 0.62, snout: 0.5, tail: 0.5, fin: 0.9,
    back: "#e8842c", belly: "#ffe3ae", accent: "#7a3d12", pattern: "bars",
    note: "Bold at first light; the dock regulars swear by it for supper." },
  { id: "reedling", name: "Reedling", rarity: "common", kg: [0.1, 0.5], coins: 10,
    spots: ["reeds", "dock"], times: ["dawn", "day", "dusk"], baits: ["worm"],
    zone: "near", fight: 0.18, depth: 0.42, snout: 0.7, tail: 0.4, fin: 0.6,
    back: "#7fae4c", belly: "#eef3c8", accent: "#3d5c22", pattern: "stripe",
    note: "A slim green shadow that lives its whole life among the stems." },
  { id: "mudcat", name: "Mudcat", rarity: "common", kg: [0.8, 3.2], coins: 26,
    spots: ["dock", "rocks"], times: ["dusk", "night", "golden"], baits: ["worm", "glow"],
    zone: "mid", fight: 0.45, depth: 0.55, snout: 0.9, tail: 0.35, fin: 0.5,
    back: "#5b4a68", belly: "#cbb8d8", accent: "#2e2438", pattern: "spots", whiskers: true,
    note: "Whiskers first, questions later. It tastes the lakebed for you." },
  { id: "silverdart", name: "Silverdart", rarity: "uncommon", kg: [0.3, 1.1], coins: 34,
    spots: ["dock", "rocks", "pier"], times: ["day", "golden"], baits: ["spinner"],
    zone: "far", fight: 0.55, depth: 0.38, snout: 1.0, tail: 0.9, fin: 0.7,
    back: "#9fc6d8", belly: "#ffffff", accent: "#2f6f8f", pattern: "stripe",
    note: "Hits a moving spinner like it owes the fish money." },
  { id: "ambercarp", name: "Amber Carp", rarity: "uncommon", kg: [1.5, 5.5], coins: 48,
    spots: ["reeds", "dock"], times: ["day", "golden", "dusk"], baits: ["corn", "worm"],
    zone: "mid", fight: 0.6, depth: 0.72, snout: 0.55, tail: 0.55, fin: 0.8,
    back: "#c98a2d", belly: "#ffe9bd", accent: "#7c4d10", pattern: "scales",
    note: "Slow, heavy, and worth every second of the argument." },
  { id: "pike", name: "Ember Pike", rarity: "rare", kg: [1.2, 4.8], coins: 95,
    spots: ["reeds", "rocks"], times: ["dawn", "dusk", "golden"], baits: ["spinner", "worm"],
    zone: "mid", fight: 0.8, depth: 0.4, snout: 1.25, tail: 0.7, fin: 0.65,
    back: "#3f7a52", belly: "#e8f0c9", accent: "#ffb347", pattern: "spots",
    note: "An ambush with teeth. Keep the line tight or lose the lot." },
  { id: "stonebass", name: "Stonebass", rarity: "rare", kg: [1.0, 4.0], coins: 88,
    spots: ["rocks", "pier"], times: ["day", "dusk", "night"], baits: ["spinner", "glow"],
    zone: "far", fight: 0.78, depth: 0.6, snout: 0.65, tail: 0.6, fin: 1.0,
    back: "#5d7d99", belly: "#e8f2f8", accent: "#22384c", pattern: "bars",
    note: "Lives in the deep rocks and fights like it owns them. It does." },
  { id: "goldenkoi", name: "Golden Koi", rarity: "epic", kg: [0.9, 3.4], coins: 180,
    spots: ["reeds", "dock"], times: ["golden", "dawn"], baits: ["corn"],
    zone: "mid", fight: 0.7, depth: 0.58, snout: 0.5, tail: 1.0, fin: 1.1,
    back: "#f2a81d", belly: "#fff3d6", accent: "#ffffff", pattern: "patch",
    note: "The old shrine koi. Catch it, photograph it, let it go richer." },
  { id: "moonfin", name: "Moonfin", rarity: "epic", kg: [0.6, 2.6], coins: 210,
    spots: ["pier", "rocks"], times: ["night", "dusk"], baits: ["glow"],
    zone: "far", fight: 0.85, depth: 0.5, snout: 0.8, tail: 1.0, fin: 1.25,
    back: "#7d8fe8", belly: "#eef1ff", accent: "#ffe9a8", pattern: "spots", glow: true,
    note: "Fins like spilled moonlight. Only the dark water gives it up." },
  { id: "glass eel", name: "Glass Eel", rarity: "rare", kg: [0.4, 1.8], coins: 110,
    spots: ["pier", "reeds"], times: ["night", "dusk"], baits: ["glow", "worm"],
    zone: "near", fight: 0.66, depth: 0.3, snout: 1.1, tail: 0.25, fin: 0.35,
    back: "#a8d8d0", belly: "#f4fffc", accent: "#3d8f84", pattern: "stripe", eel: true,
    note: "Half ribbon, half rumour. Slippery in every sense." },
  { id: "crimson", name: "Crimson Trout", rarity: "epic", kg: [0.8, 3.0], coins: 165,
    spots: ["rocks", "dock"], times: ["dawn", "golden"], baits: ["spinner", "worm"],
    zone: "far", fight: 0.88, depth: 0.48, snout: 0.85, tail: 0.8, fin: 0.75,
    back: "#8f4a5a", belly: "#ffe0d6", accent: "#e63946", pattern: "stripe",
    note: "Leaps three times before it even knows it is hooked." },
  { id: "oldember", name: "Old Ember", rarity: "legend", kg: [6.0, 14.0], coins: 650,
    spots: ["rocks", "pier"], times: ["dusk", "night", "golden"], baits: ["glow", "spinner"],
    zone: "far", fight: 1.0, depth: 0.78, snout: 0.7, tail: 0.65, fin: 1.0,
    back: "#6b2d3b", belly: "#ffb59e", accent: "#ffd166", pattern: "scales", glow: true,
    note: "The lake's grandfather. One angler a season even sees the boil." },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

// Weighted pick for a cast: spot, time of day, bait and cast length all
// bend the odds, so where and when you fish is a real decision.
export function pickSpecies(rng, spotId, phase, baitId, zone) {
  let total = 0;
  const weights = SPECIES.map((s) => {
    let w = { common: 100, uncommon: 46, rare: 20, epic: 8, legend: 1.6 }[s.rarity];
    if (s.spots.includes(spotId)) w *= 3.2; else w *= 0.12;
    if (s.times.includes(phase)) w *= 2.6; else w *= 0.18;
    if (s.baits.includes(baitId)) w *= 2.4; else w *= 0.35;
    if (s.zone === zone) w *= 1.9; else w *= 0.55;
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function rollWeight(rng, species) {
  const [lo, hi] = species.kg;
  const t = Math.pow(rng(), 1.6); // most fish modest, a few are trophies
  return lo + (hi - lo) * t;
}

export function coinValue(species, kg) {
  const [lo, hi] = species.kg;
  const t = hi > lo ? (kg - lo) / (hi - lo) : 0.5;
  return Math.round(species.coins * (0.7 + 0.9 * t));
}

// Draw one fish centred at (x, y), `len` pixels nose-to-tail, facing right
// when dir is 1. `bend` curves the spine (a fighting fish), `tailPhase`
// drives the tail beat, `silhouette` paints it as an underwater shadow.
export function drawFish(ctx, species, x, y, len, dir, bend, tailPhase, silhouette) {
  const s = species;
  const h = len * s.depth * 0.52;
  const wag = Math.sin(tailPhase) * len * 0.06;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate(bend * 0.35);
  if (s.glow && !silhouette) {
    ctx.shadowColor = s.accent;
    ctx.shadowBlur = 26;
  }
  const back = silhouette ? "rgba(10,38,54,0.4)" : s.back;
  const belly = silhouette ? "rgba(10,38,54,0.4)" : s.belly;
  const accent = silhouette ? "rgba(10,38,54,0.4)" : s.accent;

  // Tail fin, forked by species, beating with the swim cycle.
  const tailLen = len * (0.16 + 0.14 * s.tail);
  const tailH = h * (0.6 + 0.42 * s.tail);
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(-len * 0.34, wag * 0.4);
  ctx.quadraticCurveTo(-len * 0.34 - tailLen * 0.6, -tailH * 0.55 + wag, -len * 0.34 - tailLen, -tailH * 0.72 + wag);
  ctx.quadraticCurveTo(-len * 0.34 - tailLen * 0.45, wag, -len * 0.34 - tailLen, tailH * 0.72 + wag);
  ctx.quadraticCurveTo(-len * 0.34 - tailLen * 0.6, tailH * 0.55 + wag, -len * 0.34, wag * 0.4);
  ctx.closePath();
  ctx.fill();

  // Body: a spine-curved teardrop, blunt or pointed by snout.
  const noseX = len * (0.34 + 0.1 * s.snout);
  const grad = ctx.createLinearGradient(0, -h, 0, h);
  grad.addColorStop(0, back);
  grad.addColorStop(0.55, back);
  grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(noseX, 0);
  ctx.quadraticCurveTo(len * 0.12, -h, -len * 0.18, -h * 0.72 + bend * len * 0.05);
  ctx.quadraticCurveTo(-len * 0.36, -h * 0.3 + bend * len * 0.08, -len * 0.36, wag * 0.4);
  ctx.quadraticCurveTo(-len * 0.36, h * 0.3 + bend * len * 0.08, -len * 0.18, h * 0.72 + bend * len * 0.05);
  ctx.quadraticCurveTo(len * 0.12, h, noseX, 0);
  ctx.closePath();
  ctx.fill();

  if (!silhouette) {
    ctx.save();
    ctx.clip();
    drawPattern(ctx, s, len, h);
    ctx.restore();
  }

  // Dorsal fin along the back.
  ctx.fillStyle = accent;
  ctx.globalAlpha = silhouette ? 1 : 0.85;
  ctx.beginPath();
  ctx.moveTo(len * 0.14, -h * 0.82);
  ctx.quadraticCurveTo(-len * 0.02, -h * (0.9 + 0.24 * s.fin), -len * 0.22, -h * 0.66);
  ctx.quadraticCurveTo(-len * 0.04, -h * 0.78, len * 0.14, -h * 0.82);
  ctx.closePath();
  ctx.fill();
  // Pectoral fin, rowing.
  const row = Math.sin(tailPhase * 1.4) * 0.35;
  ctx.save();
  ctx.translate(len * 0.1, h * 0.32);
  ctx.rotate(0.7 + row);
  ctx.beginPath();
  ctx.ellipse(0, h * 0.3 * s.fin, len * 0.045, h * 0.34 * s.fin, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;

  if (!silhouette) {
    // Gill curve and a bright, worried eye.
    ctx.strokeStyle = "rgba(20,30,40,0.35)";
    ctx.lineWidth = Math.max(1.5, len * 0.012);
    ctx.beginPath();
    ctx.arc(len * 0.16, 0, h * 0.62, -1.15, 1.15);
    ctx.stroke();
    const eyeX = len * (0.26 + 0.06 * s.snout);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(eyeX, -h * 0.28, len * 0.026, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#14202c";
    ctx.beginPath(); ctx.arc(eyeX + len * 0.006, -h * 0.28, len * 0.015, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(eyeX + len * 0.016, -h * 0.34, len * 0.007, 0, Math.PI * 2); ctx.fill();
    // Mouth, open when fighting.
    ctx.strokeStyle = "rgba(20,30,40,0.55)";
    ctx.lineWidth = Math.max(1.5, len * 0.014);
    ctx.beginPath();
    ctx.arc(noseX - len * 0.02, h * 0.06, len * (0.028 + Math.abs(bend) * 0.03), 0.4, 2.4);
    ctx.stroke();
    if (s.whiskers) {
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(1.5, len * 0.01);
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(noseX - len * 0.03, side * h * 0.12);
        ctx.quadraticCurveTo(noseX + len * 0.1, side * h * 0.3, noseX + len * 0.16, side * h * 0.55);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawPattern(ctx, s, len, h) {
  ctx.fillStyle = s.accent;
  ctx.strokeStyle = s.accent;
  if (s.pattern === "bars") {
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 5; i++) {
      const bx = len * (0.16 - i * 0.13);
      ctx.beginPath();
      ctx.ellipse(bx, 0, len * 0.035, h * 0.95, 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (s.pattern === "stripe") {
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.ellipse(-len * 0.02, -h * 0.08, len * 0.42, h * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(-len * 0.02, h * 0.22, len * 0.4, h * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (s.pattern === "spots") {
    ctx.globalAlpha = 0.55;
    const spots = [[0.2, -0.4], [0.02, -0.55], [-0.16, -0.35], [0.1, 0.05], [-0.08, 0.18], [-0.26, -0.05], [0.28, 0.15], [-0.2, 0.45]];
    for (const [px, py] of spots) {
      ctx.beginPath();
      ctx.arc(len * px, h * py, len * 0.023, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (s.pattern === "scales") {
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = Math.max(1.2, len * 0.01);
    for (let row = -2; row <= 2; row++) {
      for (let col = 0; col < 6; col++) {
        const cx = len * (0.24 - col * 0.11) + (row % 2) * len * 0.05;
        ctx.beginPath();
        ctx.arc(cx, h * row * 0.34, len * 0.055, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (s.pattern === "patch") {
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.ellipse(len * 0.05, -h * 0.3, len * 0.2, h * 0.45, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-len * 0.24, h * 0.25, len * 0.13, h * 0.35, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

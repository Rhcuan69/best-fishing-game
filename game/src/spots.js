// spots.js — the lake's four fishing spots, the bait tin, the tackle shop
// catalogue and the day's quests. Gear here genuinely changes the cast:
// rods throw further and forgive tension, line holds more strain, bait
// opens species, and the lantern makes night water generous.

export const SPOTS = [
  { id: "dock", name: "Willow Dock", key: "1", depth: 0.45, hue: "#ffd9a0",
    blurb: "Home water. Perch at dawn, carp by day.",
    unlock: () => true, lockText: "" },
  { id: "reeds", name: "Reed Shallows", key: "2", depth: 0.3, hue: "#a8e063",
    blurb: "Warm shallows. Koi at golden hour, pike in ambush.",
    unlock: () => true, lockText: "" },
  { id: "rocks", name: "Deep Rocks", key: "3", depth: 0.85, hue: "#7fb3d5",
    blurb: "Cold and deep. Bass, trout, and something old.",
    unlock: (s) => s.caught >= 3, lockText: "Catch 3 fish to learn the path" },
  { id: "pier", name: "Moon Pier", key: "4", depth: 0.65, hue: "#c3a6ff",
    blurb: "The far pier. It only wakes after dark.",
    unlock: (s) => s.caught >= 6 || s.minutes >= 1140, lockText: "Catch 6 fish, or wait for dusk" },
];

export const BAITS = [
  { id: "worm", name: "Garden Worm", price: 0, colour: "#e88ca0",
    blurb: "Honest bait. Everything nibbles, nothing commits." },
  { id: "corn", name: "Sweet Corn", price: 60, colour: "#ffd166",
    blurb: "Carp and koi cannot leave it alone." },
  { id: "spinner", name: "Ember Spinner", price: 140, colour: "#ff8c42",
    blurb: "Flash and thump for hunters: pike, dart, trout." },
  { id: "glow", name: "Glow Jig", price: 220, colour: "#8ff5e2",
    blurb: "A drowned star. Night fish rise to it." },
];

export const GEAR = [
  { id: "rod2", kind: "rod", tier: 2, name: "Split-Cane Rod", price: 180,
    blurb: "Casts 25% further, bends instead of breaking." },
  { id: "rod3", kind: "rod", tier: 3, name: "Emberglass Rod", price: 450,
    blurb: "Casts 55% further, tension climbs half as fast." },
  { id: "line2", kind: "line", tier: 2, name: "Braided Line", price: 150,
    blurb: "Holds far more strain before it sings and snaps." },
  { id: "line3", kind: "line", tier: 3, name: "Moonthread Line", price: 380,
    blurb: "Nearly unbreakable. Old Ember notices such things." },
  { id: "lantern", kind: "lantern", tier: 1, name: "Pier Lantern", price: 120,
    blurb: "Night bites come faster and rarer fish gather." },
  { id: "net", kind: "net", tier: 1, name: "Landing Net", price: 200,
    blurb: "The last metre is free: fish land at 1.5 m, not 0." },
];

export const QUESTS = [
  { id: "first3", name: "Supper sorted", goal: "Catch 3 fish", reward: 40,
    done: (s) => s.caught >= 3 },
  { id: "rare1", name: "A story for the dock", goal: "Land a Rare or better", reward: 90,
    done: (s) => s.bestStars >= 3 },
  { id: "rich", name: "Worth the day", goal: "Earn 500 coins in catches", reward: 120,
    done: (s) => s.earned >= 500 },
  { id: "night", name: "After dark", goal: "Catch a fish at night", reward: 100,
    done: (s) => s.nightCaught >= 1 },
  { id: "heavy", name: "Both hands", goal: "Land a fish over 4 kg", reward: 150,
    done: (s) => s.heaviest >= 4 },
  { id: "variety", name: "The full log", goal: "Catch 6 different species", reward: 200,
    done: (s) => s.speciesSeen.size >= 6 },
];

export function spotById(id) {
  return SPOTS.find((s) => s.id === id) || SPOTS[0];
}
export function baitById(id) {
  return BAITS.find((b) => b.id === id) || BAITS[0];
}

// What the current tackle does to the numbers, in one place.
export function tackleStats(state) {
  return {
    castPower: [1, 1.25, 1.55][state.rodTier - 1] || 1,
    tensionRate: [1, 0.78, 0.55][state.rodTier - 1] || 1,
    strainLimit: [100, 160, 240][state.lineTier - 1] || 100,
    landAt: state.hasNet ? 1.5 : 0.2,
    nightBonus: state.hasLantern ? 1.7 : 1,
  };
}

// audio.js — every sound is synthesised with WebAudio: cast whoosh, bobber
// plip, the bite alarm, reel clicks under strain, coin and catch jingles,
// and a soft lake bed of filtered noise with dawn birds. No audio files.

let ctx = null;
let master = null;
let muted = false;
let ambientStarted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  startAmbient();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export function isMuted() { return muted; }

function tone(freq, dur, type = "sine", vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, filterFreq, vol = 0.2, type = "bandpass", delay = 0, sweepTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(filterFreq, t0);
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + dur * 0.25);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

function startAmbient() {
  if (!ctx || ambientStarted) return;
  ambientStarted = true;
  // Water lapping: looped brown-ish noise through a slow-breathing filter.
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.13;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 160;
  lfo.connect(lfoGain).connect(filter.frequency);
  src.connect(filter).connect(gain).connect(master);
  src.start();
  lfo.start();
}

export const sfx = {
  cast() { noise(0.45, 500, 0.16, "bandpass", 0, 2400); },
  splash(big = false) {
    noise(big ? 0.5 : 0.28, big ? 700 : 1100, big ? 0.3 : 0.18, "lowpass");
    tone(big ? 220 : 340, 0.18, "sine", 0.1, 90);
  },
  plip() { tone(880, 0.12, "sine", 0.12, 420); },
  nibble() { tone(660, 0.07, "sine", 0.07, 520); },
  bite() {
    tone(1175, 0.14, "triangle", 0.22);
    tone(1568, 0.2, "triangle", 0.22, null, 0.09);
    noise(0.3, 900, 0.2, "lowpass");
  },
  hook() { noise(0.2, 1800, 0.14, "bandpass", 0, 500); tone(520, 0.16, "triangle", 0.16, 780); },
  reelClick(strain) { tone(1400 + strain * 900, 0.03, "square", 0.045); },
  strain() { tone(196, 0.22, "sawtooth", 0.05, 247); },
  snap() { noise(0.16, 2600, 0.3, "highpass"); tone(1500, 0.3, "sine", 0.16, 300); },
  escape() { sfx.splash(true); tone(392, 0.4, "triangle", 0.14, 262, 0.1); },
  coin() { tone(1319, 0.1, "square", 0.08); tone(1760, 0.22, "square", 0.08, null, 0.07); },
  buy() { sfx.coin(); tone(1047, 0.18, "triangle", 0.12, null, 0.14); },
  denied() { tone(220, 0.18, "triangle", 0.14, 185); },
  quest() { [784, 988, 1175].forEach((f, i) => tone(f, 0.24, "triangle", 0.16, null, i * 0.1)); },
  catchFish(stars) {
    sfx.splash(true);
    const base = [523, 659, 784, 1047, 1319];
    base.slice(0, 2 + stars).forEach((f, i) => tone(f, 0.34, "triangle", 0.18, null, 0.08 + i * 0.11));
    if (stars >= 4) tone(1568, 0.6, "sine", 0.16, null, 0.65);
  },
  bird() {
    const f = 2200 + Math.random() * 900;
    tone(f, 0.09, "sine", 0.035, f * 1.25);
    tone(f * 1.1, 0.08, "sine", 0.03, f * 0.9, 0.13);
  },
  step() { noise(0.08, 300, 0.06, "lowpass"); },
};

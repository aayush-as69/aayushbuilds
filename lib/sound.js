// Every sound on the site, made on the spot instead of loaded. They stay off until someone asks for them, and
// browsers only allow sound after a tap or a key press anyway.
const KEY = "ab:sound";
const listeners = new Set();
let on = false, muted = null, player = null;

// A burst of noise through a filter that can slide from one pitch to another.
export function hiss({ context, out, noise }, at, { from, to = from, long, loud, sharp = 1, type = "bandpass", swell = 0.004 }) {
  const source = context.createBufferSource(), filter = context.createBiquadFilter(), level = context.createGain();
  source.buffer = noise;
  Object.assign(filter, { type });
  filter.Q.value = sharp;
  filter.frequency.setValueAtTime(from, at);
  filter.frequency.exponentialRampToValueAtTime(to, at + long);
  level.gain.setValueAtTime(0.0001, at);
  level.gain.exponentialRampToValueAtTime(loud, at + swell);
  level.gain.exponentialRampToValueAtTime(0.0001, at + long);
  source.connect(filter).connect(level).connect(out);
  source.start(at, Math.random() * 0.5);
  source.stop(at + long + 0.02);
}

// One note that can slide.
export function note({ context, out }, at, { from, to = from, long, loud, type = "sine", swell = 0.004 }) {
  const source = context.createOscillator(), level = context.createGain();
  source.type = type;
  source.frequency.setValueAtTime(from, at);
  source.frequency.exponentialRampToValueAtTime(to, at + long);
  level.gain.setValueAtTime(0.0001, at);
  level.gain.exponentialRampToValueAtTime(loud, at + swell);
  level.gain.exponentialRampToValueAtTime(0.0001, at + long);
  source.connect(level).connect(out);
  source.start(at);
  source.stop(at + long + 0.02);
}

// Two resonances sliding over a buzz sound like a voice in the next room.
function mumble({ context, out }, at, { pitch, long, loud }) {
  const buzz = context.createOscillator(), level = context.createGain();
  buzz.type = "sawtooth";
  buzz.frequency.setValueAtTime(pitch, at);
  level.gain.setValueAtTime(0, at);
  const beats = Math.round(long / 0.17);
  for (let i = 0; i < beats; i += 1) {
    const start = at + (i * long) / beats, rest = i === Math.floor(beats * 0.6);
    level.gain.linearRampToValueAtTime(rest ? 0.0001 : loud * (0.7 + 0.3 * Math.sin(i * 2.4)), start + 0.05);
    level.gain.linearRampToValueAtTime(loud * 0.12, start + long / beats - 0.01);
    buzz.frequency.linearRampToValueAtTime(pitch * (1 + 0.16 * Math.sin(i * 1.7)), start + 0.08);
  }
  level.gain.linearRampToValueAtTime(0.0001, at + long);
  for (const [low, high, share] of [[420, 720, 1], [1100, 1900, 0.5]]) {
    const mouth = context.createBiquadFilter(), part = context.createGain();
    mouth.type = "bandpass";
    mouth.Q.value = 7;
    part.gain.value = share * 5;
    for (let i = 0; i <= beats; i += 1) mouth.frequency.linearRampToValueAtTime(low + (high - low) * (0.5 + 0.5 * Math.sin(i * 2.1 + low)), at + (i * long) / beats + 0.001);
    buzz.connect(mouth).connect(part).connect(level);
  }
  level.connect(out);
  buzz.start(at);
  buzz.stop(at + long + 0.05);
}

export const vary = (value, by = 0.12) => value * (1 + (Math.random() * 2 - 1) * by);
export const chime = (p, at, pitch, loud = 0.12) => [[1, 1, 1.1], [2, 0.42, 0.7], [2.76, 0.26, 0.45], [5.4, 0.1, 0.2]]
  .forEach(([times, share, long]) => note(p, at, { from: pitch * times, long, loud: loud * share }));

export const SOUNDS = {
  // a brass typewriter key
  key(p, at) { hiss(p, at, { from: vary(2300), long: 0.035, loud: 0.5, sharp: 1.4 }); note(p, at, { from: vary(210), to: 120, long: 0.05, loud: 0.16, type: "triangle" }); },
  click(p, at) { hiss(p, at, { from: 3200, long: 0.02, loud: 0.55 }); hiss(p, at + 0.07, { from: 2500, long: 0.02, loud: 0.4 }); },
  tick(p, at) { hiss(p, at, { from: 4200, long: 0.014, loud: 0.4, sharp: 3 }); note(p, at, { from: 1500, to: 1150, long: 0.035, loud: 0.14, type: "triangle" }); },
  pop(p, at) { note(p, at, { from: 300, to: vary(860), long: 0.09, loud: 0.3 }); },
  bell(p, at) { chime(p, at, 1046.5); chime(p, at + 0.09, 1568, 0.07); },
  // One bead of glass, a whole globe of them with the wind round it, and ice giving way.
  glass(p, at) { chime(p, at, vary(2093, 0.015), 0.06); chime(p, at + 0.07, vary(2637, 0.015), 0.03); },
  globe(p, at) {
    hiss(p, at, { from: 380, to: 1500, long: 2.9, loud: 0.055, sharp: 0.6, swell: 0.8 });
    const notes = [1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3, 2637];
    for (let i = 0; i < 17; i += 1) chime(p, at + 0.04 + 3.1 * (i / 17) ** 1.4 + Math.random() * 0.08, notes[Math.floor(Math.random() * notes.length)], 0.062 * (1 - i / 24));
  },
  crack(p, at) {
    for (let i = 0; i < 6; i += 1) hiss(p, at + 0.09 * i + Math.random() * 0.05, { from: vary(4600, 0.3), to: 1900, long: 0.028, loud: 0.3 - 0.03 * i, sharp: 2.2 });
    note(p, at + 0.02, { from: 2700, to: 900, long: 0.09, loud: 0.06, type: "triangle" });
    chime(p, at + 0.42, 2349.3, 0.035);
  },
  ping(p, at) { note(p, at, { from: 988, to: 940, long: 0.8, loud: 0.11, swell: 0.01 }); note(p, at + 0.22, { from: 988, to: 940, long: 0.5, loud: 0.035, swell: 0.01 }); },
  swish(p, at) { hiss(p, at, { from: 480, to: 2600, long: 0.24, loud: 0.3, sharp: 0.9, swell: 0.1 }); },
  page(p, at) { hiss(p, at, { from: 1500, to: 4200, long: 0.16, loud: 0.26, sharp: 0.7, swell: 0.05 }); hiss(p, at + 0.13, { from: 900, long: 0.05, loud: 0.3 }); },
  // The deep sounds also get a part that a phone's small speaker can play.
  stamp(p, at) { note(p, at, { from: 165, to: 52, long: 0.2, loud: 0.42 }); note(p, at, { from: 540, to: 190, long: 0.08, loud: 0.3, type: "triangle" }); hiss(p, at, { from: 1400, to: 420, long: 0.09, loud: 0.55, type: "lowpass" }); },
  thud(p, at) { note(p, at, { from: 130, to: 62, long: 0.13, loud: 0.26 }); note(p, at, { from: 420, to: 180, long: 0.06, loud: 0.2, type: "triangle" }); hiss(p, at, { from: 900, long: 0.05, loud: 0.3, type: "lowpass" }); },
  buzz(p, at) { for (const pitch of [233, 247]) note(p, at, { from: pitch, to: pitch * 0.9, long: 0.24, loud: 0.09, type: "sawtooth", swell: 0.012 }); },
  scan(p, at) { note(p, at, { from: 420, to: 980, long: 0.9, loud: 0.09, type: "triangle", swell: 0.2 }); },
  shutter(p, at) { hiss(p, at, { from: 2600, long: 0.03, loud: 0.5 }); hiss(p, at + 0.075, { from: 1700, long: 0.045, loud: 0.45 }); },
  ride(p, at) { for (let i = 0; i < 26; i += 1) note(p, at + i * 0.05, { from: 150 + i * 3.4, to: 120, long: 0.055, loud: 0.075 * Math.sin(Math.PI * ((i + 1) / 27)), type: "sawtooth" }); },
  voice(p, at) { mumble(p, at, { pitch: 178, long: 1.35, loud: 0.16 }); },
  answer(p, at) { mumble(p, at, { pitch: 122, long: 1.1, loud: 0.17 }); },
  // the lid coming up: a ratchet, a hinge that stops, and the screen waking
  open(p, at) {
    for (let i = 0; i < 9; i += 1) hiss(p, at + 0.12 + 0.62 * (i / 9) ** 1.35, { from: vary(1500, 0.05) + i * 60, long: 0.016, loud: 0.11, sharp: 4 });
    note(p, at + 0.8, { from: 120, to: 80, long: 0.09, loud: 0.16 });
    [523.25, 659.25, 783.99].forEach((pitch, i) => note(p, at + 0.98 + i * 0.075, { from: pitch, long: 0.75, loud: 0.05, swell: 0.03 }));
  },
};

// Builds the way out to the speakers: everything a little softer, and never too loud all at once.
export function wire(context) {
  const out = context.createGain(), calm = context.createDynamicsCompressor();
  out.gain.value = 1.7;
  Object.assign(calm.threshold, { value: -16 });
  Object.assign(calm.ratio, { value: 5 });
  out.connect(calm).connect(context.destination);
  const noise = context.createBuffer(1, context.sampleRate, context.sampleRate), grains = noise.getChannelData(0);
  for (let i = 0; i < grains.length; i += 1) grains[i] = Math.random() * 2 - 1;
  return { context, out, noise };
}

function wake() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  player ??= wire(new Context());
  if (player.context.state === "suspended") player.context.resume().catch(() => {});
}

// Adds the sounds that only one look of the card table has.
export const learn = (more) => { Object.assign(SOUNDS, more); };

export function play(name) {
  if (on && player?.context.state === "running") SOUNDS[name]?.(player, player.context.currentTime + 0.005);
}

export const isOn = () => on;
// Has someone switched the sound off? Then nothing but that switch brings it back.
export function isMuted() {
  try { muted ??= localStorage.getItem(KEY) === "off"; } catch { muted ??= false; }
  return muted;
}
// `keep` remembers the choice for the next visit.
export function setSound(next, keep = false) {
  on = next;
  if (on) wake(); else player?.context.suspend().catch(() => {});
  if (keep) muted = !on;
  if (keep) try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* It still works for this visit. */ }
  listeners.forEach((tell) => tell());
}

// For useSyncExternalStore. The first one to listen picks up last visit's choice, ready for the first tap.
export function listen(tell) {
  if (!listeners.size && !on) {
    try { on = localStorage.getItem(KEY) === "on"; } catch { /* Off, then. */ }
    if (on) for (const type of ["pointerdown", "keydown"]) addEventListener(type, () => { if (on) wake(); }, { once: true });
  }
  listeners.add(tell);
  return () => { listeners.delete(tell); };
}

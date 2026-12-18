// Generative gamelan: WebAudio saron/gong/kempul synthesis on a pelog-ish
// scale, no audio files. Starts on first user gesture; M toggles mute.
let ctx = null, master = null, timer = null, step = 0, muted = false;
const SCALE = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3];
const MELODY = [4, 2, 3, 5, 4, 2, 1, 2, 3, 4, 6, 5, 4, 3, 2, 1];

function tone(freq, dur, gain, type = 'sine', when = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  const partial = ctx.createOscillator(), pg = ctx.createGain();
  partial.type = 'sine'; partial.frequency.value = freq * 2.76; pg.gain.value = gain * 0.25;
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  pg.gain.setValueAtTime(gain * 0.25, t); pg.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.4);
  osc.connect(g).connect(master); partial.connect(pg).connect(master);
  osc.start(t); osc.stop(t + dur); partial.start(t); partial.stop(t + dur * 0.4);
}

export function startAudio() {
  if (ctx) { ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    timer = setInterval(() => {
      if (muted) return;
      const note = SCALE[MELODY[step % MELODY.length]];
      tone(note, 0.9, 0.10);                       // saron
      if (step % 4 === 2) tone(note / 2, 1.4, 0.08); // kempul
      if (step % 16 === 0) tone(98, 3.2, 0.22);      // gong ageng
      step++;
    }, 420);
  } catch { /* audio is optional */ }
}
export const sfx = {
  play: () => tone(523.3, 0.35, 0.14),
  shadow: () => { tone(784, 0.5, 0.12); tone(1046.5, 0.6, 0.08, 'sine', 0.07); },
  hit: () => tone(146.8, 0.3, 0.18, 'triangle'),
  hurt: () => tone(110, 0.45, 0.2, 'sawtooth'),
  lamp: () => tone(659.3, 0.4, 0.1),
  win: () => [0, 2, 4, 7].forEach((n, i) => tone(SCALE[n], 1.2, 0.14, 'sine', i * 0.16)),
  lose: () => [4, 3, 2, 0].forEach((n, i) => tone(SCALE[n] / 2, 1.2, 0.14, 'sine', i * 0.22)),
  draft: () => { tone(440, 0.5, 0.12); tone(659.3, 0.7, 0.1, 'sine', 0.1); },
};
export function toggleMute() { muted = !muted; return muted; }

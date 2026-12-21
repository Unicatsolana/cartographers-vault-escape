// Tiny WebAudio synth: every sound is generated, no audio files.
// Clicks have weight (low thock), locks clunk, the orrery chimes.

let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, gain, lowpass) {
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  click() { noise(0.05, 0.12, 2400); tone(190, 0.06, 'triangle', 0.08, 120); },
  pickup() { tone(660, 0.09, 'sine', 0.1); setTimeout(() => tone(990, 0.12, 'sine', 0.09), 70); },
  locked() { noise(0.09, 0.16, 700); tone(95, 0.14, 'square', 0.05, 70); },
  unlock() { noise(0.07, 0.18, 1600); setTimeout(() => { tone(220, 0.16, 'triangle', 0.12, 330); noise(0.12, 0.1, 900); }, 90); },
  dial() { noise(0.03, 0.1, 3200); tone(1400, 0.03, 'square', 0.03); },
  beep(ok) { tone(ok ? 1180 : 240, ok ? 0.1 : 0.22, 'sine', 0.1); },
  screw() { noise(0.16, 0.07, 5000); },
  crank() { for (let i = 0; i < 5; i++) setTimeout(() => noise(0.04, 0.08, 2000), i * 110); },
  chime() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.5, 'sine', 0.07), i * 140)); },
  power() { tone(60, 0.5, 'sawtooth', 0.05, 120); setTimeout(() => tone(880, 0.15, 'sine', 0.08), 320); },
  door() { noise(0.9, 0.14, 420); tone(55, 0.9, 'sine', 0.12, 38); },
  win() { [392, 523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.7, 'triangle', 0.1), i * 160)); },
  lose() { [330, 262, 196, 147].forEach((f, i) => setTimeout(() => tone(f, 0.6, 'triangle', 0.09), i * 220)); },
};

// WebAudio synth — attaches to window.GD.audio
(function (global) {
// Tiny WebAudio synth — no assets needed.
let ctx = null;
let muted = false;

function ensureAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function setMuted(m) { muted = m; }
function isMuted() { return muted; }

function tone({ freqStart = 440, freqEnd = 440, duration = 0.15, type = 'sine', volume = 0.12, when = 0 }) {
  if (muted) return;
  const c = ensureAudio();
  if (!c) return;
  const t = c.currentTime + when;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), t + duration);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

function noise({ duration = 0.18, volume = 0.15, when = 0 }) {
  if (muted) return;
  const c = ensureAudio();
  if (!c) return;
  const t = c.currentTime + when;
  const length = Math.floor(c.sampleRate * duration);
  const buffer = c.createBuffer(1, length, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const src = c.createBufferSource();
  src.buffer = buffer;
  const gain = c.createGain();
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  src.connect(gain).connect(c.destination);
  src.start(t);
}

var sfx = {
  jump: () => tone({ freqStart: 420, freqEnd: 720, duration: 0.16, type: 'square', volume: 0.06 }),
  coin: () => {
    tone({ freqStart: 988, freqEnd: 988, duration: 0.09, type: 'sine', volume: 0.1 });
    tone({ freqStart: 1318, freqEnd: 1318, duration: 0.22, type: 'sine', volume: 0.1, when: 0.08 });
  },
  hurt: () => tone({ freqStart: 300, freqEnd: 110, duration: 0.22, type: 'sawtooth', volume: 0.14 }),
  stomp: () => { noise({ duration: 0.12, volume: 0.2 }); tone({ freqStart: 260, freqEnd: 90, duration: 0.14, type: 'triangle', volume: 0.15 }); },
  land: () => noise({ duration: 0.08, volume: 0.08 }),
  win: () => {
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => tone({ freqStart: f, freqEnd: f, duration: 0.22, type: 'triangle', volume: 0.12, when: i * 0.13 }));
  },
  gameOver: () => {
    const notes = [440, 349, 262, 196];
    notes.forEach((f, i) => tone({ freqStart: f, freqEnd: f * 0.92, duration: 0.3, type: 'sine', volume: 0.11, when: i * 0.22 }));
  },
};

global.GD = global.GD || {};
global.GD.audio = { ensureAudio, setMuted, isMuted, sfx };
})(typeof window !== 'undefined' ? window : globalThis);

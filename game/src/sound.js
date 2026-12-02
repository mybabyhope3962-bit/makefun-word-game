// Small synthesized sounds for Letter Ladder: no audio files, just a
// WebAudio oscillator played in short envelopes. A key click, a soft thud
// for a word that will not fit, a rising chime for a rung that lands, and
// a little arpeggio when a ladder is solved. The player can mute them
// from the header; the game starts muted until the first interaction,
// which is when the browser allows the context to run.

let context = null;
let muted = false;

function ensureContext() {
  if (context === null) {
    const AudioCtor = window.AudioContext ?? window.webkitAudioContext;
    if (AudioCtor === undefined) return null;
    context = new AudioCtor();
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

/** One tone: frequency in Hz, start offset and length in seconds. */
function tone(freq, delay, length, type = 'sine', gainPeak = 0.12) {
  if (muted) return;
  const ctx = ensureContext();
  if (ctx === null) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(gainPeak, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

export const sound = {
  /** A letter typed. */
  key() {
    tone(660, 0, 0.06, 'triangle', 0.06);
  },
  /** A rung accepted. */
  good() {
    tone(523.25, 0, 0.1, 'sine', 0.1);
    tone(783.99, 0.07, 0.14, 'sine', 0.1);
  },
  /** A word refused. */
  bad() {
    tone(160, 0, 0.16, 'sawtooth', 0.05);
  },
  /** A ladder solved: a short climb of notes, like the ladder itself. */
  solved() {
    tone(523.25, 0, 0.12, 'sine', 0.11);
    tone(659.25, 0.09, 0.12, 'sine', 0.11);
    tone(783.99, 0.18, 0.12, 'sine', 0.11);
    tone(1046.5, 0.27, 0.22, 'sine', 0.12);
  },
  /** The expedition finished. */
  fanfare() {
    tone(523.25, 0, 0.14, 'triangle', 0.11);
    tone(659.25, 0.11, 0.14, 'triangle', 0.11);
    tone(783.99, 0.22, 0.14, 'triangle', 0.11);
    tone(1046.5, 0.33, 0.3, 'triangle', 0.12);
    tone(1318.5, 0.45, 0.34, 'sine', 0.08);
  },
  get muted() {
    return muted;
  },
  toggleMuted() {
    muted = !muted;
    return muted;
  },
};

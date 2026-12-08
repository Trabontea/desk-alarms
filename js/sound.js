// ===== Alarm sound, generated with the Web Audio API (no audio files) =====
import { VOLUME, SOUND_REPEAT_MS } from './config.js';

let audioCtx = null;
let output = null; // all beeps connect here: compressor -> volume -> speakers

/**
 * Create (or wake up) the audio engine.
 * Browsers only allow sound after a user action, so call this from a click handler.
 */
export function initAudio() {
  if (!audioCtx) {
    audioCtx = new AudioContext();

    // The compressor raises perceived loudness and prevents distortion when tones overlap
    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.value = -20;
    compressor.knee.value = 0;
    compressor.ratio.value = 12;
    compressor.attack.value = 0.002;
    compressor.release.value = 0.1;

    const volume = audioCtx.createGain();
    volume.gain.value = VOLUME;

    compressor.connect(volume).connect(audioCtx.destination);
    output = compressor;
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

/**
 * One beep: a square wave with sharp on/off edges (the piercing "digital alarm
 * clock" sound) plus a slightly detuned second square that adds a buzzing edge.
 */
function beep(freq, start, length) {
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(1, start + 0.005);
  gain.gain.setValueAtTime(1, start + length - 0.005);
  gain.gain.linearRampToValueAtTime(0, start + length);
  gain.connect(output);

  for (const f of [freq, freq * 1.01]) {
    const osc = audioCtx.createOscillator();
    osc.type = 'square';
    osc.frequency.value = f;
    osc.connect(gain);
    osc.start(start);
    osc.stop(start + length + 0.02);
  }
}

/** Classic alarm clock pattern: two bursts of 4 beeps, one second apart. */
function playPattern(pitch) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  const BEEP = 0.1; // beep length (s)
  const GAP = 0.07; // silence between beeps (s)
  for (const burstStart of [0, 1]) {
    for (let i = 0; i < 4; i++) {
      beep(pitch, t + burstStart + i * (BEEP + GAP), BEEP);
    }
  }
}

/**
 * Play the alarm pattern now and keep repeating it.
 * @returns {() => void} call it to stop the sound
 */
export function startAlarmSound(pitch) {
  playPattern(pitch);
  const loop = setInterval(() => playPattern(pitch), SOUND_REPEAT_MS);
  return () => clearInterval(loop);
}

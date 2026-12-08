import { it, expect, beforeEach, afterEach, vi } from 'vitest';
import { VOLUME, SOUND_REPEAT_MS } from '../js/config.js';

// Minimal fake Web Audio API that records the oscillators (beeps) it creates
const param = value => ({ value, setValueAtTime() {}, linearRampToValueAtTime() {} });
const node = extra => ({ connect: target => target, ...extra });
let ctx;

class FakeAudioContext {
  state = 'running';
  currentTime = 0;
  destination = node();
  gains = [];
  oscillators = [];
  resume = vi.fn();
  constructor() { ctx = this; }
  createDynamicsCompressor() {
    return node({ threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() });
  }
  createGain() { const g = node({ gain: param(1) }); this.gains.push(g); return g; }
  createOscillator() {
    const o = node({ frequency: param(), start: vi.fn(), stop() {} });
    this.oscillators.push(o);
    return o;
  }
}

let sound;
beforeEach(async () => {
  ctx = null;
  vi.stubGlobal('AudioContext', FakeAudioContext);
  vi.useFakeTimers();
  vi.resetModules(); // the module keeps its audio engine in module state
  sound = await import('../js/sound.js');
});
afterEach(() => vi.useRealTimers());

it('creates one audio engine at the configured volume', () => {
  sound.initAudio();
  const first = ctx;
  sound.initAudio();
  expect(ctx).toBe(first);
  expect(ctx.gains[0].gain.value).toBe(VOLUME);
});

it('plays 8 square-wave beeps, repeats, and stops', () => {
  sound.initAudio();
  const stop = sound.startAlarmSound(2000);
  expect(ctx.oscillators).toHaveLength(16); // 8 beeps × 2 oscillators
  expect(new Set(ctx.oscillators.map(o => o.type))).toEqual(new Set(['square']));
  expect(new Set(ctx.oscillators.map(o => o.frequency.value))).toEqual(new Set([2000, 2020]));

  vi.advanceTimersByTime(SOUND_REPEAT_MS);
  expect(ctx.oscillators).toHaveLength(32);

  stop();
  vi.advanceTimersByTime(SOUND_REPEAT_MS * 3);
  expect(ctx.oscillators).toHaveLength(32);
});

it('is silent before initAudio', () => {
  expect(() => sound.startAlarmSound(2000)()).not.toThrow();
  expect(ctx).toBeNull();
});

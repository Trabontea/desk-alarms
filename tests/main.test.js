// The whole app on the real index.html, with mocked sound/notifications and a fake clock.
import { it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TICK_MS } from '../js/config.js';
import { loadIndexHtml } from './setup.js';

// Pin durations to 45 / 60 min so the tests pass even while you shorten them for manual testing
vi.mock('../js/config.js', async importOriginal => {
  const actual = await importOriginal();
  const minutes = { stand: 45, water: 60 };
  return { ...actual, ALARMS: actual.ALARMS.map(a => ({ ...a, minutes: minutes[a.id] })) };
});
vi.mock('../js/sound.js', () => ({ initAudio: vi.fn(), startAlarmSound: vi.fn(() => vi.fn()) }));
vi.mock('../js/notifications.js', () => ({ requestNotificationPermission: vi.fn(), notify: vi.fn() }));

const MIN = 60_000;
const $ = id => document.getElementById(id);
const time = id => $(`timer-${id}`).querySelector('.time').textContent;
const state = id => $(`timer-${id}`).dataset.state;
const wait = ms => { vi.setSystemTime(Date.now() + ms); vi.advanceTimersByTime(TICK_MS); };
let sound;

beforeEach(async () => {
  vi.useFakeTimers();
  loadIndexHtml();
  vi.resetModules(); // main.js wires everything up on load
  await import('../js/main.js');
  sound = await import('../js/sound.js');
  vi.clearAllMocks();
});
afterEach(() => vi.useRealTimers());

it('Start counts down both timers; Pause freezes them; Resume continues', () => {
  expect(time('stand')).toBe('45:00');
  $('btn-start').click();
  wait(10 * MIN);
  expect([time('stand'), time('water')]).toEqual(['35:00', '50:00']);

  $('btn-pause').click();
  wait(20 * MIN);
  expect(time('stand')).toBe('35:00');
  expect($('btn-start').textContent).toBe('Resume');

  $('btn-start').click();
  wait(5 * MIN);
  expect(time('stand')).toBe('30:00');
});

it('the stand-up alarm rings at 45 min; Done stops it and starts the next round', () => {
  $('btn-start').click();
  wait(45 * MIN);
  expect(state('stand')).toBe('ringing');
  expect($('dialog-stand').open).toBe(true);
  expect(sound.startAlarmSound).toHaveBeenCalledExactlyOnceWith(2000);
  expect(time('water')).toBe('15:00');

  const stopSound = sound.startAlarmSound.mock.results[0].value;
  $('dialog-stand').querySelector('[data-dismiss]').click();
  expect(stopSound).toHaveBeenCalled();
  expect($('dialog-stand').open).toBe(false);
  expect([state('stand'), time('stand')]).toEqual(['running', '45:00']);
});

it('Esc on the popup works like Done', () => {
  $('btn-start').click();
  wait(45 * MIN);
  $('dialog-stand').dispatchEvent(new Event('cancel', { cancelable: true }));
  expect(state('stand')).toBe('running');
});

it('Reset silences a ringing alarm and returns to the start', () => {
  $('btn-start').click();
  wait(60 * MIN);
  expect(sound.startAlarmSound).toHaveBeenLastCalledWith(1500); // water

  $('btn-reset').click();
  expect([state('stand'), state('water')]).toEqual(['idle', 'idle']);
  expect([$('dialog-stand').open, $('dialog-water').open]).toEqual([false, false]);
  expect(sound.startAlarmSound.mock.results.every(r => r.value.mock.calls.length > 0)).toBe(true);
});

import { it, expect } from 'vitest';
import { ALARMS, VOLUME } from '../js/config.js';
import { loadIndexHtml } from './setup.js';

it('has valid settings with unique ids and pitches', () => {
  expect(VOLUME).toBeGreaterThan(0);
  expect(VOLUME).toBeLessThanOrEqual(1);
  expect(new Set(ALARMS.map(a => a.id)).size).toBe(ALARMS.length);
  expect(new Set(ALARMS.map(a => a.tone)).size).toBe(ALARMS.length);
  for (const a of ALARMS) {
    expect(a.minutes).toBeGreaterThan(0);
    expect(a.notification.title).toBeTruthy();
  }
});

it('every alarm has a card and a popup in index.html', () => {
  loadIndexHtml();
  for (const { id } of ALARMS) {
    expect(document.querySelector(`#timer-${id} .time`)).not.toBeNull();
    expect(document.querySelector(`dialog#dialog-${id} [data-dismiss]`)).not.toBeNull();
  }
});

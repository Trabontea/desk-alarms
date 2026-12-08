// Flashing tab title / favicon and vibration while an alarm rings.
import { it, expect, beforeEach, vi } from 'vitest';
import { ALERT_FAVICON, renderAttention, startVibration, stopVibration } from '../js/attention.js';

const icon = () => document.querySelector('link[rel="icon"]');

beforeEach(() => {
  document.head.innerHTML = '<link rel="icon" href="favicon.svg">';
  document.title = 'Desk Alarms';
});

it('does nothing while no alarm rings', () => {
  renderAttention([], 0);
  expect(document.title).toBe('Desk Alarms');
  expect(icon().getAttribute('href')).toBe('favicon.svg');
});

it('flashes the title and favicon every second while ringing', () => {
  renderAttention(['Time to get up!'], 0);
  expect(document.title).toBe('🔔 Time to get up!');
  expect(icon().getAttribute('href')).toBe(ALERT_FAVICON);

  renderAttention(['Time to get up!'], 1000);
  expect(document.title).toContain('ALARM');
  expect(icon().getAttribute('href')).toBe('favicon.svg');
});

it('takes turns showing each message when several alarms ring', () => {
  const messages = ['Time to get up!', 'Drink some water!'];
  renderAttention(messages, 0);
  expect(document.title).toBe('🔔 Time to get up!');
  renderAttention(messages, 2000);
  expect(document.title).toBe('🔔 Drink some water!');
});

it('puts the normal favicon back when the alarm stops', () => {
  renderAttention(['Time to get up!'], 0);
  renderAttention([], 500);
  expect(icon().getAttribute('href')).toBe('favicon.svg');
});

it('vibrates where supported, and stops', () => {
  const vibrate = vi.fn();
  vi.stubGlobal('navigator', { vibrate });
  startVibration();
  expect(vibrate).toHaveBeenCalledWith(expect.any(Array));
  stopVibration();
  expect(vibrate).toHaveBeenLastCalledWith(0);
});

it('ignores vibration where it is not supported', () => {
  vi.stubGlobal('navigator', {});
  expect(() => { startVibration(); stopVibration(); }).not.toThrow();
});

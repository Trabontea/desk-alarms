import { describe, it, expect } from 'vitest';
import { APP_TITLE, formatDuration, renderCard, renderTabTitle, renderControls } from '../js/ui.js';
import { Countdown } from '../js/timer.js';

const MIN = 60_000;

it('formatDuration shows mm:ss, rounding up', () => {
  expect(formatDuration(125_000)).toBe('02:05');
  expect(formatDuration(1)).toBe('00:01');
  expect(formatDuration(-5)).toBe('00:00');
});

describe('renderCard', () => {
  document.body.innerHTML = `
    <article class="timer"><span class="status"></span><svg><circle class="ring-fill" /></svg>
    <div class="time"></div><p class="next"></p></article>`;
  const card = document.querySelector('.timer');
  const text = sel => card.querySelector(sel).textContent;

  it('shows a running timer', () => {
    const c = new Countdown(45);
    c.start(0);
    renderCard(card, c, 22.5 * MIN);
    expect(card.dataset.state).toBe('running');
    expect(text('.time')).toBe('22:30');
    expect(text('.status')).toBe('Running');
    expect(text('.next')).toMatch(/^Rings at /);
    expect(card.querySelector('.ring-fill').style.strokeDashoffset).toBe('50');
  });

  it('shows a ringing timer', () => {
    const c = new Countdown(45);
    c.ring();
    renderCard(card, c);
    expect(text('.time')).toBe('00:00');
    expect(text('.status')).toBe('Ringing');
  });
});

it('renderTabTitle shows the next alarm to ring', () => {
  const [stand, water] = [new Countdown(45), new Countdown(60)];
  renderTabTitle([stand, water]);
  expect(document.title).toBe(APP_TITLE);

  stand.start(0);
  water.start(0);
  renderTabTitle([stand, water], 10 * MIN);
  expect(document.title).toBe(`35:00 · ${APP_TITLE}`);
});

it('renderControls enables the right buttons', () => {
  const b = { start: {}, pause: {}, reset: {} };
  renderControls(b, 'idle');
  expect([b.start.disabled, b.pause.disabled, b.reset.disabled]).toEqual([false, true, true]);
  renderControls(b, 'running');
  expect([b.start.disabled, b.pause.disabled, b.reset.disabled]).toEqual([true, false, false]);
  renderControls(b, 'paused');
  expect(b.start.textContent).toBe('Resume');
});

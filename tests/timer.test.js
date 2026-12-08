import { describe, it, expect, beforeEach } from 'vitest';
import { Countdown } from '../js/timer.js';

describe('Countdown', () => {
  let c;
  beforeEach(() => { c = new Countdown(1); }); // 60 s

  it('starts idle with the full duration', () => {
    expect(c.state).toBe('idle');
    expect(c.timeLeft()).toBe(60_000);
  });

  it('counts down, pauses and resumes', () => {
    c.start(0);
    expect(c.timeLeft(15_000)).toBe(45_000);
    expect(c.elapsedPercent(15_000)).toBe(25);

    c.pause(15_000);
    expect(c.state).toBe('paused');
    expect(c.timeLeft(99_000)).toBe(45_000);

    c.start(20_000);
    expect(c.endAt).toBe(65_000);
  });

  it('is due exactly at the end, never negative', () => {
    c.start(0);
    expect(c.isDue(59_999)).toBe(false);
    expect(c.isDue(60_000)).toBe(true);
    expect(c.timeLeft(70_000)).toBe(0);
  });

  it('rings once and restarts for the next round', () => {
    c.start(0);
    c.ring();
    expect(c.state).toBe('ringing');
    expect(c.isDue(99_000)).toBe(false);

    c.restart(true, 80_000);
    expect(c.state).toBe('running');
    expect(c.endAt).toBe(140_000);

    c.ring();
    c.restart(false);
    expect(c.state).toBe('idle');
  });
});

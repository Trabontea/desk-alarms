// ===== Countdown logic for one alarm (no DOM, no sound: just time) =====
// The timer stores the moment it ends (endAt) while running, and the time left
// (remaining) while stopped. Using real timestamps keeps it accurate even when
// the browser slows down timers in background tabs.

export class Countdown {
  constructor(minutes) {
    this.duration = minutes * 60 * 1000;
    this.reset();
  }

  /** Back to the full duration, stopped. */
  reset() {
    this.remaining = this.duration;
    this.endAt = null;
    this.ringing = false;
  }

  /** Start or resume counting down. */
  start(now = Date.now()) {
    if (this.ringing || this.endAt) return;
    this.endAt = now + this.remaining;
  }

  /** Freeze the countdown where it is. */
  pause(now = Date.now()) {
    if (!this.endAt) return;
    this.remaining = Math.max(0, this.endAt - now);
    this.endAt = null;
  }

  /** Milliseconds left (never negative). */
  timeLeft(now = Date.now()) {
    return Math.max(0, this.endAt ? this.endAt - now : this.remaining);
  }

  /** 0 to 100: how much of the duration has passed. */
  elapsedPercent(now = Date.now()) {
    return ((this.duration - this.timeLeft(now)) / this.duration) * 100;
  }

  /** True once when the countdown reaches zero and hasn't started ringing yet. */
  isDue(now = Date.now()) {
    return Boolean(this.endAt) && now >= this.endAt && !this.ringing;
  }

  /** Mark as ringing: the countdown stops at 00:00. */
  ring() {
    this.ringing = true;
    this.endAt = null;
    this.remaining = 0;
  }

  /** Stop ringing and begin the next round (running again if the app is running). */
  restart(running, now = Date.now()) {
    this.reset();
    if (running) this.start(now);
  }

  /** 'idle' | 'running' | 'paused' | 'ringing' */
  get state() {
    if (this.ringing) return 'ringing';
    if (this.endAt) return 'running';
    if (this.remaining < this.duration) return 'paused';
    return 'idle';
  }
}

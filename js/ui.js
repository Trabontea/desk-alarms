// ===== Drawing the page: timer cards, buttons and the tab title =====

export const APP_TITLE = 'Desk Alarms';

const STATUS_TEXT = {
  idle: 'Ready',
  running: 'Running',
  paused: 'Paused',
  ringing: 'Ringing',
};

/** 125000 ms -> "02:05" */
export function formatDuration(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = String(Math.floor(total / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');
  return `${m}:${s}`;
}

/** Timestamp -> local clock time, e.g. "14:35" */
function formatClock(timestamp) {
  return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function footerText(countdown) {
  switch (countdown.state) {
    case 'running': return `Rings at ${formatClock(countdown.endAt)}`;
    case 'paused': return 'Paused, press Resume to continue';
    case 'ringing': return 'Time for a break!';
    default: return 'Starts when you press Start';
  }
}

/** Update one timer card to match its countdown. */
export function renderCard(card, countdown, now = Date.now()) {
  const { state } = countdown;
  card.dataset.state = state; // the CSS styles each state
  card.querySelector('.time').textContent = formatDuration(countdown.timeLeft(now));
  card.querySelector('.status').textContent = STATUS_TEXT[state];
  card.querySelector('.next').textContent = footerText(countdown);
  // The ring empties as time passes (pathLength is 100, so the offset is a percentage)
  card.querySelector('.ring-fill').style.strokeDashoffset = String(countdown.elapsedPercent(now));
}

/** Show the next countdown in the browser tab, e.g. "12:34 · Desk Break Alarms". */
export function renderTabTitle(countdowns, now = Date.now()) {
  const running = countdowns.filter(c => c.state === 'running');
  if (running.length === 0) {
    document.title = APP_TITLE;
    return;
  }
  const next = Math.min(...running.map(c => c.timeLeft(now)));
  document.title = `${formatDuration(next)} · ${APP_TITLE}`;
}

/**
 * Enable/disable the Start, Pause and Reset buttons.
 * @param {'idle' | 'running' | 'paused'} appState
 */
export function renderControls({ start, pause, reset }, appState) {
  start.disabled = appState === 'running';
  start.textContent = appState === 'paused' ? 'Resume' : 'Start';
  pause.disabled = appState !== 'running';
  reset.disabled = appState === 'idle';
}

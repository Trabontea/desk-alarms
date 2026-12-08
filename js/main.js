// ===== App entry point: connects the countdowns, sound, popups and buttons =====
import { ALARMS, TICK_MS } from './config.js';
import { Countdown } from './timer.js';
import { initAudio, startAlarmSound } from './sound.js';
import { requestNotificationPermission, notify } from './notifications.js';
import { renderCard, renderTabTitle, renderControls } from './ui.js';
import { initThemeToggle } from './theme.js';
import { renderAttention, startVibration, stopVibration } from './attention.js';

const buttons = {
  start: document.getElementById('btn-start'),
  pause: document.getElementById('btn-pause'),
  reset: document.getElementById('btn-reset'),
};

// One entry per alarm: its settings, its countdown and its elements on the page
const alarms = ALARMS.map(config => ({
  config,
  countdown: new Countdown(config.minutes),
  card: document.getElementById(`timer-${config.id}`),
  dialog: document.getElementById(`dialog-${config.id}`),
  stopSound: null,
}));

let appState = 'idle'; // 'idle' | 'running' | 'paused'
let ticker = null;

// ----- Drawing -----
function render() {
  const now = Date.now();
  for (const alarm of alarms) renderCard(alarm.card, alarm.countdown, now);
  renderTabTitle(alarms.map(a => a.countdown), now);
  renderAttention(alarms.filter(a => a.countdown.ringing).map(a => a.config.notification.title), now);
  renderControls(buttons, appState);
}

// ----- Ringing -----
function ring(alarm) {
  alarm.countdown.ring();
  alarm.stopSound = startAlarmSound(alarm.config.tone);
  if (!alarm.dialog.open) alarm.dialog.showModal();
  notify(alarm.config.id, alarm.config.notification);
  startVibration();
}

/** "Done" in the popup: silence the alarm and start its next round. */
function dismiss(alarm) {
  alarm.stopSound?.();
  alarm.stopSound = null;
  stopVibration();
  if (alarm.dialog.open) alarm.dialog.close();
  alarm.countdown.restart(appState === 'running');
  render();
}

function tick() {
  const now = Date.now();
  for (const alarm of alarms) {
    if (alarm.countdown.isDue(now)) ring(alarm);
  }
  render();
}

// ----- Buttons -----
function start() {
  initAudio(); // must happen on a click so the browser allows sound later
  requestNotificationPermission();

  appState = 'running';
  for (const alarm of alarms) alarm.countdown.start();
  clearInterval(ticker);
  ticker = setInterval(tick, TICK_MS);
  tick();
}

function pause() {
  appState = 'paused';
  clearInterval(ticker);
  for (const alarm of alarms) alarm.countdown.pause();
  render();
}

function reset() {
  appState = 'idle';
  clearInterval(ticker);
  for (const alarm of alarms) {
    if (alarm.countdown.ringing) dismiss(alarm);
    alarm.countdown.reset();
  }
  render();
}

// ----- Wire up events -----
buttons.start.addEventListener('click', start);
buttons.pause.addEventListener('click', pause);
buttons.reset.addEventListener('click', reset);

for (const alarm of alarms) {
  alarm.dialog.querySelector('[data-dismiss]').addEventListener('click', () => dismiss(alarm));
  // Pressing Esc on a popup counts as "Done" too
  alarm.dialog.addEventListener('cancel', event => {
    event.preventDefault();
    dismiss(alarm);
  });
}

initThemeToggle(document.getElementById('theme-toggle'));
render();

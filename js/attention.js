// ===== Extra ways to grab attention while an alarm rings =====
// The sound and the popup only help if you are looking at the page or can hear it.
// These also work when the tab is in the background: the tab title and the
// favicon flash, and phones vibrate.

const FLASH_MS = 1000; // how long each flash phase lasts (slow enough to be safe for photosensitivity)
const FLASH_TITLE = '⏰⏰⏰ ALARM ⏰⏰⏰';
const VIBRATION = [400, 200, 400, 200, 800]; // ms on, off, on, ...

// Red version of favicon.svg: same alarm clock, alarm colors
export const ALERT_FAVICON =
  'data:image/svg+xml,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <path d="M6 18a12 12 0 0 1 16-11z" fill="#fde047"/>
  <path d="M58 18a12 12 0 0 0-16-11z" fill="#fde047"/>
  <path d="M16 54l-5 7M48 54l5 7" stroke="#fde047" stroke-width="4" stroke-linecap="round"/>
  <circle cx="32" cy="35" r="24" fill="#ef4444"/>
  <circle cx="32" cy="35" r="19" fill="#fff"/>
  <path d="M32 35V22M32 35l9 6" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>
  <circle cx="32" cy="35" r="3" fill="#ef4444"/>
</svg>`);

/**
 * Flash the tab title and favicon while any alarm rings. Call it on every redraw,
 * after renderTabTitle(): with no messages it puts the normal favicon back.
 * @param {string[]} messages titles of the alarms that are ringing, e.g. ["Time to get up!"]
 */
export function renderAttention(messages, now = Date.now()) {
  const icon = document.querySelector('link[rel="icon"]');
  if (icon && !icon.dataset.normalHref) icon.dataset.normalHref = icon.getAttribute('href');

  if (messages.length === 0) {
    if (icon) icon.setAttribute('href', icon.dataset.normalHref);
    return;
  }

  const phase = Math.floor(now / FLASH_MS);
  if (phase % 2 === 0) {
    // Several alarms ringing: take turns showing each message
    document.title = `🔔 ${messages[(phase / 2) % messages.length]}`;
    if (icon) icon.setAttribute('href', ALERT_FAVICON);
  } else {
    document.title = FLASH_TITLE;
    if (icon) icon.setAttribute('href', icon.dataset.normalHref);
  }
}

/** Vibrate the device (phones; ignored where not supported). */
export function startVibration() {
  navigator.vibrate?.(VIBRATION);
}

export function stopVibration() {
  navigator.vibrate?.(0);
}

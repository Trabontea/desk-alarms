// ===== Desktop notifications (shown even when the browser is minimized) =====

const supported = 'Notification' in window;

/** Ask once for permission. Must be called from a user action (e.g. the Start click). */
export function requestNotificationPermission() {
  if (supported && Notification.permission === 'default') {
    Notification.requestPermission();
  }
}

/** Show a notification if the user allowed them; otherwise do nothing. */
export function notify(tag, { title, body }) {
  if (!supported || Notification.permission !== 'granted') return;
  const n = new Notification(title, { body, tag, requireInteraction: true });
  n.onclick = () => {
    window.focus();
    n.close();
  };
}

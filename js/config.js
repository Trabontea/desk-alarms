// ===== Settings: everything you might want to change lives here =====

// Durations in minutes. Tip: set to 0.1 (6 seconds) while testing.
export const STAND_MINUTES = 0.1;
export const WATER_MINUTES = 60;

// Alarm loudness: 0 (silent) to 1 (maximum the browser can output).
export const VOLUME = 1.0;

// How often the countdown is checked and redrawn (ms).
export const TICK_MS = 250;

// How often the alarm sound repeats while ringing (ms).
export const SOUND_REPEAT_MS = 2000;

// One entry per alarm. `id` matches the HTML: #timer-<id> card and #dialog-<id> popup.
export const ALARMS = [
  {
    id: 'stand',
    minutes: STAND_MINUTES,
    tone: 2000, // beep pitch (Hz)
    notification: {
      title: 'Time to get up!',
      body: `You have been sitting for ${STAND_MINUTES} minutes. Stand up and stretch.`,
    },
  },
  {
    id: 'water',
    minutes: WATER_MINUTES,
    tone: 1500, // a bit lower, so you can tell the two alarms apart
    notification: {
      title: 'Drink some water!',
      body: 'Time for a glass of water to stay hydrated.',
    },
  },
];

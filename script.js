// ===== Configuration =====
// Durations in minutes. Tip: set to 0.1 (6 seconds) while testing.
const standAlarm = 45;
const waterAlarm = 60;


const ALARMS = {
  stand: {
    minutes: standAlarm,
    card: document.getElementById('timer-stand'),
    dialog: document.getElementById('dialog-stand'),
    title: 'Time to get up!',
    body: 'You have been sitting for 45 minutes. Stand up and stretch.',
    tone: 2000, // alarm beep pitch (Hz)
  },
  water: {
    minutes: waterAlarm,
    card: document.getElementById('timer-water'),
    dialog: document.getElementById('dialog-water'),
    title: 'Drink some water!',
    body: 'An hour has passed. Have a glass of water.',
    tone: 1500, // a bit lower, so you can tell the two alarms apart
  },
};

const btnStart = document.getElementById('btn-start');
const btnPause = document.getElementById('btn-pause');
const btnReset = document.getElementById('btn-reset');

let ticker = null;   // setInterval id
let running = false;
let audioCtx = null;

// Each alarm keeps either an end timestamp (when running) or remaining ms (when paused).
for (const alarm of Object.values(ALARMS)) {
  alarm.remaining = alarm.minutes * 60 * 1000;
  alarm.endAt = null;
  alarm.ringing = false;
  alarm.soundLoop = null;
}

// ===== Helpers =====
function format(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = String(Math.floor(total / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function render() {
  for (const alarm of Object.values(ALARMS)) {
    const duration = alarm.minutes * 60 * 1000;
    const left = alarm.endAt ? alarm.endAt - Date.now() : alarm.remaining;
    alarm.card.querySelector('.time').textContent = format(left);
    const pct = Math.min(100, ((duration - Math.max(0, left)) / duration) * 100);
    alarm.card.querySelector('.fill').style.width = `${pct}%`;
  }
  // Show the next countdown in the tab title
  if (running) {
    const next = Math.min(
      ...Object.values(ALARMS).filter(a => a.endAt).map(a => a.endAt - Date.now())
    );
    document.title = Number.isFinite(next) ? `${format(next)} · Desk Break Alarms` : 'Desk Break Alarms';
  } else {
    document.title = 'Desk Break Alarms';
  }
}

// ===== Sound (generated with Web Audio API, no files needed) =====
// Loudness: 0 to 1. 1 is the maximum the browser can output.
const VOLUME = 1.0;
let master = null;      // volume control -> speakers
let masterIn = null;    // compressor; all beeps connect here

function ensureAudio() {
  if (!audioCtx) {
    audioCtx = new AudioContext();
    // The compressor raises perceived loudness and prevents distortion when tones overlap
    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.value = -20;
    compressor.knee.value = 0;
    compressor.ratio.value = 12;
    compressor.attack.value = 0.002;
    compressor.release.value = 0.1;
    master = audioCtx.createGain();
    master.gain.value = VOLUME;
    compressor.connect(master).connect(audioCtx.destination);
    masterIn = compressor;
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

function beep(freq, start, length) {
  // A square wave with sharp on/off edges: the piercing "digital alarm clock" beep.
  // A second, slightly detuned square adds a buzzing edge.
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(1, start + 0.005);
  gain.gain.setValueAtTime(1, start + length - 0.005);
  gain.gain.linearRampToValueAtTime(0, start + length);
  gain.connect(masterIn);

  for (const f of [freq, freq * 1.01]) {
    const osc = audioCtx.createOscillator();
    osc.type = 'square';
    osc.frequency.value = f;
    osc.connect(gain);
    osc.start(start);
    osc.stop(start + length + 0.02);
  }
}

// Classic alarm clock pattern: "beep-beep-beep-beep ... beep-beep-beep-beep"
// Plays two bursts of 4 beeps; the loop in ring() calls this every 2 seconds.
function playChime(pitch) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  const BEEP = 0.1;  // beep length (s)
  const GAP = 0.07;  // silence between beeps (s)
  for (const burstStart of [0, 1]) {
    for (let i = 0; i < 4; i++) {
      beep(pitch, t + burstStart + i * (BEEP + GAP), BEEP);
    }
  }
}

// ===== Alarm logic =====
function ring(key) {
  const alarm = ALARMS[key];
  alarm.ringing = true;
  alarm.endAt = null;
  alarm.remaining = 0;
  alarm.card.classList.add('ringing');

  // Repeat the chime every 2 seconds until the user dismisses the popup
  playChime(alarm.tone);
  alarm.soundLoop = setInterval(() => playChime(alarm.tone), 2000);

  if (!alarm.dialog.open) alarm.dialog.showModal();

  // System notification (visible even if the browser is minimized)
  if ('Notification' in window && Notification.permission === 'granted') {
    const n = new Notification(alarm.title, { body: alarm.body, tag: key, requireInteraction: true });
    n.onclick = () => { window.focus(); n.close(); };
  }
}

function dismiss(key) {
  const alarm = ALARMS[key];
  clearInterval(alarm.soundLoop);
  alarm.soundLoop = null;
  alarm.ringing = false;
  alarm.card.classList.remove('ringing');
  alarm.dialog.close();

  // Restart this alarm's countdown for the next cycle
  alarm.remaining = alarm.minutes * 60 * 1000;
  alarm.endAt = running ? Date.now() + alarm.remaining : null;
  render();
}

function tick() {
  const now = Date.now();
  for (const [key, alarm] of Object.entries(ALARMS)) {
    if (alarm.endAt && now >= alarm.endAt && !alarm.ringing) ring(key);
  }
  render();
}

function start() {
  ensureAudio(); // must be created on a user click so sound is allowed later
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }

  running = true;
  for (const alarm of Object.values(ALARMS)) {
    if (!alarm.ringing) alarm.endAt = Date.now() + alarm.remaining;
  }
  clearInterval(ticker);
  ticker = setInterval(tick, 250);

  btnStart.disabled = true;
  btnPause.disabled = false;
  btnReset.disabled = false;
  tick();
}

function pause() {
  running = false;
  clearInterval(ticker);
  for (const alarm of Object.values(ALARMS)) {
    if (alarm.endAt) {
      alarm.remaining = Math.max(0, alarm.endAt - Date.now());
      alarm.endAt = null;
    }
  }
  btnStart.disabled = false;
  btnStart.textContent = 'Resume';
  btnPause.disabled = true;
  render();
}

function reset() {
  running = false;
  clearInterval(ticker);
  for (const key of Object.keys(ALARMS)) {
    const alarm = ALARMS[key];
    if (alarm.ringing) dismiss(key);
    alarm.remaining = alarm.minutes * 60 * 1000;
    alarm.endAt = null;
  }
  btnStart.disabled = false;
  btnStart.textContent = 'Start';
  btnPause.disabled = true;
  btnReset.disabled = true;
  render();
}

// ===== Events =====
btnStart.addEventListener('click', start);
btnPause.addEventListener('click', pause);
btnReset.addEventListener('click', reset);

document.querySelectorAll('[data-dismiss]').forEach(btn => {
  btn.addEventListener('click', () => dismiss(btn.dataset.dismiss));
});

// Pressing Esc on a popup counts as "Done" too
for (const [key, alarm] of Object.entries(ALARMS)) {
  alarm.dialog.addEventListener('cancel', e => {
    e.preventDefault();
    dismiss(key);
  });
}

render();

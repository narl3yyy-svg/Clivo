// Clivo in the browser: a bubble level when the phone lies flat, an angle gauge when it
// stands on an edge. The same readings, smoothing, tolerances and calibration as the
// Android app. Everything happens on the device; nothing is sent anywhere.

import { qrSvg } from './qr.js';

const $ = (s) => document.querySelector(s);

const BG = '#12181e';
const ACCENT = '#4dd0e1';
const LEVEL = '#7cfc00';
const OFF = '#ffa726';
const GRAY = '#808080';
const LTGRAY = '#cccccc';
const ALPHA = 0.15; // low-pass smoothing for gravity (lower = smoother)
const LEVEL_TOLERANCE = 0.5; // degrees that still count as level
const MAX_TILT = 20; // tilt that pushes the bubble to the outer ring

const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const deg = (r) => (r * 180) / Math.PI;
const rad = (d) => (d * Math.PI) / 180;
const wrap = (d) => ((((d + 180) % 360) + 360) % 360) - 180;

/* ---------------------------------------------------------------- state */
const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem(`clivo-${k}`);
      return v === null ? d : JSON.parse(v);
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(`clivo-${k}`, JSON.stringify(v));
    } catch {}
  },
};
let off = store.get('calibration', { x: 0, y: 0, a: 0 });
let g = null; // smoothed gravity in screen axes (x right, y up, z out of the screen)
let held = false;
let reading = null;
let message = null;

/* ---------------------------------------------------------------- sensor */
// The screen's rotation from the device's natural (portrait) orientation, Android-style:
// 90 means the picture is turned 90° counter-clockwise (the phone was turned clockwise).
function screenAngle() {
  if (screen.orientation && typeof screen.orientation.angle === 'number') return screen.orientation.angle;
  return (360 - (window.orientation || 0)) % 360;
}

let motionEvents = 0; // devicemotion events seen (with or without data), for the diagnosis
function onMotion(e) {
  motionEvents++;
  const a = e.accelerationIncludingGravity;
  if (!a || a.x === null || a.y === null || a.z === null) return;
  let { x, y, z } = a;
  // iOS reports gravity with the opposite sign to the standard (and Android).
  if (iOS) [x, y, z] = [-x, -y, -z];
  feed(x, y, z, 'motion');
}

// Chrome, Edge and Samsung Internet on Android also offer the Generic Sensor API, which
// reports exactly why a sensor can't be used (blocked, missing...). Same axes as Android.
let sensor = null;
let sensorError = '';
function startGravitySensor() {
  const Ctor = window.GravitySensor || window.Accelerometer;
  if (!Ctor || sensor) return;
  try {
    sensor = new Ctor({ frequency: 30, referenceFrame: 'device' });
    sensor.addEventListener('reading', () => {
      if (sensor.x !== null && sensor.x !== undefined) feed(sensor.x, sensor.y, sensor.z, 'sensor');
    });
    sensor.addEventListener('error', (e) => {
      sensorError = `${e.error?.name || 'Error'}: ${e.error?.message || ''}`.trim();
      sensor = null;
    });
    sensor.start();
  } catch (e) {
    sensorError = `${e.name}: ${e.message}`;
    sensor = null;
  }
}

let source = '';
function feed(x, y, z, from) {
  if (!source) source = from;
  // Device axes to screen axes, so readings match what is drawn if the page rotates.
  const t = rad(screenAngle());
  const sx = x * Math.cos(t) + y * Math.sin(t);
  const sy = -x * Math.sin(t) + y * Math.cos(t);
  if (!g) g = [sx, sy, z];
  else {
    g[0] += ALPHA * (sx - g[0]);
    g[1] += ALPHA * (sy - g[1]);
    g[2] += ALPHA * (z - g[2]);
  }
  sawSensor = true;
  if (!held) update();
}

const rawX = () => deg(Math.atan2(g[0], Math.hypot(g[1], g[2])));
const rawY = () => deg(Math.atan2(g[1], Math.hypot(g[0], g[2])));
const rawAngle = () => deg(Math.atan2(g[0], g[1]));
// Lying flat when gravity is mostly along Z (screen within ~45° of horizontal).
const isFlat = () => {
  const n = Math.hypot(g[0], g[1], g[2]);
  return n > 0 && Math.abs(g[2]) / n > 0.707;
};

function update() {
  if (!g) return;
  reading = { flat: isFlat(), x: rawX() - off.x, y: rawY() - off.y, angle: wrap(rawAngle() - off.a) };
  requestDraw();
}

/* ---------------------------------------------------------------- drawing */
const canvas = $('[data-gauge]');
const ctx = canvas.getContext('2d');
let drawQueued = false;
function requestDraw() {
  if (drawQueued) return;
  drawQueued = true;
  requestAnimationFrame(() => {
    drawQueued = false;
    draw();
  });
}

const MONO = 'ui-monospace, "SF Mono", "Roboto Mono", Menlo, Consolas, monospace';
const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
function text(str, x, y, size, color, bold = false, mono = false) {
  ctx.font = `${bold ? '700 ' : ''}${size}px ${mono ? MONO : SANS}`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText(str, x, y);
}
function circle(x, y, r, stroke, width = 2) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}
function line(x1, y1, x2, y2, color, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function draw() {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, w, h);
  ctx.textBaseline = 'alphabetic';
  if (message) return text(message, w / 2, h / 2, 16, LTGRAY);
  if (!reading) return text('Waiting for the motion sensor…', w / 2, h / 2, 16, LTGRAY);
  if (reading.flat) drawBubble(w, h);
  else drawEdge(w, h);
  if (held) text('HOLD', w / 2, 30, 16, OFF, true);
}

function drawBubble(w, h) {
  const { x: tx, y: ty } = reading;
  const cx = w / 2;
  const cy = h * 0.42;
  const r = Math.min(w, h * 0.75) * 0.42;
  circle(cx, cy, r, GRAY);
  circle(cx, cy, r * 0.5, GRAY);
  line(cx - r, cy, cx + r, cy, GRAY);
  line(cx, cy - r, cx, cy + r, GRAY);

  const level = Math.abs(tx) < LEVEL_TOLERANCE && Math.abs(ty) < LEVEL_TOLERANCE;
  const br = r * 0.14;
  circle(cx, cy, br * 1.15, level ? LEVEL : ACCENT);
  // The bubble floats toward the raised side.
  let bx = (tx / MAX_TILT) * r;
  let by = (-ty / MAX_TILT) * r;
  const d = Math.hypot(bx, by);
  const maxD = r - br;
  if (d > maxD) {
    bx *= maxD / d;
    by *= maxD / d;
  }
  ctx.beginPath();
  ctx.arc(cx + bx, cy + by, br, 0, Math.PI * 2);
  ctx.fillStyle = level ? LEVEL : OFF;
  ctx.fill();

  const textY = Math.min(cy + r + 64, h - 64);
  const sign = (v) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(1)}`;
  text(`X ${sign(tx)}°   Y ${sign(ty)}°`, cx, textY, Math.min(34, w / 11), '#fff', true, true);
  // sin(X) and sin(Y) are the gravity components along the screen axes, so together
  // they give the angle between the screen and level.
  const total = deg(Math.asin(Math.min(1, Math.hypot(Math.sin(rad(tx)), Math.sin(rad(ty))))));
  text(`Tilt ${total.toFixed(1)}°`, cx, textY + 30, 16, LTGRAY);
  text('Lay flat on a surface • stand on an edge for angles', cx, h - 16, 14, LTGRAY);
  announce(level ? 'Level' : `Tilt ${total.toFixed(1)} degrees`);
}

function drawEdge(w, h) {
  const { angle } = reading;
  const cx = w / 2;
  const cy = h * 0.42;
  const r = Math.min(w, h * 0.75) * 0.42;
  // Deviation from the nearest horizontal/vertical, which is what a level shows.
  const dev = angle - Math.round(angle / 90) * 90;
  const level = Math.abs(dev) < LEVEL_TOLERANCE;

  circle(cx, cy, r, GRAY);
  for (let d = 0; d < 360; d += 15) {
    const a = rad(d);
    const inner = d % 90 === 0 ? r * 0.85 : r * 0.93;
    line(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner, cx + Math.cos(a) * r, cy + Math.sin(a) * r, GRAY);
  }
  // A plumb line: always shows true horizontal in the world.
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rad(angle));
  line(-r * 0.95, 0, r * 0.95, 0, level ? LEVEL : OFF, 4);
  ctx.restore();

  const textY = Math.min(cy + r + 72, h - 64);
  text(`${Math.abs(dev).toFixed(1)}°`, cx, textY, 56, level ? LEVEL : '#fff', true, true);
  text(`Rotation ${angle >= 0 ? '+' : '−'}${Math.abs(angle).toFixed(1)}°`, cx, textY + 30, 16, LTGRAY);
  text("Hold the phone's edge against the surface", cx, h - 16, 14, LTGRAY);
  announce(level ? 'Level' : `${Math.abs(dev).toFixed(1)} degrees off level`);
}

let lastAnnounce = '';
let lastAnnounceAt = 0;
function announce(s) {
  // Screen readers: say the reading at most every two seconds.
  if (s === lastAnnounce || Date.now() - lastAnnounceAt < 2000) return;
  lastAnnounce = s;
  lastAnnounceAt = Date.now();
  $('[data-readout]').textContent = s;
}

new ResizeObserver(requestDraw).observe(canvas);

/* ---------------------------------------------------------------- buttons */
let toastTimer;
function toast(msg) {
  const t = $('[data-toast]');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 2200);
}

function calibrate() {
  if (!g) return;
  let what;
  if (isFlat()) {
    off = { ...off, x: rawX(), y: rawY() };
    what = 'Flat calibration saved';
  } else {
    // Snap to the nearest edge (0/90/180/-90) so any side can be zeroed.
    const a = rawAngle();
    off = { ...off, a: a - Math.round(a / 90) * 90 };
    what = 'Edge calibration saved';
  }
  store.set('calibration', off);
  if (!held) update();
  toast(`${what} (long-press to reset)`);
}

function resetCalibration() {
  off = { x: 0, y: 0, a: 0 };
  store.set('calibration', off);
  if (!held) update();
  toast('Calibration reset');
}

const calBtn = $('[data-calibrate]');
let pressTimer = null;
let longPressed = false;
calBtn.addEventListener('pointerdown', () => {
  longPressed = false;
  pressTimer = setTimeout(() => {
    longPressed = true;
    navigator.vibrate?.(30);
    resetCalibration();
  }, 600);
});
for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) calBtn.addEventListener(ev, () => clearTimeout(pressTimer));
calBtn.addEventListener('click', () => {
  if (!longPressed) calibrate();
});
calBtn.addEventListener('contextmenu', (e) => e.preventDefault());

const holdBtn = $('[data-hold]');
holdBtn.addEventListener('click', () => {
  held = !held;
  holdBtn.textContent = held ? 'Release' : 'Hold';
  holdBtn.setAttribute('aria-pressed', held);
  if (!held) update();
  requestDraw();
});

/* ---------------------------------------------------------------- start */
// Keep the screen on while measuring, like the Android app.
let wakeLock = null;
async function keepAwake() {
  try {
    if (document.visibilityState === 'visible' && navigator.wakeLock) wakeLock = await navigator.wakeLock.request('screen');
  } catch {}
}
// The browser drops the wake lock when the tab is hidden; take it again on return.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && (!wakeLock || wakeLock.released)) keepAwake();
});

let sawSensor = false;
let listening = false;
function listen() {
  if (listening) return;
  listening = true;
  window.addEventListener('devicemotion', onMotion);
  startGravitySensor();
  keepAwake();
  requestDraw();
}

// Wait up to `ms` for the first real reading.
const gotReading = (ms) =>
  new Promise((resolve) => {
    const t0 = Date.now();
    const tick = () => (sawSensor ? resolve(true) : Date.now() - t0 > ms ? resolve(false) : setTimeout(tick, 100));
    tick();
  });

const iOSAsk = () => 'DeviceMotionEvent' in window && typeof DeviceMotionEvent.requestPermission === 'function';
// A mouse or trackpad as the main pointer means a computer (even with a touchscreen).
const isComputer = () => matchMedia('(pointer: fine)').matches;

/** On a computer: offer the phone. */
function showComputer() {
  $('[data-qr]').innerHTML = qrSvg(location.href.split('#')[0], { label: 'Link to open Clivo on your phone' });
  $('[data-qr-wrap]').hidden = false;
  $('[data-nosensor]').hidden = false;
  message = 'No motion sensor on this device';
  requestDraw();
}

/** On a phone or tablet that sends no data: say why, as precisely as the browser lets us. */
async function showProblem() {
  let blocked = /NotAllowed|Security/.test(sensorError);
  try {
    const states = await Promise.all(['accelerometer', 'gyroscope'].map((name) => navigator.permissions.query({ name }).then((r) => r.state)));
    if (states.includes('denied')) blocked = true;
  } catch {}
  $('[data-nosensor-title]').textContent = 'Clivo can’t read the motion sensor';
  $('[data-nosensor-text]').textContent = blocked
    ? 'Motion sensors are blocked for this site. In Chrome: tap the icon left of the address › Permissions (or Site settings) › Motion sensors › Allow. Then reload this page.'
    : iOS
      ? 'Allow motion access: Settings › Safari › Advanced › Website Data, remove apps.narl3y.bid, then reload this page and tap Start › Allow.'
      : 'Your browser isn’t sharing motion data with this page. Check that motion sensors are allowed for this site (Chrome: Settings › Site settings › Motion sensors), close other tabs that use sensors, and reload. If it still fails, try Chrome.';
  $('[data-qr-wrap]').hidden = true;
  $('[data-details]').textContent = `Details: ${navigator.userAgent.match(/(SamsungBrowser|Firefox|EdgA|OPR|Chrome|Safari)\/[\d.]+/)?.[0] || 'browser'} · motion events ${motionEvents} · sensor ${sensorError || (window.GravitySensor || window.Accelerometer ? 'no readings' : 'not offered')}${blocked ? ' · blocked' : ''}`;
  $('[data-details]').hidden = false;
  $('[data-retry]').hidden = false;
  $('[data-nosensor]').hidden = false;
}
$('[data-retry]').addEventListener('click', () => location.reload());

// Safari on iPhone and iPad (and a few others) only share motion after a tap on a button.
function askWithTap() {
  $('[data-start]').hidden = false;
  $('[data-go]').addEventListener('click', async () => {
    try {
      await DeviceMotionEvent.requestPermission();
    } catch {}
    $('[data-start]').hidden = true;
    listen();
    startGravitySensor();
    if (!(await gotReading(2500))) showProblem();
  }, { once: true });
}

async function start() {
  if (iOS && iOSAsk()) return askWithTap(); // iPhone and iPad send nothing before a tap
  listen(); // Android and everything else: just listen
  if (await gotReading(1500)) return;
  if (isComputer()) return showComputer();
  if (iOSAsk()) return askWithTap();
  if (!(await gotReading(2500))) showProblem();
}
start();

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

const root = document.documentElement;
const clock = document.querySelector<HTMLButtonElement>('#clock')!;
const time = clock.querySelector('time')!;
const conditions = document.querySelector<HTMLElement>('#weather')!;
const formatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit',
});

let mode = 'auto';
let daylight: boolean | undefined;
let skyMinutes = 720;
const path = document.querySelector<HTMLElement>('.sun-path');
const visualPath = document.querySelector<HTMLElement>('.celestial-visual-path');
const bodies = [...document.querySelectorAll<HTMLElement>('.celestial')];
let drag: { id: number; x: number; y: number; startX: number; startY: number; xSign: number; ySign: number; xWeight: number; yWeight: number; moved: boolean } | undefined;

// The two illustrated plates are blended; the sun and moon orbit on opposite
// sides, so each rises as the other descends behind the skyline.
function mixColours(from: number[], to: number[], amount: number) {
  return from.map((value, i) => Math.round(value + (to[i] - value) * amount));
}
function clamp(value: number) { return Math.max(0, Math.min(1, value)); }
function smooth(value: number) { const t = clamp(value); return t * t * (3 - 2 * t); }

function setSky(minutes: number) {
  skyMinutes = ((minutes % 1440) + 1440) % 1440;
  const angle = (skyMinutes / 60 - 6) * Math.PI / 12;
  const altitude = Math.sin(angle);
  const x = 77 + 12 * Math.cos(angle);
  const y = 49 - 24 * altitude;
  const nightOpacity = smooth((.20 - altitude) / .40);
  const tint = .23 * Math.sin(Math.PI * nightOpacity);
  const sky = mixColours(mixColours([254, 239, 219], [3, 5, 31], nightOpacity), [255, 133, 95], tint);
  const dayGround = window.matchMedia('(max-width: 760px)').matches ? [16, 26, 42] : [18, 28, 44];
  const ground = mixColours(mixColours(dayGround, [2, 5, 27], nightOpacity), [255, 133, 95], tint);
  root.style.setProperty('--sky', `rgb(${sky.join(' ')})`);
  root.style.setProperty('--ground', `rgb(${ground.join(' ')})`);
  root.style.setProperty('--night-opacity', String(nightOpacity));
  root.style.setProperty('--sunset-tint', String(tint));
  root.style.setProperty('--sun-x', `${x}%`);
  root.style.setProperty('--sun-y', `${y}%`);
  root.style.setProperty('--moon-x', `${154 - x}%`);
  root.style.setProperty('--moon-y', `${98 - y}%`);
  // Only one body is visible at the horizon. A small minimum opacity keeps
  // the newly risen body discoverable and draggable during the handoff.
  root.style.setProperty('--sun-opacity', String(altitude >= 0 ? .4 + .6 * smooth(altitude / .09) : 0));
  root.style.setProperty('--moon-opacity', String(altitude < 0 ? .4 + .6 * smooth(-altitude / .09) : 0));
  root.dataset.scene = nightOpacity > .5 ? 'night' : 'day';
  const hours = Math.floor(skyMinutes / 60);
  const mins = Math.floor(skyMinutes % 60);
  const label = hours < 5 ? 'night' : hours < 7 ? 'sunrise' : hours < 12 ? 'morning' : hours < 17 ? 'afternoon' : hours < 19 ? 'sunset' : 'night';
  const value = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}, ${label}`;
  const active = altitude >= 0 ? 'sun' : 'moon';
  for (const body of bodies) {
    body.setAttribute('aria-valuenow', String(Math.floor(skyMinutes)));
    body.setAttribute('aria-valuetext', value);
    const visible = body.dataset.body === active;
    body.tabIndex = visible ? 0 : -1;
    body.setAttribute('aria-hidden', String(!visible));
  }
}

function setManualSky(minutes: number) {
  mode = 'custom';
  document.querySelectorAll<HTMLInputElement>('input[name="scene"]').forEach(input => { input.checked = false; });
  setSky(minutes);
}

path?.addEventListener('pointerdown', event => {
  const body = (event.target as Element).closest<HTMLElement>('.celestial');
  if (!body) return;
  event.preventDefault();
  const direction = body.dataset.body === 'sun' ? 1 : -1;
  const angle = (skyMinutes / 60 - 6) * Math.PI / 12;
  const horizontal = -Math.sin(angle) * direction;
  const vertical = -Math.cos(angle) * direction;
  drag = {
    id: event.pointerId, x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY,
    xSign: horizontal < 0 ? -1 : 1, ySign: Math.abs(vertical) < .05 ? 1 : Math.sign(vertical),
    xWeight: .25 + .75 * Math.abs(horizontal), yWeight: .25 + .75 * Math.abs(vertical), moved: false,
  };
  path.setPointerCapture(event.pointerId);
});
path?.addEventListener('pointermove', event => {
  if (!drag || event.pointerId !== drag.id) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 3) drag.moved = true;
  if (drag.moved) {
    path.dataset.used = '';
    // Follow the orbit's local direction, while accepting either axis even
    // near the top or horizon. Keep that direction through a single gesture
    // so the sun-to-moon handoff does not reverse the drag unexpectedly.
    const xMinutes = dx * drag.xSign * 720 / Math.max(path.clientWidth * .24, 100);
    const yMinutes = dy * drag.ySign * 720 / Math.max(path.clientHeight * .48, 100);
    setManualSky(skyMinutes + (xMinutes * drag.xWeight + yMinutes * drag.yWeight) / (drag.xWeight + drag.yWeight));
  }
  drag.x = event.clientX;
  drag.y = event.clientY;
});
path?.addEventListener('pointerup', () => { drag = undefined; });
path?.addEventListener('pointercancel', () => { drag = undefined; });
path?.addEventListener('keydown', event => {
  const delta = event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -30 : event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 30 : 0;
  if (delta || event.key === 'Home' || event.key === 'End') {
    event.preventDefault();
    path.dataset.used = '';
    setManualSky(event.key === 'Home' ? 0 : event.key === 'End' ? 1439 : skyMinutes + delta);
    bodies.find(body => body.tabIndex === 0)?.focus();
  }
});

function updateClock() {
  const now = new Date();
  const london = formatter.format(now);
  time.textContent = london;
  time.dateTime = now.toISOString();
  clock.setAttribute('aria-label', `London ${london}, weather and skyline settings`);
  const hour = Number(london.slice(0, 2));
  const minute = Number(london.slice(3, 5));
  // The clock tower keeps London time even while visitors move the sun.
  root.style.setProperty('--hour-angle', `${hour % 12 * 30 + minute / 2}deg`);
  root.style.setProperty('--minute-angle', `${minute * 6}deg`);
  if (mode === 'auto') {
    let current = hour * 60 + minute;
    // The weather service corrects obvious seasonal daylight mismatches.
    if (daylight === false && hour >= 8 && hour < 17) current = 0;
    if (daylight === true && (hour < 5 || hour >= 21)) current = 720;
    setSky(current);
  } else if (mode === 'day') setSky(720);
  else if (mode === 'night') setSky(0);
}

function describe(code: number) {
  if (code >= 95) return 'Thunderstorms';
  if (code >= 85 || (code >= 71 && code <= 77)) return 'Snow';
  if (code >= 80) return 'Showers';
  if (code >= 61) return 'Rain';
  if (code >= 51) return 'Drizzle';
  if (code >= 45) return 'Fog';
  return ['Clear', 'Mostly clear', 'Partly cloudy', 'Overcast'][code] ?? 'Cloudy';
}

async function updateWeather() {
  try {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=51.5072&longitude=-0.1276&current=temperature_2m,weather_code,is_day,precipitation&timezone=Europe%2FLondon';
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error('No weather data');
    const { current } = await response.json();
    const { temperature_2m, weather_code, is_day, precipitation } = current;
    if (![temperature_2m, weather_code, precipitation].every(Number.isFinite) || ![0, 1].includes(is_day)) {
      throw new Error('Incomplete weather data');
    }

    daylight = is_day === 1;
    const sky = describe(weather_code);
    conditions.textContent = `${sky} in London, ${Math.round(temperature_2m)}°C`;
    if (sky === 'Snow') root.dataset.weather = 'snow';
    else if (precipitation > 0 || weather_code >= 51) root.dataset.weather = 'rain';
    else delete root.dataset.weather;
  } catch {
    daylight = undefined;
    delete root.dataset.weather;
    conditions.textContent = 'London weather is unavailable.';
  }
  updateClock();
}

document.querySelectorAll<HTMLInputElement>('input[name="scene"]').forEach(input => {
  input.addEventListener('change', () => {
    mode = input.value;
    updateClock();
  });
});

const pause = document.querySelector<HTMLInputElement>('#pause')!;
pause.addEventListener('change', () => root.toggleAttribute('data-paused', pause.checked));

clock.disabled = false;
updateClock();
if (path) path.dataset.ready = '';
if (visualPath) visualPath.dataset.ready = '';
setInterval(updateClock, 10_000);
updateWeather();
setInterval(updateWeather, 15 * 60_000);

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
const orbitPaths = document.querySelectorAll<HTMLElement>('.time-path');
const heroStyle = path?.parentElement?.style;
const sceneStyle = document.querySelector<HTMLElement>('.scene')?.style;
const bodies = [...document.querySelectorAll<HTMLElement>('.celestial')];
const sceneOptions = document.querySelectorAll<HTMLInputElement>('input[name="scene"]');
const mobileLayout = window.matchMedia('(max-width: 760px)');
let previousLighting: { night: number; mobile: boolean } | undefined;
let sliderMinute = -1;
let activeBody: 'sun' | 'moon' | undefined;
let drag: {
  id: number; x: number; y: number; startX: number; startY: number;
  minutes: number; minutesPerX: number; minutesPerY: number; moved: boolean;
} | undefined;
let dragFrame = 0;

// The two illustrated plates are blended; the sun and moon orbit on opposite
// sides, so each rises as the other descends behind the skyline.
function mixColours(from: number[], to: number[], amount: number) {
  return from.map((value, i) => Math.round(value + (to[i] - value) * amount));
}
function clamp(value: number) { return Math.max(0, Math.min(1, value)); }
function smooth(value: number) { const t = clamp(value); return t * t * (3 - 2 * t); }

function setLighting(nightOpacity: number) {
  const mobile = mobileLayout.matches;
  if (previousLighting?.night === nightOpacity && previousLighting.mobile === mobile) return;
  previousLighting = { night: nightOpacity, mobile };
  const tint = .23 * Math.sin(Math.PI * nightOpacity);
  const sky = mixColours(mixColours([254, 239, 219], [3, 5, 31], nightOpacity), [255, 133, 95], tint);
  const dayGround = mobile ? [16, 26, 42] : [18, 28, 44];
  const ground = mixColours(mixColours(dayGround, [2, 5, 27], nightOpacity), [255, 133, 95], tint);
  heroStyle?.setProperty('--sky', `rgb(${sky.join(' ')})`);
  root.style.setProperty('--ground', `rgb(${ground.join(' ')})`);
  sceneStyle?.setProperty('--night-opacity', String(nightOpacity));
  sceneStyle?.setProperty('--sunset-tint', String(tint));
  const scene = nightOpacity > .5 ? 'night' : 'day';
  if (root.dataset.scene !== scene) root.dataset.scene = scene;
}

function setSky(minutes: number) {
  skyMinutes = ((minutes % 1440) + 1440) % 1440;
  const angle = (skyMinutes / 60 - 6) * Math.PI / 12;
  const altitude = Math.sin(angle);
  const x = String(77 + 12 * Math.cos(angle));
  const y = String(49 - 24 * altitude);
  setLighting(smooth((.20 - altitude) / .40));
  // Only one body is visible at the horizon. A small minimum opacity keeps
  // the newly risen body discoverable and draggable during the handoff.
  const opacity = String(.4 + .6 * smooth(Math.abs(altitude) / .09));
  for (const orbit of orbitPaths) {
    orbit.style.setProperty('--sun-x', x);
    orbit.style.setProperty('--sun-y', y);
    orbit.style.setProperty('--sun-opacity', altitude >= 0 ? opacity : '0');
    orbit.style.setProperty('--moon-opacity', altitude < 0 ? opacity : '0');
  }

  const minute = Math.floor(skyMinutes);
  if (mode !== 'auto') setTowerTime(minute);
  if (minute !== sliderMinute) {
    sliderMinute = minute;
    const hours = Math.floor(minute / 60);
    const mins = minute % 60;
    const label = hours < 5 ? 'night' : hours < 7 ? 'sunrise' : hours < 12 ? 'morning' : hours < 17 ? 'afternoon' : hours < 19 ? 'sunset' : 'night';
    const value = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}, ${label}`;
    for (const body of bodies) {
      body.setAttribute('aria-valuenow', String(minute));
      body.setAttribute('aria-valuetext', value);
    }
  }
  const active = altitude >= 0 ? 'sun' : 'moon';
  if (active !== activeBody) {
    activeBody = active;
    for (const body of bodies) {
      const visible = body.dataset.body === active;
      body.tabIndex = visible ? 0 : -1;
      body.setAttribute('aria-hidden', String(!visible));
    }
  }
}

function setManualSky(minutes: number) {
  if (mode !== 'custom') {
    mode = 'custom';
    sceneOptions.forEach(input => { input.checked = false; });
  }
  setSky(minutes);
}

path?.addEventListener('pointerdown', event => {
  const body = (event.target as Element).closest<HTMLElement>('.celestial');
  if (!body || drag) return;
  event.preventDefault();
  const direction = body.dataset.body === 'sun' ? 1 : -1;
  const angle = (skyMinutes / 60 - 6) * Math.PI / 12;
  const horizontal = -Math.sin(angle) * direction;
  const vertical = -Math.cos(angle) * direction;
  const xWeight = .25 + .75 * Math.abs(horizontal);
  const yWeight = .25 + .75 * Math.abs(vertical);
  const weight = xWeight + yWeight;
  // Measure once before the gesture writes styles, to avoid forced layout on pointer moves.
  const xMinutes = 720 / Math.max(path.clientWidth * .24, 100);
  const yMinutes = 720 / Math.max(path.clientHeight * .48, 100);
  drag = {
    id: event.pointerId, x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY,
    minutes: skyMinutes,
    minutesPerX: xMinutes * (horizontal < 0 ? -1 : 1) * xWeight / weight,
    minutesPerY: yMinutes * (Math.abs(vertical) < .05 ? 1 : Math.sign(vertical)) * yWeight / weight,
    moved: false,
  };
  path.setPointerCapture(event.pointerId);
});

function renderDrag() {
  dragFrame = 0;
  if (drag) setManualSky(drag.minutes);
}

path?.addEventListener('pointermove', event => {
  if (!drag || event.pointerId !== drag.id) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 3) {
    drag.moved = true;
    path.dataset.used = '';
  }
  if (drag.moved) {
    // Follow the orbit's local direction, while accepting either axis even
    // near the top or horizon. Keep that direction through a single gesture
    // so the sun-to-moon handoff does not reverse the drag unexpectedly.
    drag.minutes += dx * drag.minutesPerX + dy * drag.minutesPerY;
    if (!dragFrame) dragFrame = requestAnimationFrame(renderDrag);
  }
  drag.x = event.clientX;
  drag.y = event.clientY;
});
function finishDrag(event: PointerEvent) {
  if (event.pointerId !== drag?.id) return;
  if (dragFrame) {
    cancelAnimationFrame(dragFrame);
    renderDrag();
  }
  drag = undefined;
}

path?.addEventListener('pointerup', finishDrag);
path?.addEventListener('pointercancel', finishDrag);
path?.addEventListener('lostpointercapture', finishDrag);
path?.addEventListener('keydown', event => {
  const delta = event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -30 : event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 30 : 0;
  if (delta || event.key === 'Home' || event.key === 'End') {
    event.preventDefault();
    path.dataset.used = '';
    setManualSky(event.key === 'Home' ? 0 : event.key === 'End' ? 1439 : skyMinutes + delta);
    bodies.find(body => body.tabIndex === 0)?.focus();
  }
});

function setTowerTime(minutes: number) {
  root.style.setProperty('--hour-angle', `${(minutes % 720) / 2}deg`);
  root.style.setProperty('--minute-angle', `${minutes % 60 * 6}deg`);
}

function updateClock() {
  const now = new Date();
  const london = formatter.format(now);
  time.textContent = london;
  time.dateTime = now.toISOString();
  clock.setAttribute('aria-label', `London ${london}, weather and skyline settings`);
  const hour = Number(london.slice(0, 2));
  const minute = Number(london.slice(3, 5));
  if (mode === 'auto') {
    setTowerTime(hour * 60 + minute);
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

sceneOptions.forEach(input => {
  input.addEventListener('change', () => {
    mode = input.value;
    updateClock();
  });
});
mobileLayout.addEventListener('change', () => setSky(skyMinutes));

const pause = document.querySelector<HTMLInputElement>('#pause')!;
pause.addEventListener('change', () => root.toggleAttribute('data-paused', pause.checked));

clock.disabled = false;
updateClock();
for (const orbit of orbitPaths) orbit.dataset.ready = '';
setInterval(updateClock, 10_000);
updateWeather();
setInterval(updateWeather, 15 * 60_000);

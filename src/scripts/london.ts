const root = document.documentElement;
const clock = document.querySelector<HTMLButtonElement>('#clock')!;
const time = clock.querySelector('time')!;
const conditions = document.querySelector<HTMLElement>('#weather')!;
const formatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit',
});

let mode = 'auto';
let daylight: boolean | undefined;

function updateClock() {
  const now = new Date();
  const london = formatter.format(now);
  time.textContent = london;
  time.dateTime = now.toISOString();
  clock.setAttribute('aria-label', `London ${london}, weather and skyline settings`);
  const hour = Number(london.slice(0, 2));
  const isDay = daylight ?? (hour >= 7 && hour < 19);
  root.dataset.scene = mode === 'auto' ? (isDay ? 'day' : 'night') : mode;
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
setInterval(updateClock, 10_000);
updateWeather();
setInterval(updateWeather, 15 * 60_000);

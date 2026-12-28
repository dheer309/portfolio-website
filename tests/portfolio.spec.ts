import { test, expect, type Page } from '@playwright/test';

const forecast = 'https://api.open-meteo.com/**';

async function mockWeather(page: Page, code = 1, day = 1) {
  await page.route(forecast, route => route.fulfill({
    json: { current: { weather_code: code, is_day: day, temperature_2m: 12, precipitation: 0 } },
  }));
}

test('projects are static and reachable without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await page.goto('/');
  await expect(page.locator('.projects a')).toHaveCount(3);
  await page.getByText('View all').click();
  await expect(page.locator('.projects a')).toHaveCount(4);
  for (const link of await page.locator('.projects a').all()) {
    const name = await link.locator('strong').innerText();
    await link.click();
    await expect(page.locator('h1')).toHaveText(name);
    await page.getByText('All projects').click();
  }
  await page.close();
});

test('live weather, skyline override and pausing motion', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-28T12:00:00Z'));
  await mockWeather(page, 61, 0);
  await page.goto('/');
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-weather', 'rain');
  await expect(root).toHaveAttribute('data-scene', 'night');
  await page.locator('#clock').click();
  await expect(page.getByText('Rain in London, 12°C')).toBeVisible();
  await page.getByLabel('Day', { exact: true }).check();
  await expect(root).toHaveAttribute('data-scene', 'day');
  await page.getByLabel('Auto').check();
  await expect(root).toHaveAttribute('data-scene', 'night');
  await page.getByLabel('Pause motion').check();
  await expect(page.locator('.train')).toHaveCSS('animation-play-state', 'paused');
  await page.keyboard.press('Escape');
  await expect(page.locator('#conditions')).toBeHidden();
});

test('offline clock follows London daylight saving and respects reduced motion', async ({ page }) => {
  await page.route(forecast, route => route.abort());
  await page.clock.setFixedTime(new Date('2026-07-05T10:45:00Z'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('time')).toHaveText('11:45');
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'day');
  await expect(page.locator('.train')).toHaveCSS('animation-name', 'none');
  await page.locator('#clock').click();
  await expect(page.locator('#weather')).toContainText('unavailable');
  await page.getByLabel('Night').check();
  await expect(page.locator('html')).toHaveAttribute('data-scene', 'night');
});

test('dragging follows the orbit and the sun and moon do not overlap', async ({ page }) => {
  await mockWeather(page);
  await page.clock.setFixedTime(new Date('2026-07-05T11:00:00Z'));
  await page.goto('/');
  const sun = page.locator('.sun-control');
  const moon = page.locator('.moon-control');
  await expect(sun).toHaveAttribute('aria-valuetext', '12:00, afternoon');
  const box = (await sun.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 120, box.y + box.height / 2, { steps: 12 });
  await page.mouse.up();
  expect(Number(await sun.getAttribute('aria-valuenow'))).toBeGreaterThan(720);
  await expect(page.locator('.sun-path')).toHaveAttribute('data-used', '');
  await expect(page.locator('.sun-hint').first()).toBeHidden();
  await sun.focus();
  await page.keyboard.press('Home');
  await expect(moon).toHaveAttribute('aria-hidden', 'false');
  await expect(sun).toHaveCSS('opacity', '0');
  await page.keyboard.press('ArrowRight');
  await expect(moon).toHaveAttribute('aria-valuetext', '00:30, night');
  for (let i = 0; i < 36; i++) await page.keyboard.press('ArrowRight');
  await expect(moon).toHaveAttribute('aria-hidden', 'false');
  await expect(sun).toHaveCSS('opacity', '0');
  await page.keyboard.press('ArrowLeft');
  await expect(sun).toHaveAttribute('aria-hidden', 'false');
  await expect(moon).toHaveCSS('opacity', '0');
  await page.locator('#clock').click();
  await page.getByLabel('Day', { exact: true }).check();
  await expect(sun).toHaveAttribute('aria-valuetext', '12:00, afternoon');
  await page.getByLabel('Auto').check();
  await expect(page.getByLabel('Auto')).toBeChecked();
});

test('releasing the time slider applies drag input waiting for the next frame', async ({ page }) => {
  await mockWeather(page);
  await page.clock.install({ time: new Date('2026-12-28T12:00:00Z') });
  await page.clock.pauseAt(new Date('2026-12-28T12:00:01Z'));
  await page.goto('/');
  const slider = page.getByRole('slider');
  await expect(slider).toHaveAttribute('aria-valuenow', '720');
  const box = (await slider.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 60, y);
  await page.mouse.move(x - 120, y);
  await expect(slider).toHaveAttribute('aria-valuenow', '720');
  await page.mouse.up();
  expect(Number(await slider.getAttribute('aria-valuenow'))).toBeGreaterThan(720);
});

for (const width of [320, 390, 760, 768, 1024, 1440, 1536]) {
  test(`layout fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width > 1100 ? 1024 : 844 });
    await mockWeather(page);
    await page.goto('/');
    await page.waitForFunction(() => document.documentElement.dataset.scene === 'day');
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const sky = (await page.locator('.scene').boundingBox())!;
    const intro = (await page.locator('.intro > p').boundingBox())!;
    expect(intro.y + intro.height).toBeLessThanOrEqual(sky.y + sky.height * .57);
    if (process.env.CAPTURE) {
      const dir = '.impeccable/review/';
      const name = width === 1440 ? 'desktop' : width === 390 ? 'mobile' : String(width);
      await page.screenshot({ path: dir + name + '.png', fullPage: true });
      if (width === 390 || width === 1536) {
        await page.locator('#clock').click();
        await page.getByLabel('Night').check();
        await page.mouse.click(width - 8, 8);
        await page.screenshot({ path: dir + name + '-night.png', fullPage: true });
      }
    }
  });
}

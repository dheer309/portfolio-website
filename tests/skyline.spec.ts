import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('https://api.open-meteo.com/**', route => route.abort());
  await page.clock.setFixedTime(new Date('2026-12-28T12:00:00Z'));
  await page.goto('/');
  await expect(page.locator('.sun-path')).toHaveAttribute('data-ready', '');
});

test('the painted clouds drift east while the rooftop cat flicks its tail', async ({ page }) => {
  const frames = await page.locator('.scene').evaluate(scene => {
    const cloud = scene.querySelector('.desktop .cloud')!;
    const tail = scene.querySelector('.sitting .tail')!;
    const animations = scene.getAnimations({ subtree: true });
    for (const animation of animations) animation.pause();
    return [0, 1200, 3000].map(ms => {
      for (const animation of animations) animation.currentTime = ms;
      return {
        cloudX: new DOMMatrix(getComputedStyle(cloud, '::before').transform).m41,
        tail: getComputedStyle(tail).transform,
      };
    });
  });
  expect(frames[1].cloudX).toBeGreaterThan(frames[0].cloudX);
  expect(frames[2].cloudX).toBeGreaterThan(frames[1].cloudX);
  expect(frames[1].tail).not.toEqual(frames[0].tail);
  expect(frames[2].tail).toEqual(frames[0].tail);
});

test('the crane carries the beam across and leaves it on the roof', async ({ page }) => {
  const frames = await page.locator('.desktop.day .construction').evaluate(crane => {
    const animations = crane.getAnimations({ subtree: true });
    const trolley = crane.querySelector('.trolley')!;
    const cargo = crane.querySelector('.carried-beam')!;
    const installed = crane.querySelector('.seated-beam')!;
    for (const animation of animations) animation.pause();
    return [2800, 9500, 10000, 18000].map(time => {
      for (const animation of animations) animation.currentTime = time;
      return {
        trolleyX: trolley.getBoundingClientRect().x,
        beamY: cargo.getBoundingClientRect().bottom,
        roofY: installed.getBoundingClientRect().bottom,
        carried: getComputedStyle(cargo).visibility,
        installed: getComputedStyle(installed).visibility,
      };
    });
  });
  expect(frames[1].trolleyX).toBeLessThan(frames[0].trolleyX);
  expect(frames[1].beamY).toBeCloseTo(frames[1].roofY, 1);
  expect(frames.map(frame => [frame.carried, frame.installed])).toEqual([
    ['visible', 'hidden'], ['visible', 'hidden'], ['hidden', 'visible'], ['hidden', 'visible'],
  ]);
});

for (const width of [390, 768, 1440]) {
  test(`the flock clears the copy and the plane at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.evaluate(() => document.fonts.ready);
    const collisions = await page.evaluate(() => {
      const hits = [];
      const animations = document.getAnimations();
      const gulls = document.querySelectorAll('.gull');
      if (!gulls.length) throw new Error('Missing flock');
      const obstacles = document.querySelectorAll('.intro p, .plane');
      for (const a of animations) a.pause();
      for (let ms = 0; ms <= 12000; ms += 250) {
        for (const a of animations) a.currentTime = ms;
        for (const gull of gulls) {
          const bird = gull.getBoundingClientRect();
          for (const obstacle of obstacles) {
            const box = obstacle.getBoundingClientRect();
            if (bird.left < box.right && bird.right > box.left && bird.top < box.bottom && bird.bottom > box.top) {
              hits.push([obstacle.tagName, ms]);
            }
          }
        }
      }
      return hits;
    });
    expect(collisions).toEqual([]);
  });
}

test('pause freezes every layer, including weather and newly selected night details', async ({ page }) => {
  const scene = page.locator('.scene');
  const states = () => scene.evaluate(el => [...new Set(el.getAnimations({ subtree: true }).map(a => a.playState))]);
  await page.locator('#clock').click();
  await page.getByLabel('Pause motion').check();
  await expect.poll(states).toEqual(['paused']);
  await expect(page.locator('.flock')).toBeVisible();
  await expect(page.locator('.sitting')).toBeVisible();
  await page.getByLabel('Night').check();
  await expect(page.locator('.curled')).toBeVisible();
  await expect(page.locator('.city-lights:visible .neighbour')).toBeVisible();
  await expect.poll(states).toEqual(['paused']);
  await page.evaluate(() => { document.documentElement.dataset.weather = 'snow'; });
  await expect(page.locator('.precipitation i').first()).toHaveCSS('animation-play-state', 'paused');
  await page.getByLabel('Pause motion').uncheck();
  await expect.poll(states).toEqual(['running']);
});

test('reduced motion leaves complete static scenes by day and night', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#clock').click();
  for (const label of ['Day', 'Night']) {
    await page.getByLabel(label, { exact: true }).check();
    await expect(page.locator('.train')).toBeInViewport();
    await expect(page.locator(label === 'Day' ? '.sitting' : '.curled')).toBeVisible();
    expect(await page.locator('.scene').evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  }
});

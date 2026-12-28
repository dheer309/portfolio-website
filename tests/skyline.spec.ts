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

test('the painted crane turns, lowers its hook and returns smoothly', async ({ page }) => {
  const frames = await page.locator('.desktop.day .crane-work').evaluate(crane => {
    const animations = crane.getAnimations({ subtree: true });
    const arm = crane.querySelector('.crane-arm')!;
    const trolley = crane.querySelector('.trolley-shoe')!;
    const hook = crane.querySelector('.hoist-hook')!;
    for (const animation of animations) animation.pause();
    return [0, 7200, 12000, 16500, 25300, 30500, 36000, 42000].map(time => {
      for (const animation of animations) animation.currentTime = time;
      const shoe = trolley.getBoundingClientRect();
      const load = hook.getBoundingClientRect();
      return {
        angle: new DOMMatrix(getComputedStyle(arm).transform).a,
        trolleyX: shoe.x,
        depth: load.y - shoe.y,
      };
    });
  });
  expect(frames[0].angle).toBeGreaterThan(.5);
  expect(frames[1].angle).toBeLessThan(-.5);
  expect(frames[1].trolleyX).toBeLessThan(frames[0].trolleyX);
  expect(frames[2].depth).toBeGreaterThan(frames[1].depth + 30);
  expect(frames[3].depth).toBeLessThan(frames[2].depth - 30);
  expect(frames[4].angle).toBeGreaterThan(.5);
  expect(frames[5].depth).toBeGreaterThan(frames[4].depth + 30);
  expect(frames[6].depth).toBeLessThan(frames[5].depth - 30);
  expect(frames[7]).toEqual(frames[0]);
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

for (const width of [320, 390, 430, 760]) {
  test(`the sun and moon stay above the mobile skyline at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const sky = (await page.locator('.plate.mobile.day').boundingBox())!;
    // The Shard's tip is 34% down the mobile artwork. Check the full disc,
    // including both sides of the sunrise and sunset handoffs.
    const slider = page.getByRole('slider');
    for (const control of await page.locator('.celestial').all()) {
      const size = await control.evaluate(el => {
        const { width, height } = getComputedStyle(el);
        return { width: parseFloat(width), height: parseFloat(height) };
      });
      expect(size.width).toBeGreaterThanOrEqual(44);
      expect(size.height).toBeGreaterThanOrEqual(44);
    }
    await slider.press('Home');
    for (let step = 0; step < 48; step++) {
      const body = await slider.getAttribute('data-body');
      const disc = (await page.locator(`.celestial-art[data-body="${body}"] .celestial-disc`).boundingBox())!;
      const target = (await slider.boundingBox())!;
      expect(disc.y).toBeGreaterThanOrEqual(sky.y);
      expect(disc.y + disc.height).toBeLessThan(sky.y + sky.height * .34);
      expect(disc.x + disc.width / 2).toBeCloseTo(target.x + target.width / 2, 0);
      expect(disc.y + disc.height / 2).toBeCloseTo(target.y + target.height / 2, 0);
      await slider.press('ArrowRight');
    }
  });
}

test('the phone drag hint stays beside the active body', async ({ page }) => {
  for (const width of [320, 390, 430]) {
    await page.setViewportSize({ width, height: 844 });
    for (const hour of ['06', '12', '18', '21']) {
      await page.clock.setFixedTime(new Date(`2026-12-28T${hour}:00:00Z`));
      await page.reload();
      const slider = page.getByRole('slider');
      await expect(slider).toHaveAttribute('aria-valuenow', String(Number(hour) * 60));
      const hint = page.locator('.sun-hint:visible');
      await expect(hint).toHaveCount(1);
      await page.evaluate(() => document.fonts.ready);
      const target = (await slider.boundingBox())!;
      const label = (await hint.boundingBox())!;
      expect(label.x).toBeGreaterThanOrEqual(0);
      expect(label.x + label.width).toBeLessThanOrEqual(width);
      expect(Math.abs(label.y + label.height / 2 - (target.y + target.height / 2))).toBeLessThan(8);
      expect(target.x - (label.x + label.width)).toBeLessThan(16);
    }
  }
});

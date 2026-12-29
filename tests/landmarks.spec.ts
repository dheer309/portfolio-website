import { expect, test, type Locator } from '@playwright/test';

test.use({ timezoneId: 'America/New_York' });

async function rotation(element: Locator) {
  return element.evaluate(el => {
    const matrix = new DOMMatrix(getComputedStyle(el).transform);
    return Math.atan2(matrix.b, matrix.a) * 180 / Math.PI;
  });
}

test.beforeEach(async ({ page }) => {
  await page.route('https://api.open-meteo.com/**', route => route.abort());
});

test('the landmarks stay below the Shard and clear of the rooftop aerial', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 760, 761, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const plate = page.locator('.plate.day:visible');
    const scene = (await plate.boundingBox())!;
    const tower = (await plate.locator('.big-ben').boundingBox())!;
    const eye = (await plate.locator('.london-eye').boundingBox())!;
    // The painted Shard and aerial occupy different positions on the two plates.
    const mobile = width <= 760;
    const shardTip = scene.y + scene.height * (mobile ? 317 / 916 : 477 / 793);
    expect(Math.min(tower.y, eye.y)).toBeGreaterThan(shardTip);
    expect(eye.x).toBeGreaterThan(tower.x + tower.width);
    if (mobile) expect(eye.x + eye.width).toBeLessThan(scene.x + scene.width * 749 / 1717);
    else expect(eye.x + eye.width).toBeLessThan(scene.x + scene.width * 880 / 1983);
  }
});

for (const width of [390, 761, 1440]) {
  test(`Big Ben follows skyline previews and returns to London time at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    // The same London afternoon in winter and summer, viewed from New York.
    const instant = width === 761 ? '2026-12-28T14:20:00Z' : '2026-07-05T13:20:00Z';
    await page.clock.install({ time: new Date(instant) });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const intro = (await page.locator('.intro > p').boundingBox())!;
    await page.locator('#clock').click();
    for (const label of ['Day', 'Night']) {
      await page.getByLabel(label, { exact: true }).check();
      const plate = page.locator(`.plate.${label.toLowerCase()}:visible`);
      const tower = plate.locator('.big-ben');
      for (const landmark of [tower, plate.locator('.london-eye')]) {
        await expect(landmark).toBeInViewport();
        expect((await landmark.boundingBox())!.y).toBeGreaterThan(intro.y + intro.height);
      }
      await expect(page.locator('time')).toHaveText('14:20');
      expect(await rotation(tower.locator('.hour-hand'))).toBeCloseTo(0);
      expect(await rotation(tower.locator('.minute-hand'))).toBeCloseTo(0);
    }
    await page.clock.fastForward(120_000);
    await expect(page.locator('time')).toHaveText('14:22');
    const tower = page.locator('.plate.night:visible .big-ben');
    expect(await rotation(tower.locator('.hour-hand'))).toBeCloseTo(0);
    expect(await rotation(tower.locator('.minute-hand'))).toBeCloseTo(0);
    await page.getByLabel('Auto').check();
    const liveTower = page.locator('.plate.day:visible .big-ben');
    expect(await rotation(liveTower.locator('.hour-hand'))).toBeCloseTo(71);
    expect(await rotation(liveTower.locator('.minute-hand'))).toBeCloseTo(132);
  });
}

test('the London Eye turns and respects both motion controls', async ({ page }) => {
  await page.goto('/');
  await page.locator('#clock').click();
  await page.getByLabel('Night').check();
  const wheel = page.locator('.plate.night:visible .eye-wheel');
  const initial = await rotation(wheel);
  await expect.poll(() => rotation(wheel)).not.toBe(initial);
  await page.getByLabel('Pause motion').check();
  await expect(wheel).toHaveCSS('animation-play-state', 'paused');
  await page.getByLabel('Pause motion').uncheck();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(wheel).toHaveCSS('animation-name', 'none');
});

test('the top cabin travels around the rim while staying level', async ({ page }) => {
  await page.goto('/');
  const [start, halfway, right] = await page.locator('.plate.day:visible .eye-wheel').evaluate(wheel => {
    const cabin = wheel.querySelector('use')!;
    const frame = cabin.ownerSVGElement!.getBoundingClientRect();
    const animations = wheel.getAnimations({ subtree: true });
    const period = Number(wheel.getAnimations()[0].effect!.getTiming().duration);
    for (const animation of animations) animation.pause();
    return [0, .125, .25].map(turn => {
      for (const animation of animations) animation.currentTime = turn * period;
      const box = cabin.getBoundingClientRect();
      return {
        x: (box.x + box.width / 2 - frame.x) / frame.width,
        y: (box.y + box.height / 2 - frame.y) / frame.height,
        tilt: cabin.getScreenCTM()!.b,
      };
    });
  });
  expect(start.x).toBeCloseTo(.5);
  expect(start.y).toBeLessThan(.05);
  expect(halfway.x).toBeGreaterThan(.75);
  expect(halfway.y).toBeLessThan(.25);
  expect(halfway.tilt).toBeCloseTo(0, 5);
  expect(right.x).toBeGreaterThan(.9);
  expect(right.y).toBeCloseTo(.5);
  expect(right.tilt).toBeCloseTo(0, 5);
});


test('the tower hands follow dragging and keyboard preview', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-28T12:00:00Z'));
  await page.goto('/');
  const slider = page.getByRole('slider');
  const box = (await slider.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 100, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  const minute = Number(await slider.getAttribute('aria-valuenow'));
  expect(minute).toBeGreaterThan(720);
  const angles = () => page.locator('html').evaluate(el => [el.style.getPropertyValue('--hour-angle'), el.style.getPropertyValue('--minute-angle')]);
  expect(await angles()).toEqual([`${(minute % 720) / 2}deg`, `${minute % 60 * 6}deg`]);
  await slider.focus();
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowRight');
  expect(await angles()).toEqual(['15deg', '180deg']);
  await expect(page.locator('time')).toHaveText('12:00');
});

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

for (const width of [390, 1440]) {
  test(`the crane assembles and returns three rooftop floors at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const size = width === 390 ? 'mobile' : 'desktop';
    const frames = await page.locator(`.${size}.day .construction`).evaluate(crane => {
      const mechanism = crane.querySelector('.crane-mechanism')!;
      const roof = crane.querySelector('.target-roof')!;
      const trolley = crane.querySelector('.trolley')!;
      const floors = Array.from(crane.querySelectorAll('.staged-floor, .build-floor, .carried-floor'));
      const animations = crane.getAnimations({ subtree: true });
      for (const animation of animations) animation.pause();

      const box = (element: Element) => {
        const { left, right, top, bottom } = element.getBoundingClientRect();
        return { left, right, top, bottom, centerX: (left + right) / 2 };
      };
      const frame = (time: number) => {
        for (const animation of animations) animation.currentTime = time * 1000;
        const visible = (kind: string) => floors.filter(floor => {
          const style = getComputedStyle(floor);
          return floor.classList.contains(kind) && style.display !== 'none'
            && style.visibility === 'visible' && Number(style.opacity) > 0;
        }).map(floor => ({
          floor: Number(floor.getAttribute('data-floor')),
          ...box(kind === 'carried-floor' ? floor.querySelector('g')! : floor),
        })).sort((a, b) => a.floor - b.floor);
        return {
          staged: visible('staged-floor'),
          built: visible('build-floor'),
          carried: visible('carried-floor'),
          trolley: box(trolley),
          sameFloorNodes: floors.every(floor => crane.contains(floor))
            && crane.querySelectorAll('.staged-floor, .build-floor, .carried-floor').length === floors.length,
        };
      };

      // Seek inside the transfers and dwells so timing tolerances don't depend on a refresh.
      const tenHours = 10 * 60 * 60;
      return {
        roof: box(roof),
        scene: box(crane),
        iterations: getComputedStyle(mechanism).animationIterationCount,
        floorNodeCount: floors.length,
        handoffs: [1, 8, 15, 22, 29, 36, 44, 51, 58, 65, 72, 79].map(time => ({
          before: frame(time - 0.01),
          after: frame(time + 0.01),
        })),
        cycle: [0, 5, 10, 19, 24, 33, 40, 48, 53, 62, 67, 76, 79.99, 80, 80.01].map(frame),
        transferStart: frame(3),
        longRun: [3, 5, 40, 80].map(time => frame(tenHours + time)),
      };
    });

    expect(frames.iterations).toBe('infinite');
    expect(frames.cycle.map(({ staged, built, carried }) => [
      staged.map(({ floor }) => floor),
      built.map(({ floor }) => floor),
      carried.map(({ floor }) => floor),
    ])).toEqual([
      [[1, 2, 3], [], []],
      [[2, 3], [], [1]],
      [[2, 3], [1], []],
      [[3], [1], [2]],
      [[3], [1, 2], []],
      [[], [1, 2], [3]],
      [[], [1, 2, 3], []],
      [[], [1, 2], [3]],
      [[3], [1, 2], []],
      [[3], [1], [2]],
      [[2, 3], [1], []],
      [[2, 3], [], [1]],
      [[1, 2, 3], [], []],
      [[1, 2, 3], [], []],
      [[1, 2, 3], [], []],
    ]);

    const [base, middle, top] = frames.cycle[6].built;
    expect(base.left).toBeGreaterThanOrEqual(frames.roof.left);
    expect(base.right).toBeLessThanOrEqual(frames.roof.right);
    for (const [floor, support] of [[base, frames.roof], [middle, base], [top, middle]]) {
      expect(floor.centerX).toBeCloseTo(support.centerX, 1);
      expect(floor.bottom).toBeCloseTo(support.top, 1);
      expect(floor.left).toBeGreaterThanOrEqual(frames.scene.left);
      expect(floor.right).toBeLessThanOrEqual(frames.scene.right);
      expect(floor.top).toBeGreaterThanOrEqual(frames.scene.top);
    }
    expect(frames.cycle[1].trolley.centerX).toBeLessThan(base.centerX);
    expect(frames.cycle[0].staged.every(floor => floor.right < base.left)).toBe(true);

    const positions = ({ staged, built, carried }: (typeof frames.cycle)[number]) => (
      [...staged, ...built, ...carried].sort((a, b) => a.floor - b.floor)
    );
    for (const { before, after } of frames.handoffs) {
      const afterPositions = positions(after);
      expect(afterPositions.map(({ floor }) => floor)).toEqual([1, 2, 3]);
      for (const [index, current] of positions(before).entries()) {
        expect(afterPositions[index].centerX).toBeCloseTo(current.centerX, 1);
        expect(afterPositions[index].top).toBeCloseTo(current.top, 1);
      }
    }

    const [beforeWrap, wrap, afterWrap] = frames.cycle.slice(-3);
    for (const next of [wrap, afterWrap]) {
      expect(Math.abs(next.trolley.centerX - beforeWrap.trolley.centerX)).toBeLessThan(0.5);
      expect(Math.abs(next.trolley.top - beforeWrap.trolley.top)).toBeLessThan(0.5);
      expect(next.staged).toEqual(beforeWrap.staged);
    }

    const [lateTransferStart, lateTransferEnd, lateBuild, lateReset] = frames.longRun;
    expect(lateTransferStart.carried).toEqual(frames.transferStart.carried);
    expect(lateTransferEnd.carried).toEqual(frames.cycle[1].carried);
    expect(lateTransferEnd.trolley.centerX).toBeGreaterThan(lateTransferStart.trolley.centerX);
    expect(lateBuild.built).toEqual(frames.cycle[6].built);
    expect(lateReset.staged).toEqual(frames.cycle[0].staged);
    expect(lateReset.built).toEqual([]);
    expect(frames.floorNodeCount).toBe(9);
    for (const frame of [...frames.cycle, ...frames.longRun]) expect(frame.sameFloorNodes).toBe(true);
  });
}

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

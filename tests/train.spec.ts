import { test, expect } from '@playwright/test';

test('the train keeps moving across the scene by day and night', async ({ page }) => {
  await page.route('https://api.open-meteo.com/**', route => route.abort());
  await page.goto('/');

  for (const scene of ['day', 'night']) {
    const positions = await page.locator('.train').evaluate((train, selectedScene) => {
      document.documentElement.dataset.scene = selectedScene;
      const animation = train.getAnimations()[0];
      animation.pause();
      return [1000, 4000, 8000, 12000, 16000].map(time => {
        animation.currentTime = time;
        return new DOMMatrix(getComputedStyle(train).transform).m41;
      });
    }, scene);
    for (let i = 1; i < positions.length; i++) {
      expect(positions[i]).toBeGreaterThan(positions[i - 1]);
    }
  }
});

test('the train runs when JavaScript is unavailable', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await page.goto('/');
  await expect(page.locator('.train')).toHaveCSS('animation-play-state', 'running');
  await page.close();
});

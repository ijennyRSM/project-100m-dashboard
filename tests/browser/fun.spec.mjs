import { test, expect } from '@playwright/test';
import { seed } from './platform-fixture.mjs';

test.beforeEach(async ({ page }) => {
  await page.route(/https:\/\/[^/]*supabase\.co\//, route => route.abort());
  await page.addInitScript(() => {
    navigator.geolocation.watchPosition = ok => { window.__gps = (lat, t) => ok({ coords: { latitude: lat, longitude: 100.5 + (lat - 13.74) / 2, accuracy: 5 }, timestamp: t }); return 1; };
    navigator.geolocation.clearWatch = () => {};
  });
});
const state = page => page.evaluate(() => localStorage.getItem('project100m-v2:guest'));
const feed = async (page, lat, t) => page.evaluate(([a, b]) => window.__gps(a, b), [lat, t]);

test('GPS run is saved to the feed without touching training data, then raced and deleted', async ({ page }) => {
  await seed(page);
  await page.goto('/#map');
  const before = await state(page);
  const track = page.locator('[data-map="track"]');
  await track.click();
  const t0 = Date.now() - 120000;
  for (let i = 0; i < 5; i++) await feed(page, 13.74 + i * .001, t0 + i * 30000);
  await track.click();
  await page.locator('[data-map="save"]').click();
  await expect(page.locator('.sv-card').filter({ hasText: 'วิ่ง GPS' }).locator('.fun-route path')).toBeVisible();
  expect(await state(page)).toBe(before);

  await page.goto('/#map');
  await page.locator('select[data-map="ghost"]').selectOption({ index: 1 });
  await track.click();
  await feed(page, 13.74, t0);
  await feed(page, 13.741, t0 + 20000);
  await expect(page.locator('.fun-gap')).toHaveText('นำผีอยู่ 10 วินาที');
  await feed(page, 13.742, t0 + 80000);
  await expect(page.locator('.fun-gap')).toHaveText('ตามผีอยู่ 20 วินาที');
  await track.click();
  page.once('dialog', d => d.accept());
  await page.locator('[data-map="discard"]').click();

  await page.goto('/#history');
  await page.locator('.activity-row').filter({ hasText: 'วิ่ง GPS' }).click();
  page.once('dialog', d => d.accept());
  await page.locator('[data-run-delete]').click();
  await expect(page.locator('.activity-row').first()).toBeVisible();
  await expect(page.locator('.activity-row').filter({ hasText: 'วิ่ง GPS' })).toHaveCount(0);
});

test('start gun flags a false start and records reaction and finish', async ({ page }) => {
  await page.clock.install();
  await page.goto('/#sprint');
  const pad = page.locator('.fun-pad');
  const tap = () => pad.dispatchEvent('pointerdown', { button: 0 });
  await tap();
  await expect(pad).toHaveAttribute('data-phase', 'marks');
  await tap();
  await expect(pad).toHaveAttribute('data-phase', 'foul');
  await tap();
  await page.clock.runFor(6100);
  await expect(pad).toHaveAttribute('data-phase', 'go');
  await page.clock.runFor(2500);
  await tap();
  await expect(pad).toHaveAttribute('data-phase', 'run');
  await page.clock.runFor(13000);
  await tap();
  await expect(pad).toHaveAttribute('data-phase', 'done');
  await expect(page.locator('.fun-best b')).not.toHaveText('—');
});

test('celebration appears only when a seen best improves', async ({ page }) => {
  await seed(page);
  await page.goto('/');
  await expect(page.locator('.sv-home')).toBeVisible();
  await expect(page.locator('.fun-party')).toHaveCount(0);
  await page.evaluate(() => {
    const k = 'project100m-bests:' + window.P100.namespace + ':' + window.P100.profile().id;
    const seen = JSON.parse(localStorage.getItem(k));
    for (const id in seen) seen[id] += 5;
    window.__seen = Object.keys(seen).length;
    localStorage.setItem(k, JSON.stringify(seen));
  });
  expect(await page.evaluate(() => window.__seen)).toBeGreaterThan(0);
  await page.reload();
  await expect(page.locator('.fun-medal')).toContainText('สถิติใหม่');
  await page.locator('.fun-medal button').click();
  await page.reload();
  await expect(page.locator('.sv-home')).toBeVisible();
  await expect(page.locator('.fun-party')).toHaveCount(0);
});

test('story card downloads a PNG', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Touch devices use the share sheet');
  await seed(page);
  await page.goto('/#history');
  await page.locator('.activity-row').filter({ hasText: 'Sprint A + Strength A' }).click();
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator('[data-story]').click()]);
  expect(file.suggestedFilename()).toMatch(/^100M-.*\.png$/);
  await file.saveAs(test.info().outputPath('story.png'));
});

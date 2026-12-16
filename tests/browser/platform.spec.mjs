import { test, expect } from '@playwright/test';
import { seed } from './platform-fixture.mjs';
test.beforeEach(async ({ page }) => {
  await page.route(/https:\/\/[^/]*supabase\.co\//, route => route.abort());
});
const go = async (page, dest) => page.locator(`[data-page="${dest}"]:visible`).first().click();
const state = page => page.evaluate(() => localStorage.getItem('project100m-v2:guest'));

test('empty dashboard is honest, responsive and keyboard navigable', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'ไปต่อในจังหวะของคุณ' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'เรื่องราวของคุณเริ่มที่ก้าวแรก' })).toBeVisible();
  expect(await page.locator('.activity-row').count()).toBe(0);
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `width ${width}`).toBeTruthy();
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
});

test('history filters and detail/back/reload never rewrite payload and escape notes', async ({ page }) => {
  await seed(page);
  await page.goto('/#history', { waitUntil: 'domcontentloaded' });
  const before = await state(page);
  await expect(page.locator('.activity-row')).toHaveCount(5);
  await expect(page.locator('.activity-row').filter({ hasText: 'Strength B' }).locator('.status-skipped')).toBeVisible();
  await page.locator('[data-activity-filter="source"]').selectOption('training');
  await expect(page.locator('.activity-row')).toHaveCount(3);
  await page.locator('.activity-row').filter({ hasText: 'Sprint A + Strength A' }).click();
  await expect(page.locator('h1')).toHaveText('Sprint A + Strength A');
  await expect(page.locator('.activity-notes')).toContainText('<img src=x');
  expect(await page.evaluate(() => !!window.qaXss)).toBe(false);
  await expect(page.getByRole('heading', { name: 'ยังไม่มีข้อมูลเส้นทาง' })).toBeVisible();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('h1')).toHaveText('Sprint A + Strength A');
  await page.locator('.activity-back').click();
  await expect(page.locator('[data-activity-filter="source"]')).toHaveValue('training');
  await expect(page.locator('.activity-row')).toHaveCount(3);
  await page.goBack({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('h1')).toHaveText('Sprint A + Strength A');
  expect(await state(page)).toBe(before);
});

test('missing values, imported records and profile isolation', async ({ page }) => {
  await seed(page);
  await page.goto('/#history', { waitUntil: 'domcontentloaded' });
  await page.locator('[data-activity-filter="status"]').selectOption('partial');
  await page.locator('.activity-row').click();
  await expect(page.locator('.detail-metrics .platform-metric strong').first()).toHaveText('—');
  const oldUrl = page.url();
  await page.locator('#switchProfile').selectOption('qa-two');
  await expect(page.getByRole('heading', { name: 'ไปต่อในจังหวะของคุณ' })).toBeVisible();
  await page.goto(oldUrl, { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'ไม่พบบันทึกนี้' })).toBeVisible();
  await page.locator('#switchProfile').selectOption('qa-one');
  await go(page, 'history');
  await page.locator('[data-platform="clear"]').click();
  await page.locator('[data-activity-filter="source"]').selectOption('apple');
  await expect(page.locator('.activity-row')).toHaveCount(1);
  await page.locator('.activity-row').click();
  await expect(page.locator('h1')).toHaveText('Running');
  await expect(page.locator('.detail-metrics')).toContainText('5 km');
});

test('weekly totals exclude skipped records and filters expose no invented results', async ({ page }) => {
  await seed(page);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.week-metrics')).not.toContainText('999');
  await expect(page.locator('.week-metrics')).toContainText('86 min');
  await expect(page.locator('.week-metrics')).toContainText('8 km');
  await go(page, 'history');
  await page.locator('input[name="q"]').fill('no-such-activity');
  await page.locator('#activityFilters button[type="submit"]').click();
  await expect(page.getByRole('heading', { name: 'ไม่พบบันทึกที่ตรงกัน' })).toBeVisible();
  await page.locator('[data-platform="clear"]').click();
  await expect(page.locator('.activity-row')).toHaveCount(5);
});

test('quick log Partial and Completed, recovery check-in and Live draft still work', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('[data-action="openWorkout"]').click();
  await page.locator('#workoutForm select[name="status"]').selectOption('partial');
  await page.locator('#workoutForm input[name="duration"]').fill('10');
  await page.locator('[data-action="saveWorkout"]').click();
  expect(await page.evaluate(() => window.P100.planOverview(window.P100.activePlan()).next.key)).toBe('w1-1');
  await page.locator('[data-action="openWorkout"]').click();
  await page.locator('[data-action="saveWorkout"]').click();
  expect(await page.evaluate(() => window.P100.planOverview(window.P100.activePlan()).next.key)).toBe('w1-2');
  await page.locator('[data-action="openLive"]').click();
  const draft = await page.evaluate(() => window.P100.profile().activeLive.key);
  await go(page, 'home');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('[data-action="resumeLive"]').click();
  expect(await page.evaluate(() => window.P100.profile().activeLive.key)).toBe(draft);
  await go(page, 'recovery');
  await expect(page.locator('#recoveryForm')).toBeVisible();
  await page.locator('#recoveryForm input[name="sleep"]').fill('7.5');
  await page.locator('#recoveryForm button[type="submit"]').click();
  expect(await page.evaluate(() => window.P100.profile().recovery[0].sleep)).toBe(7.5);
  await go(page, 'settings');
  await expect(page.locator('#healthFileV2')).toBeAttached();
  if (process.env.LOCAL_ONLY === '1') {
    await expect(page.getByText('ยังไม่ได้เปิด Cloud Sync', {exact:true})).toBeVisible();
    await expect(page.locator('#signInForm')).toHaveCount(0);
    expect(await page.evaluate(()=>window.PROJECT100M_CONFIG)).toEqual({});
  } else {
    await expect(page.locator('#signInForm')).toBeVisible();
  }
});

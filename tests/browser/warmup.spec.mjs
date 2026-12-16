import {test,expect} from '@playwright/test';
import {fixture} from './platform-fixture.mjs';
test('optional warm-up checklist persists without changing progress', async({page})=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 const state=fixture();state.profiles[0].plans[0].records=[];
 await page.addInitScript(s=>{const k="project100m-v2:guest";if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(s));localStorage.setItem("project100m-v2:legacy-migrated","1")},state);
 await page.goto('/');
 await page.locator('[data-action=openLive]').first().click();
 const open=async()=>{
   await page.locator('.drill-guide > summary').click();
   await expect(page.locator('.drill')).toHaveCount(14);
   await expect(page.locator('.drill').filter({hasText:'Quick Times'}).locator('input')).toHaveCount(0);
   await page.locator('.drill summary').first().click();
 };
 await open();
 const first=page.locator('[data-drill]').first();
 await first.check();
 await expect(first).toBeFocused();
 await expect(first).toBeVisible();
 await expect(page.locator('#drill-total')).toContainText('1');
 await page.reload();
 await page.locator('[data-action=resumeLive]').first().click();
 await open();
 await expect(first).toBeChecked();
 await first.uncheck();
 expect(await page.evaluate(()=>[window.P100Live.get().steps[0].done,window.P100.activePlan().records.length])).toEqual([0,0]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

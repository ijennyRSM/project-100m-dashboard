import {test,expect} from '@playwright/test';
import {fixture} from './platform-fixture.mjs';
test('paused rest survives reload, extends and clears without advancing', async({page})=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 const state=fixture();state.profiles[0].plans[0].records=[];
 await page.addInitScript(s=>{const k="project100m-v2:guest";if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(s));localStorage.setItem("project100m-v2:legacy-migrated","1")},state);
 await page.goto('/');
 await page.locator('[data-action=openLive]').first().click();
 await page.evaluate(()=>{const l=window.P100Live;l.next();l.setRest(45);l.togglePause()});
 await page.reload();
 const before=await page.evaluate(()=>window.P100Live.get().pausedRestMs);
 expect(before).toBeGreaterThan(42000);
 await page.locator('[data-action=resumeLive]').first().click();
 await page.locator('[data-live=extendrest]').click();
 expect(await page.evaluate(()=>window.P100Live.get().pausedRestMs)).toEqual(before+30000);
 await page.locator('[data-live=pause]').click();
 expect(await page.evaluate(()=>window.P100Live.get().restUntil-Date.now())).toBeGreaterThan(70000);
 await page.locator('[data-live=skiprest]').click();
 expect(await page.evaluate(()=>[window.P100Live.get().restUntil,window.P100.activePlan().records.length])).toEqual([null,0]);
});


test('individual timings persist through undo reload and partial finish', async({page})=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 const state=fixture();state.profiles[0].plans[0].records=[];
 await page.addInitScript(s=>{const k="project100m-v2:guest";if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(s));localStorage.setItem("project100m-v2:legacy-migrated","1")},state);
 await page.goto('/');
 await page.locator('[data-action=openLive]').first().click();

 await page.evaluate(()=>{window.P100Live.next()});await page.reload();
 await page.locator('[data-action=resumeLive]').first().click();
 const log=async(method,seconds)=>{
   await page.locator('#repSeconds').fill(seconds);
   await page.locator('#repMethod').selectOption(method);
   await page.locator('[data-live=mark]').click();
 };
 await log('gps','6.12');
 await page.locator('[data-live=undo]').click();
 await expect(page.locator('.rep-list')).toHaveCount(0);
 await log('manual','5.24');
 await page.reload();
 await page.locator('[data-action=resumeLive]').first().click();
 await expect(page.locator('.rep-list')).toContainText('5.24 s');
 await page.locator('#liveNotes').fill('Synthetic track note');
 await page.locator('[data-live=extendrest]').click();
 await expect(page.locator('#liveNotes')).toHaveValue('Synthetic track note');
 page.once('dialog',dialog=>dialog.accept());
 await page.locator('[data-live=finish]').click();
 await page.goto('/#history');
 await page.locator('.activity-row').filter({hasText:'Sprint A'}).first().click();
 await expect(page.locator('.rep-list')).toContainText('5.24 s');
 await expect(page.locator('.rep-list')).not.toContainText('GPS');
 await expect(page.locator('.activity-notes').first()).toContainText('Synthetic track note');
});

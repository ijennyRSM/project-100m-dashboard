import {test,expect} from '@playwright/test';
import {fixture} from './platform-fixture.mjs';
test('load coverage and sprint methods stay isolated in filtered journal',async({page})=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 const state=fixture(), rows=state.profiles[0].plans[0].records;
 for (const [id,timingMethod,sprintSeconds,status] of [['a','manual',16,'completed'],['b','gps',12,'completed'],['c','manual',10,'partial'],['d','manual',17,'completed'],['e','manual',9,'skipped']]) {
   rows.push({...rows[0],id,timingMethod,sprintSeconds,status,duration:null});
 }
 await page.addInitScript(s=>{localStorage.setItem('project100m-v2:guest',JSON.stringify(s));localStorage.setItem('project100m-v2:legacy-migrated','1')},state);
 await page.goto('/#history');
 const panel=page.locator('.speed-summary');
 await expect(panel).toContainText('180 AU');
 await expect(panel.locator('.platform-metric').filter({hasText:'จับด้วยมือ'})).toContainText('16 s');
 await expect(panel).toContainText('ช่วงต่าง 1 s');
 await expect(panel).toContainText('12 s');
 await page.locator('#activityFilters select[name=status]').selectOption('partial');
 await page.locator('#activityFilters button[type=submit]').click();
 await expect(panel).not.toContainText('16 s');
 await expect(panel).not.toContainText('180 AU');
});

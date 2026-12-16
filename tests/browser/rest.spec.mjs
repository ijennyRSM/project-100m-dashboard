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


test('individual timings persist through undo reload and partial finish', async({page},info)=>{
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
 await expect(page.locator('.live-progress-summary')).toContainText('จับเวลา 1 เที่ยว');
 await page.locator('#liveNotes').fill('Synthetic track note');
 await page.locator('#liveRpe').fill('11');
 const dialogs=[];
 page.once('dialog',async dialog=>{dialogs.push(dialog.type());await dialog.dismiss()});
 await page.locator('[data-live=finish]').click();
 expect(dialogs).toEqual(['alert']);
 await page.locator('#liveRpe').fill('7');
 page.once('dialog',async dialog=>{dialogs.push(dialog.type());await dialog.dismiss()});
 await page.locator('[data-live=finish]').click();
 expect(dialogs).toEqual(['alert','confirm']);
 expect(await page.evaluate(()=>window.P100.activePlan().records.length)).toBe(0);
 await page.locator('[data-live=extendrest]').click();
 await expect(page.locator('#liveNotes')).toHaveValue('Synthetic track note');
 page.once('dialog',dialog=>dialog.accept());
 await page.locator('[data-live=finish]').click();
 await expect(page.locator('.notice')).toContainText('จับเวลา 1 เที่ยว');
 await expect(page.locator('.notice')).toContainText('RPE 7/10');
 await expect(page.locator('.notice')).not.toContainText('Synthetic track note');
 if(process.env.OUT)await page.locator('.notice').screenshot({scale:'css',path:process.env.OUT+'/receipt-'+info.project.name+'.png'});
 await page.locator('#switchProfile').selectOption('qa-two');
 await expect(page.locator('.notice')).toHaveCount(0);
 await page.locator('#switchProfile').selectOption('qa-one');
 await page.goto('/#history');
 await page.locator('.activity-row').filter({hasText:'Sprint A'}).first().click();
 await expect(page.locator('.rep-list')).toContainText('5.24 s');
 await expect(page.locator('.rep-list')).not.toContainText('GPS');
 await expect(page.locator('.activity-notes').first()).toContainText('Synthetic track note');
});

test('completed live receipt includes checked totals, no invented rating or duplicate record',async({page})=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 const state=fixture();state.profiles[0].plans[0].records=[];
 await page.addInitScript(s=>{
   localStorage.setItem("project100m-v2:guest",JSON.stringify(s));
   localStorage.setItem("project100m-v2:legacy-migrated","1");
 },state);
 await page.goto('/');
 await page.locator('[data-action=openLive]').first().click();
 const total=await page.evaluate(()=>{
   const L=window.P100Live, steps=L.get().steps;
   for(const step of steps){
     for(let i=0;i<step.total;i++)L.mark();
     L.next();
   }
   return steps.length;
 });
 await expect(page.locator('.live-progress-summary')).toContainText('ทำครบ '+total+'/'+total);
 await page.locator('[data-live=finish]').click();
 const notice=page.locator('.notice');
 await expect(notice).toContainText('บันทึกการฝึกครบแล้ว');
 await expect(notice).toContainText('ไม่ได้ระบุ RPE');
 await expect(notice).toContainText('จับเวลา 0 เที่ยว');
 expect(await page.evaluate(()=>[window.P100Live.get(),window.P100.activePlan().records.map(r=>r.status)])).toEqual([null,['completed']]);
});

test('unfinished feedback stays only in this live instance across navigation', async({page})=>{
 await page.route('**/*',r=>new URL(r.request().url()).origin===(process.env.BASE_URL||'http://127.0.0.1:5500')?r.continue():r.abort());
 const state=fixture();state.profiles[0].plans[0].records=[];
 await page.addInitScript(s=>{
   const key='project100m-v2:guest';
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(s));
   localStorage.setItem('project100m-v2:legacy-migrated','1');
 },state);
 await page.goto('/');
 const start=()=>page.locator('[data-action=openLive]').first().click();
 const resume=()=>page.locator('[data-action=resumeLive]').first().click();
 const notes=page.locator('#liveNotes'),rpe=page.locator('#liveRpe');
 const sample='pending-qa </textarea><b id="qa-injection">test</b> & "';
 await start();
 await notes.fill(sample);
 await rpe.fill('8');
 await page.locator('[data-live=pause]').click();
 await page.locator('[data-page=home]:visible').first().click();
 await resume();
 await expect(notes).toHaveValue(sample);
 await expect(rpe).toHaveValue('8');
 await expect(page.locator('#qa-injection')).toHaveCount(0);
 expect(await page.evaluate(()=>[JSON.stringify(localStorage),JSON.stringify(sessionStorage),JSON.stringify(window.P100Live.get())].join(''))).not.toContain('pending-qa');
 await page.reload();
 await resume();
 await expect(notes).toHaveValue('');
 await expect(rpe).toHaveValue('');
 await notes.fill('pending-qa');
 page.once('dialog',d=>d.accept());
 await page.locator('[data-live=cancel]').click();
 await start();
 await expect(notes).toHaveValue('');
});

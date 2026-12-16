import {test,expect} from '@playwright/test';

test.beforeEach(async ({page})=>{
  await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
  await page.goto('/');
  await page.waitForFunction(()=>!!window.P100);
});
test('skip requires confirmation and cancel keeps draft and progression',async({page})=>{
  const read=()=>page.evaluate(()=> {
    const a=window.P100,p=a.activePlan();
    return [a.planOverview(p).next.key,p.records.length];
  });
  const first=await read();
  expect(await page.evaluate(()=>{
    try{window.P100.recordSession('w1-1',{status:'skipped'});return false}
    catch(e){return /ยืนยัน/.test(e.message)}
  })).toBe(true);
  await page.locator('[data-page="plans"]:visible').first().click();
  await page.locator('.plan-next-cta').click();
  await page.locator('#workoutForm select[name=status]').selectOption('skipped');
  const notes=page.locator('#workoutForm textarea');
  await notes.fill('Synthetic');
  const save=page.locator('[data-action=saveWorkout]');
  page.once('dialog',d=>d.dismiss());
  await save.click();
  expect(await read()).toEqual(first);
  await expect(notes).toHaveValue('Synthetic');
  page.once('dialog',d=>d.accept());
  await save.click();
  await page.reload();
  expect(await read()).toEqual(['w1-2',1]);
});

test('legacy plans retain progression and new plans pin an isolated prescription',async({page})=>{
  const result=await page.evaluate(()=>{
    const a=window.P100,p=a.activePlan();
    delete p.templateVersion;
    const original=a.sessionsFor(p)[0];
    a.recordSession(original.key,{status:'completed'});
    const saved=JSON.stringify(p);
    const other=a.startPlan('run5k');
    const future={...p,templateVersion:99};
    a.sessionsFor(p)[0].title='mutated';
    a.templates[0].blocks=0;
    return [JSON.stringify(p)===saved,a.planOverview(p).next.key,a.history()[0].title===original.title,
      other.templateVersion,a.sessionsFor(future).length,a.sessionsFor(other).length];
  });
  expect(result).toEqual([true,'w1-2',true,1,0,24]);
  await page.reload();
  expect(await page.evaluate(()=>[window.P100.activePlan().templateVersion,window.P100.history().length])).toEqual([1,1]);
});

import legacy from '../../scripts/catalog-v1.mjs';
test('all v1 prescriptions match legacy data exactly',async({page})=>{
  expect(await page.evaluate(()=>window.P100.templates.map(template=>({
    template,sessions:window.P100.buildSessions(template.id)
  })))).toEqual(legacy);
});
test('future plans do not appear completed or accept training writes',async({page})=>{
  await page.evaluate(()=>{
    const a=window.P100,p=a.activePlan();
    p.templateVersion=99;
    localStorage.setItem('project100m-v2:guest',JSON.stringify(a.state));
  });
  await page.reload();
  await expect(page.locator('.training-hero h2')).toHaveText('ไม่รองรับแผนรุ่นนี้');
  expect(await page.evaluate(()=>{
    const a=window.P100;
    try{a.recordSession('w1-1',{status:'completed'});return false}
    catch{return a.activePlan().records.length===0}
  })).toBe(true);
});

for(const live of [true,false])test('failed session write keeps draft and permits exactly one retry, live='+live,async({page})=>{
  if(live){
    await page.locator('[data-action=openLive]').first().click();
  }else{
    await page.locator('[data-page="plans"]:visible').first().click();
    await page.locator('.plan-next-cta').click();
    await page.locator('#workoutForm select[name=status]').selectOption('skipped');
  }
  const notes=page.locator(live?'#liveNotes':'#workoutForm textarea');
  await notes.fill('retry-synthetic');
  const before=await page.evaluate(()=>{
    const original=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){
      if(key==='project100m-v2:guest')throw new DOMException('synthetic','QuotaExceededError');
      return original.call(this,key,value);
    };
    window.restoreWrites=()=>{Storage.prototype.setItem=original};
    return localStorage.getItem('project100m-v2:guest');
  });
  const alerts=[];
  page.on('dialog',async d=>{if(d.type()==='alert')alerts.push(d.message());await d.accept()});
  const save=page.locator(live?'[data-live=finish]':'[data-action=saveWorkout]');
  await save.click();
  expect(await page.evaluate(()=>window.P100.activePlan().records.length)).toBe(0);
  expect(alerts).toHaveLength(1);
  expect(await page.evaluate(()=>localStorage.getItem('project100m-v2:guest'))).toBe(before);
  await expect(notes).toHaveValue('retry-synthetic');
  await page.evaluate(()=>window.restoreWrites());
  await save.click();
  await page.reload();
  const records=await page.evaluate(()=>window.P100.activePlan().records);
  expect(records).toHaveLength(1);
  expect(records[0].notes).toContain('retry-synthetic');
  expect(records[0].status).toBe(live?'partial':'skipped');
  expect(await page.evaluate(()=>window.P100Live.get())).toBeNull();
});

test('cancel stays in Live when storage refuses removal',async({page})=>{
  await page.locator('[data-action=openLive]').first().click();
  await page.locator('#liveNotes').fill('unsaved-synthetic');
  await page.evaluate(()=>{
    const original=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){
      if(key==='project100m-v2:guest'){
        Storage.prototype.setItem=original;
        throw new DOMException('synthetic','QuotaExceededError');
      }
      return original.call(this,key,value);
    };
  });
  const events=[];
  page.on('dialog',async d=>{events.push(d.type());await d.accept()});
  const cancel=page.locator('[data-live=cancel]');
  await cancel.click();
  expect(events).toEqual(['confirm','alert']);
  await expect(page.locator('#liveNotes')).toHaveValue('unsaved-synthetic');
  expect(await page.evaluate(()=>!!window.P100Live.get())).toBe(true);
  await cancel.click();
  await page.reload();
  expect(await page.evaluate(()=>window.P100Live.get())).toBeNull();
});

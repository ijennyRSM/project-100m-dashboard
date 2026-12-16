import {test,expect} from '@playwright/test';
import {fixture} from './platform-fixture.mjs';

test.beforeEach(async({page})=>{
  await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
  const state=fixture();
  state.profiles[0].plans[0].records=[];
  state.profiles[0].recovery=[{date:'2026-01-02',sleep:6,extra:'synthetic'}];
  await page.addInitScript(s=>{
    const k='project100m-v2:guest';
    if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(s));
    localStorage.setItem('project100m-v2:legacy-migrated','1');
  },state);
  await page.goto('/');
});

async function refuse(page,action){
  const snapshot=()=>page.evaluate(()=>[window.P100.state,localStorage.getItem('project100m-v2:guest')]);
  const before=await snapshot();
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
  const alerts=[];
  const handler=async d=>{alerts.push(d.type());await d.accept()};
  page.on('dialog',handler);
  await action();
  page.off('dialog',handler);
  expect(alerts).toEqual(['alert']);
  expect(await snapshot()).toEqual(before);
}

const start=page=>page.locator('[data-action=openLive]').first().click();
test('rejected Live start does not leave a session',async({page})=>{
  await refuse(page,()=>start(page));
  await start(page);
  await expect(page.locator('#liveNotes')).toBeVisible();
});
test('rejected Live edits preserve the session and timed retry',async({page})=>{
  await start(page);
  await page.locator('#liveNotes').fill('keep me');
  for(const action of ['pause','next','goto']){
    await refuse(page,()=>page.locator('[data-live='+action+']').nth(action==='goto'?1:0).click());
  }
  await page.evaluate(()=>window.P100Live.next());
  await page.locator('#repSeconds').fill('5.43');
  await page.locator('#repMethod').selectOption('manual');
  const mark=()=>page.locator('[data-live=mark]').click();
  await refuse(page,mark);
  await expect(page.locator('#repSeconds')).toHaveValue('5.43');
  await expect(page.locator('#liveNotes')).toHaveValue('keep me');
  await mark();
  await refuse(page,()=>page.locator('[data-live=undo]').click());
  await page.reload();
  const step=await page.evaluate(()=>window.P100Live.get().steps[1]);
  expect(step.done).toBe(1);
  expect(step.timings).toHaveLength(1);
  expect(step.timings[0].seconds).toBe(5.43);
});
test('rejected drill restores checkbox and count',async({page})=>{
  await start(page);
  await page.locator('.drill-guide > summary').click();
  await page.locator('.drill summary').first().click();
  const first=page.locator('[data-drill]').first();
  await refuse(page,()=>first.click());
  await expect(first).not.toBeChecked();
  await expect(page.locator('#drill-total')).toContainText('0');
  await first.check();
  await expect(page.locator('#drill-total')).toContainText('1');
});
test('rejected recovery edit keeps old fields and retries once',async({page})=>{
  await page.locator('[data-page=recovery]:visible').first().click();
  const form=page.locator('#recoveryForm');
  await form.locator('[name=date]').fill('2026-01-02');
  await form.locator('[name=sleep]').fill('7.5');
  const save=()=>form.locator('[type=submit]').click();
  await refuse(page,save);
  await expect(form.locator('[name=sleep]')).toHaveValue('7.5');
  await save();
  await page.reload();
  expect(await page.evaluate(()=>window.P100.profile().recovery)).toEqual([
    expect.objectContaining({sleep:7.5,extra:'synthetic',date:'2026-01-02'})
  ]);
});

test('rejected sleep goal does not leak into the next save',async({page})=>{
  await page.locator('[data-page=recovery]:visible').first().click();
  const form=page.locator('#sleepGoalForm');
  await form.locator('[name=goal]').fill('8.5');
  const save=()=>form.locator('[type=submit]').click();
  await refuse(page,save);
  await expect(form.locator('[name=goal]')).toHaveValue('8.5');
  await save();
  await page.reload();
  expect(await page.evaluate(()=>window.P100.profile().sleepGoalHours)).toBe(8.5);
});

test('paused rest survives rejected extension, skip and resume, then extends exactly once',async({page})=>{
  await start(page);
  const original=await page.evaluate(()=>{
    const live=window.P100Live;
    live.next();
    live.setRest(45);
    live.togglePause();
    return live.get().pausedRestMs;
  });
  expect(original).toBeGreaterThan(0);
  for(const method of ['extendRest','skipRest','togglePause','previous']){
    await refuse(page,()=>page.evaluate(key=>{window.P100Live[key]()},method));
  }
  await page.locator('[data-live=extendrest]').click();
  await page.reload();
  const session=await page.evaluate(()=>window.P100Live.get());
  expect(session.index).toBe(1);
  expect(session.runningSince).toBeNull();
  expect(session.pausedRestMs).toBe(original+30000);
});

test('rejected new check-in cannot be written by an unrelated save',async({page})=>{
  const before=await page.evaluate(()=>window.P100.profile().recovery);
  await refuse(page,()=>page.evaluate(()=>window.P100.recordRecovery({date:'2026-01-03',sleep:'8'})));
  await start(page);
  await page.reload();
  expect(await page.evaluate(()=>window.P100.profile().recovery)).toEqual(before);
});

for(const form of ['renameForm','addProfileForm']){
  test('rejected '+form+' keeps the draft and retries once',async({page})=>{
    await page.locator('[data-page=settings]:visible').first().click();
    const field=page.locator('#'+form+' input');
    const submit=()=>page.locator('#'+form+' button').click();
    await field.fill('QA retry');
    await refuse(page,submit);
    await expect(field).toHaveValue('QA retry');
    await submit();
    await page.reload();
    expect(await page.evaluate(()=>[P100.profile().name,P100.profiles().length]))
      .toEqual(['QA retry',form==='renameForm'?2:3]);
  });
}

test('rejected profile switch restores the selector and owner',async({page})=>{
  const select=page.locator('#switchProfile');
  const change=()=>select.selectOption('qa-two');
  await refuse(page,change);
  await expect(select).toHaveValue('qa-one');
  await change();
  await page.reload();
  await expect(select).toHaveValue('qa-two');
});

test('rejected plan creation and switching leave no phantom plans',async({page})=>{
  const startPlan=()=>page.evaluate(()=>P100.startPlan('sprint100'));
  await refuse(page,startPlan);
  const plan=await startPlan();
  await refuse(page,()=>page.evaluate(()=>P100.selectPlan('qa-plan')));
  await page.reload();
  expect(await page.evaluate(()=>[P100.activePlan().id,P100.profile().plans.length])).toEqual([plan.id,2]);
  await page.evaluate(()=>P100.selectPlan('qa-plan'));
  await page.reload();
  expect(await page.evaluate(()=>P100.activePlan().id)).toBe('qa-plan');
});

test('refused restore keeps original profile references on next save',async({page})=>{
  const result=await page.evaluate(()=>{
    const original=Storage.prototype.setItem, prior=P100.profile();
    Storage.prototype.setItem=()=>{throw Error('synthetic')};
    let rejected=false;
    try{P100.restore({version:2,profiles:[{id:'replacement'}]})}
    catch{rejected=true}
    finally{Storage.prototype.setItem=original}
    return [rejected,prior===P100.profile(),P100.store()];
  });
  expect(result).toEqual([true,true,true]);
  await page.reload();
  expect(await page.evaluate(()=>P100.profile().id)).toBe('qa-one');
});

test('live split compares like timings only and restores the previous split on undo',async({page},info)=>{
  await start(page);
  await page.evaluate(()=>P100Live.next());
  const log=async(method,seconds)=>{
    if(method){
      await page.locator('#repSeconds').fill(seconds);
      await page.locator('#repMethod').selectOption(method);
    }
    await page.locator('[data-live=mark]').click();
  };
  const card=page.locator('.rep-feedback');
  await log('manual','5.25');
  await expect(card).toContainText('ยังไม่มีเวลาเดิม');
  await log('gps','6.12');
  await expect(card).toContainText('GPS โดยประมาณ');
  await expect(card).toContainText('ยังไม่มีเวลาเดิม');
  await log('manual','5.20');
  await expect(card).toContainText('เร็วขึ้น 0.05 วินาที เทียบกับ เที่ยว 1');
  await card.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  if(process.env.OUT)await card.screenshot({scale:'css',path:process.env.OUT+'/split-'+info.project.name+'.png'});
  await log();
  await expect(card).toContainText('3/4');
  await expect(card).toContainText('ไม่ได้จับเวลา');
  await page.locator('[data-live=undo]').click();
  await expect(card).toContainText('เร็วขึ้น 0.05');
  await page.reload();
  await page.locator('[data-action=resumeLive]').first().click();
  await expect(card).toContainText('เร็วขึ้น 0.05');
  await log('manual','5.20');
  await expect(card).toContainText('เท่ากับ เที่ยว 3');
});

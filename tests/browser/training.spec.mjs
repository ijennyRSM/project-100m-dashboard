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


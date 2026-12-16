import {test,expect} from '@playwright/test';
import {fixture} from './platform-fixture.mjs';
test('calendar sleep shows gaps, prior coverage and target without changing history',async({page},info)=>{
  await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
  await page.emulateMedia({colorScheme:'light'});
  const state=fixture();
  await page.addInitScript(s=>{
    const date=n=>{
      const d=new Date();
      d.setDate(d.getDate()-n);
      return d.toLocaleDateString('en-CA');
    };
    s.profiles[0].recovery=[8,6,null,9,7,8.5,6.5,7,6,5].map((sleep,i)=>({date:date(i),sleep}));
    localStorage.setItem('project100m-v2:guest',JSON.stringify(s));
    localStorage.setItem('project100m-v2:legacy-migrated','1');
  },state);
  await page.goto('/');
  const read=()=>page.evaluate(()=>window.P100.profile().recovery);
  const before=await read();
  await page.locator('[data-page=recovery]:visible').first().click();
  const card=page.locator('.sleep-week');
  await expect(card.locator('li')).toHaveCount(7);
  await expect(card.locator('li span')).toHaveText(['6.5','8.5','7.0','9.0','\u2014','6.0','8.0']);
  await expect(card.locator('.met')).toHaveCount(3);
  await expect(card.locator('strong').first()).toContainText('7.5');
  await expect(card.locator('strong').first()).toContainText('6/7');
  await expect(card.locator('strong').last()).toContainText('3/7');
  for(const width of [320,390,768,1360]){
    await page.setViewportSize({width,height:900});
    expect(await card.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBeTruthy();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    if(width===390||width===1360){
      if(width===1360)await page.locator('#theme-mode').click();
      await card.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      if(process.env.OUT)await card.screenshot({scale:'css',path:process.env.OUT+'/week-'+info.project.name+'-'+width+'.png'});
    }
  }
  expect(await read()).toEqual(before);
});

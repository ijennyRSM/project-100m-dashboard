import {test,expect} from '@playwright/test';
import {fixture} from './platform-fixture.mjs';

async function openJournal(page,mutate){
  await page.route('**/*',r=>new URL(r.request().url()).origin===(process.env.BASE_URL || 'http://127.0.0.1:5500')?r.continue():r.abort());
  const state=fixture();
  mutate(state.profiles[0].plans[0].records);
  await page.addInitScript(s=>{
    localStorage.setItem('project100m-v2:guest',JSON.stringify(s));
    localStorage.setItem('project100m-v2:legacy-migrated','1');
  },state);
  await page.goto('/#history');
}
test('calendar counts valid training dates once per day and respects filters',async({page},info)=>{
  await openJournal(page,rows=>{
    for(const r of rows)r.date='2024-02-29';
    rows.push({...rows[0],id:'jan',date:'2024-01-01'},{...rows[0],id:'invalid',date:'2024-04-31'});
  });
  const month=page.locator('.training-month');
  await expect(month.locator('select')).toHaveValue('2024-02');
  await expect(month.locator('.trained')).toHaveText('29×2');
  await expect(month.locator('.month-total')).toHaveText('1 วันที่ฝึก · 2 ครั้ง');
  await expect(month.locator('span[role=img],button.trained')).toHaveCount(29);
  await month.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  if(process.env.OUT)await month.screenshot({scale:'css',path:process.env.OUT+'/month-'+info.project.name+'.png'});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  const active=month.locator('.trained');
  await active.press('Enter');
  await expect(month.locator('#journal-day a')).toHaveCount(2);
  await expect(active).toHaveAttribute('aria-expanded','true');
  await active.press('Space');
  await expect(month.locator('#journal-day')).toBeHidden();
  await active.locator('small').click();
  await month.locator('select').selectOption('2024-01');
  await expect(month.locator('#journal-day')).toBeHidden();
  await expect(month.locator('.trained')).toHaveText('1');
  for(const status of ['partial','skipped']){
    await page.locator('#activityFilters select[name=status]').selectOption(status);
    await page.locator('#activityFilters button[type=submit]').click();
    if(status==='partial')await expect(month.locator('.trained')).toHaveText('29');
    else await expect(month).toHaveCount(0);
  }
});
for(const duplicate of [false,true])test('rep groups separate distance and timing, duplicate='+duplicate,async({page},info)=>{
  await openJournal(page,rows=>{
    rows.splice(1);
    rows[0].repTimes=[[20,4,'manual'],[20,5,'manual'],[20,3,'gps'],[30,6,'manual']]
      .map(([meters,seconds,method],i)=>({rep:duplicate?1:i+1,meters,seconds,method}));
  });
  await page.locator('.activity-row').filter({hasText:'Sprint A'}).first().click();
  await expect(page.locator('.activity-facts')).toBeVisible();
  const cards=page.locator('.rep-summary .platform-metric');
  await expect(cards).toHaveCount(duplicate?0:3);
  if(duplicate)return;
  await expect(cards.first().locator('strong')).toHaveText('4.00 s');
  await expect(cards.first()).toContainText('เฉลี่ย 4.50 s · ช่วงต่าง 1.00 s');
  await expect(cards.nth(1)).toContainText('GPS');
  await expect(cards.last()).toContainText('มีเวลาเดียว');
  await page.locator('.rep-summary').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  if(process.env.OUT)await page.locator('.rep-summary').screenshot({scale:'css',path:process.env.OUT+'/reps-'+info.project.name+'.png'});
});

test('weekly effort uses local date boundaries and excludes imports, skips and missing values',async({page},info)=>{
  await page.clock.setFixedTime(new Date('2025-01-02T12:00:00'));
  await openJournal(page,rows=>{
    const base=rows[0];
    rows.length=0;
    for(const [date,duration,rpe,status] of [
      ['2025-01-02',30,4,'completed'],['2024-12-27',10,8,'partial'],
      ['2025-01-01',100,null,'completed'],['2025-01-01',100,10,'skipped'],
      ['2024-12-26',30,7,'completed'],['2024-12-20',30,9,'partial'],
      ['2024-12-19',90,1,'completed'],['2025-01-03',90,1,'completed']
    ])rows.push({...base,id:String(rows.length),date,duration,rpe,status});
  });
  await page.goto('/');
  const periods=page.locator('.effort-period');
  await expect(periods.first()).toContainText('5.0 / 10');
  await expect(periods.first()).toContainText('2 จาก 3 ครั้ง');
  await expect(periods.last()).toContainText('8.0 / 10');
  await page.locator('#theme-mode').click();
  const panel=page.locator('.effort-panel');
  await panel.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  if(process.env.OUT)await panel.screenshot({scale:'css',path:process.env.OUT+'/effort-'+info.project.name+'.png'});
});
test('no effort rating means no meter or zero score',async({page})=>{
  await openJournal(page,rows=>{rows[0].rpe=null});
  await page.goto('/');
  await expect(page.locator('.effort-panel')).toBeVisible();
  await expect(page.locator('.effort-period meter')).toHaveCount(0);
  await expect(page.locator('.effort-period strong').first()).toHaveText('—');
});

test('local synthetic route requires disclosure and leaves storage and network untouched',async({page},info)=>{
  await openJournal(page,rows=>rows.splice(1));
  await page.locator('.activity-row').first().click();
  const demo=page.locator('.route-demo');
  await expect(demo.locator('svg')).toBeHidden();
  const read=()=>page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]));
  const before=await read(), requests=[];
  page.on('request',req=>requests.push(new URL(req.url()).origin));
  await demo.locator('summary').press('Enter');
  await expect(demo.locator('svg')).toBeVisible();
  await expect(demo.locator('figcaption')).toContainText('ไม่ใช่เส้นทางของกิจกรรมนี้');
  await demo.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  if(process.env.OUT)await demo.screenshot({scale:'css',path:process.env.OUT+'/demo-'+info.project.name+'.png'});
  await demo.locator('summary').press('Space');
  await expect(demo.locator('svg')).toBeHidden();
  expect(await read()).toEqual(before);
  expect(requests).toEqual([]);
});

test('calendar detail links use the current profile and never persist the selected day',async({page})=>{
  await openJournal(page,()=>{});
  const snapshot=()=>page.evaluate(()=>localStorage.getItem('project100m-v2:guest'));
  const original=await snapshot();
  await page.locator('.trained').click();
  await page.locator('#journal-day a').filter({hasText:'Sprint A'}).click();
  await expect(page.locator('.activity-facts')).toBeVisible();
  await page.locator('.activity-back').click();
  await expect(page.locator('#journal-day')).toBeHidden();
  expect(await snapshot()).toEqual(original);
  await page.locator('.trained').click();
  await page.locator('#switchProfile').selectOption('qa-two');
  await expect(page.locator('.training-month')).toHaveCount(0);
  await expect(page.locator('#journal-day a')).toHaveCount(0);
});

test('dark calendar remains readable at narrow and wide breakpoints',async({page},info)=>{
  await page.emulateMedia({colorScheme:'light',reducedMotion:'reduce'});
  await openJournal(page,()=>{});
  await page.locator('#theme-mode').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.locator('.trained').click();
  for(const width of [320,390,768,1050,1360]){
    await page.setViewportSize({width,height:920});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),String(width)).toBeTruthy();
    const month=page.locator('.training-month');
    await expect(month.locator('#journal-day a')).toHaveCount(2);
    if(process.env.OUT && width===(info.project.name.endsWith('mobile')?320:1360)){
      await month.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await month.screenshot({scale:'css',path:process.env.OUT+'/day-'+info.project.name+'.png'});
    }
  }
});

test('daily sprint compares distinct completed days within the filter',async({page},info)=>{
  await openJournal(page,rows=>{
    const sample=rows[0];
    rows.length=0;
    for(const [day,seconds,method='manual',meters=30,status='completed'] of [
      ['04',5.4],['01',3],['02',6],['04',5],['04',4,'gps'],['03',7,'manual',60],
      ['05',1,'manual',30,'partial'],['31',2],['06',2]
    ]){
      const rep={rep:1,method,meters,seconds};
      rows.push({...sample,id:String(rows.length),date:'2024-04-'+day,status,repTimes:day==='06'?[rep,rep]:[rep]});
    }
  });
  const panel=page.locator('.daily-sprint');
  const cards=panel.locator('.platform-metric');
  await expect(cards).toHaveCount(3);
  const hand=cards.filter({hasText:'30 m · จับด้วยมือ'});
  await expect(hand.locator('strong')).toHaveText('5.00 s');
  await expect(hand).toContainText('เร็วขึ้น 1.00 s');
  await expect(cards.filter({hasText:'มีข้อมูลวันเดียว'})).toHaveCount(2);
  await panel.evaluate(el=>el.scrollIntoView({block:'center'}));
  expect(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBeTruthy();
  if(process.env.OUT)await panel.screenshot({scale:'css',path:process.env.OUT+'/daily-'+info.project.name+'.png'});
  await page.locator('#activityFilters select[name=status]').selectOption('partial');
  await page.locator('#activityFilters button[type=submit]').click();
  await expect(panel).toHaveCount(0);
});

test('dashboard volume sums timed distances only, keeping missing weeks empty',async({page},info)=>{
  await page.clock.setFixedTime(new Date('2025-01-02T12:00:00'));
  await openJournal(page,rows=>{
    const base=rows[0];
    rows.length=0;
    const rep={method:'manual',meters:30,seconds:5,rep:1};
    for(const [date,status,repTimes] of [
      ['2024-12-27','completed',[rep,{...rep,meters:60,rep:2}]],
      ['2025-01-02','partial',[rep]],['2025-01-01','skipped',[rep]],
      ['2024-12-26','completed',[rep,rep]],['2025-01-03','completed',[rep]],
      ['2024-12-19','completed',[rep]],['2025-01-02','completed',null]
    ])rows.push({...base,date,status,id:String(rows.length),repTimes});
  });
  await page.goto('/');
  const panel=page.locator('.timed-volume');
  await expect(panel.locator('strong')).toHaveText(['120 m','—']);
  await expect(panel).toContainText('3 เที่ยว จาก 2 ครั้ง');
  await expect(panel.locator('meter')).toHaveCount(1);
  await expect(panel.locator('meter')).toHaveAttribute('value','120');
  await page.locator('#theme-mode').click();
  await panel.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  if(process.env.OUT)await panel.screenshot({scale:'css',path:process.env.OUT+'/volume-'+info.project.name+'.png'});
});

test('dashboard day links include all active sources and skip no-shows',async({page},info)=>{
  await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
  await page.addInitScript(s=>{
    localStorage.setItem('project100m-v2:guest',JSON.stringify(s));
    localStorage.setItem('project100m-v2:legacy-migrated','1');
  },fixture());
  await page.goto('/');
  const bar=page.locator('button.week-day'),panel=page.locator('#week-detail');
  await expect(bar).toHaveCount(1);
  await bar.press('Enter');
  await expect(bar).toHaveAttribute('aria-expanded','true');
  await expect(panel.locator('a')).toHaveCount(4);
  await expect(panel.locator('[href*="qa-skip"]')).toHaveCount(0);
  await expect(panel.locator('[href*="qa-apple"]')).toHaveCount(1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  const card=page.locator('.week-panel');
  await card.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  if(process.env.OUT)await card.screenshot({scale:'css',path:process.env.OUT+'/day-'+info.project.name+'.png'});
  await bar.press('Space');
  await expect(panel).toBeHidden();
  await bar.click();
  await panel.locator('a').first().click();
  await expect(page).toHaveURL(/#activity\//);
});

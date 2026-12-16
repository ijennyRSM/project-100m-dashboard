import {chromium} from 'playwright';
import {seed,fixture} from '../tests/browser/platform-fixture.mjs';
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH});
try{
for(const width of [1360,390]){
 const page=await browser.newPage({viewport:{width,height:width===390?844:940}});
 await page.route('**/*',route=>new URL(route.request().url()).origin==='http://127.0.0.1:5588'?route.continue():route.abort());
 await seed(page);
 await page.goto('http://127.0.0.1:5588/');
 await page.waitForSelector('.training-hero');
 for(const mode of ['light','dark']){
 if(mode==='dark'){
 if(!await page.locator('#theme-mode').count())break;
 await page.locator('#theme-mode').click();
 }
 await page.mouse.move(0,0);
 await page.waitForTimeout(300);
 console.log(width,mode,await page.evaluate(()=>document.documentElement.scrollWidth));
 await page.screenshot({path:process.env.OUT+'/'+mode+width+'.png'});
 }
 await page.goto('http://127.0.0.1:5588/#history');
 await page.waitForSelector('.speed-summary');
 await page.screenshot({path:process.env.OUT+'/journal'+width+'.png'});
 await page.close();
 const live=await browser.newPage({viewport:{width,height:width===390?844:940}});
 await live.route('**/*',route=>new URL(route.request().url()).origin==='http://127.0.0.1:5588'?route.continue():route.abort());
 const data=fixture();data.profiles[0].plans[0].records=[];
 await live.addInitScript(s=>{localStorage.setItem('project100m-v2:guest',JSON.stringify(s));localStorage.setItem('project100m-v2:legacy-migrated','1')},data);
 await live.goto('http://127.0.0.1:5588/');
 await live.locator('[data-action=openLive]').first().click();
 await live.locator('[data-live=next]').click();
 await live.locator('#repSeconds').fill('5.12');
 await live.locator('#repMethod').selectOption('manual');
 await live.locator('[data-live=mark]').click();
 await live.waitForSelector('.rep-list');
 await live.mouse.move(0,0);
 await live.screenshot({path:process.env.OUT+'/live'+width+'.png'});
 await live.close();
}
}finally{await browser.close()}

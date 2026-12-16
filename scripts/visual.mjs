import {chromium} from 'playwright';
import {seed} from '../tests/browser/platform-fixture.mjs';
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
 await page.close();
}
}finally{await browser.close()}

import {test,expect} from '@playwright/test';
import {seed} from './platform-fixture.mjs';
test('night mode persists without changing training records or horizontal overflow',async({page})=>{
  await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
  await page.emulateMedia({colorScheme:'light',reducedMotion:'reduce'});
  await seed(page);
  await page.goto('/');
  const read=()=>page.evaluate(()=>localStorage.getItem('project100m-v2:guest'));
  const original=await read();
  const theme=page.locator('#theme-mode');
  await theme.press('Enter');
  await page.reload();
  await expect(theme).toHaveAttribute('aria-pressed','true');
  for(const width of [320,390,768,1360]){
    await page.setViewportSize({width,height:860});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  }
  await theme.click();
  await expect(theme).toHaveAttribute('aria-pressed','false');
  expect(await read()).toBe(original);
});

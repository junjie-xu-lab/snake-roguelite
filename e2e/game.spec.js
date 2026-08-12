import { expect, test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

test.beforeAll(async()=>mkdir('docs/screenshots',{recursive:true}));

test('menu is responsive, localized, and starts a playable run', async ({ page }, testInfo) => {
  const errors=[]; page.on('console',m=>m.type()==='error'&&errors.push(m.text())); page.on('pageerror',e=>errors.push(e.message));
  await page.goto('./'); await page.evaluate(()=>localStorage.clear()); await page.reload();
  const language=page.getByRole('button',{name:/Language|语言/}); if(await language.innerText()==='EN') await language.click();
  await expect(page).toHaveTitle('Snake Roguelite'); await expect(page.locator('html')).toHaveAttribute('lang','en');
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(testInfo.project.name==='desktop-edge') await page.screenshot({path:'docs/screenshots/main-menu.png'});
  await page.getByRole('button',{name:/Play ENTER/}).click();
  const briefing=page.getByRole('dialog',{name:'First run briefing'}); if(await briefing.isVisible()) await page.getByRole('button',{name:'Enter the arena'}).click();
  await expect(page.locator('canvas')).toBeVisible(); await page.keyboard.press('ArrowDown'); await page.waitForTimeout(250);
  await page.getByRole('button',{name:'Pause game'}).click(); await expect(page.getByRole('dialog',{name:'Paused'})).toBeVisible(); await page.getByRole('button',{name:'Continue'}).click();
  if(testInfo.project.name==='desktop-edge') await page.screenshot({path:'docs/screenshots/combat.png'});
  else {
    const joystick=page.locator('.joystick'), dash=page.locator('.dash-button'); await expect(joystick).toBeVisible(); await expect(dash).toBeVisible();
    const jb=await joystick.boundingBox(), db=await dash.boundingBox(); expect(jb.width).toBeGreaterThanOrEqual(88);expect(jb.height).toBeGreaterThanOrEqual(88);expect(db.width).toBeGreaterThanOrEqual(88);expect(db.height).toBeGreaterThanOrEqual(88);
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  expect(errors).toEqual([]);
});

// Run with Playwright installed and PW_TEST_CONNECT_WS_ENDPOINT set.
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const browser = await chromium.connect(process.env.PW_TEST_CONNECT_WS_ENDPOINT);
try {
  for (const [width, height] of [[1200, 720], [390, 844]]) {
    const page = await browser.newPage({viewport:{width, height}});
    await page.route('http://console.test/**', async route => {
      const path = new URL(route.request().url()).pathname;
      const contentType = path === '/' ? 'text/html' : path.endsWith('.css') ? 'text/css' : 'text/javascript';
      await route.fulfill({contentType, body:await readFile(new URL('../public' + (path === '/' ? '/index.html' : path), import.meta.url))});
    });
    await page.route('http://192.0.2.*/**', route => route.fulfill({body:'Sample console', contentType:'text/html'}));
    await page.goto('http://console.test/');
    const add = page.getByRole('button', {name:'+ Add instance', exact:true});
    await add.click();
    assert(await page.locator('#name').evaluate(el => el === document.activeElement));
    await page.keyboard.press('Escape');
    assert(await add.evaluate(el => el === document.activeElement));
    for (let i = 1; i <= 3; i++) {
      await add.click();
      await page.getByLabel('Custom name').fill(`Rack device ${i}`);
      await page.getByLabel('IP address').fill('192.0.2.999');
      await page.getByLabel('Custom name').focus();
      assert(await page.getByText('Enter a valid IP address.').isVisible());
      assert(await page.locator('#save').isDisabled());
      await page.getByLabel('IP address').fill(`192.0.2.${i}`);
      await page.locator('#save').click();
    }
    await page.keyboard.press('ArrowLeft');
    assert.equal(await page.getByRole('tab', {selected:true}).innerText(), 'Rack device 3');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('iframe').getAttribute('src'), 'http://192.0.2.2/');
    assert.equal(await page.getByRole('link').getAttribute('href'), 'http://192.0.2.2/');
    assert.equal(await page.locator('body').evaluate(el => el.scrollWidth), width);
    console.log(`${width} × ${height}: passed`);
    await page.close();
  }
} finally { await browser.close(); }

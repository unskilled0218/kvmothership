// Run with Playwright installed and PW_TEST_CONNECT_WS_ENDPOINT set.
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { startServer } from './server-fixture.js';

const browser = await chromium.connect(process.env.PW_TEST_CONNECT_WS_ENDPOINT);
const server = await startServer(':memory:');
try {
  for (const [width, height] of [[1200, 720], [390, 844]]) {
    const page = await browser.newPage({viewport:{width, height}});
    await page.route('http://console.test/**', async route => {
      const path = new URL(route.request().url()).pathname;
      if (path.startsWith('/api/')) {
        const req = route.request();
        const response = await fetch(server.url + path, {method:req.method(), headers:{'Content-Type':'application/json'}, body:req.postData() ?? undefined});
        return route.fulfill({status:response.status,contentType:'application/json',body:await response.text()});
      }
      const contentType = path === '/' ? 'text/html' : path.endsWith('.css') ? 'text/css' : 'text/javascript';
      await route.fulfill({contentType, body:await readFile(new URL('../public' + (path === '/' ? '/index.html' : path), import.meta.url))});
    });
    await page.route('http://192.0.2.*/**', route => route.fulfill({body:'Sample console', contentType:'text/html'}));
    const proxy = 'https://rack.example:8443/console/?rack=2';
    await page.route('https://rack.example:8443/**', route => route.fulfill({body:'Proxy console', contentType:'text/html'}));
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
      assert(await page.getByText('Enter an HTTP(S) URL or a bare IP address.').isVisible());
      assert(await page.locator('#save').isDisabled());
      await page.getByLabel('IP address').fill(`192.0.2.${i}`);
      await page.locator('#save').click();
      await page.locator('dialog[open]').waitFor({state:'hidden'});
    }
    await page.keyboard.press('ArrowLeft');
    assert.equal(await page.getByRole('tab', {selected:true}).innerText(), 'Rack device 3');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('iframe').getAttribute('src'), 'http://192.0.2.2/');
    assert.equal(await page.getByRole('link').getAttribute('href'), 'http://192.0.2.2/');
    const edit = page.getByRole('button',{name:'Edit',exact:true});
    await edit.click();
    await page.getByLabel('URL or IP address').fill(proxy);
    await page.getByRole('button',{name:'Save changes'}).click();
    const consoleBody = page.frameLocator('iframe').locator('body');
    assert.equal(await consoleBody.innerText(), 'Proxy console');
    assert.equal(await page.getByRole('link').getAttribute('href'),proxy);
    await consoleBody.evaluate(el => el.dataset.session = 'active');
    await edit.click();
    await page.getByLabel('Custom name').fill('Proxy rack');
    await page.getByRole('button',{name:'Save changes'}).click();
    await page.locator('dialog[open]').waitFor({state:'hidden'});
    assert.equal(await consoleBody.getAttribute('data-session'),'active');
    await page.reload();
    await page.getByRole('tab',{name:'Proxy rack'}).click();
    assert.equal(await page.getByRole('link').getAttribute('href'),proxy);
    const remove = page.locator('#remove');
    async function confirmRemove() { await remove.click(); await page.locator('#discard').click(); await page.locator('#confirm').waitFor({state:'hidden'}); }
    await remove.click(); await page.keyboard.press('Escape');
    assert(await remove.evaluate(el => el === document.activeElement));
    await confirmRemove();
    assert.equal(await page.getByRole('tab',{selected:true}).innerText(),'Rack device 3');
    await add.click(); await page.getByLabel('Custom name').fill('Replacement');
    await page.getByLabel('URL or IP address').fill(proxy); await page.locator('#save').click();
    await page.locator('dialog[open]').waitFor({state:'hidden'});
    const ids = await page.getByRole('tab').evaluateAll(els => els.map(el => el.id));
    assert.equal(new Set(ids).size,3);
    await confirmRemove();
    assert.equal(await page.getByRole('tab',{selected:true}).innerText(),'Rack device 3');
    await confirmRemove(); await confirmRemove();
    assert(await page.locator('#empty .open').evaluate(el => el === document.activeElement));
    assert.equal(await page.locator('body').evaluate(el => el.scrollWidth), width);
    console.log(`${width} × ${height}: passed`);
    await page.close();
  }
} finally { await server.stop(); await browser.close(); }

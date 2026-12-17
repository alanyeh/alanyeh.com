import { chromium } from 'playwright-core';
import { mkdirSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const projects = JSON.parse(readFileSync('content/projects.json'));
const root = 'http://127.0.0.1:8159/';
const routes = ['', 'photography', ...projects.map(p => p.slug).filter(Boolean)];
const browser = await chromium.launch({channel:'chrome'});
const errors = [];
mkdirSync('screenshots', {recursive:true});
try {
  for (const width of [1366,390]) {
    const page = await browser.newPage({viewport:{width,height:880}});
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400) errors.push(response.url());
    });
    await page.route('**/*', route => route.request().url().startsWith(root)
      ? route.continue() : route.fulfill({contentType:'text/html', body:''}));
    for (const slug of routes) {
      await page.goto(root + (slug ? slug + '/' : ''));
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].filter(img => img.hasAttribute('src')).map(img => {
          img.loading = 'eager';
          return img.decode();
        }));
      });
      const label = (slug || 'home') + '-' + width;
      await page.screenshot({path:'screenshots/' + label + '.png'});
      assert.equal(await page.locator('h1').count(),1,label);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),width,label);
      const paths = await page.locator('a').evaluateAll(anchors => anchors
        .filter(a => a.origin === location.origin)
        .map(a => a.pathname.split('/').filter(Boolean).join('/')));
      for (const path of paths) assert.ok(routes.includes(path),path);
      if (slug === 'bloomberg') {
        const demo = page.locator('#demo');
        const click = name => demo.getByRole('button', {name, exact:true}).click({timeout:5000});
        const events = demo.locator('[data-card="events"]');
        await click('Events');
        assert.ok(await events.isVisible());
        const company = demo.getByRole('combobox');
        assert.match(await events.innerText(), /Oct 16/);
        await company.selectOption('harbor');
        assert.match(await events.innerText(), /Oct 09/);
        assert.equal(await demo.locator('#demo-view').innerText(), 'Events');
        await click('Summary');
        assert.ok(!await events.isVisible());
        await click('Edit summary');
        await click('Add Upcoming events');
        await click('Remove News');
        await click('Done');
        assert.ok(await events.isVisible());
        assert.ok(!await demo.locator('[data-card="news"]').isVisible());
        await click('News');
        assert.ok(await demo.locator('[data-card="news"]').isVisible());
        await click('Financials');
        assert.ok(await demo.locator('[data-card="financials"]').isVisible());
        await click('Summary');
        assert.ok(await events.isVisible());
        await company.selectOption('northline');
        assert.match(await events.innerText(), /Oct 16/);
        await demo.screenshot({path:'screenshots/demo-' + width + '.png'});
        await click('Reset example');
        assert.ok(!await events.isVisible());
        assert.equal(await demo.locator('#demo-cards').innerText(), 'Price history, News');
      }
      if (!slug) {
        const logo = page.locator('.projects a:first-child img');
        assert.ok((await logo.getAttribute('src')).endsWith('bloomberg-logo.png'));
        await page.locator('.projects').first().screenshot({path:'screenshots/work-' + width + '.png'});
      }
      if (slug === 'photography') {
        await page.locator('.zoom').first().click();
        await page.waitForSelector('dialog[open]', {timeout:3000});
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('dialog').isVisible(),false);
      }
      console.log('Passed',label);
    }
    await page.goto(root + 'facebook-giving-tueday/');
    await page.waitForURL('**/facebook-giving-tuesday/', {timeout:5000});
    await page.close();
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
}

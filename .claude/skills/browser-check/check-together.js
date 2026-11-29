// Checks the link between the two pages of the piece (since v0.10.0): Leaving Together and If we left together.
// Usage: node check-together.js <mainPageUrl> <shotsDir> <label>
// The sketch itself is checked separately with .claude/skills/experimental-check/check-resonance.js on the second page.
const puppeteer = require('puppeteer-core');
const [url, shots, label] = process.argv.slice(2);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };

(async () => {
  const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
  const errors = [];
  const page = await browser.newPage();
  page.on('pageerror', e => errors.push(String(e)));
  page.on('response', r => { if (r.status() >= 400 && !r.url().endsWith('/favicon.ico')) errors.push(r.status() + ' ' + r.url()); });
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto(url, { waitUntil: 'load' });

  // Page 1: the titles at the top and the invitation at the end.
  const nav = await page.$$eval('.parts a', as => as.map(a => [a.textContent, a.getAttribute('aria-current'), a.getAttribute('href')]));
  ok(nav.length === 2 && nav[0][0] === 'Would you leave Meta?' && nav[0][1] === 'page' && nav[1][0] === 'If we left together' && nav[1][2] === 'if-we-left-together.html',
    `page 1: titles at the top, the first marked current (${JSON.stringify(nav)})`);
  ok(await page.$eval('#together-heading', el => el.textContent) === 'If we left together', 'page 1: invitation heading');
  ok(!(await page.$('iframe')), 'page 1: no embedded sketch any more');
  await page.$eval('.open-part', el => el.scrollIntoView({ block: 'center' }));
  await page.screenshot({ path: `${shots}/${label}-invitation.png` });
  await Promise.all([page.waitForNavigation({ waitUntil: 'load' }), page.click('.open-part')]);
  ok(page.url().endsWith('/if-we-left-together.html'), `the button opens page 2 (${page.url()})`);

  // Page 2: the same titles, the second current; the sketch runs full screen.
  await page.waitForFunction('typeof osc !== "undefined" && osc.length === 26', { timeout: 15000 });
  const nav2 = await page.$$eval('.parts a', as => as.map(a => [a.textContent, a.getAttribute('aria-current')]));
  ok(nav2.length === 2 && nav2[1][1] === 'page' && nav2[0][1] === null, 'page 2: same titles, the second marked current');
  // The 13 quotes moved here in v0.11.0: a list for screen readers, with the redactions in place.
  const qs = await page.$$eval('ul.sr-only li', (lis) => lis.map((li) => li.textContent));
  ok(qs.length === 13, `page 2: 13 quotes listed for screen readers (got ${qs.length})`);
  ok(qs.join(' ').includes('[four countries]') && !/Belgium|Netherlands|Luxembourg|Finland/.test(qs.join(' ')), 'page 2: redactions in place');
  const full = await page.evaluate(() => { const c = document.querySelector('canvas'); return c.clientWidth === innerWidth && c.clientHeight === innerHeight; });
  ok(full, 'page 2: the sketch fills the window');
  await page.screenshot({ path: `${shots}/${label}-page2-1280.png` });
  await Promise.all([page.waitForNavigation({ waitUntil: 'load' }), page.click('.parts a:first-child')]);
  ok(await page.$('#hold') !== null, `the first title leads back to page 1 (${page.url()})`);

  // Page 2 on a phone: no horizontal scroll, and the text at the top stays above the sketch's figures.
  await page.setViewport({ width: 360, height: 740 });
  await page.goto(new URL('if-we-left-together.html', url).href, { waitUntil: 'load' });
  await page.waitForFunction('typeof osc !== "undefined" && metaC.x > 0');
  await page.evaluate(() => skipIntro()); await sleep(500);
  const g = await page.evaluate(() => ({ bar: document.querySelector('.bar').getBoundingClientRect().bottom, top: metaC.y - Ractive, sw: document.documentElement.scrollWidth <= innerWidth }));
  ok(g.sw, 'page 2 at 360 px: no horizontal scroll');
  ok(g.bar < g.top, `page 2 at 360 px: the text at the top ends above the figures (${Math.round(g.bar)} < ${Math.round(g.top)})`);
  await page.screenshot({ path: `${shots}/${label}-page2-360.png` });
  ok(errors.length === 0, `no page errors or 404s${errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''}`);
  await browser.close();
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

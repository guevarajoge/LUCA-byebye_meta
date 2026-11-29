// Checks for the "If we left together" section (Resonance in an iframe). Usage: node check-together.js <pageUrl> <shotsDir> <label>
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
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto(url, { waitUntil: 'load' });
  ok(await page.$eval('#together-heading', el => el.textContent) === 'If we left together', 'section heading');
  const frameEl = await page.$('#together-frame');
  // Scroll near the section so the lazy frame loads, but keep it mostly off screen.
  await page.evaluate(() => window.scrollTo(0, document.getElementById('together-frame').offsetTop - innerHeight + 100));
  let fr = null;
  for (let i = 0; i < 60 && !(fr && fr.url().includes('resonance')); i++) { await sleep(250); fr = await frameEl.contentFrame(); }
  await fr.waitForFunction('typeof osc !== "undefined" && osc.length === 26', { timeout: 15000 });
  await sleep(1500);
  ok(await fr.evaluate(() => intro === 0 && !onScreen), 'opening waits while the section is off screen');
  // Into view.
  await page.$eval('#together-frame', el => el.scrollIntoView({ block: 'center' }));
  await sleep(2500);
  const s1 = await fr.evaluate(() => ({ intro, onScreen }));
  ok(s1.onScreen && s1.intro > 0, `opening plays once the section is on screen (intro ${s1.intro.toFixed(2)})`);
  await page.screenshot({ path: `${shots}/${label}-together-intro.png` });
  // Away: pauses.
  await page.evaluate(() => window.scrollTo(0, 0)); await sleep(600);
  const f1 = await fr.evaluate(() => frameCount); await sleep(800);
  const f2 = await fr.evaluate(() => frameCount);
  ok(f1 === f2 && !(await fr.evaluate(() => onScreen)), 'pauses when scrolled away');
  // Back, skip the opening with a click, then walk to the alternative with the mouse.
  await page.$eval('#together-frame', el => el.scrollIntoView({ block: 'center' })); await sleep(600);
  let box = await frameEl.boundingBox();
  await page.mouse.click(box.x + 40, box.y + 40); await sleep(500);
  ok(await fr.evaluate(() => intro === 1 && !!audio), 'click skips the opening and starts the sound');
  const stopX = await fr.evaluate(() => altC.x);
  await page.mouse.move(box.x + stopX, box.y + box.height / 2); await sleep(9000);
  const n = await fr.evaluate(() => osc.filter(o => o.s > 0.97).length);
  ok(n === 21, `mouse walk reaches the alternative: 21 arrived (got ${n})`);
  await page.screenshot({ path: `${shots}/${label}-together-alt.png` });
  // Wheel over the frame still scrolls the page.
  const y0 = await page.evaluate(() => scrollY);
  await page.mouse.wheel({ deltaY: 400 }); await sleep(600);
  const y1 = await page.evaluate(() => scrollY);
  ok(y1 > y0, `mouse wheel over the sketch scrolls the page (${y0} → ${y1})`);
  // Keyboard inside the frame.
  await page.mouse.click(box.x + 40, box.y + 40);
  await page.keyboard.down('ArrowLeft'); await sleep(7000); await page.keyboard.up('ArrowLeft'); await sleep(5000);
  ok(await fr.evaluate(() => osc.every(o => o.s < 0.03)), 'left arrow (frame focused) walks everyone back to META');
  // Phone width.
  await page.setViewport({ width: 360, height: 740 });
  await sleep(800);
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '360 px: no horizontal scroll');
  await page.$eval('#together-frame', el => el.scrollIntoView({ block: 'center' })); await sleep(1000);
  await page.screenshot({ path: `${shots}/${label}-together-360.png` });
  const fit = await fr.evaluate(() => metaC.x - Ractive >= 0 && altC.x + Ractive <= width);
  ok(fit, '360 px: figures inside the sketch');
  ok(errors.length === 0, `no console errors or 404s${errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''}`);
  await browser.close();
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

// Careful-pass checks for experimental/resonance.html. Usage: node check-resonance.js <url> <shotsDir>
const puppeteer = require('puppeteer-core');
const [url, shots] = process.argv.slice(2);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; };

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: 'new', args: ['--autoplay-policy=no-user-gesture-required']
  });
  const errors = [];
  const open = async (w, h, touch, keepIntro, reduced) => {
    const page = await browser.newPage();
    if (reduced) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.setViewport({ width: w, height: h, hasTouch: !!touch, isMobile: !!touch });
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForFunction('typeof osc !== "undefined" && osc.length === 26 && metaC && metaC.x > 0');
    if (!keepIntro) await page.evaluate(() => skipIntro());
    return page;
  };
  const state = (page) => page.evaluate(() => {
    const by = {};
    for (const o of osc) (by[o.a.key] = by[o.a.key] || []).push(+o.s.toFixed(2));
    return { by, metaX: metaC.x, altX: altC.x, R: Ractive, tune, audio: !!audio, muted, w: width };
  });
  const stopX = (s, v) => s.metaX + v * (s.altX - s.metaX);
  const all = (arr, v) => arr.every(x => Math.abs(x - v) < 0.03);

  // 0. Opening funnel: 85 points -> 25 dots (+ 60 stars) -> one splits -> 26 loops.
  let page = await open(1280, 800, false, true);
  const dots = () => page.evaluate(() => ({ p: intro, n: new Set(osc.map(o => Math.round(o.ix) + ',' + Math.round(o.iy))).size, stars: stars.length }));
  ok(await page.evaluate(() => intro < 1), 'opening plays on load');
  ok(await page.evaluate(() => { const li = [...document.querySelectorAll('ul.sr-only li')]; return li.length === 13 && li.every(l => l.textContent.length > 20); }),
    'the 13 quotes are in the page as a list for screen readers');
  await page.waitForFunction('intro > 0.3', { polling: 50 });
  let d = await dots();
  ok(d.stars === 60 && d.n === 25 && d.p < 0.5, `before the split: 60 stars and 25 dots (got ${d.stars} and ${d.n} at ${d.p.toFixed(2)})`);
  await page.screenshot({ path: `${shots}/intro-ring.png` });
  await page.waitForFunction('intro > 0.69', { polling: 50 });
  d = await dots();
  ok(d.n === 26, `after the split: 26 dots (got ${d.n} at ${d.p.toFixed(2)})`);
  await page.waitForFunction('intro > 0.85', { polling: 50 });
  await page.screenshot({ path: `${shots}/intro-grow.png` });
  await page.mouse.click(640, 400);
  ok(await page.evaluate(() => intro === 1 && osc.every(o => o.grow === 1)), 'click skips the opening');
  await page.mouse.move(400, 300);
  const sx = await page.evaluate(() => [stars[0].x * width, stars[0].y * height]);
  await page.mouse.move(sx[0] + 3, sx[1] + 3); await sleep(300);
  await page.screenshot({ path: `${shots}/star-hover.png` });
  await page.close();
  page = await open(1280, 800, false, true, true);
  ok(await page.evaluate(() => intro === 1), 'reduced motion: no opening, end state shown');
  await page.close();

  // 1. Desktop, mouse.
  page = await open(1280, 800);
  let s = await state(page);
  ok(s.by.looking.length === 4 && s.by.yes.length === 7 && s.by.maybe.length === 10 && s.by.no.length === 5,
    `counts 4/7/10/5 = 26 (got ${s.by.looking.length}/${s.by.yes.length}/${s.by.maybe.length}/${s.by.no.length})`);
  await page.mouse.move(stopX(s, 0), 400); await sleep(2500);
  s = await state(page);
  ok(Object.values(s.by).every(a => all(a, 0)), 'pointer at META: all 26 at META');
  await page.screenshot({ path: `${shots}/1280-meta.png` });
  const steps = [[0.25, 'looking', 'already looking'], [0.5, 'yes', 'yes'], [0.75, 'maybe', 'maybe']];
  for (const [v, key, name] of steps) {
    await page.mouse.move(stopX(s, v), 400); await sleep(4500);
    s = await state(page);
    ok(all(s.by[key], v), `pointer at "${name}": its ${s.by[key].length} at their stop (${s.by[key][0]})`);
    ok(all(s.by.no, 0), `pointer at "${name}": the 5 "no" still at META`);
    await page.screenshot({ path: `${shots}/1280-${key}.png` });
  }
  await page.mouse.move(stopX(s, 1), 400); await sleep(5000);
  s = await state(page);
  const atAlt = [...s.by.looking, ...s.by.yes, ...s.by.maybe].filter(x => x > 0.97).length;
  ok(atAlt === 21 && all(s.by.no, 0), `pointer at the alternative: 21 arrived, 5 stay (got ${atAlt})`);
  // Hold: links drawn.
  await page.evaluate(() => { window.__links = 0; const f = drawLinks; window.drawLinks = () => { window.__links++; f(); }; });
  await page.mouse.down(); await sleep(1200);
  const links = await page.evaluate(() => window.__links);
  await page.screenshot({ path: `${shots}/1280-alt-hold.png` });
  await page.mouse.up();
  ok(links > 0, // any frame counts: a slow, busy machine draws few frames per second
  `mouse hold at the alternative draws links (${links} frames)`);
  s = await state(page);
  ok(s.audio, 'click starts the sound');
  // Shapes inside the window.
  ok(s.metaX - s.R >= 0 && s.altX + s.R <= s.w, `large figures fit inside 1280 px (META left edge ${Math.round(s.metaX - s.R)})`);
  // Frame rate (headless software rendering: indicative only).
  await page.mouse.move(stopX(s, 1), 400);
  const fps = await page.evaluate(() => new Promise(r => { const f0 = frameCount, t0 = performance.now(); setTimeout(() => r((frameCount - f0) / ((performance.now() - t0) / 1000)), 3000); }));
  console.log(`INFO frame rate at the alternative, headless 1280x800: ${fps.toFixed(1)} fps`);
  await page.close();

  // 2. Keyboard only.
  page = await open(1280, 800);
  await page.keyboard.down('ArrowRight'); await sleep(3000); await page.keyboard.up('ArrowRight');
  s = await state(page);
  ok(s.tune > 0.3, `right arrow moves the pointer (tune ${s.tune.toFixed(2)})`);
  await page.keyboard.down('ArrowRight'); await sleep(4000); await page.keyboard.up('ArrowRight'); await sleep(5000);
  s = await state(page);
  ok([...s.by.looking, ...s.by.yes].every(x => x > 0.97), 'keyboard alone reaches the alternative');
  await page.evaluate(() => { window.__links = 0; const f = drawLinks; window.drawLinks = () => { window.__links++; f(); }; });
  await page.keyboard.down('Space'); await sleep(1200); await page.keyboard.up('Space');
  ok(await page.evaluate(() => window.__links) > 2, 'space hold draws links'); // any frames: the count depends on machine load
  ok((await state(page)).audio, 'a key press starts the sound');
  await page.keyboard.press('m');
  ok((await state(page)).muted, 'M mutes');
  await page.keyboard.press('m');
  ok(!(await state(page)).muted, 'M unmutes');
  await page.keyboard.down('ArrowLeft'); await sleep(7000); await page.keyboard.up('ArrowLeft'); await sleep(5000);
  s = await state(page);
  ok(Object.values(s.by).every(a => all(a, 0)), 'left arrow walks everyone back to META');
  await page.close();

  // 3. Touch, narrow phone viewport.
  page = await open(360, 740, true);
  s = await state(page);
  ok(s.metaX < s.altX && s.metaX - s.R >= 0 && s.altX + s.R <= s.w, `360 px: stops in order and figures inside (META ${Math.round(s.metaX)}, ALT ${Math.round(s.altX)}, R ${Math.round(s.R)})`);
  await page.screenshot({ path: `${shots}/360-meta.png` });
  await page.touchscreen.tap(stopX(s, 0.5), 300); await sleep(5000);
  s = await state(page);
  ok(all(s.by.yes, 0.5), `touch at "yes" brings the 7 there (${s.by.yes[0]})`);
  await page.screenshot({ path: `${shots}/360-yes.png` });
  await page.touchscreen.tap(stopX(s, 1), 300); await sleep(6000);
  s = await state(page);
  ok([...s.by.looking, ...s.by.yes, ...s.by.maybe].every(x => x > 0.97), 'touch at the alternative: 21 arrived');
  await page.screenshot({ path: `${shots}/360-alt.png` });
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '360 px: no horizontal scroll');
  await page.close();

  ok(errors.length === 0, `no console errors${errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''}`);
  await browser.close();
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

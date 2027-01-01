import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const base = process.env.BASE || 'http://localhost:4173/index.html';
const only = process.argv[2] || '';
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars'],
});
const page = await browser.newPage();
page.setDefaultTimeout(60000);
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const errs = [];
page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));

const shot = async (name) => { const t0=Date.now(); await page.screenshot({ path: `shots/${name}.png`, fromSurface: false, captureBeyondViewport: false }); console.log('shot', name, Date.now()-t0, 'ms'); };
const clickText = async (text) => {
  const ok = await page.evaluate((t) => {
    const els = [...document.querySelectorAll('button, a')];
    const el = els.find((e) => (e.textContent || '').trim().toLowerCase().includes(t.toLowerCase()));
    if (el) { el.click(); return true; }
    return false;
  }, text);
  console.log('click', text, ok);
  await new Promise((r) => setTimeout(r, 500));
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const steps = JSON.parse(fs.readFileSync('tools/steps.json', 'utf8'));
for (const s of steps) {
  if (only && !s.name.includes(only)) continue;
  if (s.goto) { await page.goto(s.goto.startsWith('http') ? s.goto : base + s.goto, { waitUntil: 'load' }); await wait(s.wait ?? 1200); }
  if (s.click) { await clickText(s.click); await wait(s.after ?? 400); }
  if (s.wait) await wait(s.wait);
  if (s.scroll) { await page.evaluate((y) => window.scrollTo(0, y), s.scroll); await wait(300); }
  if (s.shot) await shot(s.shot);
  if (s.log) { const t = await page.evaluate(() => document.body.innerText.slice(0, 800)); console.log('TEXT', s.name, '\n' + t); }
}
console.log('ERRORS', JSON.stringify(errs.slice(0, 12), null, 1));
await browser.close();

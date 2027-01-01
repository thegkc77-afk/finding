import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars'] });
const p = await b.newPage();
p.setDefaultTimeout(60000);
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await p.goto('http://localhost:4173/index.html#/create?occasion=love', { waitUntil: 'load' });
await wait(2000);
// jump to the overview step
await p.evaluate(() => { const el=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='Overview'); el && el.click(); });
await wait(800);
const href = await p.evaluate(() => { const a=[...document.querySelectorAll('a')].find(e=>e.getAttribute('href')?.startsWith('#/g/')); return a?.getAttribute('href'); });
console.log('gift href length', href?.length);
await p.goto('http://localhost:4173/index.html' + href, { waitUntil: 'load' });
await wait(1800);
await p.screenshot({ path: 'shots/gift-sealed.png', fromSurface: false });
await p.evaluate(() => { const el=[...document.querySelectorAll('button')].find(e=>/Open it/i.test(e.textContent)); el && el.click(); });
await wait(4000); await p.screenshot({ path: "shots/gift-mid.png", fromSurface: false });
await wait(9000); await p.screenshot({ path: "shots/gift-bloom.png", fromSurface: false });
await wait(8000); await p.screenshot({ path: "shots/gift-card.png", fromSurface: false });
console.log('errors', JSON.stringify(errs.slice(0,5)));
await b.close();

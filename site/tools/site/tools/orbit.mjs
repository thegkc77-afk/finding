import puppeteer from 'puppeteer-core';

const base = 'http://localhost:4173/single.html#/create?occasion=love';
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--hide-scrollbars'],
});
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await page.goto(base, { waitUntil: 'load' });
await new Promise((r) => setTimeout(r, 3500));

const box = await page.evaluate(() => {
  const c = document.querySelector('canvas');
  const r = c.getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
});

const N = 22;
await page.evaluate(({ x, y }) => {
  const c = document.querySelector('canvas');
  c.dispatchEvent(new PointerEvent('pointerdown', { clientX: x, clientY: y, pointerId: 1, bubbles: true, isPrimary: true, pointerType: 'touch' }));
}, box);

for (let i = 0; i < N; i++) {
  await page.evaluate(({ x, y, i }) => {
    const c = document.querySelector('canvas');
    const dx = (i / 21) * 190 - 95;
    c.dispatchEvent(new PointerEvent('pointermove', { clientX: x + dx, clientY: y, pointerId: 1, bubbles: true, isPrimary: true, pointerType: 'touch' }));
  }, { ...box, i });
  await new Promise((r) => setTimeout(r, 40));
  await page.screenshot({ path: `frames/f${String(i).padStart(3, '0')}.png`, fromSurface: false, captureBeyondViewport: false });
}
await page.evaluate(({ x, y }) => {
  const c = document.querySelector('canvas');
  c.dispatchEvent(new PointerEvent('pointerup', { clientX: x, clientY: y, pointerId: 1, bubbles: true, isPrimary: true, pointerType: 'touch' }));
}, box);
await browser.close();
console.log('frames done');

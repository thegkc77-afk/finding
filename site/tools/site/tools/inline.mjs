// Fold the built site into one self-contained index.html so it can be uploaded
// to GitHub as a single file and served from Pages with no path juggling.
import fs from 'node:fs';
import path from 'node:path';

const dist = 'dist';
const MIME = { '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const files = fs.readdirSync(dist).filter((f) => MIME[path.extname(f)]);
const data = new Map();
for (const f of files) {
  const b = fs.readFileSync(path.join(dist, f));
  data.set(f, `data:${MIME[path.extname(f)]};base64,${b.toString('base64')}`);
}
let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(dist, 'index.css'), 'utf8');
let js = fs.readFileSync(path.join(dist, 'app.js'), 'utf8');

const swap = (text) =>
  text.replace(/(?:\.\/|\/)?([A-Za-z0-9._-]+\.(?:webp|png|woff2|jpg|svg))/g, (m, name) => (data.has(name) ? data.get(name) : m));

js = swap(js).replace(/<\/script/gi, '<\\/script');
const cssIn = swap(css).replace(/<\/style/gi, '<\\/style');
html = html.replace(/<script[^>]*src="[^"]*app\.js"[^>]*><\/script>/, '');
html = html.replace(/<link[^>]*href="[^"]*index\.css"[^>]*>/, () => `<style>${cssIn}</style>`);
html = html.replace('</body>', () => `<script type="module">${js}</script></body>`);
fs.writeFileSync(path.join(dist, 'single.html'), html);
console.log('single.html', (fs.statSync(path.join(dist, 'single.html')).size / 1048576).toFixed(2), 'MB');

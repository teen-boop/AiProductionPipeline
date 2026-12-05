// Records the shop cells as MP4 clips with scripted mouse moves. Frames are stepped exactly (page opened with
// ?capture, so the rAF loop is off and window.__tick advances time), the mouse is a real puppeteer mouse.
// node capture.mjs [http://localhost:8112] [outDir]   (needs PUPPETEER_CORE or puppeteer-core resolvable)
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
const puppeteer = createRequire(import.meta.url)(process.env.PUPPETEER_CORE || 'puppeteer-core');
const BASE = process.argv[2] || 'http://localhost:8112', OUT = path.resolve(process.argv[3] || '../../05_FINAL_OUTPUTS/clips');
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--window-size=1600,1000'] });
const page = await browser.newPage();
await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 1.5 });
await page.goto(`${BASE}/shop.html?capture`, { waitUntil: 'networkidle0' });
await page.evaluate(() => document.fonts.ready);
await page.evaluate(() => {
  // screen position of a named object in cell ci (dy in object units, scaled)
  window.__proj = (ci, name, dy = 0) => {
    const c = __cells[ci]; let g = null;
    c.scene.traverse((o) => { if (!g && (o.userData?.name === name || o.userData?.item?.name === name)) g = o; });
    const v = g.getWorldPosition(g.position.clone()); v.y += dy * g.scale.y; v.project(c.camera);
    const r = c.el.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height];
  };
  window.__dom = (ci, sel) => { const r = __cells[ci].el.querySelector(sel).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  window.__cellRect = (ci) => { const r = __cells[ci].el.getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; };
});
await page.evaluate(() => __tick(30));

let dir, n, clip, mx = 0, my = 0;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
async function frame() { await page.evaluate(() => __tick(2, 1 / 60)); await page.screenshot({ clip, type: 'jpeg', quality: 92, path: path.join(dir, String(n++).padStart(4, '0') + '.jpg') }); }
async function wait(k) { for (let i = 0; i < k; i++) await frame(); }
async function move(x, y, k = 20) { const x0 = mx, y0 = my; for (let i = 1; i <= k; i++) { const u = ease(i / k); mx = x0 + (x - x0) * u; my = y0 + (y - y0) * u; await page.mouse.move(mx, my); await frame(); } }
async function click(hold = 4) { await page.mouse.down(); await wait(hold); await page.mouse.up(); }
const cellXY = (r, fx, fy) => [r.x + r.width * fx, r.y + r.height * fy];
async function scene(name, ci, script) {
  if (ONLY && !ONLY.includes(name)) return;
  dir = path.join(OUT, '_frames_' + name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir); n = 0;
  clip = await page.evaluate((i) => __cellRect(i), ci);
  const r = clip; [mx, my] = cellXY(r, 0.5, 0.95); await page.mouse.move(mx, my);
  await script(r);
  const out = path.join(OUT, `${name}.mp4`);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', '30', '-i', path.join(dir, '%04d.jpg'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', out]);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log('wrote', out, n, 'frames');
}

await scene('rope_rail', 3, async (r) => {
  await wait(15);
  await move(...cellXY(r, 0.03, 0.56), 15); await move(...cellXY(r, 0.97, 0.6), 60); await wait(45);
  await move(...cellXY(r, 0.1, 0.66), 28); await wait(40);
  await move(...(await page.evaluate(() => __proj(3, 'Gilt Satin Gown', -1.0))), 22); await wait(6); await click(); await wait(50);
  await move(...(await page.evaluate(() => __dom(3, '.card .sizes button:nth-child(3)'))), 18); await click(3); await wait(10);
  await move(...(await page.evaluate(() => __dom(3, '.card .add'))), 15); await click(3); await wait(40);
  await move(...(await page.evaluate(() => __dom(3, '.card .x'))), 18); await click(3); await wait(70);
});
await scene('virtual_store', 2, async (r) => {
  await wait(15);
  const a = await page.evaluate(() => __proj(2, 'Glacier Quarter-Zip Fleece', -0.7)), b = await page.evaluate(() => __proj(2, 'Slate Puffer', -0.7));
  await move(a[0] - 30, a[1], 20); await move(b[0], b[1], 70); await move(a[0] + 120, a[1] + 10, 35); await wait(20);
  await move(...(await page.evaluate(() => __proj(2, 'Pine Rain Jacket', -0.7))), 20); await click(); await wait(45);
  await move(...(await page.evaluate(() => __dom(2, '.card .sizes button:nth-child(4)'))), 18); await click(3); await wait(8);
  await move(...(await page.evaluate(() => __dom(2, '.card .q[data-d="1"]'))), 12); await click(3); await wait(8);
  await move(...(await page.evaluate(() => __dom(2, '.card .add'))), 12); await click(3); await wait(30);
  await move(...(await page.evaluate(() => __dom(2, '.card .x'))), 15); await click(3); await wait(25);
  for (const t of ['Shoes', 'Bags', 'Caps', 'Clothing']) { await move(...(await page.evaluate((s) => __dom(2, `.tabs button[data-s="${s}"]`), t)), 18); await click(3); await wait(55); }
});
await scene('swap_rail', 1, async (r) => {
  await wait(15);
  for (let i = 0; i < 3; i++) { await move(...cellXY(r, 0.7, 0.45), 15); await page.mouse.down(); await move(...cellXY(r, 0.38, 0.47), 18); await page.mouse.up(); await wait(40); }
  await move(...(await page.evaluate(() => __dom(1, '.bar button'))), 18); await click(3); await wait(30);
  for (let i = 0; i < 2; i++) { await move(...cellXY(r, 0.35, 0.45), 15); await page.mouse.down(); await move(...cellXY(r, 0.75, 0.47), 18); await page.mouse.up(); await wait(40); }
});
await scene('lookbook', 0, async (r) => {
  await wait(15);
  const c = cellXY(r, 0.5, 0.5);
  await move(c[0] - 40, c[1] - 60, 18); for (let i = 0; i <= 70; i++) { const t = i / 70 * Math.PI * 2; mx = c[0] + Math.sin(t) * 60; my = c[1] + Math.sin(t * 2) * 90; await page.mouse.move(mx, my); await frame(); }
  await move(...(await page.evaluate(() => __dom(0, '.hot i'))), 18); await click(3); await wait(30);
  await move(...cellXY(r, 0.75, 0.6), 15); await page.mouse.down(); await move(...cellXY(r, 0.3, 0.62), 18); await page.mouse.up(); await wait(45);
  await move(c[0] + 20, c[1] - 20, 20); await wait(25);
  await move(...(await page.evaluate(() => __dom(0, '.next'))), 20); await click(3); await wait(45);
  await move(c[0], c[1] + 30, 20); await wait(30);
});
await browser.close();

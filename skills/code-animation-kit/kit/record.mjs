// Frame-accurate recording of a CSS/SVG/rAF animation to MP4 (no dropped frames, no screen recorder).
// usage: node record.mjs <url> <out.mp4> [--sec 7] [--fps 24] [--w 1600] [--h 900] [--el ".slide.avb"] [--start 0]
// Every CSS animation is paused and set to the exact time of each frame; JS that uses performance.now / rAF
// (counters) runs on the same virtual clock. --el screenshots just that element (scrolled into view first).
// Needs playwright-core (installed next to this script's copy), Chrome (CHROME_PATH) and ffmpeg.
import { chromium } from 'playwright-core';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const a = process.argv.slice(2), url = a[0], out = a[1];
const opt = (k, d) => { const i = a.indexOf('--' + k); return i > 0 ? a[i + 1] : d };
const SEC = +opt('sec', 7), FPS = +opt('fps', 24), W = +opt('w', 1600), H = +opt('h', 900), EL = opt('el', null), START = +opt('start', 0);
if (!url || !out) { console.error('usage: node record.mjs <url> <out.mp4>'); process.exit(1) }
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rec-'));
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const pg = await b.newPage({ viewport: { width: W, height: H } });
// virtual clock for JS animations
await pg.addInitScript(() => {
  let now = 0, q = [];
  performance.now = () => now;
  window.requestAnimationFrame = f => { q.push(f); return q.length };
  window.__advance = t => { now = t; const run = q; q = []; run.forEach(f => f(now)) };
});
// freeze page time from the first frame: no CSS animation or transition can run or finish before we capture it
const cdp = await pg.context().newCDPSession(pg);
await cdp.send('Animation.enable'); await cdp.send('Animation.setPlaybackRate', { playbackRate: 0 });
await pg.goto(url, { waitUntil: 'networkidle' });
if (EL) await pg.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), EL);
await pg.waitForTimeout(800);                                   // observers fire, .on classes land, animations are created (frozen at 0)
await pg.evaluate(() => document.getAnimations().forEach(x => x.pause()));
const target = EL ? await pg.$(EL) : pg, N = Math.round(SEC * FPS);
for (let i = 0; i < N; i++) {
  const t = START * 1000 + i * 1000 / FPS;
  await pg.evaluate(t => { document.getAnimations().forEach(x => { x.currentTime = t }); window.__advance(t) }, t);
  await target.screenshot({ path: `${dir}/f${String(i).padStart(5, '0')}.png` });
}
await b.close();
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `${dir}/f%05d.png`, '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', out]);
fs.rmSync(dir, { recursive: true, force: true });
console.log(`${N} frames -> ${out}`);

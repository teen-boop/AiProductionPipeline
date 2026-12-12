// Capture a scroll site into page images for a PDF.
// usage: node capture.mjs <url> <outDir> [--w 1600] [--h 900] [--step 360] [--wait-lead 11000] [--hide ".rail,.skip"]
// Pinned stages (section > .pin) are shot every --step px of scroll (pNN_KK.png) plus the last frame;
// every other section is shot whole, including children that stick out of it (eNN.png).
// Needs playwright-core and Chrome (CHROME_PATH env or the macOS default).
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const a = process.argv.slice(2), url = a[0], out = a[1];
const opt = (k, d) => { const i = a.indexOf('--' + k); return i > 0 ? a[i + 1] : d };
const W = +opt('w', 1600), H = +opt('h', 900), STEP = +opt('step', 360), LEAD = +opt('wait-lead', 11000), HIDE = opt('hide', '.rail,.skip,.ov');
if (!url || !out) { console.error('usage: node capture.mjs <url> <outDir>'); process.exit(1) }
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const pg = await b.newPage({ viewport: { width: W, height: H } });
const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.goto(url, { waitUntil: 'networkidle' }); await pg.waitForTimeout(2000);
await pg.addStyleTag({ content: `${HIDE}{display:none!important}` });
// one-shot animations (e.g. a logo built letter by letter) must finish before capture
if (await pg.$('[data-lead]')) { await pg.evaluate(() => document.querySelector('[data-lead]').scrollIntoView({ block: 'center' })); await pg.waitForTimeout(LEAD) }
await pg.evaluate(() => { document.querySelectorAll('[data-reveal]').forEach(e => e.classList.add('is-in')); document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager') });
await pg.waitForTimeout(1500);
const secs = await pg.evaluate(() => [...(document.querySelector('main') || document.body).children].filter(e => e.tagName === 'SECTION')
  .map((s, i) => { s.dataset.ix = i; return { i, pin: !!s.querySelector(':scope>.pin'), h: s.offsetHeight, top: s.getBoundingClientRect().top + scrollY } }));
const pad = n => String(n).padStart(2, '0'), log = [];
for (const s of secs) {
  if (s.pin) {
    let j = 0; const last = s.top + s.h - H;
    for (let y = s.top; y <= last + 1; y += STEP) { await pg.evaluate(y => scrollTo(0, y), Math.round(y)); await pg.waitForTimeout(1300); await pg.screenshot({ path: `${out}/p${pad(s.i)}_${pad(j++)}.png` }) }
    await pg.evaluate(y => scrollTo(0, y), Math.round(last)); await pg.waitForTimeout(1300); await pg.screenshot({ path: `${out}/p${pad(s.i)}_${pad(j++)}.png` });
    log.push(`${pad(s.i)} pinned, ${j} frames`);
  } else {
    const r = await pg.evaluate(i => { const s = document.querySelector(`[data-ix="${i}"]`); let { top, bottom } = s.getBoundingClientRect();
      s.querySelectorAll('*').forEach(c => { const q = c.getBoundingClientRect(); if (q.width > 0 && q.height > 0 && getComputedStyle(c).visibility !== 'hidden') { top = Math.min(top, q.top); bottom = Math.max(bottom, q.bottom) } });
      return { y: top + scrollY, h: bottom - top } }, s.i);
    const y0 = Math.max(0, r.y - 24); await pg.evaluate(y => scrollTo(0, y), y0); await pg.waitForTimeout(900);
    await pg.screenshot({ path: `${out}/e${pad(s.i)}.png`, fullPage: true, clip: { x: 0, y: y0, width: W, height: Math.ceil(r.h + 48) } });
    log.push(`${pad(s.i)} section, ${Math.round(r.h)} px`);
  }
}
console.log(log.join('\n')); if (errs.length) console.log('page errors:', errs);
await b.close();

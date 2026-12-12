/* Scroll pitch engine: Lenis smooth scroll, scroll-driven pinned stages, beat snaps, chapter navigation.
   Load Lenis first: <script src="https://unpkg.com/lenis@1.3.11/dist/lenis.min.js"></script>
   Then: const S = ScrollPitch({ snaps:{stageId:[.1,.5,.9], other:null}, longStages:['stageId'], thumbs:i=>`img/ov/${i}.jpg` });
         S.drive(document.getElementById('stageId'), (p, pinH) => { ...set styles from p (0..1)... });
   Markup:  <section id="stageId" class="stage" style="height:500vh"><div class="pin">...</div></section>  (.pin is position:sticky;top:0;height:100vh)
            chapters: <section data-ch="Problem">...;  nav: <nav class="rail" id="rail"></nav><button class="skip" id="skip">Skip ›</button>
            <div class="ov" id="ov"><button class="x">Close</button><div class="g"></div></div>
   snaps: list of stops in stage progress (0..1); null = one stop per .line inside the stage. */
window.ScrollPitch = function (opt = {}) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), range = (v, a, b) => clamp((v - a) / (b - a));
  const eo = t => 1 - (1 - t) ** 3, ss = t => t * t * (3 - 2 * t);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SNAPS = opt.snaps || {};
  let lenis = null, gen = 0, SNAPC = null;
  const relayout = () => { SNAPC = null; gen++ };
  addEventListener('resize', relayout); addEventListener('load', relayout);
  document.fonts && document.fonts.ready.then(relayout);
  window.ResizeObserver && new ResizeObserver(relayout).observe(document.body);
  const pinH = el => { const p = el.querySelector('.pin'); return p ? p.offsetHeight : innerHeight };

  /* SNAP: inside pinned stages settle on the nearest beat, so no slide is skipped */
  function snapYs() {
    if (SNAPC) return SNAPC; const out = [];
    for (const id in SNAPS) {
      const el = document.getElementById(id); if (!el) continue;
      const top = el.getBoundingClientRect().top + scrollY, len = el.offsetHeight - pinH(el);
      let ps = SNAPS[id];
      if (!ps) { const n = el.querySelectorAll('.line').length; ps = [...Array(n)].map((_, i) => .04 + .92 * (i + .5) / n) }
      ps.forEach(q => out.push({ y: top + q * len, top, end: top + len, id, q }));
    }
    return (SNAPC = out.sort((a, b) => a.y - b.y));
  }
  const same = (s, c) => !!c && s.id === c.id && s.q === c.q, idx = (L, c) => c ? L.findIndex(s => same(s, c)) : -1;
  let snapT = 0, safeT = 0, snapping = false, cur = null, gest = 0, usedGest = -1, lastWheel = 0, lastAbs = 0;
  const swallow = ev => { ev && ev.cancelable && ev.preventDefault(); return false };
  function goSnap(t, origin) {
    const from = cur; cur = t; usedGest = gest; const dist = Math.abs(t.y - scrollY);
    if (dist < 3) { lenis.scrollTo(t.y, { immediate: true, force: true }); return }
    snapping = true; clearTimeout(safeT);
    const leg = origin != null ? Math.abs(t.y - origin) : from && from.id === t.id ? Math.abs(t.y - from.y) : 0;
    const dur = leg ? Math.max(.45, Math.min(3.4, .45 + leg / innerHeight * .75) * Math.min(1, dist / leg)) : Math.min(2.2, .45 + dist / innerHeight * .25);
    lenis.scrollTo(t.y, { duration: dur, easing: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, lock: true, onComplete: () => { clearTimeout(safeT); snapping = false } });
    safeT = setTimeout(() => snapping = false, dur * 1000 + 250);
  }
  /* one wheel gesture moves one beat; the rest of the gesture (trackpad momentum) is swallowed */
  function onWheel(d) {
    const ev = d.event; if (ev && ev.type !== 'wheel') return !snapping;
    const now = ev && ev.timeStamp || performance.now(), ab = Math.abs(d.deltaY);
    if (now - lastWheel > 160 || ab > lastAbs * 1.5 + 4) gest++; lastWheel = now; lastAbs = ab;
    if (snapping || gest === usedGest) return swallow(ev);
    const L = snapYs(), i = idx(L, cur), dir = Math.sign(d.deltaY);
    if (i >= 0 && dir && Math.abs(scrollY - L[i].y) < 4) { const n = L[i + dir]; if (n && n.id === L[i].id) { goSnap(n); return swallow(ev) } cur = null }
    return true;
  }
  function snapNow() {
    if (!lenis || snapping) return; const y = scrollY, L = snapYs(), vh = innerHeight, i = idx(L, cur);
    if (i >= 0) { const s = L[i], d = y - s.y; if (Math.abs(d) < 40) return goSnap(s); const n = L[i + Math.sign(d)]; if (n && n.id === s.id) return goSnap(n); cur = null; return }
    cur = null; let best = null;
    for (const s of L) { const d = Math.abs(s.y - y); if (y > s.top - vh * .5 && y < s.end + vh * .5 && d < vh * .5 && (!best || d < best.d)) best = { ...s, d } }
    if (best) goSnap(best, y);
  }
  /* scroll restoration and anchor jumps must not trigger snaps: arm on the first real input */
  let prevY = scrollY, armed = false;
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(e => addEventListener(e, () => { armed = true }, { passive: true }));
  function onScroll() {
    const a = prevY, b = scrollY; prevY = b; if (snapping || !armed) return;
    if (b !== a && Math.abs(b - a) < innerHeight * 1.5) {
      const L = snapYs(), dir = Math.sign(b - a), seq = dir > 0 ? L : [...L].reverse();
      for (const sn of seq) { const past = dir > 0 ? (sn.y > a + 1 && sn.y <= b) : (sn.y < a - 1 && sn.y >= b); if (past && !same(sn, cur)) { clearTimeout(snapT); return goSnap(sn) } }
      for (const sn of seq) { const edge = dir > 0 ? sn.top : sn.end, past = dir > 0 ? (edge > a + 1 && edge <= b) : (edge < a - 1 && edge >= b); if (past) { clearTimeout(snapT); return goSnap(sn, edge) } }
    }
    clearTimeout(snapT); snapT = setTimeout(snapNow, 200);
  }
  if (!reduced && window.Lenis) { lenis = new Lenis({ lerp: .1, smoothWheel: true, touchMultiplier: .8, virtualScroll: onWheel }); lenis.on('scroll', onScroll) }

  /* drive(section, fn): fn(p, pinHeight) with p = 0..1 progress through the pinned section; only runs when visible and changed */
  const subs = [];
  const drive = (sec, fn) => { let last = -1, g = -1, ph = 0; subs.push(() => {
    const r = sec.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    if (g !== gen) ph = pinH(sec); const p = clamp(-r.top / Math.max(1, r.height - ph));
    if (Math.abs(p - last) < .00005 && g === gen) return; last = p; g = gen; fn(p, ph) }) };
  const loop = t => { lenis && lenis.raf(t); subs.forEach(f => f()); requestAnimationFrame(loop) }; requestAnimationFrame(loop);

  /* NAV: chapter rail, arrow and number keys, Skip on long stages, overview grid (O / Esc) */
  const rail = document.getElementById('rail'), chs = [...document.querySelectorAll('[data-ch]')];
  if (rail && chs.length) {
    const ov = document.getElementById('ov'), grid = ov && ov.querySelector('.g'), skip = document.getElementById('skip');
    const yOf = el => el.getBoundingClientRect().top + scrollY, key = i => (i + 1) % 10, header = opt.header ?? 80;
    const jump = y => { armed = false; cur = null; snapping = false; clearTimeout(snapT); lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); prevY = scrollY };
    const go = i => { i = clamp(i, 0, chs.length - 1); const pt = parseFloat(getComputedStyle(chs[i]).paddingTop) || 0, off = chs[i].querySelector(':scope>.pin') ? 0 : Math.max(0, header - pt); jump(Math.max(0, Math.ceil(yOf(chs[i]) - off))) };
    const now = () => { let k = 0; chs.forEach((c, i) => { if (yOf(c) <= scrollY + innerHeight * .45) k = i }); return k };
    const links = chs.map((c, i) => { const a = document.createElement('a'); a.href = '#'; a.innerHTML = `<span>${key(i)} · ${c.dataset.ch}</span><i></i>`; a.setAttribute('aria-label', c.dataset.ch); a.onclick = e => { e.preventDefault(); go(i) }; rail.appendChild(a); return a });
    let cards = [], open = () => {}, close = () => {};
    if (ov) {
      const ob = document.createElement('button'); ob.className = 'ovb'; ob.type = 'button'; ob.setAttribute('aria-label', 'All chapters'); ob.innerHTML = '<b></b><b></b><b></b><b></b>'; rail.appendChild(ob);
      cards = chs.map((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<img alt="" decoding="async"><div class="t"><b>${key(i)}</b>${c.dataset.ch}</div>`; if (opt.thumbs) b.firstChild.src = opt.thumbs(String(i + 1).padStart(2, '0')); b.onclick = () => { close(); go(i) }; grid.appendChild(b); return b });
      open = () => { const k = now(); cards.forEach((b, i) => b.classList.toggle('on', i === k)); ov.classList.add('open'); lenis && lenis.stop(); document.documentElement.style.overflow = 'hidden'; (cards[k] || cards[0]).focus({ preventScroll: true }) };
      close = () => { ov.classList.remove('open'); document.documentElement.style.overflow = ''; lenis && lenis.start() };
      ob.onclick = open; ov.querySelector('.x').onclick = close; ov.addEventListener('click', e => { if (e.target === ov) close() });
    }
    const stages = (opt.longStages || []).map(id => document.getElementById(id)).filter(Boolean); let inStage = null;
    if (skip) skip.onclick = () => { if (inStage && inStage.nextElementSibling) jump(Math.ceil(yOf(inStage.nextElementSibling))) };
    let lastY = -1, lastG = -1;
    subs.push(() => { const y = scrollY; if (y === lastY && gen === lastG) return; lastY = y; lastG = gen;
      const k = now(); links.forEach((a, i) => a.classList.toggle('on', i === k));
      const el = document.elementFromPoint(innerWidth - 22, innerHeight / 2), sec = el && el.closest('section');
      rail.classList.toggle('pk', !!sec && sec.classList.contains(opt.lightClass || 'pink'));
      inStage = stages.find(s => { const r = s.getBoundingClientRect(); return r.top < -innerHeight * .15 && r.bottom > innerHeight * 1.6 }) || null;
      skip && skip.classList.toggle('show', !!inStage) });
    addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key;
      if (ov && ov.classList.contains('open')) { if (k === 'Escape' || k === 'o' || k === 'O') { e.preventDefault(); close() } return }
      if (k === 'ArrowRight') { e.preventDefault(); go(now() + 1) }
      else if (k === 'ArrowLeft') { e.preventDefault(); const i = now(); go(scrollY > yOf(chs[i]) + innerHeight * .3 ? i : i - 1) }
      else if (/^[0-9]$/.test(k)) { e.preventDefault(); go(k === '0' ? 9 : +k - 1) }
      else if (ov && (k === 'o' || k === 'O')) { e.preventDefault(); open() } });
  }

  /* reveals: [data-reveal] gets .is-in once on screen */
  const io = window.IntersectionObserver && new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('[data-reveal],[data-lead]').forEach(el => io ? io.observe(el) : el.classList.add('is-in'));

  /* big words shrink to fit their column: [data-fit] */
  const fits = [...document.querySelectorAll('[data-fit]')];
  const fit = () => fits.forEach(e => { e.style.fontSize = ''; const max = e.parentElement.clientWidth, w = e.scrollWidth; if (w > max) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * max / w * .98 + 'px' });
  fit(); addEventListener('resize', fit); document.fonts && document.fonts.ready.then(fit);

  return { drive, range, eo, ss, clamp, reduced, snaps: SNAPS, lenis: () => lenis, relayout };
};

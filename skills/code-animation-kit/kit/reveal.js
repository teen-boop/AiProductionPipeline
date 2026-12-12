/* Reveal: start animations when a block comes into view, card and text entrances, drawn lines, count-up numbers.
   <section data-anim> ... </section>       gets class .on when 45% visible (once). Rig loops and the CSS below key off .on.
   Entrances: any element inside with data-in="left|right|up|down|scale|fade|wipe" enters when its block turns on.
     Order: data-o="0,1,2..." (default: document order). Timing: data-gap (s between items, on the block, default .15),
     data-start (s before the first, on the block, default .1), data-dur (s per item, default .7).
     Cards: <div data-card> with data-in children; cards stagger by data-card-gap (block, default .25 s) and their
     children stagger inside each card.
   Lines: <path data-draw pathLength="1"> draws itself; data-o orders it like any entrance.
   Counters: <span data-to="500" data-fmt="#M+" data-d=".6"> counts up with ease-out (1.6 s) after data-d seconds.
   ?still in the URL (or Reveal.still()) shows every final state with no motion: for PDFs and stills. Print does too. */
window.Reveal = (() => {
  const st = document.createElement('style');
  st.textContent = `
[data-in]{opacity:0;transition-property:opacity,translate,scale,clip-path;transition-timing-function:cubic-bezier(.2,.7,.2,1)}
[data-in=left]{translate:-60px 0}[data-in=right]{translate:60px 0}[data-in=up]{translate:0 40px}[data-in=down]{translate:0 -40px}
[data-in=scale]{scale:1.08}[data-in=wipe]{clip-path:inset(0 100% 0 0);opacity:1}
.on [data-in]{opacity:1;translate:0 0;scale:1;clip-path:inset(0 0 0 0)}
[data-draw]{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .8s ease-in}.on [data-draw]{stroke-dashoffset:0}
.still [data-in],.still [data-draw]{transition:none!important}
@media print{[data-in]{opacity:1!important;translate:none!important;scale:1!important;clip-path:none!important}[data-draw]{stroke-dashoffset:0!important}}`;
  document.head.appendChild(st);
  const isStill = new URLSearchParams(location.search).has('still');
  const fmtN = (el, n) => (el.dataset.fmt || '#').replace('#', Math.round(n).toLocaleString('en-US'));

  function plan(block) {
    const gap = +(block.dataset.gap || .15), start = +(block.dataset.start || .1), cardGap = +(block.dataset.cardGap || .25);
    const timeOf = (list, base) => list.map((el, i) => ({ el, i: el.dataset.o != null ? +el.dataset.o : i }))
      .sort((a, b) => a.i - b.i).forEach(({ el }, k) => {
        const d = base + k * gap, dur = +(el.dataset.dur || (el.hasAttribute('data-draw') ? .8 : .7));
        el.style.transitionDelay = d + 's'; el.style.transitionDuration = dur + 's';
      });
    const cards = [...block.querySelectorAll('[data-card]')];
    cards.forEach((c, k) => timeOf([...c.querySelectorAll('[data-in],[data-draw]')], start + k * cardGap));
    const loose = [...block.querySelectorAll('[data-in],[data-draw]')].filter(el => !el.closest('[data-card]'));
    timeOf(loose, start);
  }
  function count(block) {
    block.querySelectorAll('[data-to]').forEach(el => {
      const to = +el.dataset.to, d = +(el.dataset.d || 0) * 1000, D = 1600, t0 = performance.now();
      el.textContent = fmtN(el, 0);
      const step = t => { const k = Math.min(1, Math.max(0, (t - t0 - d) / D)); el.textContent = fmtN(el, to * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step) };
      requestAnimationFrame(step);
    });
  }
  function turnOn(block) {
    if (isStill) { block.classList.add('still', 'on'); block.querySelectorAll('[data-to]').forEach(el => el.textContent = fmtN(el, +el.dataset.to)); return }
    plan(block); void block.offsetWidth; block.classList.add('on'); count(block);
  }
  function start(root = document) {
    const blocks = [...root.querySelectorAll('[data-anim]')];
    if (!window.IntersectionObserver) return blocks.forEach(turnOn);
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); turnOn(e.target) } }), { threshold: .45 });
    blocks.forEach(b => io.observe(b));
  }
  return { start, turnOn, still: () => document.querySelectorAll('[data-anim]').forEach(b => { b.classList.add('still', 'on'); b.querySelectorAll('[data-to]').forEach(el => el.textContent = fmtN(el, +el.dataset.to)) }) };
})();

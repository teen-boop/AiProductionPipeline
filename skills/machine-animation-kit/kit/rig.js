/* SVG machine rig: a jointed arm (base, shoulder, elbow, wrist, two fingers) drawn in code, animated by CSS keyframes.
   const svg = Rig.arm({id:'a1', accent:'#FF6FA8', fingertips:true, held:true, item:true});  -> SVG markup string
   Joints are <g> groups: .sh (pivot 200,290)  .el (pivot 200,180)  .fl/.fr (pivots 188,72 / 212,72); .item lies on the floor, .held sits in the fingers.
   Poses are rotations in degrees: Rig.pose(el, {sh, el, f})  (f = finger opening: -14 open .. 6 closed)
   Loops: Rig.loop(name, keys, seconds) writes @keyframes + rules for a class, keys = [{at:0, sh:-12, el:58, f:-14, held:0}, ...]  */
window.Rig = (() => {
  const metal = id => `<linearGradient id="lk${id}" x1="0" x2="1"><stop offset="0" stop-color="#A9A69F"/><stop offset=".35" stop-color="#F7F6F3"/><stop offset=".6" stop-color="#E4E2DC"/><stop offset="1" stop-color="#8F8C85"/></linearGradient>
<radialGradient id="jt${id}" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#FFF"/><stop offset=".6" stop-color="#E2DFD9"/><stop offset="1" stop-color="#9C9992"/></radialGradient>
<linearGradient id="pd${id}" x1="0" x2="1"><stop offset="0" stop-color="#55555C"/><stop offset=".4" stop-color="#8A8A92"/><stop offset="1" stop-color="#3A3A40"/></linearGradient>`;
  const joint = (id, x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#jt${id})"/><circle cx="${x}" cy="${y}" r="${r * .68}" fill="none" stroke="#2A2A2F" stroke-width="${r * .22}"/><circle cx="${x}" cy="${y}" r="${r * .42}" fill="#DCD9D2"/><circle cx="${x - r * .12}" cy="${y - r * .15}" r="${r * .16}" fill="#fff" opacity=".7"/>`;
  const box = (cls, tr) => `<g class="${cls}" transform="${tr}"><rect x="-10" y="-11" width="20" height="22" rx="1.5" fill="#C9A673"/><rect x="-10" y="-11" width="20" height="5" fill="#B48F5C"/><rect x="-1.5" y="-11" width="3" height="22" fill="#E8D6B4" opacity=".8"/></g>`;
  function arm(o = {}) {
    const id = o.id || 'r' + Math.random().toString(36).slice(2, 7), tip = o.fingertips ? (o.accent || '#FF6FA8') : '#8C8983';
    return `<svg class="rig ${o.cls || ''}" viewBox="0 0 400 360" xmlns="http://www.w3.org/2000/svg"><defs>${metal(id)}</defs>
<ellipse cx="230" cy="334" rx="150" ry="16" fill="rgba(255,255,255,.07)"/><ellipse cx="200" cy="333" rx="52" ry="8" fill="rgba(0,0,0,.55)"/>
<path d="M168 334 L174 302 L226 302 L232 334 Z" fill="url(#pd${id})"/><rect x="160" y="330" width="80" height="6" rx="2" fill="#2A2A2F"/>
${o.item ? box('item', 'translate(301.9 318.2) rotate(164.1)') : ''}
<g class="sh"><rect x="188" y="182" width="24" height="108" rx="6" fill="url(#lk${id})"/><rect x="198" y="196" width="2" height="80" rx="1" fill="#fff" opacity=".55"/>
 <g class="el"><rect x="190.5" y="98" width="19" height="84" rx="5" fill="url(#lk${id})"/><rect x="198" y="110" width="1.6" height="60" rx=".8" fill="#fff" opacity=".55"/>
  <rect x="189" y="82" width="22" height="16" rx="4" fill="url(#lk${id})"/><rect x="189" y="86" width="22" height="4" fill="#2A2A2F"/>
  <rect x="181" y="70" width="38" height="13" rx="3" fill="#2A2A2F"/><rect x="183" y="72" width="34" height="2" rx="1" fill="#4A4A52"/>
  ${o.held ? box('held', 'translate(200 61)') : ''}
  <g class="fl"><rect x="185" y="47" width="7" height="25" rx="2" fill="#C8C5BE"/><rect x="190" y="48" width="3" height="16" rx="1.5" fill="${tip}"/></g>
  <g class="fr"><rect x="208" y="47" width="7" height="25" rx="2" fill="#C8C5BE"/><rect x="207" y="48" width="3" height="16" rx="1.5" fill="${tip}"/></g>
  ${joint(id, 200, 100, 12)}</g>
 ${joint(id, 200, 180, 18)}</g>
<rect x="174" y="266" width="52" height="30" rx="7" fill="url(#lk${id})"/><rect x="174" y="272" width="52" height="5" fill="#2A2A2F"/>${joint(id, 200, 290, 21)}</svg>`;
  }
  /* base CSS: pivots in viewBox coordinates; print and ?still show the rest pose */
  const css = `.rig .sh,.rig .el,.rig .fl,.rig .fr{transform-box:view-box}.rig .sh{transform-origin:200px 290px}.rig .el{transform-origin:200px 180px}
.rig .fl{transform-origin:188px 72px}.rig .fr{transform-origin:212px 72px}.rig .held{opacity:0}
@media print{.rig *{animation:none!important}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  /* write a looping animation for elements with class `name`; it plays when an ancestor has .on */
  function loop(name, keys, sec, o = {}) {
    const ease = o.ease || 'cubic-bezier(.45,0,.2,1)', delay = o.delay || 0, pct = k => (k.at * 100).toFixed(1) + '%';
    const parts = [['sh', v => `transform:rotate(${v}deg)`, '.sh'], ['el', v => `transform:rotate(${v}deg)`, '.el'],
      ['fl', v => `transform:rotate(${v}deg)`, '.fl', 'f'], ['fr', v => `transform:rotate(${-v}deg)`, '.fr', 'f'],
      ['held', v => `opacity:${v}`, '.held'], ['item', v => `opacity:${v}`, '.item']];
    let out = '';
    for (const [p, f, sel, src] of parts) {
      const key = src || p; if (!keys.some(k => k[key] != null)) continue;
      const ks = keys.filter(k => k[key] != null).map(k => `${pct(k)}{${f(k[key])}}`).join('');
      out += `@keyframes ${name}_${p}{${ks}}.on .${name} ${sel}{animation:${name}_${p} ${sec}s ${p === 'held' || p === 'item' ? 'steps(1,end)' : ease} ${delay}s infinite both}`;
      const k0 = keys.find(k => k[key] != null); out += `.${name} ${sel}{${f(k0[key])}}`;
    }
    const s = document.createElement('style'); s.textContent = out; document.head.appendChild(s);
  }
  /* counters: <span data-to="500" data-fmt="#M+" data-d=".6"> count up with ease-out when their block gets .on */
  function counters(root) {
    root.querySelectorAll('[data-to]').forEach(el => {
      const to = +el.dataset.to, fmt = el.dataset.fmt || '#', d = +(el.dataset.d || 0) * 1000, D = 1600, t0 = performance.now();
      const f = n => fmt.replace('#', Math.round(n).toLocaleString('en-US')); el.textContent = f(0);
      const step = t => { const k = Math.min(1, Math.max(0, (t - t0 - d) / D)); el.textContent = f(to * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step) };
      requestAnimationFrame(step);
    });
  }
  /* blocks with [data-anim] get .on when 45% visible (once); ?still in the URL shows the final state without motion */
  function start() {
    const still = new URLSearchParams(location.search).has('still');
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target);
      if (still) { e.target.querySelectorAll('[data-to]').forEach(el => el.textContent = (el.dataset.fmt || '#').replace('#', (+el.dataset.to).toLocaleString('en-US'))); return }
      e.target.classList.add('on'); counters(e.target) }), { threshold: .45 });
    document.querySelectorAll('[data-anim]').forEach(b => io.observe(b));
  }
  return { arm, loop, counters, start };
})();

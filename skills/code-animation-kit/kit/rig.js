/* Rig: any jointed object in SVG (an arm, a lamp, a crane, a character limb, a door, a book cover), animated from pose tables.

   1. Describe the skeleton as a tree of parts. Each part has a pivot (viewBox pixels), its own SVG, children, and `top`
      (SVG drawn above its children, e.g. a joint cap), hidden:true (starts invisible, e.g. an item in the hand).
      const spec = { viewBox:'0 0 400 360', defs:'...', under:'<ellipse .../>', over:'',
        parts:[ {name:'upper', pivot:[200,290], svg:'<rect .../>', children:[ {name:'lower', pivot:[200,180], svg:'...'} ]} ] };
   2. Rig.svg(spec, 'lampA')  -> SVG markup; each part is <g class="p-NAME"> and turns around its own pivot.
   3. Rig.loop('lampA', keys, seconds, {delay, ease, fade})
      keys: [{at:0, upper:-12, lower:58}, {at:.4, upper:{r:20, x:4, y:-2, s:1.1, o:1}}, ...]
      number = rotation in degrees; object = r (rotate), x / y (translate px), s (scale), o (opacity).
      A part needs keys only where it changes. Opacity jumps (a hand-over in one frame) unless fade:true.
      Plays while an ancestor has class .on (reveal.js adds it on view); print and the first frame show the first key.
   4. Rig.presets.arm({accent}) and Rig.presets.lamp({accent}) are ready skeletons; copy one to make your own. */
window.Rig = (() => {
  const css = document.createElement('style'); document.head.appendChild(css);
  const addCss = t => { css.textContent += t + '\n' };
  addCss('.rig{display:block;width:100%;height:auto}.rig g{transform-box:view-box}@media print{.rig *{animation:none!important}}');

  function svg(spec, cls) {
    const walk = parts => parts.map(p => {
      addCss(`.${cls} .p-${p.name}{transform-origin:${p.pivot[0]}px ${p.pivot[1]}px${p.hidden ? ';opacity:0' : ''}}`);
      return `<g class="p-${p.name}">${p.svg || ''}${walk(p.children || [])}${p.top || ''}</g>`;
    }).join('');
    return `<svg class="rig ${cls}" viewBox="${spec.viewBox || '0 0 400 360'}" xmlns="http://www.w3.org/2000/svg"><defs>${spec.defs || ''}</defs>${spec.under || ''}${walk(spec.parts)}${spec.over || ''}</svg>`;
  }

  function loop(cls, keys, sec, o = {}) {
    const ease = o.ease || 'cubic-bezier(.45,0,.2,1)', delay = o.delay || 0, pct = at => (at * 100).toFixed(2) + '%';
    const norm = v => typeof v === 'number' ? { r: v } : v;
    const names = [...new Set(keys.flatMap(k => Object.keys(k).filter(n => n !== 'at')))];
    let out = '';
    for (const n of names) {
      const ks = keys.filter(k => k[n] != null).map(k => ({ at: k.at, v: norm(k[n]) }));
      const anims = [], rest = [];
      const track = (prop, has, fmt, timing) => {
        const use = ks.filter(has); if (!use.length) return;
        const kn = `${cls}-${n}-${prop}`;
        out += `@keyframes ${kn}{${use.map(k => `${pct(k.at)}{${fmt(k.v)}}`).join('')}}`;
        anims.push(`${kn} ${sec}s ${timing} ${delay}s infinite both`); rest.push(fmt(use[0].v));
      };
      track('r', k => k.v.r != null, v => `rotate:${v.r}deg`, ease);
      let lx = 0, ly = 0; // translate keeps the last x / y when a key sets only one
      track('t', k => k.v.x != null || k.v.y != null, v => { lx = v.x ?? lx; ly = v.y ?? ly; return `translate:${lx}px ${ly}px` }, ease);
      track('s', k => k.v.s != null, v => `scale:${v.s}`, ease);
      track('o', k => k.v.o != null, v => `opacity:${v.o}`, o.fade ? 'linear' : 'steps(1,end)');
      out += `.${cls} .p-${n}{${rest.join(';')}}.on .${cls} .p-${n},.on.${cls} .p-${n}{animation:${anims.join(',')}}`;
    }
    addCss(out);
  }

  /* ---------- presets (samples: copy and change) ---------- */
  const metal = id => `<linearGradient id="lk${id}" x1="0" x2="1"><stop offset="0" stop-color="#A9A69F"/><stop offset=".35" stop-color="#F7F6F3"/><stop offset=".6" stop-color="#E4E2DC"/><stop offset="1" stop-color="#8F8C85"/></linearGradient><radialGradient id="jt${id}" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#FFF"/><stop offset=".6" stop-color="#E2DFD9"/><stop offset="1" stop-color="#9C9992"/></radialGradient><linearGradient id="pd${id}" x1="0" x2="1"><stop offset="0" stop-color="#55555C"/><stop offset=".4" stop-color="#8A8A92"/><stop offset="1" stop-color="#3A3A40"/></linearGradient>`;
  const joint = (id, x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#jt${id})"/><circle cx="${x}" cy="${y}" r="${r * .68}" fill="none" stroke="#2A2A2F" stroke-width="${r * .22}"/><circle cx="${x}" cy="${y}" r="${r * .42}" fill="#DCD9D2"/><circle cx="${x - r * .12}" cy="${y - r * .15}" r="${r * .16}" fill="#fff" opacity=".7"/>`;
  const shadow = `<ellipse cx="230" cy="334" rx="150" ry="16" fill="rgba(255,255,255,.07)"/><ellipse cx="200" cy="333" rx="52" ry="8" fill="rgba(0,0,0,.55)"/>`;
  let uid = 0;
  const presets = {
    /* jointed arm with a two-finger gripper. parts: item (on the floor), upper, lower, held (in the fingers), fl, fr */
    arm(o = {}) {
      const id = 'a' + (++uid), tip = o.accent || '#8C8983';
      const box = `<rect x="-10" y="-11" width="20" height="22" rx="1.5" fill="${o.item || '#C9A673'}"/><rect x="-10" y="-11" width="20" height="5" fill="rgba(0,0,0,.15)"/>`;
      return { viewBox: '0 0 400 360', defs: metal(id),
        under: shadow + `<path d="M168 334 L174 302 L226 302 L232 334 Z" fill="url(#pd${id})"/><rect x="160" y="330" width="80" height="6" rx="2" fill="#2A2A2F"/>`,
        parts: [
          { name: 'item', pivot: [302, 318], svg: `<g transform="translate(302 318) rotate(164)">${box}</g>` },
          { name: 'upper', pivot: [200, 290], svg: `<rect x="188" y="182" width="24" height="108" rx="6" fill="url(#lk${id})"/>`, top: joint(id, 200, 180, 18),
            children: [{ name: 'lower', pivot: [200, 180], top: joint(id, 200, 100, 12),
              svg: `<rect x="190.5" y="98" width="19" height="84" rx="5" fill="url(#lk${id})"/><rect x="189" y="82" width="22" height="16" rx="4" fill="url(#lk${id})"/><rect x="181" y="70" width="38" height="13" rx="3" fill="#2A2A2F"/>`,
              children: [
                { name: 'held', hidden: true, pivot: [200, 61], svg: `<g transform="translate(200 61)">${box}</g>` },
                { name: 'fl', pivot: [188, 72], svg: `<rect x="185" y="47" width="7" height="25" rx="2" fill="#C8C5BE"/><rect x="190" y="48" width="3" height="16" rx="1.5" fill="${tip}"/>` },
                { name: 'fr', pivot: [212, 72], svg: `<rect x="208" y="47" width="7" height="25" rx="2" fill="#C8C5BE"/><rect x="207" y="48" width="3" height="16" rx="1.5" fill="${tip}"/>` }] }] }],
        over: `<rect x="174" y="266" width="52" height="30" rx="7" fill="url(#lk${id})"/>${joint(id, 200, 290, 21)}` };
    },
    /* desk lamp. parts: low, high, head, beam (light cone, use o for on/off) */
    lamp(o = {}) {
      const id = 'l' + (++uid), c = o.accent || '#FFD36B', body = o.body || '#3A3A42';
      return { viewBox: '0 0 400 360', defs: `<linearGradient id="bm${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".6"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`,
        under: shadow + `<rect x="150" y="318" width="100" height="16" rx="8" fill="${body}"/>`,
        parts: [{ name: 'low', pivot: [200, 318], svg: `<rect x="194" y="208" width="12" height="112" rx="6" fill="${body}"/>`, top: `<circle cx="200" cy="212" r="10" fill="#55555E"/>`,
          children: [{ name: 'high', pivot: [200, 212], svg: `<rect x="194" y="108" width="12" height="108" rx="6" fill="${body}"/>`, top: `<circle cx="200" cy="112" r="9" fill="#55555E"/>`,
            children: [{ name: 'head', pivot: [200, 112], svg: `<path d="M196 104 L258 124 L246 154 L186 130 Z" fill="${body}"/>`,
              children: [{ name: 'beam', pivot: [250, 142], svg: `<path d="M250 142 L360 340 L170 340 Z" fill="url(#bm${id})"/><ellipse cx="250" cy="142" rx="9" ry="5" fill="${c}"/>` }] }] }] }],
        over: `<circle cx="200" cy="318" r="11" fill="#55555E"/>` };
    },
  };
  return { svg, loop, presets };
})();

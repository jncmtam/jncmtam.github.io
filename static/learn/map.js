// Course map on the Learn page.
// The course is drawn as an atom: the toolkit is the nucleus, Part 1 is the shell around it,
// and the other parts orbit outside. Parts hold lessons, lessons hold concepts, and arrows
// show what builds on what. Positions live in a fixed "world"; every frame is drawn in screen
// pixels, so dots, lines and text stay sharp at any zoom.

const NS = 'http://www.w3.org/2000/svg';
const DOT = 9;                                 // lesson dot radius, world units
const OUTER = [2, 6, 7, 8, 5, 4, 3];           // clockwise from the top; neighbours share most links
const KEY = 'qura-learn-v1';

const root = document.querySelector('[data-cmap]');
if (root) start(root);

function start(root) {
  const D = JSON.parse(root.querySelector('#cmap-data').textContent);
  const base = root.dataset.base || '';
  const stage = root.querySelector('.cm-stage');
  const svg = stage.querySelector('svg');
  const tip = stage.querySelector('.cm-tip');
  const back = stage.querySelector('.cm-back');
  const card = root.querySelector('.cm-card');
  const input = root.querySelector('.cm-find input');
  const results = root.querySelector('.cm-results');
  const routeBtns = [...root.querySelectorAll('[data-route]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  const L = D.lessons;
  const ids = Object.keys(L);
  const P = D.parts.map(p => ({ ...p, n: p.lessons.length, live: p.lessons.filter(id => L[id].url).length }));
  const partByNum = Object.fromEntries(P.map(p => [p.num, p]));
  const after = Object.fromEntries(ids.map(id => [id, []]));
  ids.forEach(id => L[id].needs.forEach(p => after[p].push(id)));
  const done = (() => { try { return (JSON.parse(localStorage.getItem(KEY)) || {}).done || {}; } catch (e) { return {}; } })();
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const url = id => base + L[id].url;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- world layout ----------
  // Inside a part the lessons follow a spiral out from the centre, one step apart, so a lesson
  // sits next to the one before it and the part's own chain of prerequisites stays short.
  const GAP = 30, STEP = 31, B = GAP / (2 * Math.PI);
  const coil = i => {
    if (i === 0) return [0, 0];
    const t = Math.sqrt(2 * STEP * (i + 0.35) / B), r = B * t, a = t - Math.PI / 2 - 3.6;
    return [r * Math.cos(a), r * Math.sin(a)];
  };
  const coilR = n => Math.hypot(...coil(n - 1));
  const pos = {};
  let world = null;
  function layout(aspect) {
    const H = 1000, W = clamp(1000 * aspect, 720, 1900), cx = W / 2, cy = H / 2;
    const core = P[0], shell = P[1];
    core.x = cx; core.y = cy; core.r = coilR(core.n) + DOT + 20;
    shell.x = cx; shell.y = cy; shell.ring = core.r + 92; shell.r = shell.ring + DOT + 16;
    const outer = OUTER.map(num => partByNum[num]).filter(Boolean);
    const rx = Math.max(W / 2 - 150, 260), ry = H / 2 - 150;
    outer.forEach((p, i) => {
      const a = -Math.PI / 2 + i * 2 * Math.PI / outer.length;
      p.r = coilR(p.n) + DOT + 18;
      p.tx = p.x = cx + rx * Math.cos(a);
      p.ty = p.y = cy + ry * Math.sin(a);
    });
    // push apart until no part overlaps another or the shell, keeping the ring's shape
    for (let it = 0; it < 500; it++) {
      for (let i = 0; i < outer.length; i++) {
        const a = outer[i];
        for (let j = i + 1; j < outer.length; j++) {
          const b = outer[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, min = a.r + b.r + 64;
          if (d < min) { const m = (min - d) / 2 / d; a.x -= dx * m; a.y -= dy * m; b.x += dx * m; b.y += dy * m; }
        }
        const dx = a.x - cx, dy = a.y - cy, d = Math.hypot(dx, dy) || 1, min = shell.r + a.r + 56;
        if (d < min) { const m = (min - d) / d; a.x += dx * m; a.y += dy * m; }
        a.x += (a.tx - a.x) * 0.01; a.y += (a.ty - a.y) * 0.01;
      }
    }
    // lessons: a sunflower inside each part, lesson 1 at the centre; Part 1 on the shell like a clock
    P.forEach(p => {
      if (p === shell) {
        p.lessons.forEach((id, i) => {
          const a = -Math.PI / 2 + (i + 1) * 2 * Math.PI / p.n;
          pos[id] = { x: cx + p.ring * Math.cos(a), y: cy + p.ring * Math.sin(a) };
        });
      } else {
        p.lessons.forEach((id, i) => { const [x, y] = coil(i); pos[id] = { x: p.x + x, y: p.y + y }; });
      }
      p.below = p.num > 1 && p.y > cy + 80;
    });
    world = { W, H, cx, cy };
  }
  const boundsOf = list => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    list.forEach(p => { x0 = Math.min(x0, p.x - p.r); y0 = Math.min(y0, p.y - p.r); x1 = Math.max(x1, p.x + p.r); y1 = Math.max(y1, p.y + p.r); });
    return { x0, y0, x1, y1 };
  };

  // ---------- camera ----------
  let SW = 1, SH = 1;                  // stage size in px
  let view = [0, 0, 1000];             // [centre x, centre y, visible world width]
  const kOf = v => SW / v[2];
  const scr = (x, y, v = view) => { const k = kOf(v); return [(x - v[0]) * k + SW / 2, (y - v[1]) * k + SH / 2]; };
  function fit(b, padX, padY, kmax = 9) {
    const k = Math.min((SW - 2 * padX) / (b.x1 - b.x0), (SH - 2 * padY) / (b.y1 - b.y0), kmax);
    return [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, SW / k];
  }
  const overview = () => fit(boundsOf(P.slice(1)), 26, 76);
  function partView(p) {
    const r = p.num === 1 ? p.r + 6 : p.r;
    return fit({ x0: p.x - r, y0: p.y - r, x1: p.x + r, y1: p.y + r }, 36, 62, SW < 560 ? 2.1 : 2.4);
  }
  // a smooth zoom-and-pan flight (van Wijk and Nuij), slowed at both ends
  function flight(p0, p1) {
    const rho = 1.35, [ux0, uy0, w0] = p0, [ux1, uy1, w1] = p1;
    const dx = ux1 - ux0, dy = uy1 - uy0, d2 = dx * dx + dy * dy, d1 = Math.sqrt(d2);
    let S, f;
    if (d1 < 1e-6) {
      S = Math.log(w1 / w0) / rho;
      f = t => [ux0 + t * dx, uy0 + t * dy, w0 * Math.exp(rho * t * S)];
    } else {
      const r2 = rho * rho, b0 = (w1 * w1 - w0 * w0 + r2 * r2 * d2) / (2 * w0 * r2 * d1), b1 = (w1 * w1 - w0 * w0 - r2 * r2 * d2) / (2 * w1 * r2 * d1);
      const q0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), q1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
      S = (q1 - q0) / rho;
      f = t => {
        const s = t * S, c0 = Math.cosh(q0), u = w0 / (r2 * d1) * (c0 * Math.tanh(rho * s + q0) - Math.sinh(q0));
        return [ux0 + u * dx, uy0 + u * dy, w0 * c0 / Math.cosh(rho * s + q0)];
      };
    }
    f.ms = clamp(Math.abs(S) * 1000 * rho / Math.SQRT2 * 0.9, 420, 1150);
    return f;
  }
  let anim = 0;
  function fly(to) {
    cancelAnimationFrame(anim);
    if (reduce.matches) { view = to; render(); return; }
    const f = flight(view, to), t0 = performance.now();
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const step = now => {
      const t = Math.min(1, (now - t0) / f.ms);
      view = t < 1 ? f(ease(t)) : to;
      render();
      if (t < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }

  // ---------- state ----------
  const S = { hover: null, hoverPart: null, sel: null, part: null, route: null };
  const focusId = () => S.hover || S.sel;

  // ---------- SVG scaffolding ----------
  const mk = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (parent) parent.append(e);
    return e;
  };
  svg.innerHTML = `<defs>
    <radialGradient id="cm-core"><stop offset="0" class="cm-core-a"/><stop offset=".55" class="cm-core-b"/><stop offset="1" class="cm-core-c"/></radialGradient>
    <marker id="cm-arr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="8" markerHeight="8" orient="auto" markerUnits="userSpaceOnUse"><path class="cm-arrhead" d="M0 1.2 9 5 0 8.8z"/></marker>
    <marker id="cm-arr2" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto" markerUnits="userSpaceOnUse"><path class="cm-arrhead2" d="M0 1.5 9 5 0 8.5z"/></marker>
  </defs>`;
  const gBack = mk('g', { class: 'cm-backdrop' }, svg);
  const gSpokes = mk('g', { class: 'cm-spokes' }, svg);
  const gParts = mk('g', { class: 'cm-parts' }, svg);
  const gInner = mk('g', { class: 'cm-inner' }, svg);
  const gRoute = mk('g', { class: 'cm-route' }, svg);
  const gEdges = mk('g', { class: 'cm-edges' }, svg);
  const gDots = mk('g', { class: 'cm-dots' }, svg);
  const gBloom = mk('g', { class: 'cm-bloom' }, svg);
  const gSays = mk('g', { class: 'cm-saylayer' }, svg);   // relation names sit above the dots
  const gText = mk('g', { class: 'cm-ptext' }, svg);
  const measure = mk('text', { class: 'cm-arclabel', visibility: 'hidden', x: -999, y: -999 }, svg);

  const coreGlow = mk('circle', { class: 'cm-glow', fill: 'url(#cm-core)' }, gBack);
  const orbit = mk('g', { class: 'cm-orbit' }, gBack);
  const orbitSpin = mk('g', { class: 'cm-spin' }, orbit);
  const electrons = [0, 1, 2].map(i => mk('circle', { class: 'cm-e', r: 2.2 }, orbitSpin));

  const spokes = P.slice(2).map(p => ({ p, el: mk('path', { class: 'cm-spoke' }, gSpokes) }));
  P.forEach(p => {
    p.el = mk('circle', { class: 'cm-part' + (p.num === 0 ? ' core' : p.num === 1 ? ' shell' : '') }, gParts);
    if (p.num <= 1) {
      p.arc = mk('path', { id: `cm-arc-${p.num}`, fill: 'none', stroke: 'none' }, gText);
      p.label = mk('text', { class: 'cm-arclabel' }, gText);
      p.tp = mk('textPath', { href: `#cm-arc-${p.num}`, startOffset: '50%', 'text-anchor': 'middle' }, p.label);
      // longest first; the drawing uses the longest that fits the arc
      p.texts = [`${qt('Part {num}', { num: p.num })} · ${p.title}`, p.title, qt('Part {num}', { num: p.num })].map(t => t.toLocaleUpperCase(document.documentElement.lang));
    } else {
      p.label = mk('text', { class: 'cm-plabel', 'text-anchor': 'middle' }, gText);
      const k = mk('tspan', { class: 'k' }, p.label);
      k.textContent = qt('Part {num}', { num: p.num }).toLocaleUpperCase(document.documentElement.lang);
      p.lines = [];
      let line = '';
      for (const w of p.title.split(' ')) {
        if (line && (line + ' ' + w).length > 17) { p.lines.push(line); line = w; } else line = line ? line + ' ' + w : w;
      }
      p.lines.push(line);
      p.tspans = p.lines.map(t => { const s = mk('tspan', { class: 't' }, p.label); s.textContent = t; return s; });
    }
  });

  const inner = [];
  // links inside a part (not on the shell, where they would cut across the nucleus)
  ids.forEach(id => L[id].needs.forEach(pre => { if (L[pre].part === L[id].part && L[id].part !== 1) inner.push({ a: pre, b: id, el: mk('path', { class: 'cm-in' }, gInner) }); }));

  const dots = {};
  ids.forEach(id => {
    const g = mk('g', { class: 'cm-l' + (L[id].url ? ' live' : '') + (done[id] ? ' done' : '') }, gDots);
    const ring = mk('circle', { class: 'cm-ring' }, g);
    const c = mk('circle', { class: 'cm-dot' }, g);
    const t = mk('text', { class: 'cm-num', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, g);
    t.textContent = L[id].num;
    dots[id] = { g, ring, c, t };
  });
  const routePath = mk('path', { class: 'cm-thread', pathLength: 1 }, gRoute);

  // ---------- drawing ----------
  let rpx = 6;
  const curve = (x1, y1, x2, y2, bend) => {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1;
    return [mx - dy * bend, my + dx * bend];
  };
  const trim = (x1, y1, x2, y2, a, b) => {
    const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    return [x1 + ux * a, y1 + uy * a, x2 - ux * b, y2 - uy * b];
  };
  const rOf = id => rpx * (L[id].url ? 1.18 : 1) * (id === focusId() ? 1.45 : 1);

  // Each part's name goes above, below or beside it, wherever it covers no other part,
  // the shell or another name. The side facing away from the centre is tried first.
  function placeLabels(k) {
    const core = P[0], shell = P[1], small = SW < 560, lh = small ? 14 : 17, kb = small ? 9 : 11;
    const outer = P.slice(2);
    const circles = outer.map(q => { const [x, y] = scr(q.x, q.y); return { q, x, y, r: q.r * k }; });
    const [sx, sy] = scr(shell.x, shell.y);
    circles.push({ q: shell, x: sx, y: sy, r: (shell.ring + DOT + 34) * k });
    const placed = [];
    const hitCircle = (b, c) => {
      const nx = clamp(c.x, b.x, b.x + b.w), ny = clamp(c.y, b.y, b.y + b.h), d = Math.hypot(c.x - nx, c.y - ny);
      return d < c.r + 4 ? c.r + 4 - d : 0;
    };
    const hitBox = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + 6) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + 6) / 40;
    outer.forEach((p, idx) => {
      if (!p.box || !p.box.w || p.box.small !== small) { const b = p.label.getBBox(); p.box = { w: b.width, h: p.lines.length * lh + kb + 3, small }; }
      const { w, h } = p.box, c = circles[idx], gap = 10;
      const cand = {
        above: { x: c.x - w / 2, y: c.y - c.r - gap - h, ax: c.x, anchor: 'middle' },
        below: { x: c.x - w / 2, y: c.y + c.r + gap, ax: c.x, anchor: 'middle' },
        left: { x: c.x - c.r - gap - w, y: c.y - h / 2, ax: c.x - c.r - gap, anchor: 'end' },
        right: { x: c.x + c.r + gap, y: c.y - h / 2, ax: c.x + c.r + gap, anchor: 'start' },
      };
      const dx = p.x - core.x, dy = p.y - core.y, side = dx > 0 ? 'right' : 'left', other = dx > 0 ? 'left' : 'right';
      const d = Math.hypot(dx, dy) || 1;
      const order = dy / d < -0.4 ? ['above', side, other, 'below'] : dy / d > 0.4 ? ['below', side, other, 'above'] : [side, 'above', 'below', other];
      let best = null, bestCost = Infinity;
      for (const name of order) {
        const b = { ...cand[name], w, h };
        let cost = 0;
        circles.forEach(o => { if (o.q !== p) cost += hitCircle(b, o); });
        placed.forEach(o => { cost += hitBox(b, o); });
        cost += Math.max(0, 8 - b.x) + Math.max(0, b.x + w - SW + 8) + Math.max(0, 8 - b.y) + Math.max(0, b.y + h - SH + 8);
        if (cost < bestCost - 0.5) { best = b; bestCost = cost; }
        if (cost === 0) break;
      }
      placed.push(best);
      p.label.setAttribute('text-anchor', best.anchor);
      p.label.setAttribute('x', best.ax); p.label.setAttribute('y', best.y + kb);
      p.label.firstChild.setAttribute('x', best.ax);
      p.tspans.forEach((s, i) => { s.setAttribute('x', best.ax); s.setAttribute('dy', i === 0 ? lh + 1 : lh); });
    });
  }

  function render() {
    const k = kOf(view);
    rpx = clamp(DOT * k * 0.95, 4.2, 15);
    const core = P[0], shell = P[1];
    const [ccx, ccy] = scr(core.x, core.y);
    coreGlow.setAttribute('cx', ccx); coreGlow.setAttribute('cy', ccy); coreGlow.setAttribute('r', (shell.ring + 30) * k);
    orbit.setAttribute('transform', `translate(${ccx} ${ccy})`);
    electrons.forEach((e, i) => {
      const a = i * 2 * Math.PI / 3 + 0.5, R = shell.ring * k;
      e.setAttribute('cx', R * Math.cos(a)); e.setAttribute('cy', R * Math.sin(a));
    });

    P.forEach(p => {
      const [x, y] = scr(p.x, p.y);
      p.el.setAttribute('cx', x); p.el.setAttribute('cy', y);
      p.el.setAttribute('r', (p.num === 1 ? p.ring : p.r) * k);
      p.el.classList.toggle('hot', S.hoverPart === p.num || S.part === p.num);
      if (p.num <= 1) {
        // the label follows the circle, over as wide an arc as its text needs
        const R = (p.num === 1 ? p.ring + DOT + 19 : p.r + 13) * k;
        p.lens ??= p.texts.map(t => { measure.textContent = t; return measure.getComputedTextLength() || t.length * 6.9; });
        const i = p.lens.findIndex(len => (len / 2 + 10) / R <= 1.55);
        p.label.style.display = i < 0 ? 'none' : '';
        const half = i < 0 ? 0.5 : (p.lens[i] / 2 + 10) / R;
        if (i >= 0 && p.tp.textContent !== p.texts[i]) p.tp.textContent = p.texts[i];
        const a0 = -Math.PI / 2 - half, a1 = -Math.PI / 2 + half;
        p.arc.setAttribute('d', `M${x + R * Math.cos(a0)} ${y + R * Math.sin(a0)}A${R} ${R} 0 0 1 ${x + R * Math.cos(a1)} ${y + R * Math.sin(a1)}`);
      }
    });
    placeLabels(k);
    spokes.forEach(({ p, el }) => {
      const [x1, y1] = scr(shell.x, shell.y), [x2, y2] = scr(p.x, p.y);
      const [a, b, c, d] = trim(x1, y1, x2, y2, (shell.ring + DOT + 26) * k, p.r * k + 4);
      el.setAttribute('d', `M${a} ${b}L${c} ${d}`);
      el.classList.toggle('hot', S.hoverPart === p.num || S.part === p.num);
    });

    ids.forEach(id => {
      const [x, y] = scr(pos[id].x, pos[id].y), d = dots[id], r = rOf(id);
      d.c.setAttribute('cx', x); d.c.setAttribute('cy', y); d.c.setAttribute('r', r);
      d.ring.setAttribute('cx', x); d.ring.setAttribute('cy', y); d.ring.setAttribute('r', r + 3.2);
      d.t.setAttribute('x', x); d.t.setAttribute('y', y);
      d.x = x; d.y = y; d.r = r;
    });
    dotsShowNums(rpx >= 11.5);
    inner.forEach(e => {
      const A = dots[e.a], B = dots[e.b];
      if (Math.hypot(B.x - A.x, B.y - A.y) < A.r + B.r + 6) { e.el.setAttribute('d', ''); return; }
      const [a, b, c, d] = trim(A.x, A.y, B.x, B.y, A.r + 2, B.r + 3);
      const [qx, qy] = curve(a, b, c, d, 0.12);
      e.el.setAttribute('d', `M${a} ${b}Q${qx} ${qy} ${c} ${d}`);
    });
    drawEdges();
    drawBloom();
    drawRoute();
    placeTip();
  }
  let numsShown = null;
  function dotsShowNums(on) {
    if (on === numsShown) return;
    numsShown = on;
    svg.classList.toggle('nums', on);
  }

  // edges of the lesson in focus: what it builds on, what builds on it, and named relations
  let edgeKey = '', edgeEls = [];
  function relationsOf(id) {
    return D.links.filter(([a, b]) => a === id || b === id);
  }
  function drawEdges() {
    const f = focusId();
    const key = f || '';
    if (key !== edgeKey) {
      edgeKey = key;
      gEdges.innerHTML = '';
      gSays.innerHTML = '';
      edgeEls = [];
      if (f) {
        const named = new Map(relationsOf(f).map(([a, b, says]) => [`${a}>${b}`, says]));
        const add = (a, b, kind, says) => {
          const g = mk('g', { class: `cm-e-${kind}` }, gEdges);
          const path = mk('path', { pathLength: 1, 'marker-end': kind === 'out' ? 'url(#cm-arr2)' : 'url(#cm-arr)' }, g);
          let label = null;
          if (says) { label = mk('text', { class: 'cm-says', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, gSays); label.textContent = says; }
          edgeEls.push({ a, b, path, label });
        };
        L[f].needs.forEach(p => { add(p, f, 'in', named.get(`${p}>${f}`)); named.delete(`${p}>${f}`); });
        after[f].forEach(c => { add(f, c, 'out', named.get(`${f}>${c}`)); named.delete(`${f}>${c}`); });
        // a relation that runs against an arrow already drawn stays in the card, not as a second line
        named.forEach((says, ab) => { const [a, b] = ab.split('>'); if (!edgeEls.some(e => e.a === b && e.b === a)) add(a, b, 'rel', says); });
      }
    }
    edgeEls.forEach(e => {
      const A = dots[e.a], B = dots[e.b];
      const [a, b, c, d] = trim(A.x, A.y, B.x, B.y, A.r + 3, B.r + 5);
      const [qx, qy] = curve(a, b, c, d, 0.16);
      e.path.setAttribute('d', `M${a} ${b}Q${qx} ${qy} ${c} ${d}`);
      if (e.label) {
        // halfway along the curve, or further from the lesson in focus when its concepts are open
        // around it; with no room left the label hides and the card still says it
        const F = dots[f], clear = (f === S.sel ? bloomR() + 40 : F.r + 34);
        const at = t => [(1 - t) * (1 - t) * a + 2 * (1 - t) * t * qx + t * t * c, (1 - t) * (1 - t) * b + 2 * (1 - t) * t * qy + t * t * d];
        let spot = null;
        for (const t of [0.5, 0.6, 0.7, 0.8]) {
          const pt = at(e.b === f ? 1 - t : t);
          if (Math.hypot(pt[0] - F.x, pt[1] - F.y) >= clear) { spot = pt; break; }
        }
        e.label.style.display = spot ? '' : 'none';
        if (spot) { e.label.setAttribute('x', spot[0]); e.label.setAttribute('y', spot[1]); }
      }
    });
    gDots.classList.toggle('focus', !!f);
    svg.classList.toggle('focus', !!f);
    ids.forEach(id => {
      const g = dots[id].g;
      g.classList.toggle('on', id === f);
      g.classList.toggle('rel', !!f && edgeEls.some(e => e.a === id || e.b === id));
    });
  }

  // concepts of the selected lesson open around its dot
  const bloomR = () => clamp(rpx * 4.2, 46, 66);
  let bloomId = null, bloomEls = [];
  function drawBloom() {
    const id = S.sel;
    if (id !== bloomId) {
      bloomId = id;
      gBloom.innerHTML = '';
      bloomEls = [];
      if (id) {
        L[id].concepts.forEach(([name, anchor], i) => {
          const live = L[id].url && anchor;
          const g = mk(live ? 'a' : 'g', live ? { href: url(id) + anchor, class: 'cm-c live' } : { class: 'cm-c' }, gBloom);
          g.style.animationDelay = `${i * 45}ms`;
          const line = mk('line', {}, g);
          const dot = mk('circle', { r: 3.4 }, g);
          const text = mk('text', { 'dominant-baseline': 'central' }, g);
          text.textContent = name;
          bloomEls.push({ line, dot, text });
        });
      }
    }
    if (!id) return;
    const d = dots[id], n = bloomEls.length;
    const R = bloomR();
    bloomEls.forEach((b, i) => {
      const a = -Math.PI / 2 + (i + 0.5) * 2 * Math.PI / n - Math.PI / n;
      const ca = Math.cos(a), sa = Math.sin(a);
      const x = d.x + R * ca, y = d.y + R * sa;
      b.line.setAttribute('x1', d.x + (d.r + 3) * ca); b.line.setAttribute('y1', d.y + (d.r + 3) * sa);
      b.line.setAttribute('x2', x - 3.4 * ca); b.line.setAttribute('y2', y - 3.4 * sa);
      b.dot.setAttribute('cx', x); b.dot.setAttribute('cy', y);
      const anchor = ca > 0.3 ? 'start' : ca < -0.3 ? 'end' : 'middle';
      b.text.setAttribute('text-anchor', anchor);
      b.text.setAttribute('x', x + (anchor === 'start' ? 8 : anchor === 'end' ? -8 : 0));
      b.text.setAttribute('y', y + (anchor === 'middle' ? (sa < 0 ? -12 : 12) : 0));
    });
  }

  // a route is drawn as one thread through its lessons, in order
  let routeDrawn = null;
  function drawRoute() {
    const r = S.route;
    gRoute.classList.toggle('show', r !== null);
    gDots.classList.toggle('routed', r !== null);
    if (r === null) { routeDrawn = null; return; }
    const list = D.paths[r].lessons;
    const pts = list.map(id => [dots[id].x, dots[id].y]);
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`;
    }
    routePath.setAttribute('d', d);
    if (routeDrawn !== r) {
      routeDrawn = r;
      const on = new Set(list);
      ids.forEach(id => dots[id].g.classList.toggle('inroute', on.has(id)));
      routePath.classList.remove('draw'); void routePath.getBBox(); routePath.classList.add('draw');
    }
  }

  // ---------- tooltip ----------
  function placeTip() {
    const id = S.hover;
    const p = S.hoverPart !== null && !id ? partByNum[S.hoverPart] : null;
    if (!id && !p) { tip.hidden = true; return; }
    let x, y;
    if (id) {
      const d = dots[id];
      tip.innerHTML = `<b>${esc(L[id].num)}</b> ${esc(L[id].title)}${L[id].url ? '' : ' <i>coming</i>'}`;
      x = d.x; y = d.y - d.r - 9;
    } else {
      const [px, py] = scr(p.x, p.y), r = (p.num === 1 ? p.ring : p.r) * kOf(view);
      tip.innerHTML = `<b>${qt('Part {num}', { num: p.num })}</b> ${esc(p.title)}`;
      x = px; y = Math.max(py - r - 8, 30);
      if (p.num === 0) y = py - r - 8;
    }
    tip.hidden = false;
    const w = tip.offsetWidth;
    tip.style.left = `${clamp(x, w / 2 + 8, SW - w / 2 - 8)}px`;
    tip.style.top = `${clamp(y, tip.offsetHeight + 6, SH)}px`;
  }

  // ---------- hit testing ----------
  function hit(mx, my) {
    let best = null, bd = Infinity;
    ids.forEach(id => {
      const d = dots[id], dist = Math.hypot(d.x - mx, d.y - my);
      if (dist < Math.max(d.r + 6, 11) && dist < bd) { bd = dist; best = id; }
    });
    if (best) return { lesson: best };
    const k = kOf(view);
    const [cx, cy] = scr(P[0].x, P[0].y), dc = Math.hypot(mx - cx, my - cy);
    if (dc < P[0].r * k) return { part: 0 };
    if (Math.abs(dc - P[1].ring * k) < Math.max(26 * k, 14)) return { part: 1 };
    for (const p of P.slice(2)) {
      const [x, y] = scr(p.x, p.y);
      if (Math.hypot(mx - x, my - y) < p.r * k + 6) return { part: p.num };
    }
    return {};
  }

  // ---------- actions ----------
  function zoomPart(num) {
    S.part = num;
    back.hidden = num === null;
    fly(num === null ? overview() : partView(partByNum[num]));
    drawCard();
  }
  function select(id, { zoom = true } = {}) {
    S.sel = id;
    if (id && zoom && S.part !== L[id].part) {
      S.part = L[id].part;
      back.hidden = false;
      fly(partView(partByNum[S.part]));
    }
    render();
    drawCard();
  }
  function setRoute(r) {
    S.route = S.route === r ? null : r;
    routeBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === S.route)));
    if (S.route !== null) { S.sel = null; S.part = null; back.hidden = true; fly(overview()); }
    render();
    drawCard();
  }
  function home() {
    S.sel = null; S.part = null; back.hidden = true;
    fly(overview());
    render();
    drawCard();
  }

  // ---------- the card beside the map ----------
  const chip = id => `<button type="button" class="cm-chip${L[id].url ? ' live' : ''}" data-go="${id}"><i>${esc(L[id].num)}</i>${esc(L[id].title)}</button>`;
  const row = id => `<li><button type="button" class="cm-row${L[id].url ? ' live' : ''}${done[id] ? ' done' : ''}" data-go="${id}"><i>${esc(L[id].num)}</i><span>${esc(L[id].title)}</span><em>${L[id].url ? (done[id] ? qt('Done') : qt('Open')) : qt('Coming')}</em></button></li>`;
  function drawCard() {
    let h = '';
    const id = S.sel;
    if (id) {
      const x = L[id], p = partByNum[x.part];
      const rel = relationsOf(id).map(([a, b, says]) => {
        const side = t => t === id ? `<b>${esc(L[t].title)}</b>` : `<button type="button" class="cm-link" data-go="${t}">${esc(L[t].title)}</button>`;
        return `<li>${side(a)} ${esc(says)} ${side(b)}.</li>`;
      }).join('');
      h = `<p class="cc-k">${qt('Lesson {num}', { num: esc(x.num) })} · ${esc(x.level)}${x.minutes ? ` · ${qt('{n} min', { n: x.minutes })}` : ''}</p>
        <h3>${esc(x.title)}</h3>
        <p class="cc-part"><button type="button" class="cm-link" data-part="${p.num}">${qt('Part {num}', { num: p.num })}, ${esc(p.title)}</button></p>
        ${x.concepts.length ? `<p class="cc-h">${qt('Inside')}</p><p class="cc-concepts">${x.concepts.map(([n, a]) => x.url && a ? `<a href="${esc(url(id) + a)}">${esc(n)}</a>` : `<span>${esc(n)}</span>`).join('')}</p>` : ''}
        ${x.needs.length ? `<p class="cc-h">${qt('Builds on')}</p><p class="cc-chips">${x.needs.map(chip).join('')}</p>` : `<p class="cc-h">${qt('Builds on')}</p><p class="cc-note">${qt('Nothing before it. A good place to start.')}</p>`}
        ${after[id].length ? `<p class="cc-h">${qt('Leads to')}</p><p class="cc-chips">${after[id].map(chip).join('')}</p>` : ''}
        ${rel ? `<p class="cc-h">${qt('Connections')}</p><ul class="cc-rel">${rel}</ul>` : ''}
        ${x.url ? `<a class="btn cc-go" href="${esc(url(id))}">${done[id] ? qt('Revisit lesson {num}', { num: esc(x.num) }) : qt('Open lesson {num}', { num: esc(x.num) })}</a>` : `<p class="cc-soon">${qt('Coming soon. Lit dots are the lessons already published.')}</p>`}`;
    } else if (S.route !== null) {
      const r = D.paths[S.route];
      h = `<p class="cc-k">${qt('Route')}</p><h3>${esc(r.name)}</h3><p class="cc-dek">${esc(r.who)}</p>
        <ol class="cc-list">${r.lessons.map(row).join('')}</ol>`;
    } else if (S.part !== null) {
      const p = partByNum[S.part];
      h = `<p class="cc-k">${qt('Part {num}', { num: p.num })}</p><h3>${esc(p.title)}</h3><p class="cc-dek">${esc(p.summary)}</p>
        <ol class="cc-list">${p.lessons.map(row).join('')}</ol>`;
    } else {
      const mine = ids.filter(i => done[i]).length;
      h = `<p class="cc-k">${qt('{n} parts', { n: P.length })}${mine ? ` · ${qt('{n} lesson done|||{n} lessons done', { n: mine })}` : ''}</p>
        <h3>${qt('The course at a glance')}</h3>
        <ul class="cc-legend"><li><span class="lg live"></span>${qt('Published')}</li><li><span class="lg"></span>${qt('Coming')}</li><li><span class="lg done"></span>${qt('Done in this browser')}</li></ul>
        <ol class="cc-parts">${P.map(p => `<li><button type="button" data-part="${p.num}"><i>${p.num}</i><span>${esc(p.title)}</span></button></li>`).join('')}</ol>`;
    }
    card.innerHTML = h;
  }
  card.addEventListener('click', e => {
    const go = e.target.closest('[data-go]'), part = e.target.closest('[data-part]');
    if (go) {
      const id = go.dataset.go;
      if (S.route !== null && go.classList.contains('cm-row')) { S.route = null; routeBtns.forEach(b => b.setAttribute('aria-pressed', 'false')); }
      select(id);
    } else if (part) { S.sel = null; S.route = null; routeBtns.forEach(b => b.setAttribute('aria-pressed', 'false')); zoomPart(Number(part.dataset.part)); render(); }
  });
  card.addEventListener('pointerover', e => {
    const go = e.target.closest('[data-go]'), part = e.target.closest('[data-part]');
    const h = go ? go.dataset.go : null, hp = part ? Number(part.dataset.part) : null;
    if (h !== S.hover || hp !== S.hoverPart) { S.hover = h; S.hoverPart = hp; render(); }
  });
  card.addEventListener('pointerleave', () => { S.hover = null; S.hoverPart = null; render(); });

  // ---------- pointer on the map ----------
  const local = e => { const b = svg.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  svg.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const h = hit(...local(e));
    const nh = h.lesson || null, np = h.lesson ? null : (h.part ?? null);
    svg.style.cursor = nh || np !== null ? 'pointer' : '';
    if (nh !== S.hover || np !== S.hoverPart) { S.hover = nh; S.hoverPart = np; render(); }
  });
  svg.addEventListener('pointerleave', () => { if (S.hover || S.hoverPart !== null) { S.hover = null; S.hoverPart = null; render(); } });
  svg.addEventListener('click', e => {
    if (e.target.closest('a')) return;              // a concept link: let it go to its section
    const h = hit(...local(e));
    if (h.lesson) {
      if (S.sel === h.lesson && L[h.lesson].url) { location.href = url(h.lesson); return; }
      if (S.route !== null && !dots[h.lesson].g.classList.contains('inroute')) setRoute(S.route);
      S.hover = e.pointerType === 'touch' ? null : S.hover;
      select(h.lesson);
    } else if (h.part !== undefined && h.part !== S.part) {
      S.sel = null; zoomPart(h.part); render();
    } else if (S.sel) {
      select(null, { zoom: false });
    } else if (S.part !== null) {
      home();
    }
  });
  back.addEventListener('click', home);
  root.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.target === input) return;
    if (S.sel) select(null, { zoom: false }); else if (S.route !== null) setRoute(S.route); else if (S.part !== null) home();
  });
  routeBtns.forEach((b, i) => b.addEventListener('click', () => setRoute(i)));

  // ---------- search ----------
  const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const index = ids.map(id => ({ id, title: fold(L[id].title), terms: [...L[id].concepts.map(c => c[0]), ...L[id].keywords] }));
  let hits = [], cur = -1;
  function search() {
    const q = fold(input.value.trim());
    hits = [];
    if (q.length >= 2) {
      index.forEach(({ id, title, terms }) => {
        let score = title.startsWith(q) ? 0 : title.includes(q) ? 1 : 9, via = '';
        if (score > 1) {
          const t = terms.find(t => fold(t).includes(q));
          if (t) { score = fold(t).startsWith(q) ? 2 : 3; via = t; }
        }
        if (score < 9) hits.push({ id, score, via });
      });
      hits.sort((a, b) => a.score - b.score || (L[b.id].url ? 1 : 0) - (L[a.id].url ? 1 : 0));
      hits = hits.slice(0, 7);
    }
    cur = hits.length ? 0 : -1;
    results.innerHTML = hits.length
      ? hits.map((h, i) => `<li role="option" id="cm-opt-${i}" data-go="${h.id}" aria-selected="${i === cur}"><i>${esc(L[h.id].num)}</i><span>${esc(L[h.id].title)}${h.via && fold(h.via) !== fold(L[h.id].title) ? `<small>${esc(h.via)}</small>` : ''}</span></li>`).join('')
      : (q.length >= 2 ? `<li class="none">${qt('Nothing on the map yet')}</li>` : '');
    results.hidden = !results.innerHTML;
    input.setAttribute('aria-expanded', String(!results.hidden));
  }
  const pick = id => {
    results.hidden = true; input.setAttribute('aria-expanded', 'false');
    if (S.route !== null) setRoute(S.route);
    select(id);
  };
  input.addEventListener('input', search);
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!hits.length) return;
      e.preventDefault();
      cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length;
      [...results.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === cur)));
      input.setAttribute('aria-activedescendant', `cm-opt-${cur}`);
    } else if (e.key === 'Enter' && cur >= 0) { e.preventDefault(); pick(hits[cur].id); }
    else if (e.key === 'Escape') { input.value = ''; search(); }
  });
  results.addEventListener('pointerdown', e => { const li = e.target.closest('[data-go]'); if (li) { e.preventDefault(); pick(li.dataset.go); } });
  input.addEventListener('blur', () => setTimeout(() => { results.hidden = true; input.setAttribute('aria-expanded', 'false'); }, 120));
  input.addEventListener('focus', () => { if (input.value.trim().length >= 2) search(); });

  // ---------- size ----------
  let aspect = 0;
  function resize() {
    const b = stage.getBoundingClientRect();
    if (!b.width || !b.height) return;
    SW = b.width; SH = b.height;
    svg.setAttribute('viewBox', `0 0 ${SW} ${SH}`);
    svg.classList.toggle('small', SW < 560);   // smaller names on a phone-sized map
    P.forEach(p => { p.lens = null; });
    const a = SW / SH;
    if (Math.abs(a - aspect) > 0.06) { aspect = a; layout(a); }
    cancelAnimationFrame(anim);
    view = S.part !== null ? partView(partByNum[S.part]) : overview();
    render();
  }
  new ResizeObserver(resize).observe(stage);
  document.fonts?.ready.then(() => { P.forEach(p => { p.box = null; p.lens = null; }); render(); });
  resize();
  drawCard();

  // the atom assembles the first time it comes into view
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    root.classList.add('in');
    if (!reduce.matches && S.part === null) {
      const to = overview();
      view = [to[0], to[1], to[2] * 0.62];
      render();
      fly(to);
    }
  }, { threshold: 0.25 });
  io.observe(stage);
}

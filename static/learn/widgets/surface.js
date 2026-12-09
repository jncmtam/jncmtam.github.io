// Rotated surface code of distance d: d×d data qubits, d²−1 checks of weight 4 (bulk) or 2 (edges).
// Z checks see X errors and X checks see Z errors. Each data qubit is an edge between the one or two
// checks of a type that contain it, so a set of lit checks is decoded on that graph: by minimum-weight
// matching (exact for up to 16 lit checks), or by union-find (Delfosse and Nickerson). Three modes:
// play (lesson 4.7), decode (4.8) and threshold (4.9, a Monte Carlo run of bit-flip noise).
import { el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const FILL = { X: '#5C5C56', Z: '#30302D' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

// ---------- the code ----------
export function makeCode(d) {
  const nq = d * d, checks = [];
  for (let py = -1; py < d; py++) for (let px = -1; px < d; px++) {
    const t = ((px + py) % 2 + 2) % 2 === 0 ? 'X' : 'Z';
    const inX = px >= 0 && px < d - 1, inY = py >= 0 && py < d - 1;
    if (!inX && !inY) continue;
    if (!inY && t !== 'X') continue; // top and bottom edges carry X checks
    if (!inX && t !== 'Z') continue; // left and right edges carry Z checks
    const qs = [];
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const x = px + dx, y = py + dy;
      if (x >= 0 && x < d && y >= 0 && y < d) qs.push(y * d + x);
    }
    checks.push({ t, px, py, qs });
  }
  const graph = {};
  for (const t of ['X', 'Z']) {
    const cs = checks.filter(c => c.t === t);
    const of = Array.from({ length: nq }, () => []);
    cs.forEach((c, i) => c.qs.forEach(q => of[q].push(i)));
    const B = cs.length;
    const edges = of.map(l => (l.length === 2 ? [l[0], l[1]] : [l[0], B]));
    const adj = Array.from({ length: B + 1 }, () => []);
    edges.forEach(([u, v], q) => { adj[u].push([v, q]); adj[v].push([u, q]); });
    graph[t] = { t, cs, B, edges, adj };
  }
  // X̄: X down the left column; Z̄: Z along the top row
  const Xbar = Array.from({ length: d }, (_, y) => y * d), Zbar = Array.from({ length: d }, (_, x) => x);
  return { d, nq, checks, graph, Xbar, Zbar };
}
// the graph that decodes errors of type e ('X' errors are seen by Z checks)
export const graphFor = (code, e) => code.graph[e === 'X' ? 'Z' : 'X'];
export const defects = (G, err) => {
  const out = [];
  G.cs.forEach((c, i) => { let s = 0; for (const q of c.qs) s ^= err[q]; if (s) out.push(i); });
  return out;
};
// 1 if the leftover chain of type e flips the logical qubit
export function isLogical(code, e, err) {
  let s = 0;
  for (const q of (e === 'X' ? code.Zbar : code.Xbar)) s ^= err[q];
  return s;
}

// ---------- union-find decoder ----------
export function decodeUF(G, D, trace) {
  const { B, edges, adj } = G, nV = B + 1;
  const parent = Array.from({ length: nV }, (_, i) => i), par = new Uint8Array(nV), bnd = new Uint8Array(nV);
  const verts = Array.from({ length: nV }, (_, i) => [i]);
  bnd[B] = 1;
  for (const v of D) par[v] = 1;
  const find = x => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  const union = (a, b) => {
    a = find(a); b = find(b); if (a === b) return;
    if (verts[a].length < verts[b].length) [a, b] = [b, a];
    parent[b] = a; for (const v of verts[b]) verts[a].push(v); verts[b] = null;
    par[a] ^= par[b]; bnd[a] |= bnd[b];
  };
  const sup = new Uint8Array(edges.length);
  for (let guard = 0; guard < 4 * nV; guard++) {
    const odd = [];
    for (let v = 0; v < nV; v++) if (find(v) === v && par[v] && !bnd[v]) odd.push(v);
    if (!odd.length) break;
    const full = [];
    for (const r of odd) for (const v of verts[r]) for (const [, e] of adj[v]) if (sup[e] < 2) { sup[e]++; if (sup[e] === 2) full.push(e); }
    for (const e of full) union(edges[e][0], edges[e][1]);
    if (trace) trace.push(Array.from(sup));
  }
  // peel a spanning forest of the grown region, leaves first
  const seen = new Uint8Array(nV), order = [], pv = new Int32Array(nV).fill(-1), pe = new Int32Array(nV).fill(-1);
  const bfs = s => {
    seen[s] = 1; const q = [s];
    while (q.length) {
      const v = q.shift(); order.push(v);
      for (const [w, e] of adj[v]) if (sup[e] === 2 && !seen[w]) { seen[w] = 1; pv[w] = v; pe[w] = e; q.push(w); }
    }
  };
  bfs(B);
  for (let v = 0; v < nV; v++) if (!seen[v]) bfs(v);
  const dd = new Uint8Array(nV); for (const v of D) dd[v] = 1;
  const corr = [];
  for (let i = order.length - 1; i >= 0; i--) {
    const v = order[i];
    if (pv[v] >= 0 && dd[v]) { corr.push(pe[v]); dd[v] = 0; dd[pv[v]] ^= 1; }
  }
  return corr;
}

// ---------- minimum-weight matching (exact up to 16 lit checks, greedy beyond) ----------
export function decodeMatch(G, D, info) {
  const k = D.length; if (!k) return [];
  const { B, adj } = G, nV = B + 1;
  const bf = D.map(s => {
    const dist = new Int32Array(nV).fill(-1), pv = new Int32Array(nV).fill(-1), pe = new Int32Array(nV).fill(-1);
    dist[s] = 0; const q = [s];
    while (q.length) {
      const v = q.shift(); if (v === B) continue;
      for (const [w, e] of adj[v]) if (dist[w] < 0) { dist[w] = dist[v] + 1; pv[w] = v; pe[w] = e; q.push(w); }
    }
    return { dist, pv, pe };
  });
  const cost = (i, t) => { const x = bf[i].dist[t]; return x < 0 ? 1e9 : x; };
  const pairs = [];
  if (k <= 16) {
    const N = 1 << k, best = new Float64Array(N), ch = new Int32Array(N);
    best[N - 1] = 0;
    for (let m = N - 2; m >= 0; m--) {
      let i = 0; while ((m >> i) & 1) i++;
      let b = cost(i, B) + best[m | (1 << i)], c = -1;
      for (let j = i + 1; j < k; j++) if (!((m >> j) & 1)) {
        const v = cost(i, D[j]) + best[m | (1 << i) | (1 << j)];
        if (v < b) { b = v; c = j; }
      }
      best[m] = b; ch[m] = c;
    }
    let m = 0;
    while (m !== N - 1) {
      let i = 0; while ((m >> i) & 1) i++;
      const j = ch[m]; pairs.push([i, j]); m |= (1 << i) | (j >= 0 ? 1 << j : 0);
    }
  } else {
    const left = new Set(D.map((_, i) => i));
    while (left.size) {
      let b = Infinity, bi = -1, bj = -1;
      for (const i of left) {
        if (cost(i, B) < b) { b = cost(i, B); bi = i; bj = -1; }
        for (const j of left) if (j > i && cost(i, D[j]) < b) { b = cost(i, D[j]); bi = i; bj = j; }
      }
      pairs.push([bi, bj]); left.delete(bi); if (bj >= 0) left.delete(bj);
    }
    if (info) info.greedy = true;
  }
  const flip = new Map();
  for (const [i, j] of pairs) {
    let v = j >= 0 ? D[j] : B;
    while (v !== D[i]) { const e = bf[i].pe[v]; flip.set(e, (flip.get(e) || 0) ^ 1); v = bf[i].pv[v]; }
  }
  if (info) info.pairs = pairs.map(([i, j]) => [D[i], j >= 0 ? D[j] : -1]);
  return [...flip].filter(([, b]) => b).map(([e]) => e);
}

export const DECODERS = { match: decodeMatch, uf: decodeUF };
export function trial(code, e, p, dec, rnd = Math.random) {
  const G = graphFor(code, e), err = new Uint8Array(code.nq);
  for (let q = 0; q < code.nq; q++) if (rnd() < p) err[q] = 1;
  for (const q of dec(G, defects(G, err))) err[q] ^= 1;
  return isLogical(code, e, err);
}

// ---------- widget ----------
export default function mount(root) {
  const mode = root.dataset.mode || 'play';
  if (mode === 'threshold') return mountThreshold(root);
  const St = { d: Number(root.dataset.d || 5), etype: 'X', dec: 'match', ex: null, ez: null, corr: null, info: null, grown: null, showL: mode === 'play', p: 0.06, step: -1 };
  let code;
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · ${mode === 'decode' ? 'Decoding the surface code' : 'The surface code'}</span><span data-name></span></div>
    <div class="wg-body">
      <div class="wg-stage"><div data-svg></div></div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Distance</span>
          <div class="wg-seg" role="group" aria-label="Code distance" data-dsel>
            <button type="button" data-v="3">d = 3</button><button type="button" data-v="5">d = 5</button><button type="button" data-v="7">d = 7</button>
          </div></div>
        <div class="wg-ctrl"><span class="wg-lab">Click a qubit to add</span>
          <div class="wg-seg" role="group" aria-label="Error type" data-esel>
            <button type="button" data-v="X">X error</button><button type="button" data-v="Z">Z error</button>
          </div></div>
        ${mode === 'decode' ? `<div class="wg-ctrl"><span class="wg-lab">Decoder</span>
          <div class="wg-seg" role="group" aria-label="Decoder" data-dec>
            <button type="button" data-v="match">Matching</button><button type="button" data-v="uf">Union-find</button>
          </div></div>` : ''}
        <div class="wg-ctrl" data-p><label>Random errors, p <output></output></label>
          <input type="range" min="0.01" max="0.2" step="0.01" value="0.06" aria-label="Error probability per qubit"></div>
        <div class="wg-row">
          <button type="button" class="wg-btn primary" data-go>Decode</button>
          <button type="button" class="wg-btn" data-rand>Random errors</button>
          <button type="button" class="wg-btn" data-clear>Clear</button>
        </div>
        ${mode === 'play' ? '<label class="wg-check"><input type="checkbox" data-showl checked> Show the logical operators</label>' : ''}
        <div class="wg-read">
          <div class="wg-det"><h4>Errors</h4><div class="p" data-ne>0</div><div class="cnt" data-ne2></div></div>
          <div class="wg-det"><h4>Lit checks</h4><div class="p" data-nl>0</div><div class="cnt" data-nl2></div></div>
        </div>
        <p class="wg-note" data-note></p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };

  const W = 560;
  let HH = 470;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'A square patch of data qubits with check plaquettes between them');
  $('[data-svg]').appendChild(svg);
  const mono = { 'font-family': 'JetBrains Mono, ui-monospace, monospace' };
  const txt = (x, y, s, a = {}) => { const t = el('text', { x, y, fill: C.mute, 'font-size': 14, 'text-anchor': 'middle', 'dominant-baseline': 'middle', ...mono, ...a }, svg); t.textContent = s; return t; };

  function reset(d) {
    St.d = d; code = makeCode(d);
    St.ex = new Uint8Array(code.nq); St.ez = new Uint8Array(code.nq);
    St.corr = null; St.info = null; St.grown = null; St.left = null;
  }
  // after a decode, checks are computed from errors plus correction
  const lit = () => ({ Z: defects(code.graph.Z, St.left ? St.left.X : St.ex), X: defects(code.graph.X, St.left ? St.left.Z : St.ez) });

  function geom() {
    const d = St.d, s = Math.min(80, 340 / (d - 1)), span = s * (d - 1);
    const x0 = (W - span) / 2, y0 = 26 + s / 2;
    return { s, x0, y0, span, P: q => [x0 + (q % d) * s, y0 + Math.floor(q / d) * s] };
  }

  function draw() {
    svg.replaceChildren();
    const d = St.d, { s, x0, y0, span, P } = geom(), L = lit();
    HH = Math.round(y0 + span + s / 2 + 62);
    svg.setAttribute('viewBox', `0 0 ${W} ${HH}`);
    const litSet = { X: new Set(L.X), Z: new Set(L.Z) };
    const idx = { X: 0, Z: 0 };
    // plaquettes
    for (const c of code.checks) {
      const i = idx[c.t]++, on = litSet[c.t].has(i);
      const style = { fill: on ? C.acc : FILL[c.t], 'fill-opacity': on ? 0.88 : 1, stroke: C.rule, 'stroke-width': 1 };
      if (c.qs.length === 4) {
        const [a, b, cc, dd] = c.qs.map(P);
        el('path', { d: `M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${dd[0]} ${dd[1]}L${cc[0]} ${cc[1]}Z`, ...style }, svg);
      } else {
        const [a, b] = c.qs.map(P), r = s / 2;
        let sweep = 1;
        if (c.py === d - 1) sweep = 0; // bottom edge bulges down
        if (c.px === -1) sweep = 0; // left edge bulges left
        el('path', { d: `M${a[0]} ${a[1]}A${r} ${r} 0 0 ${sweep} ${b[0]} ${b[1]}Z`, ...style }, svg);
      }
    }
    // union-find growth
    if (St.grown) {
      const G = graphFor(code, St.grown.e), sup = St.grown.sup;
      sup.forEach((v, q) => {
        if (!v) return;
        const [x, y] = P(q);
        el('circle', { cx: x, cy: y, r: s * (v === 2 ? 0.42 : 0.3), fill: 'none', stroke: C.acc, 'stroke-width': v === 2 ? 3 : 1.5, 'stroke-dasharray': v === 2 ? 'none' : '3 3', opacity: 0.9 }, svg);
      });
      void G;
    }
    // matching pairs
    if (St.info && St.info.pairs && St.info.e) {
      const G = graphFor(code, St.info.e);
      const cen = i => { const c = G.cs[i], pts = c.qs.map(P); let x = pts.reduce((a, p) => a + p[0], 0) / pts.length, y = pts.reduce((a, p) => a + p[1], 0) / pts.length;
        if (c.qs.length === 2) { if (c.py === -1) y -= s / 4; if (c.py === d - 1) y += s / 4; if (c.px === -1) x -= s / 4; if (c.px === d - 1) x += s / 4; }
        return [x, y]; };
      for (const [a, b] of St.info.pairs) {
        const pa = cen(a);
        let pb;
        if (b >= 0) pb = cen(b);
        else pb = St.info.e === 'X' ? [pa[0], pa[1] < y0 + (s * (d - 1)) / 2 ? y0 - s * 0.75 : y0 + s * (d - 1) + s * 0.75] : [pa[0] < x0 + (s * (d - 1)) / 2 ? x0 - s * 0.75 : x0 + s * (d - 1) + s * 0.75, pa[1]];
        el('line', { x1: pa[0], y1: pa[1], x2: pb[0], y2: pb[1], stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, svg);
      }
    }
    // logical operators
    if (St.showL) {
      const [ax, ay] = P(code.Xbar[0]), [, by] = P(code.Xbar[d - 1]);
      el('line', { x1: ax - s * 0.18, y1: ay - s * 0.45, x2: ax - s * 0.18, y2: by + s * 0.45, stroke: C.ink, 'stroke-width': 1.4, 'stroke-dasharray': '2 4', opacity: 0.8 }, svg);
      txt(ax - s * 0.18, by + s * 0.5 + 18, 'X̄', { fill: C.ink, 'font-size': 15 });
      const [cx, cy] = P(code.Zbar[0]), [dx] = P(code.Zbar[d - 1]);
      el('line', { x1: cx - s * 0.45, y1: cy - s * 0.18, x2: dx + s * 0.45, y2: cy - s * 0.18, stroke: C.ink, 'stroke-width': 1.4, 'stroke-dasharray': '2 4', opacity: 0.8 }, svg);
      txt(dx + s * 0.45 + 16, cy - s * 0.18, 'Z̄', { fill: C.ink, 'font-size': 15 });
    }
    // data qubits
    const R = d === 7 ? 10 : 12;
    for (let q = 0; q < code.nq; q++) {
      const [x, y] = P(q), ex = St.ex[q], ez = St.ez[q], lab = ex && ez ? 'Y' : ex ? 'X' : ez ? 'Z' : '';
      const fixed = St.corr && St.corr.has(q);
      const g = el('g', { 'data-q': q, style: 'cursor:pointer' }, svg);
      el('circle', { cx: x, cy: y, r: s * 0.4, fill: 'transparent' }, g);
      el('circle', { cx: x, cy: y, r: R, fill: lab ? C.ink : '#151515', stroke: lab ? C.ink : C.mute, 'stroke-width': 1.5 }, g);
      if (lab) { const t = el('text', { x, y: y + 1, fill: '#101010', 'font-size': 13, 'font-weight': 700, 'text-anchor': 'middle', 'dominant-baseline': 'middle', class: 'boxed', ...mono }, g); t.textContent = lab; }
      if (fixed) el('circle', { cx: x, cy: y, r: R + 6, fill: 'none', stroke: C.acc, 'stroke-width': 2.5 }, g);
      g.addEventListener('click', () => toggle(q));
    }
    txt(W / 2, HH - 10, 'light squares: X checks · dark squares: Z checks · lit: −1', { 'font-size': 12, fill: C.dim, class: 'minor' });
  }

  function toggle(q) {
    const arr = St.etype === 'X' ? St.ex : St.ez;
    arr[q] ^= 1; St.corr = null; St.info = null; St.grown = null; St.left = null;
    render(); say(hint());
  }
  function hint() {
    const L = lit(), n = L.X.length + L.Z.length;
    if (!n && !St.ex.some(Boolean) && !St.ez.some(Boolean)) return 'Click a data qubit to put an error on it. The checks that touch it light up.';
    if (!n) return 'No check is lit. Either there is no error left, or the errors form a chain from one edge to the opposite edge, which no check can see.';
    return `${n} lit check${n === 1 ? '' : 's'}. An error chain lights a check only at its ends: inside the chain every check touches two errors, and two flips cancel. Press <i>Decode</i>.`;
  }

  function decode() {
    const res = {};
    St.corr = new Set(); St.grown = null; St.info = null;
    const out = {};
    const left = { X: Uint8Array.from(St.ex), Z: Uint8Array.from(St.ez) };
    for (const e of ['X', 'Z']) {
      const G = graphFor(code, e), arr = left[e], D = defects(G, arr);
      if (!D.length) continue;
      const info = {}, trace = [];
      const corr = St.dec === 'uf' ? decodeUF(G, D, trace) : decodeMatch(G, D, info);
      for (const q of corr) { arr[q] ^= 1; St.corr.add(q); }
      out[e] = { D, info, trace, corr };
    }
    for (const e of ['X', 'Z']) res[e] = isLogical(code, e, left[e]);
    St.left = left;
    // show the pairs or the grown region of the first type decoded
    const first = out.X ? 'X' : out.Z ? 'Z' : null;
    if (first && St.dec === 'match') St.info = { e: first, pairs: out[first].info.pairs };
    if (first && St.dec === 'uf' && out[first].trace.length) St.grown = { e: first, sup: out[first].trace[out[first].trace.length - 1] };
    render();
    const fixes = [...St.corr].length;
    if (!first) return say('Nothing to decode: no check is lit.');
    const bad = ['X', 'Z'].filter(e => res[e]);
    const how = St.dec === 'uf'
      ? 'Union-find grew a cluster around each lit check, half an edge per round (dashed rings), merged clusters that met, and stopped when every cluster held an even number of lit checks or touched an edge. Inside each cluster it then picked a correction.'
      : `Matching paired the lit checks (dashed lines) so that the total length of the joining chains is as small as possible${out[first].info.greedy ? ' (with more than 16 lit checks this widget pairs greedily)' : ''}. A check can also be paired with the edge of the patch.`;
    if (!bad.length) say(`Corrected. The decoder flips ${fixes} qubit${fixes === 1 ? '' : 's'} (green rings). Errors and correction together form closed loops, products of checks, which do nothing to the encoded qubit. ${how}`);
    else say(`<b>Logical ${bad.join(' and ')} error.</b> Every check is now quiet, but the errors and the correction together form a chain from one edge to the other: the encoded qubit has been flipped. ${how}`);
  }

  function random() {
    reset(St.d);
    for (let q = 0; q < code.nq; q++) { if (Math.random() < St.p) St.ex[q] = 1; if (Math.random() < St.p) St.ez[q] = 1; }
    render(); say(hint());
  }

  function render() {
    ui.querySelectorAll('[data-dsel] button').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.v) === St.d));
    ui.querySelectorAll('[data-esel] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === St.etype));
    ui.querySelectorAll('[data-dec] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === St.dec));
    $('[data-name]').textContent = `[[${St.d * St.d}, 1, ${St.d}]] · ${2 * St.d * St.d - 1} qubits`;
    $('[data-p] output').textContent = `${Math.round(St.p * 100)}%`;
    const L = lit(), nx = St.ex.reduce((a, b) => a + b, 0), nz = St.ez.reduce((a, b) => a + b, 0);
    $('[data-ne]').textContent = nx + nz;
    $('[data-ne2]').textContent = `${nx} X, ${nz} Z`;
    $('[data-nl]').textContent = L.X.length + L.Z.length;
    $('[data-nl2]').textContent = `${L.Z.length} Z checks, ${L.X.length} X checks`;
    $('[data-note]').innerHTML = `${St.d * St.d} data qubits and ${St.d * St.d - 1} checks, each measured by its own helper qubit. An X error lights the dark Z checks around it; a Z error lights the light X checks.`;
    draw();
  }

  ui.querySelectorAll('[data-dsel] button').forEach(b => b.addEventListener('click', () => { reset(Number(b.dataset.v)); render(); say(hint()); }));
  ui.querySelectorAll('[data-esel] button').forEach(b => b.addEventListener('click', () => { St.etype = b.dataset.v; render(); }));
  ui.querySelectorAll('[data-dec] button').forEach(b => b.addEventListener('click', () => { St.dec = b.dataset.v; St.corr = null; St.info = null; St.grown = null; St.left = null; render(); }));
  $('[data-p] input').addEventListener('input', e => { St.p = Number(e.target.value); render(); });
  $('[data-go]').addEventListener('click', decode);
  $('[data-rand]').addEventListener('click', random);
  $('[data-clear]').addEventListener('click', () => { reset(St.d); render(); say(hint()); });
  const sl = $('[data-showl]'); if (sl) sl.addEventListener('change', () => { St.showL = sl.checked; draw(); });

  reset(St.d);
  if (mode === 'decode') {
    // a starting pattern: two separate errors and a chain of two
    const d = St.d; [1 * d + 1, 3 * d + 3, 3 * d + 4].forEach(q => { if (q < code.nq) St.ex[q] = 1; });
  }
  render();
  say(mode === 'decode'
    ? 'Three X errors are already placed. Press <i>Decode</i> with each decoder, then press <i>Random errors</i> a few times at p = 6% and at 12%.'
    : 'Click a data qubit to put an X error on it and watch the two dark checks beside it light up. Then add errors next to it to make a chain.');
}

// ---------- threshold mode ----------
function mountThreshold(root) {
  const PS = [0.02, 0.04, 0.06, 0.08, 0.1, 0.12, 0.14, 0.16, 0.18], DS = [3, 5, 7];
  const codes = Object.fromEntries(DS.map(d => [d, makeCode(d)]));
  const St = { dec: 'match', n: {}, f: {}, busy: false };
  const clear = () => { for (const d of DS) { St.n[d] = PS.map(() => 0); St.f[d] = PS.map(() => 0); } };
  clear();
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Finding the threshold</span><span>bit flips, perfect checks</span></div>
    <div class="wg-body">
      <div class="wg-stage"><div data-svg></div></div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Decoder</span>
          <div class="wg-seg" role="group" aria-label="Decoder" data-dec>
            <button type="button" data-v="match">Matching</button><button type="button" data-v="uf">Union-find</button>
          </div></div>
        <div class="wg-row">
          <button type="button" class="wg-btn primary" data-run>Run 2,000 more per point</button>
          <button type="button" class="wg-btn" data-clear>Reset</button>
        </div>
        <div class="wg-read">
          <div class="wg-det"><h4>Curves cross near</h4><div class="p" data-x>–</div><div class="cnt" data-x2></div></div>
          <div class="wg-det"><h4>Samples per point</h4><div class="p" data-ns>0</div><div class="cnt" data-ns2></div></div>
        </div>
        <p class="wg-note">Each sample puts an X error on every data qubit independently with probability p, decodes, and records whether the encoded qubit was flipped. Points with no failures yet are not drawn.</p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };
  const W = 560, HH = 400, L = 64, R = 500, T = 24, Bt = 340;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${HH}`); svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Logical error rate against physical error rate for distances 3, 5 and 7');
  $('[data-svg]').appendChild(svg);
  const mono = { 'font-family': 'JetBrains Mono, ui-monospace, monospace' };
  const txt = (x, y, s, a = {}) => { const t = el('text', { x, y, fill: C.mute, 'font-size': 13, 'text-anchor': 'middle', 'dominant-baseline': 'middle', ...mono, ...a }, svg); t.textContent = s; return t; };
  const xs = p => L + ((p - 0.01) / 0.18) * (R - L), ys = v => T + ((0 - Math.log10(v)) / 4) * (Bt - T);
  const STY = { 3: { dash: '2 5', w: 1.6 }, 5: { dash: '7 5', w: 1.8 }, 7: { dash: 'none', w: 2.4 } };

  function draw() {
    svg.replaceChildren();
    for (let e = 0; e <= 4; e++) {
      const y = ys(10 ** -e);
      el('line', { x1: L, y1: y, x2: R, y2: y, stroke: C.faint, 'stroke-width': 1 }, svg);
      txt(L - 8, y, e === 0 ? '1' : `10⁻${'⁰¹²³⁴'[e]}`, { 'text-anchor': 'end', 'font-size': 12, class: 'boxed' });
    }
    for (const p of [0.02, 0.06, 0.1, 0.14, 0.18]) txt(xs(p), Bt + 18, `${Math.round(p * 100)}%`, { 'font-size': 12, class: 'boxed' });
    txt((L + R) / 2, Bt + 42, 'error probability per qubit, p', { 'font-size': 12, fill: C.dim, class: 'minor' });
    txt(L - 50, T - 10, 'logical error', { 'font-size': 12, fill: C.dim, 'text-anchor': 'start', class: 'minor' });
    el('line', { x1: L, y1: Bt, x2: R, y2: Bt, stroke: C.rule }, svg);
    // unprotected qubit: p itself
    el('line', { x1: xs(0.01), y1: ys(0.01), x2: xs(0.19), y2: ys(0.19), stroke: C.dim, 'stroke-width': 1, 'stroke-dasharray': '1 4' }, svg);
    txt(xs(0.19) - 4, ys(0.19) + 14, 'one bare qubit', { 'font-size': 11, fill: C.dim, 'text-anchor': 'end', class: 'minor' });
    for (const d of DS) {
      const pts = PS.map((p, i) => (St.f[d][i] ? [xs(p), ys(St.f[d][i] / St.n[d][i])] : null)).filter(Boolean);
      if (pts.length > 1) el('path', { d: 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L'), fill: 'none', stroke: d === 7 ? C.acc : C.ink, 'stroke-width': STY[d].w, 'stroke-dasharray': STY[d].dash }, svg);
      pts.forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 3.2, fill: d === 7 ? C.acc : C.ink }, svg));
      if (pts.length) { const [x, y] = pts[pts.length - 1]; txt(x + 10, y + (d === 3 ? 12 : d === 7 ? -12 : 0), `d=${d}`, { 'text-anchor': 'start', 'font-size': 13, fill: d === 7 ? C.acc : C.ink }); }
    }
  }
  function crossing() {
    // only points with enough failures to give a usable rate
    const r = d => PS.map((p, i) => (St.f[d][i] >= 8 ? St.f[d][i] / St.n[d][i] : null));
    const a = r(3), b = r(7);
    for (let i = 0; i + 1 < PS.length; i++) {
      if (a[i] == null || b[i] == null || a[i + 1] == null || b[i + 1] == null) continue;
      const g0 = Math.log(b[i] / a[i]), g1 = Math.log(b[i + 1] / a[i + 1]);
      if (g0 < 0 && g1 >= 0) return PS[i] + (PS[i + 1] - PS[i]) * (-g0 / (g1 - g0));
    }
    return null;
  }
  function render() {
    ui.querySelectorAll('[data-dec] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === St.dec));
    const x = crossing();
    $('[data-x]').textContent = x ? `${(x * 100).toFixed(1)}%` : '–';
    $('[data-x2]').textContent = x ? 'where d = 7 meets d = 3' : 'not enough data yet';
    $('[data-ns]').textContent = St.n[3][0].toLocaleString('en-US');
    $('[data-ns2]').textContent = `${(St.n[3][0] * PS.length * DS.length).toLocaleString('en-US')} decodings in all`;
    draw();
  }
  function run(N) {
    if (St.busy) return; St.busy = true;
    const dec = DECODERS[St.dec]; let done = 0;
    const btn = $('[data-run]'); btn.disabled = true;
    const chunk = () => {
      const t0 = performance.now();
      while (done < N && performance.now() - t0 < 30) {
        const m = Math.min(100, N - done);
        for (const d of DS) PS.forEach((p, i) => { for (let k = 0; k < m; k++) { St.f[d][i] += trial(codes[d], 'X', p, dec); } St.n[d][i] += m; });
        done += m;
      }
      render();
      if (done < N) setTimeout(chunk, 0);
      else {
        St.busy = false; btn.disabled = false;
        const x = crossing();
        say(x
          ? `Below about ${(x * 100).toFixed(0)}% the bigger code wins, and the gap widens as p falls. Above it, a bigger code gives the errors more places to start and loses. That crossing is the threshold of this code for this noise and this decoder. With noisy checks and faulty gates it falls to around 1%.`
          : 'Run more samples to locate the crossing.');
      }
    };
    setTimeout(chunk, 0);
  }
  ui.querySelectorAll('[data-dec] button').forEach(b => b.addEventListener('click', () => { if (St.busy) return; St.dec = b.dataset.v; clear(); render(); run(1000); }));
  $('[data-run]').addEventListener('click', () => run(2000));
  $('[data-clear]').addEventListener('click', () => { if (St.busy) return; clear(); render(); say('Cleared. Press <i>Run</i> to sample again.'); });
  render();
  run(1000);
  say('Sampling 1,000 errors per point for distances 3, 5 and 7…');
}

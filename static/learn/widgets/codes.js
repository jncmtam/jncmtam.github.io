// Small stabilizer codes: the three-qubit codes, Shor's nine-qubit code, the five-qubit code and Steane's
// seven-qubit code. Paulis are pairs of bit masks (x, z); qubit i is bit i. Two Paulis commute when their
// symplectic product is even. The decoder is a lookup table: for each syndrome, the lightest error that
// produces it. Failure rates under three noise models are exact sums over every possible error.
import { el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

export const CODES = {
  bit3: { name: 'Bit-flip code', nkd: '[[3,1,1]]', stabs: ['ZZI', 'IZZ'], X: 'XXX', Z: 'ZII', groups: [3] },
  phase3: { name: 'Phase-flip code', nkd: '[[3,1,1]]', stabs: ['XXI', 'IXX'], X: 'ZZZ', Z: 'XII', groups: [3] },
  shor9: { name: "Shor's code", nkd: '[[9,1,3]]', stabs: ['ZZIIIIIII', 'IZZIIIIII', 'IIIZZIIII', 'IIIIZZIII', 'IIIIIIZZI', 'IIIIIIIZZ', 'XXXXXXIII', 'IIIXXXXXX'], X: 'ZZZZZZZZZ', Z: 'XXXXXXXXX', groups: [3, 3, 3] },
  five5: { name: 'Five-qubit code', nkd: '[[5,1,3]]', stabs: ['XZZXI', 'IXZZX', 'XIXZZ', 'ZXIXZ'], X: 'XXXXX', Z: 'ZZZZZ', groups: [5] },
  steane7: { name: 'Steane code', nkd: '[[7,1,3]]', stabs: ['IIIXXXX', 'IXXIIXX', 'XIXIXIX', 'IIIZZZZ', 'IZZIIZZ', 'ZIZIZIZ'], X: 'XXXXXXX', Z: 'ZZZZZZZ', groups: [7] },
};

export const parse = s => { let x = 0, z = 0; [...s].forEach((c, i) => { if (c === 'X' || c === 'Y') x |= 1 << i; if (c === 'Z' || c === 'Y') z |= 1 << i; }); return { x, z }; };
const pop = v => { let c = 0; while (v) { v &= v - 1; c++; } return c; };
export const comm = (a, b) => pop((a.x & b.z) ^ (a.z & b.x)) & 1;
export const weight = e => pop(e.x | e.z);
export const str = (e, n) => Array.from({ length: n }, (_, i) => { const x = (e.x >> i) & 1, z = (e.z >> i) & 1; return x && z ? 'Y' : x ? 'X' : z ? 'Z' : 'I'; }).join('');

export function build(key) {
  const c = CODES[key], n = c.stabs[0].length, S = c.stabs.map(parse), Xb = parse(c.X), Zb = parse(c.Z);
  const syn = e => S.reduce((a, s, j) => a | (comm(e, s) << j), 0);
  const kind = r => { const lx = comm(r, Zb), lz = comm(r, Xb); return lx && lz ? 'Y' : lx ? 'X' : lz ? 'Z' : ''; };
  // lookup table: lightest error for each syndrome
  const table = new Map(), N = 1 << n;
  for (let w = 0; w <= n; w++) for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) {
    if (pop(x | z) !== w) continue;
    const s = syn({ x, z }); if (!table.has(s)) table.set(s, { x, z });
  }
  const fix = e => table.get(syn(e));
  // failures counted by weight, for each noise model
  const F = { dep: new Array(n + 1).fill(0), X: new Array(n + 1).fill(0), Z: new Array(n + 1).fill(0) };
  for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) {
    const e = { x, z }, c2 = fix(e), r = { x: x ^ c2.x, z: z ^ c2.z };
    if (!kind(r)) continue;
    const w = pop(x | z); F.dep[w]++; if (!z) F.X[w]++; if (!x) F.Z[w]++;
  }
  const fail = (p, m) => F[m].reduce((a, f, w) => a + f * (m === 'dep' ? (p / 3) ** w : p ** w) * (1 - p) ** (n - w), 0);
  return { ...c, key, n, S, Xb, Zb, syn, kind, fix, fail, F };
}

// physical error rate below which the code beats one bare qubit (null if it never does)
export function pseudo(code, m) {
  let lo = 1e-6, hi = 0.5;
  if (code.fail(lo, m) >= lo) return null;
  if (code.fail(hi, m) < hi) return null;
  for (let k = 0; k < 60; k++) { const mid = Math.sqrt(lo * hi); if (code.fail(mid, m) < mid) lo = mid; else hi = mid; }
  return lo;
}

export default function mount(root) {
  const keys = (root.dataset.codes || 'bit3,phase3').split(',');
  const cache = {};
  const get = k => cache[k] || (cache[k] = build(k));
  const St = { key: root.dataset.code || keys[0], et: 'X', err: { x: 0, z: 0 }, corr: null, noise: root.dataset.noise || 'dep', p: 0.05 };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Errors, checks and corrections</span><span data-name></span></div>
    <div class="wg-body">
      <div class="wg-stage"><div data-svg></div></div>
      <div class="wg-side">
        ${keys.length > 1 ? `<div class="wg-ctrl"><span class="wg-lab">Code</span><div class="wg-seg" role="group" aria-label="Code" data-cs>${keys.map(k => `<button type="button" data-v="${k}">${CODES[k].name}</button>`).join('')}</div></div>` : ''}
        <div class="wg-ctrl"><span class="wg-lab">Click a qubit to add</span>
          <div class="wg-seg" role="group" aria-label="Error type" data-et>
            <button type="button" data-v="X">X</button><button type="button" data-v="Z">Z</button><button type="button" data-v="Y">Y</button>
          </div></div>
        <div class="wg-row">
          <button type="button" class="wg-btn primary" data-go>Correct</button>
          <button type="button" class="wg-btn" data-rand>Random error</button>
          <button type="button" class="wg-btn" data-clear>Clear</button>
        </div>
        <div class="wg-ctrl"><span class="wg-lab">Noise on every qubit</span>
          <div class="wg-seg" role="group" aria-label="Noise model" data-ns>
            <button type="button" data-v="X">Bit flips</button><button type="button" data-v="Z">Phase flips</button><button type="button" data-v="dep">All three</button>
          </div></div>
        <div class="wg-ctrl" data-p><label>Probability per qubit, p <output></output></label>
          <input type="range" min="-3" max="-0.4" step="0.01" value="-1.3" aria-label="Error probability per qubit, logarithmic"></div>
        <div class="wg-read">
          <div class="wg-det"><h4>This code fails</h4><div class="p" data-pc>–</div><div class="cnt" data-pc2></div></div>
          <div class="wg-det"><h4>One bare qubit</h4><div class="p" data-pb>–</div><div class="cnt" data-pb2></div></div>
        </div>
        <div data-chart></div>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };
  const mono = { 'font-family': 'JetBrains Mono, ui-monospace, monospace' };

  const W = 560;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Qubits in a row, with the code checks listed beneath them');
  $('[data-svg]').appendChild(svg);
  const chart = document.createElementNS(NS, 'svg');
  chart.setAttribute('viewBox', '0 0 300 170'); chart.style.cssText = 'width:100%;height:auto;display:block';
  chart.setAttribute('role', 'img'); chart.setAttribute('aria-label', 'Chart of the logical failure rate against the physical error probability, for the code and for one bare qubit');
  $('[data-chart]').appendChild(chart);

  function xsOf(code) {
    const slots = code.n + code.groups.length - 1, sp = Math.min(56, 470 / slots), w = sp * (slots - 1), x0 = (W - w) / 2 + 20;
    const xs = []; let k = 0;
    code.groups.forEach((g, gi) => { for (let i = 0; i < g; i++) xs.push(x0 + (k++ + gi) * sp); });
    return xs;
  }
  function draw() {
    const code = get(St.key), n = code.n, xs = xsOf(code), s = code.syn(St.err);
    const rows = code.S.length, top = 118, rh = 30, HH = top + rows * rh + (St.corr ? 74 : 26);
    svg.setAttribute('viewBox', `0 0 ${W} ${HH}`);
    svg.replaceChildren();
    const T = (x, y, t, a = {}, p = svg) => { const e = el('text', { x, y, fill: C.mute, 'font-size': 15, 'text-anchor': 'middle', 'dominant-baseline': 'middle', ...mono, ...a }, p); e.textContent = t; return e; };
    // qubits
    const es = str(St.err, n);
    xs.forEach((x, i) => {
      const g = el('g', { style: 'cursor:pointer' }, svg), on = es[i] !== 'I';
      el('circle', { cx: x, cy: 52, r: 24, fill: 'transparent' }, g);
      el('circle', { cx: x, cy: 52, r: 18, fill: on ? C.ink : '#151515', stroke: on ? C.ink : C.mute, 'stroke-width': 1.5 }, g);
      if (on) T(x, 53, es[i], { fill: '#101010', 'font-weight': 700, 'font-size': 16 }, g);
      T(x, 88, String(i + 1), { 'font-size': 12, fill: C.dim, class: 'minor' }, g);
      g.addEventListener('click', () => toggle(i));
    });
    // checks
    code.S.forEach((st, j) => {
      const y = top + j * rh, lit = (s >> j) & 1, ss = code.stabs[j];
      if (lit) el('rect', { x: 8, y: y - rh / 2 + 2, width: W - 16, height: rh - 4, rx: 3, fill: C.acc, 'fill-opacity': 0.13 }, svg);
      el('circle', { cx: 26, cy: y, r: 6, fill: lit ? C.acc : 'none', stroke: lit ? C.acc : C.dim, 'stroke-width': 1.4 }, svg);
      xs.forEach((x, i) => T(x, y + 1, ss[i] === 'I' ? '·' : ss[i], { fill: ss[i] === 'I' ? C.faint : lit ? C.acc : C.ink, 'font-size': 15 }));
      T(W - 12, y + 1, lit ? '−1' : '+1', { 'text-anchor': 'end', 'font-size': 13, fill: lit ? C.acc : C.dim, class: 'minor' });
    });
    if (St.corr) {
      const y = top + rows * rh + 16, cs = str(St.corr, n);
      el('line', { x1: 8, y1: y - 18, x2: W - 8, y2: y - 18, stroke: C.rule }, svg);
      T(14, y, 'fix', { 'text-anchor': 'start', 'font-size': 12, fill: C.dim, class: 'minor' });
      xs.forEach((x, i) => T(x, y + 1, cs[i] === 'I' ? '·' : cs[i], { fill: cs[i] === 'I' ? C.faint : C.acc, 'font-size': 15, 'font-weight': cs[i] === 'I' ? 400 : 700 }));
      const r = { x: St.err.x ^ St.corr.x, z: St.err.z ^ St.corr.z }, k = code.kind(r);
      T(W / 2, y + 34, k ? `error × fix = logical ${k}: the encoded qubit is damaged` : r.x || r.z ? 'error × fix = a product of checks: no harm done' : 'error × fix = nothing: back to the code state', { fill: k ? C.ink : C.acc, 'font-size': 13 });
    }
  }
  function drawChart() {
    const code = get(St.key), m = St.noise;
    chart.replaceChildren();
    const L = 36, R = 292, T = 10, B = 140;
    const xs = p => L + ((Math.log10(p) + 3) / 2.7) * (R - L), ys = v => T + (Math.min(8, -Math.log10(Math.max(v, 1e-8))) / 8) * (B - T);
    const t = (x, y, s, a = {}) => { const e = el('text', { x, y, fill: C.dim, 'font-size': 10, 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'font-family': 'JetBrains Mono, ui-monospace, monospace', ...a }, chart); e.textContent = s; };
    for (const e of [0, 2, 4, 6, 8]) { el('line', { x1: L, y1: ys(10 ** -e), x2: R, y2: ys(10 ** -e), stroke: C.faint }, chart); t(L - 4, ys(10 ** -e), e ? `1e-${e}` : '1', { 'text-anchor': 'end' }); }
    for (const p of [0.001, 0.01, 0.1]) t(xs(p), B + 12, p === 0.001 ? '0.1%' : p === 0.01 ? '1%' : '10%');
    t((L + R) / 2, B + 26, 'p per qubit');
    const path = f => { let d = ''; for (let i = 0; i <= 80; i++) { const lp = -3 + (2.7 * i) / 80, p = 10 ** lp; d += (i ? 'L' : 'M') + xs(p).toFixed(1) + ' ' + ys(f(p)).toFixed(1); } return d; };
    el('path', { d: path(p => p), fill: 'none', stroke: C.mute, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, chart);
    el('path', { d: path(p => code.fail(p, m)), fill: 'none', stroke: C.acc, 'stroke-width': 2 }, chart);
    const pt = pseudo(code, m);
    if (pt) el('circle', { cx: xs(pt), cy: ys(pt), r: 3.5, fill: C.ink }, chart);
    el('line', { x1: xs(St.p), y1: T, x2: xs(St.p), y2: B, stroke: C.ink, 'stroke-width': 1, opacity: 0.5 }, chart);
  }
  const fmt = v => (v >= 0.01 ? `${(v * 100).toFixed(1)}%` : v >= 1e-4 ? `${(v * 100).toFixed(3)}%` : v.toExponential(1));

  function render() {
    const code = get(St.key);
    ui.querySelectorAll('[data-cs] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === St.key));
    ui.querySelectorAll('[data-et] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === St.et));
    ui.querySelectorAll('[data-ns] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === St.noise));
    $('[data-name]').textContent = `${code.name} · ${code.nkd}`;
    $('[data-p] output').textContent = fmt(St.p);
    const pc = code.fail(St.p, St.noise), pt = pseudo(code, St.noise);
    $('[data-pc]').textContent = fmt(pc);
    $('[data-pc2]').textContent = pc < St.p ? `${(St.p / pc).toFixed(pc < St.p / 10 ? 0 : 1)}× better than bare` : 'worse than bare';
    $('[data-pb]').textContent = fmt(St.p);
    $('[data-pb2]').textContent = pt ? `code wins below p ≈ ${fmt(pt)}` : 'code never wins under this noise';
    draw(); drawChart();
  }
  function toggle(i) {
    const b = 1 << i, cur = str(St.err, get(St.key).n)[i];
    St.err = { x: St.err.x & ~b, z: St.err.z & ~b };
    if (cur !== St.et) { if (St.et !== 'Z') St.err.x |= b; if (St.et !== 'X') St.err.z |= b; }
    St.corr = null; render(); say(describe());
  }
  function describe() {
    const code = get(St.key), s = code.syn(St.err), lit = code.S.map((_, j) => (s >> j) & 1).reduce((a, b) => a + b, 0);
    if (!St.err.x && !St.err.z) return 'Click a qubit to give it an error. Each check is a product of Paulis; it reads −1 when the error anticommutes with it, which happens when they clash on an odd number of qubits.';
    if (!lit) return code.kind(St.err) ? 'No check is lit, yet the encoded qubit has been changed: this error is a logical operator, invisible to every check.' : 'No check is lit, and none needs to be: this error is itself a product of checks and leaves the encoded state alone.';
    let m = `${lit} check${lit > 1 ? 's' : ''} lit. The pattern of lit checks, the syndrome, is all the decoder sees. It never reads the qubits themselves.`;
    if (St.key === 'steane7') {
      const sx = (s >> 3) & 7, sz = s & 7, rd = v => ((v & 1) << 2) | (v & 2) | ((v >> 2) & 1);
      const pos = [];
      if (sx) pos.push(`the Z checks read ${rd(sx).toString(2).padStart(3, '0')} in binary, which points at qubit ${rd(sx)}`);
      if (sz) pos.push(`the X checks read ${rd(sz).toString(2).padStart(3, '0')}, which points at qubit ${rd(sz)}`);
      if (pos.length) m += ` Here ${pos.join(', and ')}.`;
    }
    return m + ' Press <i>Correct</i>.';
  }
  function correct() {
    const code = get(St.key);
    St.corr = code.fix(St.err);
    render();
    const r = { x: St.err.x ^ St.corr.x, z: St.err.z ^ St.corr.z }, k = code.kind(r);
    const w = weight(St.err);
    if (!k) say(`Corrected. The table looked up the lightest error with this syndrome and applied it (green). ${r.x || r.z ? 'It differs from the actual error by a product of checks, which acts as nothing on the code: this is called degeneracy.' : ''}`);
    else say(`<b>Logical ${k} error.</b> ${w > 1 ? `With ${w} errors the syndrome matches a lighter error, the table applies that one, and the two together make a logical operator.` : 'This code cannot see this kind of error at all.'}`);
  }
  function random() {
    const code = get(St.key), i = Math.floor(Math.random() * code.n), b = 1 << i;
    const t = St.noise === 'dep' ? 'XYZ'[Math.floor(Math.random() * 3)] : St.noise;
    St.err = { x: t !== 'Z' ? b : 0, z: t !== 'X' ? b : 0 }; St.corr = null;
    render(); say(describe());
  }
  ui.querySelectorAll('[data-cs] button').forEach(b => b.addEventListener('click', () => { St.key = b.dataset.v; St.err = { x: 0, z: 0 }; St.corr = null; render(); say(describe()); }));
  ui.querySelectorAll('[data-et] button').forEach(b => b.addEventListener('click', () => { St.et = b.dataset.v; render(); }));
  ui.querySelectorAll('[data-ns] button').forEach(b => b.addEventListener('click', () => { St.noise = b.dataset.v; render(); }));
  $('[data-p] input').addEventListener('input', e => { St.p = 10 ** Number(e.target.value); render(); });
  $('[data-go]').addEventListener('click', correct);
  $('[data-rand]').addEventListener('click', random);
  $('[data-clear]').addEventListener('click', () => { St.err = { x: 0, z: 0 }; St.corr = null; render(); say(describe()); });
  render();
  say(describe());
}

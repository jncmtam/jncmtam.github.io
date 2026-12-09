// Approximating a one-qubit gate with H, T and T†. Two methods: try every sequence up to a length
// (brute force), and the Solovay-Kitaev recursion built on top of that search. Gates are kept as unit
// quaternions: U = w I - i (x X + y Y + z Z), which ignores the global phase. The error is the angle of
// the leftover turn between the target and the approximation.
import { el } from './sphere.js';

const D = Math.PI / 180;
const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const c8 = Math.cos(Math.PI / 8), s8 = Math.sin(Math.PI / 8), r2 = Math.SQRT1_2;
const G = { H: [0, r2, 0, r2], T: [c8, 0, 0, s8], t: [c8, 0, 0, -s8] };
const INV = { H: 'H', T: 't', t: 'T' };
const NAME = { H: 'H', T: 'T', t: 'T†' };
const LMAX = 20, LEVELS = 4;

const mul = (a, b) => [
  a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
  a[0] * b[1] + b[0] * a[1] + a[2] * b[3] - a[3] * b[2],
  a[0] * b[2] + b[0] * a[2] + a[3] * b[1] - a[1] * b[3],
  a[0] * b[3] + b[0] * a[3] + a[1] * b[2] - a[2] * b[1]];
const conj = a => [a[0], -a[1], -a[2], -a[3]];
const dist = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3])));
const key = q => { let s = 1; for (const v of q) if (Math.abs(v) > 1e-9) { s = v > 0 ? 1 : -1; break; } return q.map(v => Math.round(v * s * 1e7)).join(','); };
const rot = (th, n) => [Math.cos(th / 2), ...n.map(v => v * Math.sin(th / 2))];
const evalWord = w => w.reduce((acc, g) => mul(G[g], acc), [1, 0, 0, 0]);
const invWord = w => w.slice().reverse().map(g => INV[g]);
function axisAngle(q) {
  let [w, x, y, z] = q;
  if (w < 0) { w = -w; x = -x; y = -y; z = -z; }
  const s = Math.hypot(x, y, z);
  return [2 * Math.atan2(s, w), s > 1e-15 ? [x / s, y / s, z / s] : [0, 0, 1]];
}

// every distinct gate (up to phase) reachable with at most LMAX letters, shortest word first
function buildNet() {
  const q = [[1, 0, 0, 0]], par = [-1], g = [''], len = [0], seen = new Set([key(q[0])]);
  let a = 0, b = 1;
  for (let L = 1; L <= LMAX; L++) {
    for (let i = a; i < b; i++) for (const k of ['H', 'T', 't']) {
      const n = mul(G[k], q[i]), s = key(n);
      if (!seen.has(s)) { seen.add(s); q.push(n); par.push(i); g.push(k); len.push(L); }
    }
    a = b; b = q.length;
  }
  return { q, par, g, len };
}

export default function mount(root) {
  const net = buildNet();
  const wordOf = i => { const w = []; while (i > 0) { w.push(net.g[i]); i = net.par[i]; } return w.reverse(); };
  const countUpTo = L => { let n = 0; while (n < net.len.length && net.len[n] <= L) n++; return n; };

  function nearest(U, L = LMAX) {
    const n = countUpTo(L);
    let bi = 0, bd = 9;
    for (let i = 0; i < n; i++) { const d = dist(U, net.q[i]); if (d < bd) { bd = d; bi = i; } }
    return bi;
  }
  // split a turn by angle th into V W V† W†, a "balanced group commutator" of two turns by phi
  function commutator(Dq) {
    const [th, n] = axisAngle(Dq);
    const st = Math.sin(th / 2), u = Math.sqrt((1 - Math.sqrt(Math.max(0, 1 - st * st))) / 2);
    const phi = 2 * Math.asin(Math.sqrt(u));
    const V = rot(phi, [1, 0, 0]), W = rot(phi, [0, 1, 0]);
    const [, m] = axisAngle(mul(mul(mul(V, W), conj(V)), conj(W)));
    const ax = [m[1] * n[2] - m[2] * n[1], m[2] * n[0] - m[0] * n[2], m[0] * n[1] - m[1] * n[0]];
    const sn = Math.hypot(...ax), cs = m[0] * n[0] + m[1] * n[1] + m[2] * n[2];
    const Sq = sn < 1e-12 ? (cs > 0 ? [1, 0, 0, 0] : rot(Math.PI, Math.abs(m[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])) : rot(Math.atan2(sn, cs), ax.map(v => v / sn));
    return [mul(mul(Sq, V), conj(Sq)), mul(mul(Sq, W), conj(Sq))];
  }
  function sk(U, n) {
    if (n === 0) return wordOf(nearest(U));
    const u = sk(U, n - 1);
    const [V, W] = commutator(mul(U, conj(evalWord(u))));
    const v = sk(V, n - 1), w = sk(W, n - 1);
    return [...u, ...invWord(w), ...invWord(v), ...w, ...v]; // circuit order: u first, then W†, V†, W, V
  }

  const S = { theta: 20, rand: null, L: 12, level: 2, brute: [], levels: [] };

  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Building a turn from H and T</span><span>gates H, T, T†</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:10px 12px 12px;display:grid;gap:10px;align-content:start">
        <div data-svg></div>
        <div class="wg-read" style="grid-template-columns:repeat(3,minmax(0,1fr))">
          <div class="wg-det"><h4>Search ≤ <span data-lv></span> gates</h4><div class="p" data-be></div><div class="cnt" data-bc></div></div>
          <div class="wg-det"><h4>S–K level <span data-kv></span></h4><div class="p" data-ke></div><div class="cnt" data-kc></div></div>
          <div class="wg-det"><h4>Gates searched</h4><div class="p" data-nn></div><div class="cnt">distinct</div></div>
        </div>
        <div class="wg-state" data-word style="font:400 13px/1.6 var(--mono);white-space:normal;overflow:visible;word-break:break-word"></div>
      </div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Target gate</span>
          <div class="wg-seg" role="group" aria-label="Target gate" data-tg>
            <button type="button" data-v="rz">Rz(θ)</button>
            <button type="button" data-v="rand">Random turn</button>
          </div></div>
        <div class="wg-ctrl" data-th><label>Angle θ <output></output></label>
          <input type="range" min="-180" max="180" step="1" value="20" aria-label="Target angle theta in degrees"></div>
        <div class="wg-row" data-new style="display:none"><button type="button" class="wg-btn" data-reroll>New random turn</button></div>
        <div class="wg-ctrl" data-ln><label>Search: longest sequence <output></output></label>
          <input type="range" min="0" max="${LMAX}" step="1" value="12" aria-label="Longest sequence searched"></div>
        <div class="wg-ctrl"><span class="wg-lab">Solovay–Kitaev level</span>
          <div class="wg-seg" role="group" aria-label="Solovay-Kitaev level" data-lvl>${Array.from({ length: LEVELS + 1 }, (_, k) => `<button type="button" data-k="${k}" style="min-width:38px;font-family:var(--mono)">${k}</button>`).join('')}</div></div>
        <p class="wg-note">Error is the leftover turn: the angle of the turn that would take the approximation to the target. Every Bloch vector lands within that angle of where the target would put it.</p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };

  const target = () => S.rand || rot(S.theta * D, [0, 0, 1]);
  const fmtErr = rad => {
    const d = rad / D;
    if (d < 1e-7) return 'exact';
    if (d >= 1) return `${d.toFixed(2)}°`;
    if (d >= 0.01) return `${d.toFixed(3)}°`;
    const e = Math.floor(Math.log10(d)), m = d / 10 ** e;
    return `${m.toFixed(1)} × 10<sup>${String(e).replace('-', '−')}</sup>°`;
  };
  const fmtWord = w => {
    if (!w.length) return 'no gates (the identity)';
    const runs = [];
    for (const g of w) { const last = runs[runs.length - 1]; if (last && last.g === g && g !== 'H') last.n++; else runs.push({ g, n: 1 }); }
    const parts = runs.map(r => `${NAME[r.g]}${r.n > 1 ? `<sup>${r.n}</sup>` : ''}`);
    return parts.length > 40 ? `${parts.slice(0, 40).join(' ')} <span style="color:var(--wg-mute)">… and ${(w.length - runs.slice(0, 40).reduce((s, r) => s + r.n, 0)).toLocaleString('en')} more gates</span>` : parts.join(' ');
  };

  function compute() {
    const U = target();
    // best error at each length of the brute-force search
    S.brute = [];
    let bd = 9, bi = 0, i = 0;
    for (let L = 0; L <= LMAX; L++) {
      for (; i < net.len.length && net.len[i] <= L; i++) { const d = dist(U, net.q[i]); if (d < bd - 1e-12) { bd = d; bi = i; } }
      S.brute.push({ L, len: net.len[bi], err: bd, i: bi });
    }
    S.levels = [];
    for (let k = 0; k <= LEVELS; k++) { const w = sk(U, k); S.levels.push({ k, w, len: w.length, err: dist(U, evalWord(w)) }); }
  }

  // ---------- chart: error against number of gates, both on log scales ----------
  const W = 560, H = 300, X0 = 92, X1 = 540, Y0 = 18, Y1 = 248;
  const XMIN = 0, XMAX = 5, YMIN = -4, YMAX = 2.4; // log10 of gates, log10 of degrees
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }, $('[data-svg]'));
  const sx = n => X0 + ((Math.log10(Math.max(1, n)) - XMIN) / (XMAX - XMIN)) * (X1 - X0);
  const sy = rad => { const d = Math.max(rad / D, 10 ** YMIN); return Y0 + ((YMAX - Math.log10(d)) / (YMAX - YMIN)) * (Y1 - Y0); };
  const txt = (x, y, s, a = {}) => { const t = el('text', { x, y, fill: C.dim, 'font-size': 13, 'font-family': 'JetBrains Mono, ui-monospace, monospace', ...a }, svg); t.textContent = s; return t; };

  function draw() {
    svg.replaceChildren();
    for (let e = YMIN; e <= 2; e++) {
      const y = sy(10 ** e * D);
      el('line', { x1: X0, y1: y, x2: X1, y2: y, stroke: C.faint, 'stroke-width': 1 }, svg);
      if (e % 2 === 0) txt(X0 - 8, y + 4, `${e >= 0 ? 10 ** e : (10 ** e).toFixed(-e)}°`, { 'text-anchor': 'end' });
    }
    for (let e = XMIN; e <= XMAX; e++) {
      const x = sx(10 ** e);
      el('line', { x1: x, y1: Y0, x2: x, y2: Y1, stroke: C.faint, 'stroke-width': 1 }, svg);
      txt(x, Y1 + 20, ['1', '10', '100', '1k', '10k', '100k'][e], { 'text-anchor': 'middle' });
    }
    txt((X0 + X1) / 2, H - 6, 'number of gates', { 'text-anchor': 'middle', class: 'minor' });
    txt(14, Y0 + 4, 'error', { class: 'minor' });
    // brute force: a staircase over lengths 1..LMAX
    const pts = S.brute.filter(b => b.L >= 1).map(b => [sx(b.L), sy(b.err)]);
    el('path', { d: pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(''), fill: 'none', stroke: C.mute, 'stroke-width': 2 }, svg);
    S.brute.filter(b => b.L >= 1).forEach(b => el('circle', { cx: sx(b.L), cy: sy(b.err), r: b.L === S.L ? 6 : 2.6, fill: b.L === S.L ? C.ink : C.mute }, svg));
    // Solovay-Kitaev levels
    const lv = S.levels.map(l => [sx(l.len), sy(l.err)]);
    el('path', { d: lv.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(''), fill: 'none', stroke: C.acc, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, svg);
    S.levels.forEach(l => {
      const on = l.k === S.level;
      el('circle', { cx: sx(l.len), cy: sy(l.err), r: on ? 9 : 6, fill: on ? C.acc : '#161615', stroke: C.acc, 'stroke-width': 2 }, svg);
      txt(sx(l.len), sy(l.err) + 4.5, String(l.k), { 'text-anchor': 'middle', fill: on ? '#101010' : C.acc, 'font-size': 12, class: 'boxed' });
    });
    txt(X1 - 4, Y0 + 16, 'search every sequence', { 'text-anchor': 'end', fill: C.mute, class: 'minor' });
    txt(X1 - 4, Y0 + 34, 'Solovay–Kitaev levels', { 'text-anchor': 'end', fill: C.acc, class: 'minor' });
    const b = S.brute[S.L], l = S.levels[S.level];
    svg.setAttribute('aria-label', `Error against number of gates. Searching every sequence up to ${S.L} gates leaves an error of ${(b.err / D).toPrecision(3)} degrees. Solovay-Kitaev level ${S.level} uses ${l.len} gates and leaves ${(l.err / D).toPrecision(3)} degrees.`);
  }

  function render() {
    ui.querySelectorAll('[data-tg] button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.v === 'rand') === !!S.rand));
    $('[data-th]').style.display = S.rand ? 'none' : '';
    $('[data-new]').style.display = S.rand ? '' : 'none';
    $('[data-th] output').textContent = `${S.theta}°`;
    $('[data-ln] output').textContent = `${S.L} gates`;
    ui.querySelectorAll('[data-lvl] button').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.k) === S.level));
    const b = S.brute[S.L], l = S.levels[S.level];
    $('[data-lv]').textContent = S.L;
    $('[data-be]').innerHTML = fmtErr(b.err);
    $('[data-bc]').textContent = `best uses ${b.len} gate${b.len === 1 ? '' : 's'}`;
    $('[data-kv]').textContent = S.level;
    $('[data-ke]').innerHTML = fmtErr(l.err);
    $('[data-kc]').textContent = `${l.len.toLocaleString('en')} gate${l.len === 1 ? '' : 's'}`;
    $('[data-nn]').textContent = countUpTo(S.L).toLocaleString('en');
    $('[data-word]').innerHTML = `<span style="color:var(--wg-mute)">Level ${S.level}, in circuit order:</span> ${fmtWord(l.w)}`;
    draw();
  }

  function note() {
    const l = S.levels, b = S.brute;
    if (b[LMAX].err < 1e-7) return `This target is exactly reachable: ${fmtWord(wordOf(b[LMAX].i))} equals it up to a global phase. Rz(45°) is T and Rz(90°) is S = T². Try an angle such as 10°, which no finite sequence hits exactly.`;
    return `Searching all ${countUpTo(LMAX).toLocaleString('en')} sequences up to ${LMAX} gates gets within ${fmtErr(b[LMAX].err)}. Solovay–Kitaev level 4 gets within ${fmtErr(l[LEVELS].err)} with ${l[LEVELS].len.toLocaleString('en')} gates: each level multiplies the length by about 5 and, roughly, raises the error to the power 3/2.`;
  }

  let queued = false;
  const update = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; compute(); render(); say(note()); }); };
  $('[data-th] input').addEventListener('input', e => { S.theta = Number(e.target.value); update(); });
  $('[data-ln] input').addEventListener('input', e => { S.L = Number(e.target.value); render(); });
  ui.querySelectorAll('[data-lvl] button').forEach(b => b.addEventListener('click', () => { S.level = Number(b.dataset.k); render(); }));
  const randomTurn = () => { const g = () => { const u = 1 - Math.random(), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }; const q = [g(), g(), g(), g()], s = Math.hypot(...q); return q.map(x => x / s); };
  ui.querySelectorAll('[data-tg] button').forEach(b => b.addEventListener('click', () => { S.rand = b.dataset.v === 'rand' ? randomTurn() : null; update(); }));
  $('[data-reroll]').addEventListener('click', () => { S.rand = randomTurn(); update(); });

  compute(); render();
  say(`The target is Rz(20°). Slide the search length from 0 to ${LMAX}: the error falls slowly, and the number of sequences to check grows quickly. Then step through the Solovay–Kitaev levels. Try θ = 45° and θ = 90°.`);
}

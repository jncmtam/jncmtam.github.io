// Six pictures for the practice part of the course (data-mode):
//   route  – a five-qubit circuit routed onto a line, a ring or an all-to-all device: SWAPs inserted greedily,
//            two-qubit gate count, and the chance that no two-qubit gate fails, (1 − ε)^G
//   zne    – zero-noise extrapolation: an expectation value that decays as e^(−kλ) with the noise scale λ,
//            measured with shot noise at λ = 1, 3, 5 (and 7), then extrapolated to λ = 0 by a linear,
//            quadratic (Richardson) or exponential fit; repeats show the spread each fit pays for
//   vqe    – a one-parameter variational loop: E(θ) = −cos θ − 2 sin θ, gradients by the parameter-shift rule
//            from noisy energy estimates, steps of gradient descent
//   stats  – twenty repeated estimates of a correlation from N shots each, with ±1 standard-error bars,
//            against the true value: how often the bars cover it
//   sim    – memory for state vectors (16·2^n bytes), density matrices (16·4^n), matrix product states
//            (16·2·n·χ²) and stabilizer tableaux (about n²/2 bytes)
//   budget – a crude error budget: signal left F = (1 − ε)^G (1 − r)^n, shots for precision δ after rescaling
//            by F, N ≈ 1/(F δ)², against a shot budget
import { el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A', bad: '#FF6B6B' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const fx = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace('-', '−');
const sup = n => String(n).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const sci = x => { if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x)) + 1e-9); if (e >= -2 && e <= 5) return x >= 100 ? Math.round(x).toLocaleString('en-US') : x.toPrecision(3); return `${(x / 10 ** e).toFixed(1)}×10${sup(e)}`; };
const M = s => `<span style="text-transform:none">${s}</span>`;
const bytes = b => { const U = [['EiB', 2 ** 60], ['PiB', 2 ** 50], ['TiB', 2 ** 40], ['GiB', 2 ** 30], ['MiB', 2 ** 20], ['KiB', 2 ** 10]]; for (const [u, s] of U) if (b >= s) return `${sci(b / s)} ${u}`; return `${Math.round(b)} B`; };
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const gauss = r => { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };

// ---------- routing ----------
export const DEVICES = {
  line: { pos: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], edges: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  ring: { pos: [[0, 0], [1, -0.7], [2, 0], [1.6, 1], [0.4, 1]], edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]] },
  full: { pos: [[0, 0], [1, -0.7], [2, 0], [1.6, 1], [0.4, 1]], edges: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]] },
};
export const CIRCUITS = { star: [[0, 1], [0, 2], [0, 3], [0, 4]], chain: [[0, 1], [1, 2], [2, 3], [3, 4]] };
function dists(dev) {
  const n = dev.pos.length, D = [...Array(n)].map((_, i) => [...Array(n)].map((_, j) => (i === j ? 0 : Infinity)));
  dev.edges.forEach(([a, b]) => { D[a][b] = D[b][a] = 1; });
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (D[i][k] + D[k][j] < D[i][j]) D[i][j] = D[i][k] + D[k][j];
  return D;
}
/** greedy routing with lookahead. Gates whose qubits are neighbours run at once (for the star, whose CNOTs share
 *  a control and commute, in any order; for the chain, in the written order). Otherwise the router tries every
 *  SWAP and keeps the one that brings the nearest waiting gate closest, breaking ties by the total distance left. */
export function route(devName, circName, layout) {
  const dev = DEVICES[devName], D = dists(dev), commute = circName === 'star';
  let where = layout.slice(), left = CIRCUITS[circName].slice(); const swaps = [];
  const near = (w, list) => Math.min(...list.map(([x, y]) => D[w[x]][w[y]]));
  while (left.length) {
    const front = commute ? left : [left[0]];
    const ready = front.filter(([x, y]) => D[where[x]][where[y]] === 1);
    if (ready.length) { left = left.filter(gt => !ready.includes(gt)); continue; }
    let best = null;
    for (const [u, v] of dev.edges) {
      const w = where.map(p => (p === u ? v : p === v ? u : p));
      const cost = 100 * near(w, front) + left.reduce((t, [x, y]) => t + D[w[x]][w[y]], 0);
      if (near(w, front) < near(where, front) && (!best || cost < best.cost)) best = { cost, w, sw: [u, v] };
    }
    where = best.w; swaps.push(best.sw);
  }
  return { swaps, final: where, g2: CIRCUITS[circName].length + 3 * swaps.length };
}

// ---------- extrapolation ----------
export function polyfit(xs, ys, deg) {
  const m = deg + 1, A = [...Array(m)].map(() => new Array(m + 1).fill(0));
  xs.forEach((x, i) => { for (let r = 0; r < m; r++) { for (let c = 0; c < m; c++) A[r][c] += x ** (r + c); A[r][m] += ys[i] * x ** r; } });
  for (let c = 0; c < m; c++) { let p = c; for (let r = c + 1; r < m; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; for (let r = 0; r < m; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= m; k++) A[r][k] -= f * A[c][k]; } }
  return A.map((row, i) => row[m] / row[i]); // coefficients c0 + c1 x + ...
}
export const evalPoly = (c, x) => c.reduce((s, v, i) => s + v * x ** i, 0);
export function extrapolate(fit, xs, ys) {
  if (fit === 'exp') { const c = polyfit(xs, ys.map(y => Math.log(Math.max(y, 1e-6))), 1); return { at: x => Math.exp(evalPoly(c, x)), zero: Math.exp(c[0]) }; }
  const c = polyfit(xs, ys, fit === 'lin' ? 1 : 2); return { at: x => evalPoly(c, x), zero: c[0] };
}

// ---------- variational loop ----------
export const E_vqe = t => -Math.cos(t) - 2 * Math.sin(t);
export const E_MIN = -Math.sqrt(5);

// ---------- simulation memory ----------
export const MEM = { sv: n => 16 * 2 ** n, dm: n => 16 * 4 ** n, mps: (n, chi) => 16 * 2 * n * chi * chi, stab: n => n * n / 2 };

const slider = (key, label, min, max, step, aria) => `<div class="wg-ctrl"><label><span>${label}</span> <output data-o="${key}"></output></label><input type="range" min="${min}" max="${max}" step="${step}" data-r="${key}" aria-label="${aria}"></div>`;
const seg = (key, label, opts) => `<div class="wg-ctrl"><span class="wg-lab">${label}</span><div class="wg-seg" data-seg="${key}">${opts.map(([v, t]) => `<button type="button" data-v="${v}">${t}</button>`).join('')}</div></div>`;
const btns = list => `<div class="wg-row">${list.map(([k, t, p]) => `<button type="button" class="wg-btn${p ? ' primary' : ''}" data-b="${k}">${t}</button>`).join('')}</div>`;

export default function mount(root) {
  const mode = root.dataset.mode || 'route';
  const St = { dev: 'line', circ: 'star', lay: 'trivial', le2: -2.3, k: 0.04, lS: 4, fit: 'exp', seven: 'no', theta: 0.3, lr: 0.3, lShots: 2.5, V: 0.9, lN: 3, n: 30, lchi: 4, lG: 2.5, le: -2.5, nq: 20, ro: 0.01, ld: -2, lB: 6, seed: 1 };
  const TITLES = { route: 'Routing onto hardware', zne: 'Zero-noise extrapolation', vqe: 'A variational loop', stats: 'Error bars from shots', sim: 'Memory for simulation', budget: 'Will it run?' };
  const CTRL = {
    route: seg('circ', 'Circuit', [['star', 'Star'], ['chain', 'Chain']])
      + seg('dev', 'Device', [['line', 'Line'], ['ring', 'Ring'], ['full', 'All-to-all']])
      + seg('lay', 'Starting layout', [['trivial', 'In order'], ['middle', 'q0 in the middle']])
      + slider('le2', 'Two-qubit error', -3, -1.7, 0.05, 'Error rate of each two-qubit gate, logarithmic'),
    zne: slider('k', 'Noise per unit scale', 0.01, 0.15, 0.005, 'Decay rate of the signal per unit of noise scale')
      + slider('lS', 'Shots per point', 2.5, 5, 0.1, 'Shots at each noise scale, logarithmic')
      + seg('fit', 'Fit', [['lin', 'Linear'], ['rich', 'Richardson'], ['exp', 'Exponential']])
      + seg('seven', 'Add scale 7', [['no', 'No'], ['yes', 'Yes']])
      + btns([['again', 'Measure again', true]]),
    vqe: slider('lr', 'Learning rate', 0.05, 1.2, 0.05, 'Step size of gradient descent')
      + slider('lShots', 'Shots per energy', 1.5, 5, 0.1, 'Shots used for each energy estimate, logarithmic')
      + btns([['step', 'One step', true], ['run', '20 steps'], ['reset', 'Reset']]),
    stats: slider('V', `True correlation ${M('E')}`, 0, 1, 0.01, 'True value of the correlation')
      + slider('lN', `Shots per run ${M('N')}`, 1.7, 5, 0.1, 'Shots in each run, logarithmic')
      + btns([['again', 'Twenty new runs', true]]),
    sim: slider('n', `Qubits ${M('n')}`, 10, 100, 1, 'Number of qubits')
      + slider('lchi', `Bond dimension ${M('χ')}`, 1, 12, 1, 'Bond dimension of the matrix product state, as a power of two'),
    budget: slider('lG', `Two-qubit gates ${M('G')}`, 1, 4, 0.05, 'Number of two-qubit gates, logarithmic')
      + slider('le', `Two-qubit error ${M('ε')}`, -4, -1.7, 0.05, 'Error per two-qubit gate, logarithmic')
      + slider('nq', `Qubits measured ${M('n')}`, 2, 100, 1, 'Number of qubits measured')
      + slider('ld', `Target precision ${M('δ')}`, -3, -1, 0.05, 'Wanted standard error of the result, logarithmic')
      + slider('lB', 'Shot budget', 4, 8, 0.5, 'Shots available, logarithmic'),
  };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · ${TITLES[mode]}</span><span data-hd style="text-transform:none"></span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px"></div>
      <div class="wg-side">
        ${CTRL[mode]}
        <div class="wg-read">
          <div class="wg-det"><h4 data-h1></h4><div class="p" data-v1></div><div class="cnt" data-c1></div></div>
          <div class="wg-det"><h4 data-h2></h4><div class="p" data-v2></div><div class="cnt" data-c2></div></div>
        </div>
        <p class="wg-note" data-note></p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const set = (k, v) => { const o = ui.querySelector(`[data-o="${k}"]`); if (o) o.textContent = v; };
  const read = (a, b, note = '') => { $('[data-h1]').innerHTML = a[0]; $('[data-v1]').textContent = a[1]; $('[data-c1]').innerHTML = a[2]; $('[data-h2]').innerHTML = b[0]; $('[data-v2]').textContent = b[1]; $('[data-c2]').innerHTML = b[2]; $('[data-note]').innerHTML = note; };
  const say = m => { $('.wg-foot').textContent = m; };
  ui.querySelectorAll('[data-r]').forEach(inp => { inp.value = St[inp.dataset.r]; });
  const press = key => ui.querySelectorAll(`[data-seg="${key}"] button`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === St[key]));

  const VH = { route: 300, zne: 330, vqe: 330, stats: 330, sim: 340, budget: 330 }[mode];
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 420 ${VH}`); svg.setAttribute('role', 'img'); svg.style.width = '100%'; svg.style.height = 'auto';
  $('.wg-stage').appendChild(svg);
  const g = el('g', {}, svg);
  const txt = (x, y, s, fill, extra = {}) => { const n = el('text', { x, y, fill, 'font-size': 13, ...extra }, g); n.textContent = s; return n; };
  const line = (x1, y1, x2, y2, style) => el('line', { x1, y1, x2, y2, ...style }, g);
  const poly = (pts, style) => el('path', { d: pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(''), fill: 'none', ...style }, g);
  const dot = (x, y, fill, r = 6) => el('circle', { cx: x, cy: y, r, fill, stroke: '#131314', 'stroke-width': 2 }, g);
  function frame(B, ylab, yticks, xticks, xlab) {
    el('rect', { x: B.x0, y: B.y0, width: B.x1 - B.x0, height: B.y1 - B.y0, fill: 'none', stroke: C.faint }, g);
    yticks.forEach(([y, s]) => { txt(B.x0 - 6, y + 4, s, C.dim, { 'text-anchor': 'end', 'font-size': 11 }); line(B.x0, y, B.x1, y, { stroke: C.faint, 'stroke-dasharray': '2 4' }); });
    xticks.forEach(([x, s, a]) => txt(x, B.y1 + 15, s, C.dim, { 'text-anchor': a || 'middle', 'font-size': 11 }));
    txt(B.x0, B.y0 - 10, ylab, C.mute, { 'font-size': 12 });
    if (xlab) txt((B.x0 + B.x1) / 2, B.y1 + 32, xlab, C.mute, { 'text-anchor': 'middle', 'font-size': 12, class: 'minor' });
  }

  // ----- route -----
  function renderRoute() {
    press('circ'); press('dev'); press('lay');
    const eps = 10 ** St.le2; set('le2', `${fx(100 * eps, 2)}%`);
    const layout = St.lay === 'trivial' ? [0, 1, 2, 3, 4] : [2, 0, 1, 3, 4];
    const R = route(St.dev, St.circ, layout), dev = DEVICES[St.dev];
    const P = ([x, y]) => [60 + x * 75, 120 + y * 80];
    const used = {}; R.swaps.forEach(([a, b]) => { const k = [a, b].sort().join('-'); used[k] = (used[k] || 0) + 1; });
    txt(20, 26, 'Physical qubits and couplers', C.mute, { 'font-size': 12 });
    dev.edges.forEach(([a, b]) => { const [x1, y1] = P(dev.pos[a]), [x2, y2] = P(dev.pos[b]), k = [a, b].sort().join('-'); line(x1, y1, x2, y2, { stroke: used[k] ? C.bad : C.rule, 'stroke-width': used[k] ? 3 : 1.5 }); if (used[k]) txt((x1 + x2) / 2, (y1 + y2) / 2 - 8, `${used[k]}×`, C.bad, { 'text-anchor': 'middle', 'font-size': 12 }); });
    dev.pos.forEach((p, i) => { const [x, y] = P(p), l = layout.indexOf(i); el('circle', { cx: x, cy: y, r: 17, fill: '#1c1c1b', stroke: l === 0 ? C.acc : C.mute, 'stroke-width': l === 0 ? 2.5 : 1.2 }, g); txt(x, y + 5, `q${l}`, l === 0 ? C.acc : C.ink, { 'text-anchor': 'middle', 'font-size': 14 }); txt(x, y + 34, `p${i}`, C.dim, { 'text-anchor': 'middle', 'font-size': 11, class: 'minor' }); });
    const ops = CIRCUITS[St.circ].map(([a, b]) => `CX q${a}→q${b}`).join('  ');
    txt(20, 250, 'Circuit:', C.mute, { 'font-size': 12 });
    txt(20, 270, ops, C.ink, { 'font-size': 12, class: 'minor' });
    txt(20, 290, R.swaps.length ? `${R.swaps.length} SWAP${R.swaps.length > 1 ? 's' : ''} inserted (red couplers)` : 'no SWAPs needed', R.swaps.length ? C.bad : C.acc, { 'font-size': 12 });
    const esp = (1 - eps) ** R.g2, ideal = (1 - eps) ** CIRCUITS[St.circ].length;
    $('[data-hd]').textContent = `${CIRCUITS[St.circ].length} CNOTs written`;
    read(['Two-qubit gates', String(R.g2), `${CIRCUITS[St.circ].length} written + 3 per SWAP`],
      ['No two-qubit gate fails', fx(esp, 3), `${fx(ideal, 3)} with no routing`],
      (St.circ === 'star' ? 'The four CNOTs share their control, so they commute and may run in any order. ' : 'Each CNOT shares a qubit with the next, so the order is fixed. ') + `Logical ${M('q')}0 starts on physical ${M('p')}${layout[0]}.`);
    say(St.dev === 'full' ? 'With every pair coupled, as in many trapped-ion machines, no routing is needed.'
      : St.circ === 'chain' && St.lay === 'trivial' ? 'A chain of neighbouring CNOTs matches a line exactly: the cheapest fix is often a different circuit.'
        : R.swaps.length ? 'Each SWAP costs three two-qubit gates. Try the other layout, the ring, or the chain circuit.' : 'This layout needs no SWAPs.');
  }

  // ----- zne -----
  let Z = null;
  function renderZNE() {
    press('fit'); press('seven');
    const S = Math.round(10 ** St.lS), k = St.k, xs = St.seven === 'yes' ? [1, 3, 5, 7] : [1, 3, 5];
    set('k', fx(k, 3)); set('lS', S.toLocaleString('en-US'));
    const key = `${k}|${S}|${xs.length}|${St.seed}`;
    if (!Z || Z.key !== key) {
      const r = rng(St.seed * 977 + 13), meas = () => xs.map(x => { const v = Math.exp(-k * x); return v + gauss(r) * Math.sqrt(Math.max(1 - v * v, 1e-9) / S); });
      const ys = meas(), reps = [...Array(200)].map(meas);
      Z = { key, ys, reps };
    }
    const fit = extrapolate(St.fit, xs, Z.ys), est = fit.zero;
    const zs = Z.reps.map(y => extrapolate(St.fit, xs, y).zero), mean = zs.reduce((a, b) => a + b, 0) / zs.length, sd = Math.sqrt(zs.reduce((a, b) => a + (b - mean) ** 2, 0) / zs.length);
    const se1 = Math.sqrt((1 - Math.exp(-2 * k)) / S);
    const B = { x0: 56, x1: 405, y0: 34, y1: 280 }, xm = 8, sx = x => B.x0 + x / xm * (B.x1 - B.x0);
    const lo = Math.max(0, Math.floor((Math.min(Math.exp(-k * xm), ...Z.ys) - 0.04) * 10) / 10), hi = 1.06;
    const sy = v => B.y1 - (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * (B.y1 - B.y0), step = hi - lo > 0.6 ? 0.2 : 0.1;
    const yt = []; for (let v = Math.ceil(lo / step - 1e-9) * step; v <= 1 + 1e-9; v += step) yt.push([sy(v), fx(v, 1)]);
    frame(B, 'Measured expectation value', yt, [0, 1, 3, 5, 7].map(x => [sx(x), String(x)]), 'Noise scale λ');
    poly([...Array(81).keys()].map(i => [sx(i / 10), sy(Math.exp(-k * i / 10))]), { stroke: C.dim, 'stroke-dasharray': '3 4' });
    poly([...Array(81).keys()].map(i => [sx(i / 10), sy(fit.at(i / 10))]).filter(([, y]) => y >= B.y0 - 2 && y <= B.y1 + 2), { stroke: C.acc, 'stroke-width': 2 });
    xs.forEach((x, i) => { const e = Math.sqrt(Math.max(1 - Math.exp(-2 * k * x), 1e-9) / S); line(sx(x), sy(Z.ys[i] - e), sx(x), sy(Z.ys[i] + e), { stroke: C.ink, 'stroke-width': 1.5 }); dot(sx(x), sy(Z.ys[i]), C.ink, 4.5); });
    dot(sx(0), sy(1), C.dim, 4); dot(sx(0), sy(est), C.acc);
    txt(sx(0) + 10, sy(1) - 8, 'true value', C.dim, { 'font-size': 11, class: 'minor' });
    $('[data-hd]').textContent = `λ = ${xs.join(', ')}`;
    read([`Extrapolated to ${M('λ')} = 0`, fx(est, 3), `bias ${fx(mean - 1, 3)}, spread ±${fx(sd, 3)}`],
      [`Unmitigated, ${M('λ')} = 1`, fx(Z.ys[0], 3), `error ${fx(Z.ys[0] - 1, 3)}, spread ±${fx(se1, 3)}`],
      `The true signal is ${M('e')}<sup>−${M('kλ')}</sup> (dashed). Bias and spread come from 200 repeats of the whole experiment.`);
    say(St.fit === 'lin' && k > 0.06 ? 'A straight line cannot follow a curved decay: the linear fit stays biased however many shots you take.'
      : sd > 1.5 * se1 ? 'The extrapolation removes most of the bias but enlarges the statistical spread. More shots per point keep it in check.'
        : 'Compare the fits: each trades bias against spread differently.');
  }

  // ----- vqe -----
  const V = { theta: 0.3, path: [0.3], evals: 0 };
  let vr = rng(5);
  function vstep() {
    const shots = Math.round(10 ** St.lShots), sd = Math.sqrt(5) / Math.sqrt(shots);
    const ep = E_vqe(V.theta + Math.PI / 2) + sd * gauss(vr), em = E_vqe(V.theta - Math.PI / 2) + sd * gauss(vr);
    V.theta -= St.lr * 0.5 * (ep - em); V.evals += 2; V.path.push(V.theta);
  }
  function renderVQE() {
    const shots = Math.round(10 ** St.lShots);
    set('lr', fx(St.lr, 2)); set('lShots', shots.toLocaleString('en-US'));
    const B = { x0: 56, x1: 405, y0: 34, y1: 280 }, T = 2 * Math.PI, wrap = t => ((t % T) + T) % T;
    const sx = t => B.x0 + wrap(t) / T * (B.x1 - B.x0), sy = e => B.y1 - (e + 2.5) / 5 * (B.y1 - B.y0);
    frame(B, 'Energy E(θ)', [[sy(2), '2'], [sy(0), '0'], [sy(-2), '−2']], [[sx(0), '0', 'start'], [B.x0 + (B.x1 - B.x0) / 2, 'π'], [B.x1, '2π', 'end']], 'Parameter θ');
    poly([...Array(121).keys()].map(i => [B.x0 + i / 120 * (B.x1 - B.x0), sy(E_vqe(i / 120 * T))]), { stroke: C.ink, 'stroke-width': 1.6 });
    line(B.x0, sy(E_MIN), B.x1, sy(E_MIN), { stroke: C.acc, 'stroke-dasharray': '4 4', opacity: 0.7 });
    txt(B.x1 - 4, sy(E_MIN) + 16, 'minimum −√5', C.acc, { 'text-anchor': 'end', 'font-size': 11, class: 'minor' });
    V.path.slice(-30).forEach((t, i, a) => { if (i) line(sx(a[i - 1]), sy(E_vqe(a[i - 1])), sx(t), sy(E_vqe(t)), { stroke: C.acc, opacity: 0.35 }); });
    V.path.slice(-30).forEach((t, i, a) => dot(sx(t), sy(E_vqe(t)), i === a.length - 1 ? C.acc : C.dim, i === a.length - 1 ? 6 : 3));
    const err = E_vqe(V.theta) - E_MIN;
    $('[data-hd]').textContent = `step ${V.path.length - 1}`;
    read(['Energy above minimum', fx(err, 4), `θ = ${fx(wrap(V.theta), 3)}`],
      ['Energy estimates used', V.evals.toLocaleString('en-US'), `${(V.evals * shots).toLocaleString('en-US')} shots in all`],
      `Each step estimates ${M('E')}(${M('θ')} ± π/2) with shot noise and moves by −(learning rate) × gradient. The parameter-shift rule gives the exact gradient when the estimates are exact.`);
    say(St.lr > 0.9 ? 'A large learning rate overshoots: the point jumps across the valley.'
      : shots < 100 && V.path.length > 10 ? 'With few shots the point jitters around the minimum: the shots set the noise floor. Try more shots.'
        : err < 1e-3 ? 'Converged. Count the shots it took.' : 'Press One step, or 20 steps, and watch the point roll downhill.');
  }

  // ----- stats -----
  let SR = null;
  function renderStats() {
    const N = Math.round(10 ** St.lN), E = St.V; set('V', fx(E, 2)); set('lN', N.toLocaleString('en-US'));
    const key = `${E}|${N}|${St.seed}`;
    if (!SR || SR.key !== key) {
      const r = rng(St.seed * 31 + 7), p = (1 + E) / 2, runs = [];
      for (let j = 0; j < 20; j++) { let k = 0; if (N <= 3000) { for (let i = 0; i < N; i++) if (r() < p) k++; } else k = Math.round(N * p + gauss(r) * Math.sqrt(N * p * (1 - p))); const e = 2 * k / N - 1; runs.push([e, Math.sqrt(Math.max(1 - e * e, 0) / N)]); }
      SR = { key, runs };
    }
    const se = Math.sqrt(Math.max(1 - E * E, 1e-12) / N), w = Math.max(4 * se, 0.02), B = { x0: 60, x1: 405, y0: 34, y1: 290 };
    const sx = v => B.x0 + (v - (E - w)) / (2 * w) * (B.x1 - B.x0), sy = j => B.y0 + 10 + j * (B.y1 - B.y0 - 20) / 19;
    frame(B, 'Twenty runs, ±1 standard error', [], [[sx(E - w), fx(E - w, 3), 'start'], [sx(E), fx(E, 3)], [sx(E + w), fx(E + w, 3), 'end']], 'Estimated correlation');
    line(sx(E), B.y0, sx(E), B.y1, { stroke: C.acc, 'stroke-dasharray': '4 4' });
    let cover = 0;
    SR.runs.forEach(([e, s], j) => { const ok = Math.abs(e - E) <= s; if (ok) cover++; const c = ok ? C.ink : C.bad, cl = v => Math.max(B.x0, Math.min(B.x1, sx(v))); line(cl(e - s), sy(j), cl(e + s), sy(j), { stroke: c, 'stroke-width': 1.5 }); if (sx(e) >= B.x0 && sx(e) <= B.x1) dot(sx(e), sy(j), c, 3.5); });
    const mean = SR.runs.reduce((a, [e]) => a + e, 0) / 20, sd = Math.sqrt(SR.runs.reduce((a, [e]) => a + (e - mean) ** 2, 0) / 19);
    $('[data-hd]').textContent = `${N.toLocaleString('en-US')} shots per run`;
    read(['Bars covering the truth', `${cover} of 20`, 'expect about 14 (68%)'],
      ['Standard error', fx(se, 4), `observed spread ${fx(sd, 4)}`],
      `Each run estimates ${M('E')} from ${M('N')} outcomes of ±1. Its standard error is √((1 − ${M('E')}²)/${M('N')}).`);
    say(E >= 0.97 && N < 200 ? 'Near E = 1 the formula gives tiny or zero error bars from runs that saw no errors: small samples need more care, such as the Wilson interval.'
      : 'Four times the shots halves the error bar. About a third of honest one-standard-error bars miss the true value.');
  }

  // ----- sim -----
  function renderSim() {
    const n = St.n, chi = 2 ** St.lchi; set('n', String(n)); set('lchi', String(chi));
    const B = { x0: 62, x1: 405, y0: 34, y1: 290 }, L0 = 2, L1 = 22, sx = q => B.x0 + (q - 10) / 90 * (B.x1 - B.x0), sy = b => B.y1 - (Math.max(L0, Math.min(L1, Math.log10(b))) - L0) / (L1 - L0) * (B.y1 - B.y0);
    frame(B, 'Memory needed', [[sy(1e3), 'kB'], [sy(1e6), 'MB'], [sy(1e9), 'GB'], [sy(1e12), 'TB'], [sy(1e15), 'PB'], [sy(1e18), 'EB'], [sy(1e21), 'ZB']], [[sx(10), '10', 'start'], [sx(25), '25'], [sx(50), '50'], [sx(75), '75'], [sx(100), '100', 'end']], 'Qubits');
    [[16e9, 'laptop, 16 GB'], [0.5 * 2 ** 50, '0.5 PB: 45 qubits, 2017']].forEach(([b, s]) => { line(B.x0, sy(b), B.x1, sy(b), { stroke: C.dim, 'stroke-dasharray': '2 3' }); txt(B.x1 - 4, sy(b) + 14, s, C.dim, { 'text-anchor': 'end', 'font-size': 11, class: 'minor' }); });
    const qs = [...Array(91).keys()].map(i => 10 + i);
    poly(qs.map(q => [sx(q), sy(MEM.dm(q))]), { stroke: C.bad, 'stroke-width': 1.6 });
    poly(qs.map(q => [sx(q), sy(MEM.sv(q))]), { stroke: C.ink, 'stroke-width': 2 });
    poly(qs.map(q => [sx(q), sy(MEM.mps(q, chi))]), { stroke: C.acc, 'stroke-width': 2.2 });
    poly(qs.map(q => [sx(q), sy(MEM.stab(q))]), { stroke: C.mute, 'stroke-dasharray': '5 4' });
    line(sx(n), B.y0, sx(n), B.y1, { stroke: C.dim, 'stroke-dasharray': '3 4' });
    dot(sx(n), sy(MEM.sv(n)), C.ink, 5); dot(sx(n), sy(MEM.mps(n, chi)), C.acc, 5);
    $('[data-hd]').textContent = `n = ${n}`;
    read(['State vector', bytes(MEM.sv(n)), `16 bytes × 2${sup(n)}`],
      [`MPS, ${M('χ')} = ${chi}`, bytes(MEM.mps(n, chi)), `exact if ${M('χ')} ≥ 2${sup(Math.floor(n / 2))}`],
      `<span style="color:${C.bad}">density matrix</span> · <span style="color:${C.ink}">state vector</span> · <span style="color:${C.acc}">MPS</span> · <span style="color:${C.mute}">stabilizer (dashed)</span><br>Bytes for complex numbers in double precision. A matrix product state is exact only when ${M('χ')} reaches 2<sup>${M('n')}/2</sup>; smaller ${M('χ')} truncates the entanglement it can hold.`);
    say(n > 45 ? 'Beyond about 50 qubits no computer can store a general state vector; simulation must exploit structure: low entanglement, Clifford gates, or the specific question asked.'
      : 'Each qubit doubles the state vector. Raise χ to see when an MPS stops being cheaper.');
  }

  // ----- budget -----
  function renderBudget() {
    const G = Math.round(10 ** St.lG), eps = 10 ** St.le, n = St.nq, r = St.ro, delta = 10 ** St.ld, budget = 10 ** St.lB;
    set('lG', G.toLocaleString('en-US')); set('le', `${fx(100 * eps, 3)}%`); set('nq', String(n)); set('ld', fx(delta, 3)); set('lB', sci(budget));
    const F = (1 - eps) ** G * (1 - r) ** n, N = 1 / (F * delta) ** 2;
    const B = { x0: 62, x1: 405, y0: 34, y1: 280 }, sx = lg => B.x0 + (lg - 1) / 3 * (B.x1 - B.x0), sy = l => B.y1 - (Math.max(2, Math.min(14, l)) - 2) / 12 * (B.y1 - B.y0);
    frame(B, 'Shots needed', [2, 5, 8, 11, 14].map(e => [sy(e), `10${sup(e)}`]), [[sx(1), '10', 'start'], [sx(2), '100'], [sx(3), '1,000'], [sx(4), '10,000', 'end']], 'Two-qubit gates G');
    line(B.x0, sy(Math.log10(budget)), B.x1, sy(Math.log10(budget)), { stroke: C.dim, 'stroke-dasharray': '4 4' });
    txt(B.x0 + 6, sy(Math.log10(budget)) - 6, 'your shot budget', C.dim, { 'font-size': 11 });
    const lgs = [...Array(61).keys()].map(i => 1 + i * 0.05);
    poly(lgs.map(lg => [sx(lg), sy(Math.log10(1 / (((1 - eps) ** (10 ** lg) * (1 - r) ** n) * delta) ** 2))]), { stroke: C.acc, 'stroke-width': 2.2 });
    const ok = N <= budget;
    dot(sx(St.lG), sy(Math.log10(N)), ok ? C.acc : C.bad);
    $('[data-hd]').textContent = `εG = ${fx(eps * G, 2)}`;
    read(['Signal left', F < 1e-3 ? sci(F) : fx(F, 3), '(1 − ε)^G (1 − r)^n, readout r = 1%'],
      ['Shots needed', sci(N), ok ? 'within budget' : `${sci(N / budget)}× over budget`],
      `If noise only shrinks the signal by ${M('F')}, dividing by ${M('F')} removes the bias but multiplies the error bar by 1/${M('F')}, so the shots grow as 1/(${M('F')}${M('δ')})². A crude model: real noise is less kind.`);
    say(eps * G > 3 ? 'With εG well above 1 the signal is exponentially small: no amount of mitigation makes this circuit affordable. Fewer gates or better gates are the only fixes.'
      : ok ? 'This experiment fits the budget. Try halving the error rate and see how many more gates you can afford.'
        : 'Over budget. Look for the lever that moves the point most: the gate count, the error rate, or the precision you ask for.');
  }

  const RENDER = { route: renderRoute, zne: renderZNE, vqe: renderVQE, stats: renderStats, sim: renderSim, budget: renderBudget };
  const render = () => { g.replaceChildren(); RENDER[mode](); };
  ui.querySelectorAll('[data-r]').forEach(inp => inp.addEventListener('input', () => { St[inp.dataset.r] = Number(inp.value); render(); }));
  ui.querySelectorAll('[data-seg] button').forEach(b => b.addEventListener('click', () => { St[b.parentElement.dataset.seg] = b.dataset.v; render(); }));
  ui.querySelectorAll('[data-b]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.b;
    if (k === 'again') St.seed++;
    if (k === 'step') vstep();
    if (k === 'run') for (let i = 0; i < 20; i++) vstep();
    if (k === 'reset') { V.theta = 0.3; V.path = [0.3]; V.evals = 0; vr = rng(5 + St.seed++); }
    render();
  }));
  render();
}

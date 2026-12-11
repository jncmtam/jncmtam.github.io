// Six pictures for the complexity part of the course (data-mode):
//   amplify   – BQP error reduction: the majority of k runs, each right with probability p. Exact binomial tail
//               against the Chernoff bound e^(−2k(p − ½)²)
//   poly      – the polynomial method for OR on N bits: P(k) = 1 − T_d(y(k))² / T_d(y0)², degree 2d, is 0 at k = 0 and
//               close to 1 at every k ≥ 1 (T_d is a Chebyshev polynomial, y maps [1, N] onto [−1, 1]). The degree needed
//               for error ⅓ grows like √N
//   xeb       – linear cross-entropy benchmarking on a 12-qubit Porter–Thomas distribution: samples from the ideal
//               distribution with weight φ and from uniform noise otherwise; histogram of N·p(x) and 2^n⟨p⟩ − 1
//   verifier  – a QMA-style verifier for an 8-spin Heisenberg ring, H = Σ triplet projectors on the bonds: pick a random
//               bond, measure, reject on "triplet". Acceptance after R rounds for four witness states
//   sample    – length-squared sampling: estimate ⟨u, v⟩ from indices drawn with probability u_i²/|u|². The spread is
//               √(|u|²|v|² − ⟨u, v⟩²)/√s whatever the dimension
//   adiabatic – a Landau–Zener sweep: H = −(Δ/2)X − (ε/2)Z with ε from −W to W in time T. Chance of ending in the ground
//               state against 1 − exp(−πΔ²T/(4W))
import { el, NS } from './sphere.js';
import { jacobi } from './qubits.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A', bad: '#FF6B6B' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const fx = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace('-', '−');
const sup = n => String(n).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const sci = x => { if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x)) + 1e-9); if (e >= -2 && e <= 3) return x >= 100 ? Math.round(x).toLocaleString('en-US') : x.toPrecision(3); return `${(x / 10 ** e).toFixed(1)}×10${sup(e)}`; };
const M = s => `<span style="text-transform:none">${s}</span>`;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

// ---------- binomial tails ----------
/** P(X ≤ m) for X ~ Bin(n, p), summed in logs */
export function binomCdf(n, p, m) {
  if (m < 0) return 0; if (m >= n) return 1;
  if (p <= 0) return 1; if (p >= 1) return 0;
  const lp = Math.log(p), lq = Math.log(1 - p); let lc = 0, s = 0;
  for (let j = 0; j <= m; j++) { s += Math.exp(lc + j * lp + (n - j) * lq); lc += Math.log(n - j) - Math.log(j + 1); }
  return Math.min(1, s);
}
/** chance that the majority of k (odd) runs is wrong when each run is right with probability p */
export const majorityError = (p, k) => binomCdf(k, p, (k - 1) / 2);
/** smallest odd k with majority error ≤ target, or null below 4,001 */
export function runsFor(p, target) { if (p <= 0.5) return null; for (let k = 1; k <= 4001; k += 2) if (majorityError(p, k) <= target) return k; return null; }

// ---------- polynomial method ----------
export const cheb = (d, y) => (Math.abs(y) <= 1 ? Math.cos(d * Math.acos(y)) : (y > 0 ? 1 : (d % 2 ? -1 : 1)) * Math.cosh(d * Math.acosh(Math.abs(y))));
/** acceptance polynomial of degree 2d for OR on N bits, as a function of the number k of ones */
export function orPoly(N, d) {
  const y = k => (N + 1 - 2 * k) / (N - 1), t0 = cheb(d, y(0));
  return { P: k => 1 - (cheb(d, y(k)) / t0) ** 2, err: 1 / (t0 * t0), dmin: Math.ceil(Math.acosh(Math.sqrt(3)) / Math.acosh(y(0)) - 1e-9) };
}

// ---------- XEB ----------
/** probabilities of a 2^n Porter–Thomas-like distribution from complex Gaussian amplitudes */
export function porterThomas(n, seed) {
  const r = rng(seed), N = 2 ** n, p = new Float64Array(N); let s = 0;
  for (let i = 0; i < N; i++) { const a = gauss(r), b = gauss(r); p[i] = a * a + b * b; s += p[i]; }
  for (let i = 0; i < N; i++) p[i] /= s;
  return p;
}
const cdfOf = p => { const c = new Float64Array(p.length); let s = 0; for (let i = 0; i < p.length; i++) { s += p[i]; c[i] = s; } return c; };
const pick = (c, u) => { let lo = 0, hi = c.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (c[m] < u) lo = m + 1; else hi = m; } return lo; };
/** linear XEB from M samples, each from the ideal distribution with probability phi and uniform otherwise */
export function xebSample(p, cdf, phi, M, r = Math.random) {
  const N = p.length, ys = new Float64Array(M); let s = 0, s2 = 0;
  for (let i = 0; i < M; i++) { const x = r() < phi ? pick(cdf, r() * cdf[N - 1]) : Math.floor(r() * N); const y = N * p[x]; ys[i] = y; s += y; s2 += y * y; }
  const m = s / M, v = Math.max(0, s2 / M - m * m);
  return { F: m - 1, se: Math.sqrt(v / M), ys };
}
/** samples needed for the XEB estimate to sit 5 standard errors from zero */
export const xebSamples5 = phi => 25 * (1 + 2 * phi - phi * phi) / (phi * phi);

// ---------- local Hamiltonian verifier ----------
/** ground energy of H = Σ (3 + σ_i·σ_{i+1})/4 on a ring of n spins, in the sector with n/2 spins up */
export function ringGround(n = 8) {
  const basis = []; for (let b = 0; b < 1 << n; b++) { let c = 0; for (let i = 0; i < n; i++) c += (b >> i) & 1; if (c === n / 2) basis.push(b); }
  const ix = new Map(basis.map((b, i) => [b, i])), A = basis.map(() => basis.map(() => 0));
  basis.forEach((b, r) => {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, bi = (b >> i) & 1, bj = (b >> j) & 1;
      if (bi === bj) A[r][r] += 1;
      else { A[r][r] += 0.5; A[ix.get(b ^ (1 << i) ^ (1 << j))][r] += 0.5; }
    }
  });
  return jacobi(A).values[0];
}
export const VERIFIER = { a: 2.5, b: 3, bonds: 8 };
/** chance of acceptance after R rounds for a witness with energy E: accept if at most τR rounds reject */
export function acceptProb(E, R) { const tau = (VERIFIER.a + VERIFIER.b) / 2 / VERIFIER.bonds; return binomCdf(R, E / VERIFIER.bonds, Math.floor(tau * R + 1e-9)); }

// ---------- length-squared sampling ----------
/** unit vectors u (heavy-tailed entries) and v with ⟨u, v⟩ = ½ exactly */
export function samplingPair(N, seed) {
  const r = rng(seed), u = new Float64Array(N), w = new Float64Array(N);
  let nu = 0; for (let i = 0; i < N; i++) { u[i] = gauss(r) * Math.exp(1.2 * gauss(r)); nu += u[i] * u[i]; }
  nu = Math.sqrt(nu); for (let i = 0; i < N; i++) u[i] /= nu;
  let d = 0; for (let i = 0; i < N; i++) { w[i] = gauss(r); d += w[i] * u[i]; }
  let nw = 0; for (let i = 0; i < N; i++) { w[i] -= d * u[i]; nw += w[i] * w[i]; }
  nw = Math.sqrt(nw); const v = new Float64Array(N); for (let i = 0; i < N; i++) v[i] = 0.5 * u[i] + Math.sqrt(0.75) * w[i] / nw;
  const q = new Float64Array(N); for (let i = 0; i < N; i++) q[i] = u[i] * u[i];
  return { u, v, cdf: cdfOf(q) };
}
/** running means of the estimator |u|² v_i/u_i (|u| = 1) at the sample counts in `at` */
export function sampleInner(pair, at, r = Math.random) {
  const { u, v, cdf } = pair, out = []; let s = 0, k = 0;
  for (const m of at) { while (k < m) { const i = pick(cdf, r() * cdf[cdf.length - 1]); s += v[i] / u[i]; k++; } out.push(s / k); }
  return out;
}

// ---------- Landau–Zener ----------
export const LZ_W = 10;
const hAt = (t, T, D) => [-D / 2, -(LZ_W * (2 * t / T - 1)) / 2]; // H = hx X + hz Z
function ground([hx, hz]) { const n = Math.hypot(hx, hz), th = Math.atan2(hx, hz); return [-Math.sin(th / 2), Math.cos(th / 2)]; } // eigenvector of −n
/** evolve from the ground state; returns ground-state populations at `checks` fractions of the sweep and at the end */
export function sweep(D, T, checks = [], steps = 1000) {
  let g0 = ground(hAt(0, T, D)), re = [g0[0], g0[1]], im = [0, 0];
  const dt = T / steps, pops = []; let ci = 0;
  const popAt = t => { const g = ground(hAt(t, T, D)); const a = g[0] * re[0] + g[1] * re[1], b = g[0] * im[0] + g[1] * im[1]; return a * a + b * b; };
  for (let k = 0; k <= steps; k++) {
    while (ci < checks.length && checks[ci] * steps <= k + 1e-9) { pops.push(popAt(k * dt)); ci++; }
    if (k === steps) break;
    const [hx, hz] = hAt((k + 0.5) * dt, T, D), n = Math.hypot(hx, hz), c = Math.cos(n * dt), s = Math.sin(n * dt) / n;
    // U = c I − i s (hx X + hz Z)
    const r0 = re[0], r1 = re[1], i0 = im[0], i1 = im[1];
    const a0r = hz * r0 + hx * r1, a1r = hx * r0 - hz * r1, a0i = hz * i0 + hx * i1, a1i = hx * i0 - hz * i1;
    re = [c * r0 + s * a0i, c * r1 + s * a1i]; im = [c * i0 - s * a0r, c * i1 - s * a1r];
  }
  return { pops, end: popAt(T) };
}
export const lzGround = (D, T) => 1 - Math.exp(-Math.PI * D * D * T / (4 * LZ_W));

const slider = (key, label, min, max, step, aria) => `<div class="wg-ctrl"><label><span>${label}</span> <output data-o="${key}"></output></label><input type="range" min="${min}" max="${max}" step="${step}" data-r="${key}" aria-label="${aria}"></div>`;
const seg = (key, label, opts) => `<div class="wg-ctrl"><span class="wg-lab">${label}</span><div class="wg-seg" data-seg="${key}">${opts.map(([v, t]) => `<button type="button" data-v="${v}">${t}</button>`).join('')}</div></div>`;

export default function mount(root) {
  const mode = root.dataset.mode || 'amplify';
  const St = { p: 0.67, k: 15, lN: 6, d: 4, lphi: -1, lM: 4, wit: 'ground', lR: 1.7, sN: 3, ls: 3, D: 0.5, lT: 1.3, s: 1, seed: 1, timer: 0 };
  const TITLES = { amplify: 'Majority voting shrinks the error', poly: 'A polynomial for OR', xeb: 'Cross-entropy benchmarking', verifier: 'Checking a quantum witness', sample: 'Sampling instead of reading', adiabatic: 'An adiabatic sweep' };
  const CTRL = {
    amplify: slider('p', `One run is right with probability ${M('p')}`, 0.5, 0.95, 0.01, 'Probability that one run gives the right answer') + slider('k', `Runs ${M('k')}`, 1, 101, 2, 'Number of runs, odd'),
    poly: slider('lN', `Input bits ${M('N')}`, 2, 10, 1, 'Number of input bits, as a power of two') + slider('d', `Queries ${M('T')}, degree 2${M('T')}`, 1, 40, 1, 'Number of queries'),
    xeb: slider('lphi', `Circuit fidelity ${M('φ')}`, -3, 0, 0.01, 'Fidelity of the noisy device, logarithmic') + slider('lM', 'Samples', 2, 6, 0.1, 'Number of samples, logarithmic')
      + '<div class="wg-row"><button type="button" class="wg-btn primary" data-again>Sample again</button></div>',
    verifier: seg('wit', 'Witness sent by the prover', [['up', 'All up'], ['neel', 'Néel'], ['dimer', 'Dimers'], ['ground', 'Ground state']]) + slider('lR', `Rounds ${M('R')}`, 0, 3, 0.01, 'Number of verifier rounds, logarithmic'),
    sample: slider('sN', `Dimension ${M('N')}`, 2, 6, 0.1, 'Length of the vectors, logarithmic') + slider('ls', `Samples ${M('s')}`, 1, 4, 0.05, 'Number of samples, logarithmic')
      + '<div class="wg-row"><button type="button" class="wg-btn primary" data-again>Sample again</button></div>',
    adiabatic: slider('D', `Minimum gap ${M('Δ')}`, 0.1, 2, 0.01, 'Minimum energy gap') + slider('lT', `Sweep time ${M('T')}`, -0.5, 3, 0.01, 'Total sweep time, logarithmic')
      + slider('s', 'Progress', 0, 1, 0.005, 'Fraction of the sweep completed') + '<div class="wg-row"><button type="button" class="wg-btn primary" data-play>Play</button></div>',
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
  const read = (a, b, note = '') => { $('[data-h1]').innerHTML = a[0]; $('[data-v1]').textContent = a[1]; $('[data-c1]').textContent = a[2]; $('[data-h2]').innerHTML = b[0]; $('[data-v2]').textContent = b[1]; $('[data-c2]').textContent = b[2]; $('[data-note]').innerHTML = note; };
  const say = m => { $('.wg-foot').textContent = m; };
  ui.querySelectorAll('[data-r]').forEach(inp => { inp.value = St[inp.dataset.r]; });

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 420 400'); svg.setAttribute('role', 'img'); svg.style.width = '100%'; svg.style.height = 'auto';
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
  const FULL = { x0: 56, x1: 405, y0: 36, y1: 340 };

  // ----- amplify -----
  function renderAmplify() {
    const p = St.p, k = St.k, B = FULL;
    set('p', fx(p, 2)); set('k', String(k));
    const sx = kk => B.x0 + ((kk - 1) / 100) * (B.x1 - B.x0), sy = e => B.y0 + (Math.min(12, -Math.log10(Math.max(e, 1e-12))) / 12) * (B.y1 - B.y0);
    frame(B, 'Chance the majority is wrong', [0, 3, 6, 9, 12].map(e => [sy(10 ** -e), e ? `10${sup(-e)}` : '1']), [[sx(1), '1', 'start'], [sx(25), '25'], [sx(51), '51'], [sx(75), '75'], [sx(101), '101', 'end']], 'Number of runs k');
    const ks = []; for (let kk = 1; kk <= 101; kk += 2) ks.push(kk);
    poly(ks.map(kk => [sx(kk), sy(Math.exp(-2 * kk * (p - 0.5) ** 2))]), { stroke: C.dim, 'stroke-width': 1.5, 'stroke-dasharray': '5 3' });
    poly(ks.map(kk => [sx(kk), sy(majorityError(p, kk))]), { stroke: C.acc, 'stroke-width': 2.2 });
    txt(B.x1 - 4, B.y0 + 16, 'dashed: Chernoff bound', C.dim, { 'text-anchor': 'end', 'font-size': 11, class: 'minor' });
    const err = majorityError(p, k), K = runsFor(p, 1e-6);
    dot(sx(k), sy(err), C.acc);
    $('[data-hd]').textContent = `majority of ${k} run${k > 1 ? 's' : ''}`;
    read([`Error after ${M('k')} runs`, err < 1e-3 ? sci(err) : fx(err, 3), `Chernoff bound ${sci(Math.exp(-2 * k * (p - 0.5) ** 2))}`],
      ['Runs for error 10⁻⁶', K ? String(K) : p <= 0.5 ? 'never' : 'over 4,000', K ? 'take the majority answer' : p <= 0.5 ? 'the runs carry no information' : 'the gap above ½ is tiny'],
      'Each run is independent. The answer is the one given by more than half of the runs.');
    say(p <= 0.505 ? 'At p = ½ a run is a coin toss, and no number of repetitions helps. Any fixed gap above ½ is enough.'
      : 'The error falls exponentially in k, so the ⅔ in the definition of BQP could be any constant above ½: repetition turns it into near certainty at modest cost.');
  }

  // ----- poly -----
  function renderPoly() {
    const N = 2 ** St.lN, d = St.d, B = FULL, op = orPoly(N, d);
    set('lN', N.toLocaleString('en-US')); set('d', String(d));
    const sx = kk => B.x0 + (kk / N) * (B.x1 - B.x0), sy = v => B.y1 - Math.max(-0.05, Math.min(1.05, v)) * (B.y1 - B.y0);
    frame(B, 'Acceptance P(k)', [[sy(0), '0'], [sy(1 / 3), '⅓'], [sy(2 / 3), '⅔'], [sy(1), '1']], [[sx(0), '0', 'start'], [sx(N / 2), String(N / 2)], [sx(N), String(N), 'end']], 'Number of ones k in the input');
    el('rect', { x: sx(1), y: sy(1), width: sx(N) - sx(1), height: sy(2 / 3) - sy(1), fill: C.acc, opacity: 0.07 }, g);
    const pts = []; for (let i = 0; i <= 600; i++) { const kk = (i / 600) * N; pts.push([sx(kk), sy(op.P(kk))]); }
    poly(pts, { stroke: op.err <= 1 / 3 ? C.acc : C.bad, 'stroke-width': 2 });
    if (N <= 64) for (let kk = 0; kk <= N; kk++) el('circle', { cx: sx(kk), cy: sy(op.P(kk)), r: 2.5, fill: C.ink }, g);
    dot(sx(0), sy(op.P(0)), C.ink, 5);
    txt(sx(1) + 6, sy(2 / 3) + 16, 'must be ≥ ⅔ for k ≥ 1', C.dim, { 'font-size': 11, class: 'minor' });
    $('[data-hd]').textContent = `degree ${2 * d} in k`;
    read([`Worst error, ${M('k')} ≥ 1`, op.err < 1e-3 ? sci(op.err) : fx(op.err, 3), 'says "all zero" when a 1 is present'],
      ['Degree needed for ⅓', `2 × ${op.dmin}`, `√N = ${fx(Math.sqrt(N), 1)}; Grover uses ${Math.round(Math.PI / 4 * Math.sqrt(N))} queries`],
      'A T-query algorithm accepts with a probability that is a polynomial of degree at most 2T in the input bits. Averaged over inputs with k ones, it becomes a polynomial in k.');
    say(op.err <= 1 / 3 ? `This polynomial separates k = 0 from every k ≥ 1. The degree it needs grows like √N, and no polynomial does much better, so no algorithm beats about √N queries.`
      : 'With this degree the curve cannot rise from 0 to above ⅔ fast enough and stay there: more queries are needed.');
  }

  // ----- xeb -----
  const XN = 12; let PT = null, PTC = null, XS = null;
  function renderXeb() {
    if (!PT) { PT = porterThomas(XN, 7); PTC = cdfOf(PT); }
    const phi = 10 ** St.lphi, Ms = Math.round(10 ** St.lM), key = `${St.lphi}|${St.lM}|${St.seed}`;
    if (!XS || XS.key !== key) XS = { key, ...xebSample(PT, PTC, phi, Ms) };
    set('lphi', phi < 0.01 ? sci(phi) : fx(phi, 3)); set('lM', Ms.toLocaleString('en-US'));
    const B = { x0: 56, x1: 405, y0: 36, y1: 340 }, YM = 1.1, XM = 6;
    const sx = y => B.x0 + (y / XM) * (B.x1 - B.x0), sy = v => B.y1 - Math.min(YM, v) / YM * (B.y1 - B.y0);
    frame(B, 'Share of samples', [[sy(0), '0'], [sy(0.5), '0.5'], [sy(1), '1']], [0, 2, 4, 6].map(v => [sx(v), String(v), v === 0 ? 'start' : v === 6 ? 'end' : 'middle']), 'N·p(x) for the sampled bit strings');
    const bw = 0.25, nb = XM / bw, cnt = new Array(nb).fill(0);
    for (const y of XS.ys) { const b = Math.floor(y / bw); if (b < nb) cnt[b]++; }
    cnt.forEach((c, b) => { const v = c / (Ms * bw); el('rect', { x: sx(b * bw) + 1, y: sy(v), width: sx(bw) - sx(0) - 2, height: Math.max(0, B.y1 - sy(v)), fill: C.mute, opacity: 0.35 }, g); });
    const curve = (f, style) => poly([...Array(121).keys()].map(i => { const y = (i / 120) * XM; return [sx(y), sy(f(y))]; }), style);
    curve(y => Math.exp(-y), { stroke: C.dim, 'stroke-width': 1.5, 'stroke-dasharray': '5 3' });
    curve(y => y * Math.exp(-y), { stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '2 3' });
    curve(y => (1 - phi) * Math.exp(-y) + phi * y * Math.exp(-y), { stroke: C.acc, 'stroke-width': 2.2 });
    txt(B.x1 - 4, B.y0 + 16, 'grey: noise, e^(−x)', C.dim, { 'text-anchor': 'end', 'font-size': 11, class: 'minor' });
    txt(B.x1 - 4, B.y0 + 32, 'white: ideal, x·e^(−x)', C.ink, { 'text-anchor': 'end', 'font-size': 11, class: 'minor' });
    const z = XS.se > 0 ? XS.F / XS.se : 0, M5 = xebSamples5(phi);
    $('[data-hd]').textContent = `${XN} qubits, ${(2 ** XN).toLocaleString('en-US')} outcomes`;
    read(['Linear XEB', `${fx(XS.F, 3)} ± ${fx(XS.se, 3)}`, `true fidelity ${phi < 0.01 ? sci(phi) : fx(phi, 3)}`], [`Samples for 5${M('σ')}`, M5 < 1e4 ? Math.ceil(M5).toLocaleString('en-US') : sci(M5), 'to tell this fidelity from zero'],
      'F = 2ⁿ⟨p(x)⟩ − 1, with p(x) the ideal probability of each sampled string, computed classically.');
    say(z < 2 ? 'The estimate is within two standard errors of zero: at this fidelity the signal is buried in the noise, and many more samples are needed.'
      : `The estimate is ${Math.round(z)} standard errors above zero. Ideal samples land more often on strings with large p(x), which shifts the histogram to the right.`);
  }

  // ----- verifier -----
  let E0 = null;
  const WIT = { up: ['All up', 8], neel: ['Néel', 4], dimer: ['Dimers', 3], ground: ['Ground state', null] };
  function renderVerifier() {
    if (E0 === null) { E0 = ringGround(8); WIT.ground[1] = E0; }
    const R = Math.max(1, Math.round(10 ** St.lR)), E = WIT[St.wit][1], tau = (VERIFIER.a + VERIFIER.b) / 2 / VERIFIER.bonds;
    set('lR', R.toLocaleString('en-US'));
    ui.querySelectorAll('[data-seg="wit"] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === St.wit));
    // ring
    const cx = 210, cy = 86, rr = 52, pos = i => [cx + rr * Math.sin(i * Math.PI / 4), cy - rr * Math.cos(i * Math.PI / 4)];
    for (let i = 0; i < 8; i++) {
      const [x1, y1] = pos(i), [x2, y2] = pos((i + 1) % 8), strong = St.wit === 'dimer' && i % 2 === 0;
      line(x1, y1, x2, y2, { stroke: strong ? C.acc : St.wit === 'ground' ? C.acc : C.rule, 'stroke-width': strong ? 5 : 2, opacity: St.wit === 'ground' ? 0.5 : 1 });
    }
    for (let i = 0; i < 8; i++) {
      const [x, y] = pos(i); el('circle', { cx: x, cy: y, r: 11, fill: '#1c1c1b', stroke: C.mute }, g);
      const s = St.wit === 'up' ? '↑' : St.wit === 'neel' ? (i % 2 ? '↓' : '↑') : '';
      if (s) txt(x, y + 5, s, C.ink, { 'text-anchor': 'middle', 'font-size': 14 });
    }
    txt(cx, cy + 5, St.wit === 'dimer' ? 'singlets' : St.wit === 'ground' ? 'entangled' : '', C.mute, { 'text-anchor': 'middle', 'font-size': 11, class: 'minor' });
    // chart
    const B = { x0: 56, x1: 405, y0: 186, y1: 340 }, sx = lr => B.x0 + (lr / 3) * (B.x1 - B.x0), sy = v => B.y1 - v * (B.y1 - B.y0);
    frame(B, 'Chance the verifier accepts', [[sy(0), '0'], [sy(0.5), '½'], [sy(1), '1']], [[sx(0), '1', 'start'], [sx(1), '10'], [sx(2), '100'], [sx(3), '1,000', 'end']], 'Rounds R, each with a fresh copy');
    Object.entries(WIT).forEach(([k, [, e]]) => {
      const pts = []; for (let i = 0; i <= 150; i++) { const lr = (i / 150) * 3; pts.push([sx(lr), sy(acceptProb(e, Math.max(1, Math.round(10 ** lr))))]); }
      poly(pts, { stroke: k === St.wit ? C.acc : C.dim, 'stroke-width': k === St.wit ? 2.4 : 1.2, opacity: k === St.wit ? 1 : 0.7 });
    });
    const Pa = acceptProb(E, R);
    dot(sx(Math.log10(R)), sy(Pa), C.acc);
    $('[data-hd]').textContent = `YES if E₀ ≤ ${VERIFIER.a}, NO if E₀ ≥ ${VERIFIER.b}`;
    read(['Energy ⟨H⟩', fx(E, 3), `rejects a round with chance ${fx(E / 8, 3)}`], ['Accepted after R rounds', fx(Pa, 3), `accept if at most ${Math.floor(tau * R + 1e-9)} of ${R} reject`],
      'Eight bonds, each with a term that is 1 when its two spins form a triplet and 0 for a singlet. A round picks a random bond and measures that term.');
    say(St.wit === 'ground' ? `The ground state has energy ${fx(E0, 2)}, below ${VERIFIER.a}, so with enough rounds the verifier accepts it almost surely. This instance is a YES instance.`
      : St.wit === 'dimer' ? 'Singlet pairs satisfy four bonds exactly but leave the other four at ¾ each: energy 3, on the NO side of the promise. More rounds expose it.'
        : 'This witness has far too much energy. Even a few rounds reject it.');
  }

  // ----- sample -----
  let PAIR = null;
  function renderSample() {
    const N = Math.round(10 ** St.sN), s = Math.round(10 ** St.ls);
    if (!PAIR || PAIR.N !== N) PAIR = { N, ...samplingPair(N, 11) };
    const at = [], seen = new Set(); for (let i = 0; i <= 160; i++) { const m = Math.max(1, Math.round(10 ** ((i / 160) * St.ls))); if (!seen.has(m)) { seen.add(m); at.push(m); } }
    const key = `${N}|${St.ls}|${St.seed}`; if (PAIR.key !== key) { PAIR.key = key; PAIR.run = sampleInner(PAIR, at); PAIR.at = at; }
    set('sN', N.toLocaleString('en-US')); set('ls', s.toLocaleString('en-US'));
    const B = FULL, sx = m => B.x0 + (Math.log10(m) / 4) * (B.x1 - B.x0), sy = v => B.y1 - ((Math.max(-0.5, Math.min(1.5, v)) + 0.5) / 2) * (B.y1 - B.y0);
    frame(B, 'Running estimate of ⟨u, v⟩', [[sy(-0.5), '−0.5'], [sy(0), '0'], [sy(0.5), '0.5'], [sy(1), '1'], [sy(1.5), '1.5']], [0, 1, 2, 3, 4].map(e => [sx(10 ** e), e ? `10${sup(e)}` : '1', e === 0 ? 'start' : e === 4 ? 'end' : 'middle']), 'Number of samples s');
    const sig = Math.sqrt(0.75), env = [...Array(81).keys()].map(i => 10 ** ((i / 80) * 4));
    el('path', { d: env.map((m, i) => `${i ? 'L' : 'M'}${sx(m).toFixed(1)} ${sy(0.5 + sig / Math.sqrt(m)).toFixed(1)}`).join('') + env.slice().reverse().map(m => `L${sx(m).toFixed(1)} ${sy(0.5 - sig / Math.sqrt(m)).toFixed(1)}`).join('') + 'Z', fill: C.acc, opacity: 0.08 }, g);
    line(B.x0, sy(0.5), B.x1, sy(0.5), { stroke: C.ink, 'stroke-dasharray': '4 3', opacity: 0.7 });
    poly(PAIR.at.map((m, i) => [sx(m), sy(PAIR.run[i])]), { stroke: C.acc, 'stroke-width': 2 });
    const est = PAIR.run[PAIR.run.length - 1];
    dot(sx(s), sy(est), C.acc);
    $('[data-hd]').textContent = `${s.toLocaleString('en-US')} draws, N = ${N.toLocaleString('en-US')}`;
    read([`Estimate of ${M('⟨u, v⟩')}`, fx(est, 3), 'true value 0.500'], ['Expected error', fx(sig / Math.sqrt(s), 3), 'σ/√s, the same for every N'],
      'Each sample picks index i with probability u<sub>i</sub>²/|u|² and returns |u|² v<sub>i</sub>/u<sub>i</sub>. Its mean is exactly ⟨u, v⟩; the shaded band is one standard deviation.');
    say(N >= 1e5 ? `Reading both vectors would take ${N.toLocaleString('en-US')} steps. The sampled estimate needs only s draws, and its accuracy does not depend on N at all.`
      : 'Increase N: the curve and its band do not change. With this kind of sampling access, accuracy depends on the norms, not the dimension.');
  }

  // ----- adiabatic -----
  function renderAdiabatic() {
    const D = St.D, T = 10 ** St.lT, s = St.s, W = LZ_W;
    set('D', fx(D, 2)); set('lT', T < 10 ? fx(T, 2) : Math.round(T).toLocaleString('en-US')); set('s', `${Math.round(s * 100)}%`);
    const checks = [...Array(101).keys()].map(i => i / 100), run = sweep(D, T, checks);
    // levels
    const B = { x0: 56, x1: 405, y0: 34, y1: 176 }, sx = u => B.x0 + u * (B.x1 - B.x0), sy = e => (B.y0 + B.y1) / 2 - (e / 5.6) * ((B.y1 - B.y0) / 2);
    frame(B, 'Energy levels', [[sy(0), '0']], [[sx(0), 'start', 'start'], [sx(1), 'end', 'end']], '');
    const lev = sg => poly(checks.map(u => { const eps = W * (2 * u - 1); return [sx(u), sy(sg * 0.5 * Math.hypot(eps, D))]; }), { stroke: sg < 0 ? C.acc : C.ink, 'stroke-width': 2 });
    poly([[sx(0), sy(-W / 2)], [sx(1), sy(W / 2)]], { stroke: C.dim, 'stroke-dasharray': '3 4' }); poly([[sx(0), sy(W / 2)], [sx(1), sy(-W / 2)]], { stroke: C.dim, 'stroke-dasharray': '3 4' });
    lev(-1); lev(1);
    const pg = run.pops[Math.round(s * 100)], eps = W * (2 * s - 1), e = 0.5 * Math.hypot(eps, D);
    el('circle', { cx: sx(s), cy: sy(-e), r: 3 + 9 * Math.sqrt(pg), fill: C.acc, opacity: 0.9 }, g);
    el('circle', { cx: sx(s), cy: sy(e), r: 3 + 9 * Math.sqrt(1 - pg), fill: C.ink, opacity: 0.9 }, g);
    // final ground probability against T
    const B2 = { x0: 56, x1: 405, y0: 236, y1: 340 }, tx = lt => B2.x0 + ((lt + 0.5) / 3.5) * (B2.x1 - B2.x0), ty = v => B2.y1 - v * (B2.y1 - B2.y0);
    frame(B2, 'Ends in the ground state', [[ty(0), '0'], [ty(1), '1']], [[tx(-0.5), '0.3', 'start'], [tx(1), '10'], [tx(2), '100'], [tx(3), '1,000', 'end']], 'Sweep time T');
    const lts = [...Array(36).keys()].map(i => -0.5 + i * 0.1);
    poly(lts.map(lt => [tx(lt), ty(lzGround(D, 10 ** lt))]), { stroke: C.dim, 'stroke-width': 1.5, 'stroke-dasharray': '5 3' });
    lts.forEach(lt => el('circle', { cx: tx(lt), cy: ty(sweep(D, 10 ** lt).end), r: 2.5, fill: C.acc }, g));
    dot(tx(St.lT), ty(run.end), C.acc);
    $('[data-hd]').textContent = `sweep from ε = −${W} to ${W}`;
    read(['Ends in ground state', fx(run.end, 3), `Landau–Zener formula ${fx(lzGround(D, T), 3)}`], ['Time scale W/Δ²', fx(W / (D * D), 1), 'sweep much slower than this'],
      `H = −(Δ/2)X − (ε/2)Z, with ε swept linearly. Green level: ground state; dot size: population.`);
    say(run.end > 0.95 ? 'Slow enough: the state follows the ground level through the avoided crossing. This is the adiabatic theorem at work.'
      : run.end < 0.3 ? 'Too fast: the state jumps across the gap and ends mostly in the excited level, which here is the wrong answer.'
        : 'Halfway: part of the population jumps the gap. Halving the gap would need four times the sweep time for the same result.');
  }

  const RENDER = { amplify: renderAmplify, poly: renderPoly, xeb: renderXeb, verifier: renderVerifier, sample: renderSample, adiabatic: renderAdiabatic };
  const render = () => { g.replaceChildren(); RENDER[mode](); };
  ui.querySelectorAll('[data-r]').forEach(inp => inp.addEventListener('input', () => { St[inp.dataset.r] = Number(inp.value); render(); }));
  ui.querySelectorAll('[data-seg] button').forEach(b => b.addEventListener('click', () => { St[b.parentElement.dataset.seg] = b.dataset.v; render(); }));
  const again = $('[data-again]'); if (again) again.addEventListener('click', () => { St.seed++; render(); });
  const play = $('[data-play]');
  if (play) {
    const sIn = ui.querySelector('[data-r="s"]');
    const stop = () => { clearInterval(St.timer); St.timer = 0; play.textContent = 'Play'; };
    play.addEventListener('click', () => {
      if (St.timer) { stop(); return; }
      if (St.s >= 1) St.s = 0;
      play.textContent = 'Pause';
      St.timer = setInterval(() => { St.s = Math.min(1, St.s + 0.01); sIn.value = St.s; render(); if (St.s >= 1) stop(); }, 40);
    });
  }
  render();
}

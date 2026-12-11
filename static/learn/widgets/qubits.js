// Four physical qubits, each reduced to the model that explains its design (data-mode):
//   transmon – Cooper-pair box H = 4EC(n − ng)² − EJ cos φ in the charge basis; the three lowest levels against the
//              offset charge ng, for EJ/EC from 1 to 100 (charge noise fades exponentially, anharmonicity slowly)
//   ions     – Mølmer–Sørensen gate: a spin-dependent force drives the shared motional mode around loops in phase
//              space; closed loops leave a pure spin phase whatever the temperature. Detuning errors leave loops open
//   rydberg  – two atoms driven to a Rydberg state; the interaction V = Ω (Rb/R)^6 blocks double excitation
//   hom      – Hong–Ou–Mandel: two photons on a beam splitter. Coincidences P = R² + T² − 2RT·M, where M is the
//              photons' overlap (timing and polarisation); identical photons on a 50:50 splitter always leave together
//   kitaev   – the Kitaev chain of N sites; in the topological phase |μ| < 2t two Majorana modes sit at the ends
//              with an energy splitting that falls exponentially with N
import { el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A', bad: '#FF6B6B' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const fx = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace('-', '−');
const sci = x => { if (x === 0) return '0'; if (Math.abs(x) < 1e-12) return '< 10⁻¹²'; const e = Math.floor(Math.log10(Math.abs(x))); if (e >= -2) return fx(x, 3); return `${(x / 10 ** e).toFixed(1)}×10${String(e).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`; };

// ---------- numerics ----------
/** k smallest eigenvalues of a symmetric tridiagonal matrix (diagonal d, off-diagonal e), by Sturm bisection */
export function tridiagLow(d, e, k) {
  const n = d.length; let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < n; i++) { const r = (i > 0 ? Math.abs(e[i - 1]) : 0) + (i < n - 1 ? Math.abs(e[i]) : 0); lo = Math.min(lo, d[i] - r); hi = Math.max(hi, d[i] + r); }
  const count = x => { let c = 0, q = 1; for (let i = 0; i < n; i++) { q = d[i] - x - (i > 0 ? (e[i - 1] * e[i - 1]) / q : 0); if (q === 0) q = 1e-300; if (q < 0) c++; } return c; };
  const out = [];
  for (let j = 0; j < k; j++) { let a = lo, b = hi; for (let it = 0; it < 80; it++) { const m = (a + b) / 2; if (count(m) > j) b = m; else a = m; } out.push((a + b) / 2); }
  return out;
}
/** eigen-decomposition of a real symmetric matrix by cyclic Jacobi rotations; returns values ascending and vectors as columns */
export function jacobi(A0) {
  const n = A0.length, A = A0.map(r => r.slice()), V = A.map((_, i) => A.map((_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] * A[i][j];
    if (off < 1e-22) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(A[p][q]) < 1e-300) continue;
      const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq; }
      for (let k = 0; k < n; k++) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk; }
      for (let k = 0; k < n; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; }
    }
  }
  const idx = [...Array(n).keys()].sort((a, b) => A[a][a] - A[b][b]);
  return { values: idx.map(i => A[i][i]), vectors: idx.map(i => V.map(r => r[i])) };
}

// ---------- transmon ----------
/** three lowest levels, in units of EC, for EJ/EC = r and offset charge ng */
export function transmonLevels(r, ng, N = 20) {
  const d = [], e = [];
  for (let n = -N; n <= N; n++) { d.push(4 * (n - ng) ** 2); if (n < N) e.push(-r / 2); }
  return tridiagLow(d, e, 3);
}
export function transmonStats(r) {
  const half = transmonLevels(r, 0.5), zero = transmonLevels(r, 0);
  const e01 = half[1] - half[0], e12 = half[2] - half[1];
  const e01z = zero[1] - zero[0];
  return { e01, alpha: e12 - e01, disp: Math.abs(e01z - e01) };
}

// ---------- Mølmer–Sørensen ----------
// spin operator S = σx1 + σx2 takes values +2, 0, 0, −2 on |++>, |+−>, |−+>, |−−>; each starts with weight 1/4 from |00>.
// Force F = δ0 / (4√K) makes the S = ±2 phase π/2 at τ = 2πK/δ0 (δ0 = 1), which entangles |00> into (|00> − i|11>)/√2.
const SV = [2, 0, 0, -2];
export function msState(K, eps, t) {
  const F = 1 / (4 * Math.sqrt(K)), dl = 1 + eps;
  return SV.map(S => {
    const re = -(S * F / dl) * (Math.cos(dl * t) - 1), im = -(S * F / dl) * Math.sin(dl * t);
    const phi = (S * S * F * F / dl) * (t - Math.sin(dl * t) / dl);
    return { S, re, im, phi };
  });
}
export function msFidelity(K, eps, nbar) {
  const tau = 2 * Math.PI * K, st = msState(K, eps, tau), ideal = msState(K, 0, tau);
  let F = 0;
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
    const A = st[a], B = st[b], dphi = (A.phi - ideal[a].phi) - (B.phi - ideal[b].phi);
    const dr = A.re - B.re, di = A.im - B.im, imBA = B.re * A.im - B.im * A.re; // Im(β* α)
    const mag = Math.exp(-(dr * dr + di * di) * (nbar + 0.5));
    F += (1 / 16) * mag * Math.cos(-dphi + imBA);
  }
  return F;
}

// ---------- Rydberg blockade ----------
/** populations of |gg>, one excitation, |rr> at times tau (in units of 2π/Ω), for V/Ω = v */
export function rydbergSeries(v, taus) {
  const s = Math.SQRT1_2, Hm = [[0, s, 0], [s, 0, s], [0, s, v]]; // Ω = 1
  const { values, vectors } = jacobi(Hm);
  return taus.map(tau => {
    const t = 2 * Math.PI * tau, amp = [0, 0, 0].map(() => [0, 0]);
    values.forEach((E, k) => { const c0 = vectors[k][0]; for (let j = 0; j < 3; j++) { const w = c0 * vectors[k][j]; amp[j][0] += w * Math.cos(E * t); amp[j][1] -= w * Math.sin(E * t); } });
    return amp.map(([a, b]) => a * a + b * b);
  });
}

// ---------- Hong–Ou–Mandel ----------
/** outcome probabilities [coincidence, both in output c, both in output d] for reflectivity R, delay tau (coherence times), polarisation angle th */
export function hom(R, tau, th) {
  const T = 1 - R, M = Math.cos(th) ** 2 * Math.exp(-tau * tau);
  const pc = R * R + T * T - 2 * R * T * M, pb = R * T * (1 + M);
  return [pc, pb, pb];
}

// ---------- Kitaev chain ----------
/** excitation energies (ascending) and the lowest mode's weights on the a- and b-Majoranas of each site (t = 1) */
export function kitaev(N, mu, D) {
  const M = [...Array(N)].map(() => Array(N).fill(0));
  for (let j = 0; j < N; j++) { M[j][j] = -mu; if (j < N - 1) { M[j][j + 1] = D - 1; M[j + 1][j] = -(D + 1); } }
  // the symmetric matrix [[0, M], [Mᵀ, 0]] has eigenvalues ±σ, the singular values of M, to full precision
  const B = [...Array(2 * N)].map((_, i) => [...Array(2 * N)].map((_, j) => (i < N && j >= N ? M[i][j - N] : i >= N && j < N ? M[j][i - N] : 0)));
  const { values, vectors } = jacobi(B);
  // the lowest pair ±σ₀ may come out mixed when σ₀ is tiny; summing both vectors' weights recovers |u|² and |v|²
  const E = values.slice(N).map(Math.abs), p1 = vectors[N - 1], p2 = vectors[N];
  const a = [...Array(N)].map((_, j) => p1[j] ** 2 + p2[j] ** 2), bb = [...Array(N)].map((_, j) => p1[N + j] ** 2 + p2[N + j] ** 2);
  return { E, a, b: bb };
}

const slider = (key, label, min, max, step, aria) => `<div class="wg-ctrl"><label><span>${label}</span> <output data-o="${key}"></output></label><input type="range" min="${min}" max="${max}" step="${step}" data-r="${key}" aria-label="${aria}"></div>`;

export default function mount(root) {
  const mode = root.dataset.mode || 'transmon';
  const St = { lr: Math.log10(50), K: 1, eps: 0, nbar: 1, t: 1, R: 0.7, tau: 1.2, N: 12, mu: 0.5, D: 1, timer: 0, dl: 1.5, pol: 0, rf: 0.5, runs: null };
  const TITLES = { transmon: 'From Cooper-pair box to transmon', ions: 'A Mølmer–Sørensen gate in phase space', rydberg: 'Rydberg blockade', hom: 'Two photons on a beam splitter', kitaev: 'Majorana modes at the ends of a wire' };
  const CTRL = {
    transmon: slider('lr', 'EJ / EC', 0, 2, 0.01, 'Ratio of Josephson energy to charging energy, logarithmic'),
    ions: '<div class="wg-ctrl"><span class="wg-lab">Loops in phase space</span><div class="wg-seg" data-k><button type="button" data-v="1">1</button><button type="button" data-v="2">2</button><button type="button" data-v="3">3</button><button type="button" data-v="4">4</button></div></div>'
      + slider('eps', 'Detuning error', -0.1, 0.1, 0.002, 'Relative error in the detuning') + slider('nbar', 'Mean phonon number <span style="text-transform:none">n̄</span>', 0, 5, 0.1, 'Mean thermal phonon number of the motional mode')
      + slider('t', 'Time', 0, 1, 0.002, 'Time through the gate') + '<div class="wg-row"><button type="button" class="wg-btn primary" data-play>Play</button></div>',
    rydberg: slider('R', 'Distance <span style="text-transform:none">R / R<sub>b</sub></span>', 0.5, 2, 0.01, 'Distance between the atoms in units of the blockade radius') + slider('tau', 'Time <span style="text-transform:none">Ωt / 2π</span>', 0, 2, 0.005, 'Time in units of the single-atom Rabi period') + '<div class="wg-row"><button type="button" class="wg-btn primary" data-play>Play</button></div>',
    hom: slider('dl', 'Delay between photons', -3, 3, 0.01, 'Arrival delay in units of the photon coherence time') + slider('pol', 'Polarisation mismatch', 0, 90, 1, 'Angle between the photons\' polarisations, in degrees')
      + slider('rf', 'Reflectivity R', 0, 1, 0.01, 'Beam splitter reflectivity') + '<div class="wg-row"><button type="button" class="wg-btn primary" data-pairs>Send 1,000 pairs</button></div>',
    kitaev: slider('mu', 'Chemical potential <span style="text-transform:none">μ / t</span>', 0, 3, 0.01, 'Chemical potential in units of the hopping') + slider('D', 'Pairing <span style="text-transform:none">Δ / t</span>', 0.1, 1, 0.01, 'Superconducting pairing in units of the hopping') + slider('N', 'Sites N', 4, 40, 1, 'Number of sites in the chain'),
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
  const read = (a, b, note = '') => { $('[data-h1]').textContent = a[0]; $('[data-v1]').textContent = a[1]; $('[data-c1]').textContent = a[2]; $('[data-h2]').textContent = b[0]; $('[data-v2]').textContent = b[1]; $('[data-c2]').textContent = b[2]; $('[data-note]').innerHTML = note; };
  const say = m => { $('.wg-foot').textContent = m; };
  ui.querySelectorAll('[data-r]').forEach(inp => { inp.value = St[inp.dataset.r]; });

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 420 470'); svg.setAttribute('role', 'img'); svg.style.width = '100%'; svg.style.height = 'auto';
  $('.wg-stage').appendChild(svg);
  const g = el('g', {}, svg);
  const txt = (x, y, s, fill, extra = {}) => { const n = el('text', { x, y, fill, 'font-size': 13, ...extra }, g); n.textContent = s; return n; };
  const line = (x1, y1, x2, y2, style) => el('line', { x1, y1, x2, y2, ...style }, g);
  const poly = (pts, style) => el('path', { d: pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(''), fill: 'none', ...style }, g);
  function frame(X0, Y0, X1, Y1, ylab, yticks, xticks, xlab) {
    el('rect', { x: X0, y: Y0, width: X1 - X0, height: Y1 - Y0, fill: 'none', stroke: C.faint }, g);
    yticks.forEach(([y, s]) => txt(X0 - 6, y + 4, s, C.dim, { 'text-anchor': 'end', 'font-size': 11 }));
    xticks.forEach(([x, s, a]) => txt(x, Y1 + 15, s, C.dim, { 'text-anchor': a || 'middle', 'font-size': 11 }));
    if (ylab) txt(X0, Y0 - 8, ylab, C.mute, { 'font-size': 12 });
    if (xlab) txt((X0 + X1) / 2, Y1 + 30, xlab, C.mute, { 'text-anchor': 'middle', 'font-size': 12, class: 'minor' });
  }

  function renderTransmon() {
    const r = 10 ** St.lr, st = transmonStats(r);
    set('lr', r < 10 ? r.toFixed(2) : r.toFixed(1));
    $('[data-hd]').textContent = `EJ/EC = ${r < 10 ? r.toFixed(1) : Math.round(r)}`;
    const X0 = 50, X1 = 405, Y0 = 40, Y1 = 400, ymax = 3;
    const sx = ng => X0 + ((ng + 1) / 2) * (X1 - X0), sy = v => Y1 - (Math.min(v, ymax) / ymax) * (Y1 - Y0);
    const ngs = [...Array(121).keys()].map(k => -1 + k / 60), lv = ngs.map(ng => transmonLevels(r, ng));
    const base = Math.min(...lv.map(l => l[0]));
    frame(X0, Y0, X1, Y1, 'Energy / E01', [[sy(0), '0'], [sy(1), '1'], [sy(2), '2'], [sy(3), '3']], [[sx(-1), '−1', 'start'], [sx(-0.5), '−½'], [sx(0), '0'], [sx(0.5), '½'], [sx(1), '1', 'end']], 'Offset charge ng');
    for (const v of [1, 2]) line(X0, sy(v), X1, sy(v), { stroke: C.faint, 'stroke-dasharray': '2 4' });
    const cols = [C.ink, C.acc, C.mute];
    for (let m = 0; m < 3; m++) poly(ngs.map((ng, k) => [sx(ng), sy((lv[k][m] - base) / st.e01)]), { stroke: cols[m], 'stroke-width': m === 1 ? 2.2 : 1.8 });
    [['|0⟩', 0], ['|1⟩', 1], ['|2⟩', 2]].forEach(([s, m]) => { const y = sy((lv[120][m] - base) / st.e01); if (y > Y0 + 8) txt(X1 - 6, y - 6, s, cols[m], { 'text-anchor': 'end', 'font-size': 14 }); });
    read(['Anharmonicity', `${fx(st.alpha / st.e01 * 100, 1)}%`, `of E01; α = ${fx(st.alpha, 2)} EC`], ['Charge dispersion', sci(st.disp / st.e01), 'spread of E01 over ng, relative'],
      `E01 = ${fx(st.e01, 2)} EC, close to √(8EJEC) − EC = ${fx(Math.sqrt(8 * r) - 1, 2)} EC when EJ/EC is large.`);
    say(r < 3 ? 'A Cooper-pair box: the levels swing with the offset charge, so every stray charge on the island changes the qubit frequency.'
      : r < 20 ? 'Raising EJ/EC flattens the bands quickly while the levels stay unequally spaced.'
        : 'Transmon regime: the bands are flat, so charge noise barely moves the frequency, and the anharmonicity, about −EC, still separates |1⟩→|2⟩ from |0⟩→|1⟩.');
  }

  function renderIons() {
    const tau = 2 * Math.PI * St.K, t = St.t * tau, n = 240;
    set('eps', `${fx(St.eps * 100, 1)}%`); set('nbar', St.nbar.toFixed(1)); set('t', `${Math.round(St.t * 100)}%`);
    ui.querySelectorAll('[data-k] button').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.v) === St.K));
    const cx = 210, cy = 160, sc = 118 / (2 * 0.5 + 0.02); // largest circle: diameter 2F·2 = 1 for K = 1
    txt(cx, 22, 'Phase space of the shared motion', C.mute, { 'text-anchor': 'middle', 'font-size': 12, class: 'minor' });
    line(cx - 190, cy, cx + 190, cy, { stroke: C.rule }); line(cx, cy - 135, cx, cy + 135, { stroke: C.rule });
    txt(cx + 186, cy - 6, 'x', C.dim, { 'text-anchor': 'end' }); txt(cx + 6, cy - 124, 'p', C.dim);
    const path = [...Array(n + 1).keys()].map(k => msState(St.K, St.eps, (k / n) * t));
    const pathAll = [...Array(n + 1).keys()].map(k => msState(St.K, St.eps, (k / n) * tau));
    [[0, C.acc, '|++⟩'], [3, C.ink, '|−−⟩']].forEach(([i, col, lab]) => {
      poly(pathAll.map(s => [cx + sc * s[i].re, cy - sc * s[i].im]), { stroke: col, 'stroke-width': 1, opacity: 0.25 });
      poly(path.map(s => [cx + sc * s[i].re, cy - sc * s[i].im]), { stroke: col, 'stroke-width': 2.2 });
      const e = path[n][i]; el('circle', { cx: cx + sc * e.re, cy: cy - sc * e.im, r: 5.5, fill: col, stroke: '#131314', 'stroke-width': 2 }, g);
      const far = pathAll[Math.round(n / (2 * St.K))][i]; txt(cx + sc * far.re + (i === 0 ? 10 : -10), cy - 12, lab, col, { 'text-anchor': i === 0 ? 'start' : 'end', 'font-size': 13 });
    });
    el('circle', { cx, cy, r: 4, fill: C.mute }, g); txt(cx + 6, cy + 16, '|+−⟩, |−+⟩', C.mute, { 'font-size': 11, class: 'minor' });
    // phase chart
    const X0 = 50, X1 = 405, Y0 = 318, Y1 = 428, sx = f => X0 + f * (X1 - X0), sy = v => Y1 - (v / 1.25) * (Y1 - Y0);
    frame(X0, Y0, X1, Y1, 'Spin phase, units of π/2', [[sy(0), '0'], [sy(1), '1']], [[sx(0), '0', 'start'], [sx(1), 'end of gate', 'end']], '');
    line(X0, sy(1), X1, sy(1), { stroke: C.dim, 'stroke-dasharray': '4 3' });
    poly(pathAll.map((s, k) => [sx(k / n), sy(s[0].phi / (Math.PI / 2))]), { stroke: C.acc, 'stroke-width': 1, opacity: 0.3 });
    poly(path.map((s, k) => [sx((k / n) * St.t), sy(s[0].phi / (Math.PI / 2))]), { stroke: C.acc, 'stroke-width': 2 });
    const end = msState(St.K, St.eps, tau)[0], disp = Math.hypot(end.re, end.im), Fd = msFidelity(St.K, St.eps, St.nbar);
    $('[data-hd]').textContent = `${St.K} loop${St.K > 1 ? 's' : ''}, gate time ${St.K} × 2π/δ`;
    read(['Left-over displacement', fx(disp, 3), 'of the |++⟩ loop at the end'], ['Bell-state fidelity', fx(Fd, 4), `with n̄ = ${St.nbar.toFixed(1)}`],
      'Displacements in units of the motional ground-state width; each loop encloses area, and the area becomes the spin phase.');
    say(Math.abs(St.eps) < 1e-9 ? 'Every loop closes: the motion ends where it started, so the result does not depend on the temperature n̄. Only the spin-dependent phase remains, which turns |00⟩ into a Bell state.'
      : 'With a detuning error the loops do not close: the spins stay partly entangled with the motion, and a hotter mode (larger n̄) loses more fidelity. More loops make each loop smaller, but the same relative error then leaves a larger gap at the end.');
  }

  function renderRydberg() {
    const v = St.R ** -6;
    set('R', St.R.toFixed(2)); set('tau', St.tau.toFixed(2));
    $('[data-hd]').textContent = `V/Ω = ${v >= 10 ? v.toFixed(0) : v.toFixed(2)}`;
    // atoms
    const ax = 120, ay = 95, scl = 85;
    el('circle', { cx: ax, cy: ay, r: scl, fill: 'rgba(166,255,46,0.06)', stroke: C.acc, 'stroke-dasharray': '5 4' }, g);
    txt(ax, ay - scl - 8, 'blockade radius Rb', C.acc, { 'text-anchor': 'middle', 'font-size': 12, class: 'minor' });
    const bx = ax + scl * St.R;
    line(ax, ay, bx, ay, { stroke: C.dim, 'stroke-dasharray': '2 3' });
    [[ax, 'A'], [bx, 'B']].forEach(([x, s]) => { el('circle', { cx: x, cy: ay, r: 9, fill: C.ink }, g); txt(x, ay + 30, s, C.ink, { 'text-anchor': 'middle', 'font-size': 14 }); });
    txt((ax + bx) / 2, ay - 8, 'R', C.mute, { 'text-anchor': 'middle', 'font-size': 13 });
    // chart
    const X0 = 50, X1 = 405, Y0 = 232, Y1 = 420, sx = f => X0 + (f / 2) * (X1 - X0), sy = p => Y1 - p * (Y1 - Y0);
    frame(X0, Y0, X1, Y1, 'Probability', [[sy(0), '0'], [sy(1), '1']], [[sx(0), '0', 'start'], [sx(0.5), '½'], [sx(1), '1'], [sx(1.5), '1½'], [sx(2), '2', 'end']], 'Time, in single-atom Rabi periods');
    const taus = [...Array(401).keys()].map(k => k / 200), P = rydbergSeries(v, taus);
    const cols = [C.dim, C.acc, C.bad];
    ['both ground', 'one excited', 'both excited'].forEach((s, j) => {
      poly(taus.map((tt, k) => [sx(tt), sy(P[k][j])]), { stroke: cols[j], 'stroke-width': j === 1 ? 2.2 : 1.6 });
      line(X0 + 8 + j * 118, Y0 + 14, X0 + 24 + j * 118, Y0 + 14, { stroke: cols[j], 'stroke-width': 2, class: 'minor' }); txt(X0 + 29 + j * 118, Y0 + 18, s, cols[j], { 'font-size': 11, class: 'minor' });
    });
    line(sx(St.tau), Y0, sx(St.tau), Y1, { stroke: C.ink, 'stroke-width': 1 });
    const now = rydbergSeries(v, [St.tau])[0], maxrr = Math.max(...P.map(p => p[2]));
    read(['Both excited now', fx(now[2], 3), `largest over the window: ${fx(maxrr, 3)}`], ['One excited now', fx(now[1], 3), v > 5 ? 'oscillates √2 times faster' : 'independent atoms'],
      'With no interaction each atom flips on its own and both are excited at half a period. Close together, the pair shares one excitation.');
    say(St.R < 0.85 ? 'Inside the blockade radius: the doubly excited state is shifted far out of resonance, so the pair oscillates between |gg⟩ and a shared single excitation, √2 times faster. This is the basis of Rydberg gates.'
      : St.R > 1.4 ? 'Far apart, the interaction is weak and the atoms behave independently.'
        : 'Near the blockade radius the blockade is partial: some double excitation leaks through.');
  }

  function renderKitaev() {
    const N = St.N, k = kitaev(N, St.mu, St.D), topo = St.mu < 2;
    set('mu', St.mu.toFixed(2)); set('D', St.D.toFixed(2)); set('N', String(N));
    $('[data-hd]').textContent = topo ? 'topological: |μ| < 2t' : 'trivial: |μ| > 2t';
    // spectrum
    const X0 = 50, X1 = 405, Y0 = 40, Y1 = 180, emax = Math.max(2.5, ...k.E) * 1.05, sy = e => Y1 - (e / emax) * (Y1 - Y0);
    frame(X0, Y0, X1, Y1, 'Excitation energies, units of t', [[sy(0), '0'], [sy(2), '2']], [], '');
    k.E.forEach((e, i) => { const x = X0 + 10 + (i + 0.5) * ((X1 - X0 - 20) / N); el('circle', { cx: x, cy: sy(e), r: i === 0 ? 5 : 3, fill: i === 0 ? C.acc : C.ink }, g); });
    // lowest-mode weights
    const Y2 = 250, Y3 = 420, mid = (Y2 + Y3) / 2, bw = (X1 - X0) / N, wmax = Math.max(...k.a, ...k.b, 1e-9);
    frame(X0, Y2, X1, Y3, 'Lowest mode on each site', [], [[X0 + bw / 2, '1'], [X1 - bw / 2, String(N)]], 'Site');
    line(X0, mid, X1, mid, { stroke: C.rule });
    for (let j = 0; j < N; j++) {
      const ha = (k.a[j] / wmax) * (mid - Y2 - 6), hb = (k.b[j] / wmax) * (Y3 - mid - 6), x = X0 + j * bw + bw * 0.15, w = bw * 0.7;
      el('rect', { x, y: mid - ha, width: w, height: Math.max(0.5, ha), fill: C.acc }, g);
      el('rect', { x, y: mid, width: w, height: Math.max(0.5, hb), fill: C.ink, opacity: 0.8 }, g);
    }
    txt(X1 - 4, Y2 + 18, '', C.acc, { 'text-anchor': 'end', 'font-size': 13 }).innerHTML = 'γ<tspan baseline-shift="sub" font-size="0.7em">a</tspan>';
    txt(X0 + 4, Y3 - 16, '', C.ink, { 'font-size': 13 }).innerHTML = 'γ<tspan baseline-shift="sub" font-size="0.7em">b</tspan>';
    read(['Lowest energy', sci(k.E[0]), 'splitting of the two end modes'], ['Gap to the next', fx(k.E[1], 3), 'in units of t'],
      'Green bars: weight of the lowest mode on one Majorana operator of each site; white: on the other.');
    say(topo ? `Two Majorana modes, one at each end, share one fermion whose energy falls exponentially with length. Add sites and watch the lowest energy drop.`
      : 'Trivial phase: the lowest mode is not pinned to the ends, and there is no zero-energy pair to store a qubit.');
  }

  function renderHom() {
    const th = St.pol * Math.PI / 180, P = hom(St.rf, St.dl, th), M = Math.cos(th) ** 2 * Math.exp(-St.dl * St.dl);
    set('dl', `${fx(St.dl, 2)} τc`); set('pol', `${St.pol}°`); set('rf', fx(St.rf, 2));
    // beam splitter sketch
    const bx = 210, by = 92;
    line(bx - 120, by, bx + 120, by, { stroke: C.dim, 'stroke-dasharray': '3 4' }); line(bx, by - 80, bx, by + 80, { stroke: C.dim, 'stroke-dasharray': '3 4' });
    el('rect', { x: bx - 30, y: by - 4, width: 60, height: 8, fill: 'rgba(250,250,247,0.35)', stroke: C.ink, transform: `rotate(-45 ${bx} ${by})` }, g);
    const dot = (x, y, col) => el('circle', { cx: x, cy: y, r: 7, fill: col, stroke: '#131314', 'stroke-width': 2 }, g);
    dot(bx - 92 - Math.max(0, St.dl) * 12, by, C.acc); dot(bx, by + 62 + Math.max(0, -St.dl) * 12, C.ink);
    txt(bx - 110, by - 14, 'photon 1', C.acc, { 'font-size': 12, class: 'minor' }); txt(bx + 14, by + 76, 'photon 2', C.ink, { 'font-size': 12, class: 'minor' });
    el('rect', { x: bx + 122, y: by - 12, width: 14, height: 24, fill: C.mute }, g); el('rect', { x: bx - 12, y: by - 96, width: 24, height: 14, fill: C.mute }, g);
    txt(bx + 142, by + 5, 'c', C.mute, { 'font-size': 14 }); txt(bx + 18, by - 84, 'd', C.mute, { 'font-size': 14 });
    // dip chart
    const X0 = 50, X1 = 405, Y0 = 228, Y1 = 410, sx = d => X0 + ((d + 3) / 6) * (X1 - X0), sy = p => Y1 - (p / 0.6) * (Y1 - Y0);
    frame(X0, Y0, X1, Y1, 'Coincidence probability', [[sy(0), '0'], [sy(0.25), '¼'], [sy(0.5), '½']], [[sx(-3), '−3', 'start'], [sx(0), '0'], [sx(3), '3', 'end']], 'Delay, in coherence times');
    poly([...Array(241).keys()].map(k => { const d = -3 + k / 40; return [sx(d), sy(hom(St.rf, d, th)[0])]; }), { stroke: C.acc, 'stroke-width': 2.2 });
    line(X0, sy(St.rf ** 2 + (1 - St.rf) ** 2), X1, sy(St.rf ** 2 + (1 - St.rf) ** 2), { stroke: C.dim, 'stroke-dasharray': '4 3' });
    txt(X1 - 4, sy(St.rf ** 2 + (1 - St.rf) ** 2) - 6, 'distinguishable photons', C.dim, { 'text-anchor': 'end', 'font-size': 11, class: 'minor' });
    el('circle', { cx: sx(St.dl), cy: sy(P[0]), r: 6, fill: C.acc, stroke: '#131314', 'stroke-width': 2 }, g);
    if (St.runs && St.runs.key === `${St.dl}|${St.pol}|${St.rf}`) { const f = St.runs.c[0] / 1000; line(sx(St.dl) - 14, sy(f), sx(St.dl) + 14, sy(f), { stroke: C.ink, 'stroke-width': 2.5 }); }
    const vis = (St.rf ** 2 + (1 - St.rf) ** 2) > 0 ? 2 * St.rf * (1 - St.rf) * Math.cos(th) ** 2 / (St.rf ** 2 + (1 - St.rf) ** 2) : 0;
    $('[data-hd]').textContent = `overlap M = ${fx(M, 3)}`;
    read(['Coincidence now', fx(P[0], 3), St.runs && St.runs.key === `${St.dl}|${St.pol}|${St.rf}` ? `trial: ${St.runs.c[0]} of 1,000` : 'one photon in each detector'], ['Dip visibility', fx(vis, 3), 'depth of the dip at zero delay'],
      `Both photons in c or both in d: ${fx(P[1], 3)} each.`);
    say(M > 0.98 && Math.abs(St.rf - 0.5) < 0.01 ? 'Identical photons arriving together on a 50:50 splitter never leave by different ports: the two ways to get one photon in each detector cancel.'
      : M < 0.02 ? 'The photons can be told apart, by timing or polarisation, so they behave like classical particles and choose ports independently.'
        : 'Partly distinguishable photons: the dip is only as deep as their overlap. Photonic gates need sources whose photons are nearly identical.');
  }

  const RENDER = { transmon: renderTransmon, ions: renderIons, rydberg: renderRydberg, hom: renderHom, kitaev: renderKitaev };
  const render = () => { g.replaceChildren(); RENDER[mode](); };
  ui.querySelectorAll('[data-r]').forEach(inp => inp.addEventListener('input', () => { St[inp.dataset.r] = Number(inp.value); render(); }));
  ui.querySelectorAll('[data-k] button').forEach(b => b.addEventListener('click', () => { St.K = Number(b.dataset.v); render(); }));
  const pairs = $('[data-pairs]');
  if (pairs) pairs.addEventListener('click', () => {
    const P = hom(St.rf, St.dl, St.pol * Math.PI / 180), c = [0, 0, 0];
    for (let i = 0; i < 1000; i++) { const u = Math.random(); c[u < P[0] ? 0 : u < P[0] + P[1] ? 1 : 2]++; }
    St.runs = { key: `${St.dl}|${St.pol}|${St.rf}`, c }; render();
  });
  const play = $('[data-play]');
  if (play) {
    const key = mode === 'ions' ? 't' : 'tau', top = mode === 'ions' ? 1 : 2, inp = ui.querySelector(`[data-r="${key}"]`);
    const stop = () => { clearInterval(St.timer); St.timer = 0; play.textContent = 'Play'; };
    play.addEventListener('click', () => {
      if (St.timer) { stop(); return; }
      if (St[key] >= top) St[key] = 0;
      play.textContent = 'Pause';
      St.timer = setInterval(() => { St[key] = Math.min(top, St[key] + top / 200); inp.value = St[key]; render(); if (St[key] >= top) stop(); }, 30);
    });
  }
  render();
}

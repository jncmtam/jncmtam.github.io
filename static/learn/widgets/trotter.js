// Trotter steps for a transverse-field Ising chain of n = 4 spins, H = -J Σ Z_i Z_{i+1} - h Σ X_i (J = 1),
// starting from |0000>. The exact evolution comes from diagonalising the 16 x 16 matrix; the product formulas
// alternate the two commuting groups of terms, first order (ZZ then X) or second order (half ZZ, X, half ZZ).
// The widget plots the average magnetisation over time and the final-state error against the number of steps.
import { el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const n = 4, D = 1 << n;
const spin = (b, i) => ((b >> (n - 1 - i)) & 1 ? -1 : 1); // qubit 1 is the most significant bit
const ezz = b => { let e = 0; for (let i = 0; i < n - 1; i++) e -= spin(b, i) * spin(b, i + 1); return e; };
const mag = b => { let m = 0; for (let i = 0; i < n; i++) m += spin(b, i); return m / n; };

/** Eigenvalues and eigenvectors of a real symmetric matrix (cyclic Jacobi). V[i][k] is entry i of vector k. */
export function jacobi(A0) {
  const N = A0.length, A = A0.map(r => r.slice()), V = A0.map((_, i) => A0.map((_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) off += A[i][j] ** 2;
    if (off < 1e-22) break;
    for (let p = 0; p < N; p++) for (let q = p + 1; q < N; q++) {
      if (Math.abs(A[p][q]) < 1e-15) continue;
      const th = 0.5 * Math.atan2(2 * A[p][q], A[q][q] - A[p][p]), c = Math.cos(th), s = Math.sin(th);
      for (let k = 0; k < N; k++) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq; }
      for (let k = 0; k < N; k++) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk; }
      for (let k = 0; k < N; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; }
    }
  }
  return { E: A.map((r, i) => r[i]), V };
}
export function hamiltonian(hx) {
  const H = [...Array(D)].map(() => new Array(D).fill(0));
  for (let b = 0; b < D; b++) { H[b][b] = ezz(b); for (let i = 0; i < n; i++) H[b][b ^ (1 << i)] -= hx; }
  return H;
}
/** Exact state at time t from |0000>, as arrays of real and imaginary parts. */
export function exact(eig, t) {
  const { E, V } = eig, re = new Array(D).fill(0), im = new Array(D).fill(0);
  for (let k = 0; k < D; k++) {
    const c = V[0][k], cr = c * Math.cos(-E[k] * t), ci = c * Math.sin(-E[k] * t);
    for (let b = 0; b < D; b++) { re[b] += V[b][k] * cr; im[b] += V[b][k] * ci; }
  }
  return [re, im];
}
function zz(st, dt) { const [re, im] = st; for (let b = 0; b < D; b++) { const a = -ezz(b) * dt, c = Math.cos(a), s = Math.sin(a), r = re[b], i = im[b]; re[b] = r * c - i * s; im[b] = r * s + i * c; } }
function xs(st, hx, dt) { // e^{+i h dt X} on every qubit
  const [re, im] = st, c = Math.cos(hx * dt), s = Math.sin(hx * dt);
  for (let q = 0; q < n; q++) {
    const m = 1 << q;
    for (let b = 0; b < D; b++) if (!(b & m)) {
      const b1 = b | m, r0 = re[b], i0 = im[b], r1 = re[b1], i1 = im[b1];
      re[b] = c * r0 - s * i1; im[b] = c * i0 + s * r1;
      re[b1] = c * r1 - s * i0; im[b1] = c * i1 + s * r0;
    }
  }
}
/** Product formula of the given order with r steps up to time T. Returns the states after each step. */
export function trotter(hx, T, r, order) {
  const st = [new Array(D).fill(0), new Array(D).fill(0)]; st[0][0] = 1;
  const out = [[st[0].slice(), st[1].slice()]], dt = T / r;
  for (let k = 0; k < r; k++) {
    if (order === 1) { zz(st, dt); xs(st, hx, dt); } else { zz(st, dt / 2); xs(st, hx, dt); zz(st, dt / 2); }
    out.push([st[0].slice(), st[1].slice()]);
  }
  return out;
}
export const magnet = ([re, im]) => { let m = 0; for (let b = 0; b < D; b++) m += (re[b] ** 2 + im[b] ** 2) * mag(b); return m; };
export function distance(a, b) { // trace distance between two pure states
  let r = 0, i = 0; for (let k = 0; k < D; k++) { r += a[0][k] * b[0][k] + a[1][k] * b[1][k]; i += a[0][k] * b[1][k] - a[1][k] * b[0][k]; }
  return Math.sqrt(Math.max(0, 1 - (r * r + i * i)));
}

export default function mount(root) {
  const S = { order: 1, r: 12, T: 3, hx: 1 };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Trotter steps for an Ising chain</span><span>4 spins · 16 amplitudes</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px"></div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Product formula</span><div class="wg-seg" data-ord><button type="button" data-v="1">First order</button><button type="button" data-v="2">Second order</button></div></div>
        <div class="wg-ctrl"><label>Trotter steps r <output data-or></output></label><input type="range" min="1" max="50" step="1" data-r aria-label="Number of Trotter steps"></div>
        <div class="wg-ctrl"><label>Total time t <output data-ot></output></label><input type="range" min="1" max="8" step="0.5" data-t aria-label="Total time"></div>
        <div class="wg-ctrl"><label>Field strength h <output data-oh></output></label><input type="range" min="0.2" max="2" step="0.1" data-h aria-label="Transverse field strength"></div>
        <div class="wg-read">
          <div class="wg-det"><h4>Error at time t</h4><div class="p" data-err></div><div class="cnt">trace distance to the exact state</div></div>
          <div class="wg-det"><h4>Gates</h4><div class="p" data-g></div><div class="cnt" data-gc></div></div>
        </div>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 480 400'); svg.setAttribute('role', 'img'); svg.style.width = '100%'; svg.style.height = 'auto';
  $('.wg-stage').appendChild(svg);
  const g = el('g', {}, svg);
  let eig = null, eigH = null;
  const RS = [1, 2, 3, 4, 5, 6, 8, 10, 13, 16, 20, 25, 32, 40, 50, 64, 80, 100];

  function render() {
    if (eigH !== S.hx) { eig = jacobi(hamiltonian(S.hx)); eigH = S.hx; }
    g.replaceChildren();
    ui.querySelectorAll('[data-ord] button').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.v) === S.order));
    $('[data-r]').value = S.r; $('[data-or]').textContent = S.r;
    $('[data-t]').value = S.T; $('[data-ot]').textContent = S.T;
    $('[data-h]').value = S.hx; $('[data-oh]').textContent = S.hx.toFixed(1);

    // magnetisation against time
    const X0 = 44, W = 420, Y0 = 26, H = 130;
    const px = t => X0 + (t / S.T) * W, py = m => Y0 + H / 2 - (m * H) / 2;
    el('rect', { x: X0, y: Y0, width: W, height: H, fill: 'none', stroke: C.rule }, g);
    el('line', { x1: X0, y1: py(0), x2: X0 + W, y2: py(0), stroke: C.faint }, g);
    [[1, '+1'], [0, '0'], [-1, '−1']].forEach(([m, s]) => { el('text', { x: X0 - 6, y: py(m) + 4, fill: C.dim, 'font-size': 11, 'text-anchor': 'end' }, g).textContent = s; });
    el('text', { x: X0, y: Y0 - 8, fill: C.mute, 'font-size': 12 }, g).textContent = 'Average magnetisation ⟨Z⟩ over time: exact (white) and Trotter (green)';
    el('text', { x: X0 + W, y: Y0 + H + 14, fill: C.dim, 'font-size': 11, 'text-anchor': 'end' }, g).textContent = `t = ${S.T}`;
    let d = '';
    for (let i = 0; i <= 160; i++) { const t = (i / 160) * S.T; d += `${i ? 'L' : 'M'}${px(t).toFixed(1)} ${py(magnet(exact(eig, t))).toFixed(1)}`; }
    el('path', { d, fill: 'none', stroke: C.ink, 'stroke-width': 1.6 }, g);
    const tr = trotter(S.hx, S.T, S.r, S.order);
    d = tr.map((st, k) => `${k ? 'L' : 'M'}${px((k * S.T) / S.r).toFixed(1)} ${py(magnet(st)).toFixed(1)}`).join('');
    el('path', { d, fill: 'none', stroke: C.acc, 'stroke-width': 1.6, opacity: 0.85 }, g);
    if (S.r <= 50) tr.forEach((st, k) => el('circle', { cx: px((k * S.T) / S.r), cy: py(magnet(st)), r: 2.6, fill: C.acc }, g));

    // error against the number of steps, log-log
    const ex = exact(eig, S.T), err = (r, o) => distance(trotter(S.hx, S.T, r, o).pop(), ex);
    const E0 = 200, EH = 160, LX = [0, 2], LY = [-6, 0];
    const qx = r => X0 + ((Math.log10(r) - LX[0]) / (LX[1] - LX[0])) * W, qy = e => E0 + EH - ((Math.max(LY[0], Math.log10(Math.max(e, 1e-9))) - LY[0]) / (LY[1] - LY[0])) * EH;
    el('rect', { x: X0, y: E0, width: W, height: EH, fill: 'none', stroke: C.rule }, g);
    el('text', { x: X0, y: E0 - 8, fill: C.mute, 'font-size': 12 }, g).textContent = 'Error at time t against the number of steps (both axes logarithmic)';
    for (let e = LY[0]; e <= LY[1]; e += 2) { el('line', { x1: X0, y1: qy(10 ** e), x2: X0 + W, y2: qy(10 ** e), stroke: C.faint }, g); el('text', { x: X0 - 6, y: qy(10 ** e) + 4, fill: C.dim, 'font-size': 11, 'text-anchor': 'end' }, g).textContent = e ? `10${String(e).replace('-', '⁻').replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c])}` : '1'; }
    [1, 10, 100].forEach(r => { el('text', { x: qx(r), y: E0 + EH + 14, fill: C.dim, 'font-size': 11, 'text-anchor': 'middle' }, g).textContent = r; });
    for (const o of [1, 2]) {
      const pts = RS.map(r => [qx(r), qy(err(r, o))]);
      el('path', { d: pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(''), fill: 'none', stroke: o === 1 ? C.mute : C.acc, 'stroke-width': o === S.order ? 2.4 : 1.4, opacity: o === S.order ? 1 : 0.6 }, g);
      const [lx, ly] = pts[pts.length - 1];
      el('text', { x: lx - 4, y: ly - 8, fill: o === 1 ? C.mute : C.acc, 'font-size': 11, 'text-anchor': 'end' }, g).textContent = o === 1 ? 'first order' : 'second order';
    }
    const e = err(S.r, S.order);
    el('circle', { cx: qx(S.r), cy: qy(e), r: 5.5, fill: 'none', stroke: C.ink, 'stroke-width': 2 }, g);
    $('[data-err]').textContent = e < 1e-4 ? e.toExponential(1) : e.toFixed(4);
    const zzN = S.r * (n - 1) * (S.order === 2 ? 2 : 1), xN = S.r * n;
    $('[data-g]').textContent = zzN + xN;
    $('[data-gc]').textContent = `${zzN} ZZ rotations (2 CNOTs each) and ${xN} X rotations`;
    const e2 = err(2 * S.r, S.order);
    $('.wg-foot').innerHTML = `Doubling the steps to ${2 * S.r} would cut the error from ${e.toExponential(1)} to ${e2.toExponential(1)}, a factor of ${(e / e2).toFixed(1)}. ${S.order === 1 ? 'First order: about 2, since the error falls like 1/r.' : 'Second order: about 4, since the error falls like 1/r².'}`;
  }
  ui.querySelectorAll('[data-ord] button').forEach(b => b.addEventListener('click', () => { S.order = Number(b.dataset.v); render(); }));
  $('[data-r]').addEventListener('input', e => { S.r = Number(e.target.value); render(); });
  $('[data-t]').addEventListener('input', e => { S.T = Number(e.target.value); render(); });
  $('[data-h]').addEventListener('input', e => { S.hx = Number(e.target.value); render(); });
  render();
}

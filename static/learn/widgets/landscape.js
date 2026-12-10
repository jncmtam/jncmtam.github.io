// Variational algorithms on a two-parameter landscape (data-mode):
//   "vqe"  H = -Z1 Z2 - g (X1 + X2) on two qubits, ansatz Ry(θ1) ⊗ Ry(θ2) then CNOT 1→2; minimise the energy.
//   "qaoa" MaxCut on a five-node graph, one QAOA layer e^{-iβB} e^{-iγC} |+>^5; maximise the expected cut.
// The map shows the exact value over the two parameters. The optimiser estimates the value and its gradient
// from a finite number of shots per Pauli term (Gaussian approximation to the binomial noise) and takes
// gradient steps; the path is drawn on the map.
import { el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const gauss = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
const mix = (a, b, t) => { const p = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };

// ---- VQE: two qubits, real amplitudes [a00, a01, a10, a11] (qubit 1 is the left bit)
export function vqeState(t1, t2) {
  const c1 = Math.cos(t1 / 2), s1 = Math.sin(t1 / 2), c2 = Math.cos(t2 / 2), s2 = Math.sin(t2 / 2);
  return [c1 * c2, c1 * s2, s1 * s2, s1 * c2]; // Ry ⊗ Ry, then CNOT swaps |10> and |11>
}
/** Expectations of Z1Z2, X1 and X2 for a real two-qubit state. */
export function vqeTerms([a, b, c, d]) {
  return { zz: a * a - b * b - c * c + d * d, x1: 2 * (a * c + b * d), x2: 2 * (a * b + c * d) };
}
export const vqeEnergy = (t, g) => { const e = vqeTerms(vqeState(t[0], t[1])); return -e.zz - g * (e.x1 + e.x2); };
export const vqeGround = g => -Math.sqrt(1 + 4 * g * g);

// ---- QAOA on a fixed five-node graph
export const EDGES = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2]];
const NQ = 5, DQ = 1 << NQ;
const cut = b => EDGES.reduce((s, [i, j]) => s + (((b >> i) & 1) !== ((b >> j) & 1) ? 1 : 0), 0);
export const MAXCUT = Math.max(...[...Array(DQ).keys()].map(cut));
export function qaoaState(gm, bt) {
  const re = new Array(DQ), im = new Array(DQ), a = 1 / Math.sqrt(DQ);
  for (let b = 0; b < DQ; b++) { const ph = -gm * cut(b); re[b] = a * Math.cos(ph); im[b] = a * Math.sin(ph); }
  const c = Math.cos(bt), s = Math.sin(bt); // e^{-iβX} on every qubit
  for (let q = 0; q < NQ; q++) {
    const m = 1 << q;
    for (let b = 0; b < DQ; b++) if (!(b & m)) {
      const b1 = b | m, r0 = re[b], i0 = im[b], r1 = re[b1], i1 = im[b1];
      re[b] = c * r0 + s * i1; im[b] = c * i0 - s * r1;
      re[b1] = c * r1 + s * i0; im[b1] = c * i1 - s * r0;
    }
  }
  return [re, im];
}
export function qaoaCut(p) { const [re, im] = qaoaState(p[0], p[1]); let f = 0; for (let b = 0; b < DQ; b++) f += (re[b] ** 2 + im[b] ** 2) * cut(b); return f; }

export default function mount(root) {
  const mode = root.dataset.mode || 'vqe';
  const Q = mode === 'qaoa';
  const R = Q ? [[0, Math.PI], [0, Math.PI / 2]] : [[-Math.PI, Math.PI], [-Math.PI, Math.PI]];
  const S = { g: 0.6, shots: 0, p: Q ? [0.35, 0.2] : [2.4, -2.0], path: [], hist: [], timer: 0, sample: null };
  const value = p => (Q ? qaoaCut(p) : vqeEnergy(p, S.g));
  // a shot-noise estimate: each Pauli term measured with S.shots shots
  function estimate(p) {
    if (!S.shots) return value(p);
    if (Q) { // the cut is a sum of six terms (1 - Z_i Z_j)/2, each estimated from its own shots
      const [re, im] = qaoaState(p[0], p[1]); let f = 0;
      for (const [i, j] of EDGES) {
        let z = 0; for (let b = 0; b < DQ; b++) z += (re[b] ** 2 + im[b] ** 2) * ((((b >> i) ^ (b >> j)) & 1) ? -1 : 1);
        const zh = Math.max(-1, Math.min(1, z + gauss() * Math.sqrt(Math.max(0, 1 - z * z) / S.shots)));
        f += (1 - zh) / 2;
      }
      return f;
    }
    const e = vqeTerms(vqeState(p[0], p[1])), noisy = x => Math.max(-1, Math.min(1, x + gauss() * Math.sqrt(Math.max(0, 1 - x * x) / S.shots)));
    return -noisy(e.zz) - S.g * (noisy(e.x1) + noisy(e.x2));
  }
  function grad(p) {
    if (!Q) return [0, 1].map(k => { const a = p.slice(), b = p.slice(); a[k] += Math.PI / 2; b[k] -= Math.PI / 2; return (estimate(a) - estimate(b)) / 2; });
    const hh = 0.12; return [0, 1].map(k => { const a = p.slice(), b = p.slice(); a[k] += hh; b[k] -= hh; return (estimate(a) - estimate(b)) / (2 * hh); });
  }
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · ${Q ? 'QAOA for MaxCut' : 'A variational eigensolver'}</span><span>${Q ? `5 nodes · 6 edges · best cut ${MAXCUT}` : '2 qubits · 2 parameters'}</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px"></div>
      <div class="wg-side">
        ${Q ? '' : '<div class="wg-ctrl"><label>Field g in H = −Z₁Z₂ − g(X₁ + X₂) <output data-og></output></label><input type="range" min="0.1" max="2" step="0.1" data-g aria-label="Field strength g"></div>'}
        <div class="wg-ctrl"><span class="wg-lab">Shots per term</span><div class="wg-seg" data-shots><button type="button" data-v="0">Exact</button><button type="button" data-v="10000">10,000</button><button type="button" data-v="1000">1,000</button><button type="button" data-v="100">100</button></div></div>
        <div class="wg-row">
          <button type="button" class="wg-btn" data-step>One step</button>
          <button type="button" class="wg-btn primary" data-run>Run 30 steps</button>
          <button type="button" class="wg-btn" data-reset>Clear path</button>
          ${Q ? '<button type="button" class="wg-btn" data-sample>Sample a cut</button>' : ''}
        </div>
        <p class="wg-note">Click the map to choose where the optimiser starts.</p>
        <div class="wg-read">
          <div class="wg-det"><h4>${Q ? 'Expected cut' : 'Energy'} here</h4><div class="p" data-val></div><div class="cnt" data-vc></div></div>
          <div class="wg-det"><h4>${Q ? 'Best possible' : 'Ground energy'}</h4><div class="p" data-best></div><div class="cnt" data-bc></div></div>
        </div>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 480 330'); svg.setAttribute('role', 'img'); svg.style.width = '100%'; svg.style.height = 'auto';
  $('.wg-stage').appendChild(svg);
  const gMap = el('g', {}, svg), gTop = el('g', {}, svg);
  const MX = 34, MY = 16, MS = 270, G = 45;
  const toPx = p => [MX + ((p[0] - R[0][0]) / (R[0][1] - R[0][0])) * MS, MY + MS - ((p[1] - R[1][0]) / (R[1][1] - R[1][0])) * MS];
  let mapKey = '';

  function drawMap() {
    const key = Q ? 'q' : `v${S.g}`;
    if (key === mapKey) return; mapKey = key;
    gMap.replaceChildren();
    const vals = [];
    for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) vals.push(value([R[0][0] + ((i + 0.5) / G) * (R[0][1] - R[0][0]), R[1][0] + ((j + 0.5) / G) * (R[1][1] - R[1][0])]));
    const lo = Math.min(...vals), hi = Math.max(...vals), cs = MS / G;
    for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
      const v = vals[i * G + j], t = Q ? (v - lo) / (hi - lo) : (hi - v) / (hi - lo); // bright = good
      el('rect', { x: MX + i * cs, y: MY + MS - (j + 1) * cs, width: cs + 0.4, height: cs + 0.4, fill: mix('#161615', '#A6FF2E', t ** 1.6) }, gMap);
    }
    el('rect', { x: MX, y: MY, width: MS, height: MS, fill: 'none', stroke: C.rule }, gMap);
    const lab = Q ? ['γ', 'β', '0', 'π', '0', 'π/2'] : ['θ₁', 'θ₂', '−π', 'π', '−π', 'π'];
    el('text', { x: MX + MS / 2, y: MY + MS + 26, fill: C.mute, 'font-size': 12, 'text-anchor': 'middle' }, gMap).textContent = lab[0];
    el('text', { x: MX - 22, y: MY + MS / 2, fill: C.mute, 'font-size': 12, 'text-anchor': 'middle' }, gMap).textContent = lab[1];
    el('text', { x: MX, y: MY + MS + 13, fill: C.dim, 'font-size': 11, class: 'minor' }, gMap).textContent = lab[2];
    el('text', { x: MX + MS, y: MY + MS + 13, fill: C.dim, 'font-size': 11, 'text-anchor': 'end' }, gMap).textContent = lab[3];
    el('text', { x: MX - 4, y: MY + MS, fill: C.dim, 'font-size': 11, 'text-anchor': 'end' }, gMap).textContent = lab[4];
    el('text', { x: MX - 4, y: MY + 9, fill: C.dim, 'font-size': 11, 'text-anchor': 'end' }, gMap).textContent = lab[5];
  }
  function render() {
    drawMap();
    gTop.replaceChildren();
    if (!Q) { $('[data-g]').value = S.g; $('[data-og]').textContent = S.g.toFixed(1); }
    ui.querySelectorAll('[data-shots] button').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.v) === S.shots));
    if (S.path.length > 1) el('path', { d: S.path.map((p, i) => { const [x, y] = toPx(p), q = S.path[i - 1], jump = q && (Math.abs(p[0] - q[0]) > (R[0][1] - R[0][0]) / 2 || Math.abs(p[1] - q[1]) > (R[1][1] - R[1][0]) / 2); return `${i && !jump ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(''), fill: 'none', stroke: C.ink, 'stroke-width': 1.6 }, gTop);
    S.path.forEach(p => { const [x, y] = toPx(p); el('circle', { cx: x, cy: y, r: 2, fill: C.ink }, gTop); });
    const [x, y] = toPx(S.p);
    el('circle', { cx: x, cy: y, r: 6, fill: 'none', stroke: C.ink, 'stroke-width': 2.2 }, gTop);

    // value against optimiser step
    const PX = 330, PY = 24, PW = 140, PH = 110, ref = Q ? MAXCUT : vqeGround(S.g), top = Q ? MAXCUT : 2 + 2 * S.g, bot = Q ? 0 : ref;
    const yv = v => PY + PH - ((v - bot) / (top - bot)) * PH;
    el('rect', { x: PX, y: PY, width: PW, height: PH, fill: 'none', stroke: C.rule }, gTop);
    el('text', { x: PX, y: PY - 8, fill: C.mute, 'font-size': 12, class: 'minor' }, gTop).textContent = Q ? 'Estimated cut by step' : 'Estimated energy by step';
    el('line', { x1: PX, y1: yv(ref), x2: PX + PW, y2: yv(ref), stroke: C.acc, 'stroke-dasharray': '4 3' }, gTop);
    el('text', { x: PX + PW, y: yv(ref) + (Q ? 12 : -4), fill: C.acc, 'font-size': 11, 'text-anchor': 'end', class: 'minor' }, gTop).textContent = Q ? `best ${MAXCUT}` : 'ground';
    if (S.hist.length > 1) el('path', { d: S.hist.map((v, i) => `${i ? 'L' : 'M'}${(PX + (i / Math.max(30, S.hist.length - 1)) * PW).toFixed(1)} ${Math.max(PY, Math.min(PY + PH, yv(v))).toFixed(1)}`).join(''), fill: 'none', stroke: C.ink, 'stroke-width': 1.5 }, gTop);

    if (Q) { // the graph, coloured by the last sampled cut
      const GX = 400, GY = 230, GR = 52, pos = [...Array(NQ).keys()].map(i => [GX + GR * Math.sin((2 * Math.PI * i) / NQ), GY - GR * Math.cos((2 * Math.PI * i) / NQ)]);
      el('text', { x: PX, y: 160, fill: C.mute, 'font-size': 12, class: 'minor' }, gTop).textContent = S.sample === null ? 'The graph' : `Sampled cut: ${cut(S.sample)} edges`;
      for (const [i, j] of EDGES) {
        const crossed = S.sample !== null && (((S.sample >> i) ^ (S.sample >> j)) & 1);
        el('line', { x1: pos[i][0], y1: pos[i][1], x2: pos[j][0], y2: pos[j][1], stroke: crossed ? C.acc : C.dim, 'stroke-width': crossed ? 2.6 : 1.4 }, gTop);
      }
      pos.forEach(([px, py], i) => el('circle', { cx: px, cy: py, r: 9, fill: S.sample !== null && (S.sample >> i) & 1 ? C.ink : '#161615', stroke: C.ink, 'stroke-width': 1.5 }, gTop));
    } else { // the ansatz
      const AX = 330, AY = 190;
      el('text', { x: AX, y: 160, fill: C.mute, 'font-size': 12, class: 'minor' }, gTop).textContent = 'The ansatz';
      [0, 1].forEach(q => { el('line', { x1: AX, y1: AY + q * 46, x2: AX + 140, y2: AY + q * 46, stroke: C.dim }, gTop); el('text', { x: AX - 4, y: AY + q * 46 + 4, fill: C.dim, 'font-size': 11, 'text-anchor': 'end', class: 'minor' }, gTop).textContent = `q${q + 1}`; });
      [0, 1].forEach(q => { el('rect', { x: AX + 12, y: AY + q * 46 - 13, width: 52, height: 26, fill: '#1D1D1B', stroke: C.ink }, gTop); el('text', { x: AX + 38, y: AY + q * 46 + 5, fill: C.ink, 'font-size': 12, class: 'boxed', 'text-anchor': 'middle' }, gTop).textContent = `Ry(θ${q ? '₂' : '₁'})`; });
      el('line', { x1: AX + 100, y1: AY, x2: AX + 100, y2: AY + 46 + 10, stroke: C.ink, 'stroke-width': 1.5 }, gTop);
      el('circle', { cx: AX + 100, cy: AY, r: 4, fill: C.ink }, gTop);
      el('circle', { cx: AX + 100, cy: AY + 46, r: 10, fill: 'none', stroke: C.ink, 'stroke-width': 1.5 }, gTop);
      el('line', { x1: AX + 90, y1: AY + 46, x2: AX + 110, y2: AY + 46, stroke: C.ink, 'stroke-width': 1.5 }, gTop);
    }
    const v = value(S.p);
    $('[data-val]').textContent = v.toFixed(3);
    $('[data-vc]').textContent = Q ? `ratio to the best cut ${(v / MAXCUT).toFixed(3)}` : `${(v - vqeGround(S.g)).toFixed(3)} above the ground energy`;
    $('[data-best]').textContent = Q ? MAXCUT : vqeGround(S.g).toFixed(3);
    $('[data-bc]').textContent = Q ? 'edges cut by the best partition' : '−√(1 + 4g²), from exact diagonalisation';
  }
  function step() {
    const gr = grad(S.p), eta = Q ? -0.06 : 0.35; // ascent for the cut, descent for the energy
    S.p = S.p.map((x, k) => x - eta * gr[k]);
    S.p = Q ? S.p.map((x, k) => Math.max(R[k][0], Math.min(R[k][1], x))) // QAOA: stay inside the map
      : S.p.map(x => ((((x + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI); // VQE: angles wrap round
    S.path.push(S.p.slice()); S.hist.push(estimate(S.p));
  }
  function stop() { clearInterval(S.timer); S.timer = 0; $('[data-run]').textContent = 'Run 30 steps'; }
  function start(p) { stop(); S.p = p; S.path = [p.slice()]; S.hist = [estimate(p)]; S.sample = null; render(); }
  $('[data-step]').addEventListener('click', () => { if (!S.path.length) start(S.p); step(); render(); report(); });
  $('[data-run]').addEventListener('click', () => {
    if (S.timer) { stop(); return; }
    if (!S.path.length) start(S.p);
    let k = 0; $('[data-run]').textContent = 'Stop';
    S.timer = setInterval(() => { step(); render(); if (++k >= 30) { stop(); report(); } }, 70);
  });
  $('[data-reset]').addEventListener('click', () => { start(S.p); say('Path cleared.'); });
  if (Q) $('[data-sample]').addEventListener('click', () => {
    const [re, im] = qaoaState(S.p[0], S.p[1]); let r = Math.random(), b = 0;
    for (; b < DQ - 1; b++) { r -= re[b] ** 2 + im[b] ** 2; if (r < 0) break; }
    S.sample = b; render();
    say(`Measured ${b.toString(2).padStart(NQ, '0').split('').reverse().join('')}: nodes marked white are on one side. It cuts ${cut(b)} of the ${EDGES.length} edges${cut(b) === MAXCUT ? ', a best cut' : ''}.`);
  });
  ui.querySelectorAll('[data-shots] button').forEach(b => b.addEventListener('click', () => { S.shots = Number(b.dataset.v); render(); say(S.shots ? `Each term is now estimated from ${S.shots.toLocaleString('en')} shots: the estimates, and the gradients, are noisy.` : 'Exact expectation values, as if from infinitely many shots.'); }));
  if (!Q) $('[data-g]').addEventListener('input', e => { S.g = Number(e.target.value); start(S.p); say(`g = ${S.g.toFixed(1)}. The ground energy is ${vqeGround(S.g).toFixed(3)}.`); });
  svg.addEventListener('click', e => {
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const q = pt.matrixTransform(svg.getScreenCTM().inverse());
    if (q.x < MX || q.x > MX + MS || q.y < MY || q.y > MY + MS) return;
    start([R[0][0] + ((q.x - MX) / MS) * (R[0][1] - R[0][0]), R[1][0] + ((MY + MS - q.y) / MS) * (R[1][1] - R[1][0])]);
    say('New starting point. Press One step or Run.');
  });
  function report() {
    const v = value(S.p);
    say(Q ? `After ${S.path.length - 1} steps the expected cut is ${v.toFixed(2)} of a possible ${MAXCUT}. One QAOA layer cannot reach the best cut with certainty; sampling the state many times usually finds it.`
      : `After ${S.path.length - 1} steps the energy is ${v.toFixed(3)}, ${(v - vqeGround(S.g)).toFixed(3)} above the ground energy.${S.shots ? ' With finite shots the path jitters and stalls at the noise level.' : ''}`);
  }
  start(S.p);
  say(Q ? 'Bright regions cut more edges on average. Click a starting point and run the optimiser.' : 'Bright regions have lower energy. Click a starting point and run the optimiser.');
}

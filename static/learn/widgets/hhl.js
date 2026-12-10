// The linear-systems algorithm on a 2 x 2 example. A = R diag(1, 1/κ) R^T has eigenvalues 1 and 1/κ along
// directions at angle φ and φ + 90°. The state |b> is split along the eigenvectors; the algorithm multiplies
// each part by C/λ with C = 1/κ, which succeeds (the ancilla reads 1) with probability Σ |b_j|² (C/λ_j)².
// The widget draws b, the normalised solution |x> ∝ A⁻¹ b, and the image of the unit circle under A.
import { el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const D = Math.PI / 180;

export function solve(kappa, phi, beta) {
  const e1 = [Math.cos(phi), Math.sin(phi)], e2 = [-Math.sin(phi), Math.cos(phi)], b = [Math.cos(beta), Math.sin(beta)];
  const b1 = b[0] * e1[0] + b[1] * e1[1], b2 = b[0] * e2[0] + b[1] * e2[1]; // components along the eigenvectors
  const x = [b1 * e1[0] + kappa * b2 * e2[0], b1 * e1[1] + kappa * b2 * e2[1]]; // A^{-1} b
  const nx = Math.hypot(...x), p = b1 * b1 / (kappa * kappa) + b2 * b2;
  return { e1, e2, b, b1, b2, x: [x[0] / nx, x[1] / nx], norm: nx, p };
}

export default function mount(root) {
  const S = { kappa: 10, phi: 30, beta: 60 };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Inverting a 2 × 2 matrix the quantum way</span><span data-hd></span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px"></div>
      <div class="wg-side">
        <div class="wg-ctrl"><label>Condition number κ <output data-ok></output></label><input type="range" min="0" max="2" step="0.05" data-k aria-label="Condition number, as a power of ten"></div>
        <div class="wg-ctrl"><label>Direction of b <output data-ob></output></label><input type="range" min="0" max="180" step="1" data-b aria-label="Direction of b in degrees"></div>
        <div class="wg-ctrl"><label>Eigenvector angle φ <output data-op></output></label><input type="range" min="0" max="180" step="1" data-p aria-label="Eigenvector angle in degrees"></div>
        <div class="wg-read">
          <div class="wg-det"><h4>Inversion succeeds</h4><div class="p" data-s></div><div class="cnt" data-sc></div></div>
          <div class="wg-det"><h4>Solution |x⟩</h4><div class="p" data-x style="font-size:20px"></div><div class="cnt">entries of the normalised solution</div></div>
        </div>
        <p class="wg-note" data-note></p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 400 340'); svg.setAttribute('role', 'img'); svg.style.width = '100%'; svg.style.height = 'auto';
  $('.wg-stage').appendChild(svg);
  const g = el('g', {}, svg);
  $('[data-k]').value = Math.log10(S.kappa); $('[data-b]').value = S.beta; $('[data-p]').value = S.phi;
  const O = [200, 170], U = 130, P = ([x, y], k = 1) => [O[0] + U * k * x, O[1] - U * k * y];
  const arrow = (v, stroke, w, label, dy = -6, k = 1) => {
    const [X, Y] = P(v, k);
    el('line', { x1: O[0], y1: O[1], x2: X, y2: Y, stroke, 'stroke-width': w, 'stroke-linecap': 'round' }, g);
    el('circle', { cx: X, cy: Y, r: w + 1.5, fill: stroke }, g);
    if (label) el('text', { x: X + (v[0] >= 0 ? 8 : -8), y: Y + dy, fill: stroke, 'font-size': 14, 'text-anchor': v[0] >= 0 ? 'start' : 'end' }, g).textContent = label;
  };
  function render() {
    const k = S.kappa, r = solve(k, S.phi * D, S.beta * D);
    g.replaceChildren();
    $('[data-ok]').textContent = k < 10 ? k.toFixed(1) : Math.round(k);
    $('[data-ob]').textContent = `${S.beta}°`; $('[data-op]').textContent = `${S.phi}°`;
    $('[data-hd]').textContent = `eigenvalues 1 and 1/${k < 10 ? k.toFixed(1) : Math.round(k)}`;
    el('circle', { cx: O[0], cy: O[1], r: U, fill: 'none', stroke: C.faint }, g);
    // image of the unit circle under A: an ellipse with semi-axes 1 and 1/κ along the eigenvectors
    el('ellipse', { cx: O[0], cy: O[1], rx: U, ry: Math.max(0.5, U / k), transform: `rotate(${-S.phi} ${O[0]} ${O[1]})`, fill: 'rgba(166,255,46,0.06)', stroke: C.rule, 'stroke-dasharray': '4 3' }, g);
    for (const [e, lab] of [[r.e1, 'λ = 1'], [r.e2, `λ = 1/${k < 10 ? k.toFixed(1) : Math.round(k)}`]]) {
      const [x1, y1] = P(e, -1.22), [x2, y2] = P(e, 1.22);
      el('line', { x1, y1, x2, y2, stroke: C.dim, 'stroke-dasharray': '2 4' }, g);
      el('text', { x: x2 + (e[0] >= 0 ? 4 : -4), y: y2 + (e[1] >= 0 ? -2 : 12), fill: C.dim, 'font-size': 12, 'text-anchor': e[0] >= 0 ? 'start' : 'end', class: 'minor' }, g).textContent = lab;
    }
    arrow(r.x, C.acc, 3.5, '|x⟩', 16);
    arrow(r.b, C.ink, 1.8, '|b⟩', -8);
    el('text', { x: 8, y: 330, fill: C.mute, 'font-size': 12, class: 'minor' }, g).textContent = 'Dashed ellipse: the unit circle after A. The solution leans towards the small eigenvalue.';
    $('[data-s]').textContent = r.p > 0.01 ? `${(100 * r.p).toFixed(1)}%` : `${(100 * r.p).toPrecision(2)}%`;
    $('[data-sc]').textContent = `about ${Math.ceil(1 / r.p).toLocaleString('en-US')} tries, or ${Math.ceil(Math.PI / (4 * Math.asin(Math.sqrt(Math.min(1, r.p)))))} rounds with amplitude amplification`;
    $('[data-x]').textContent = `(${r.x[0].toFixed(3)}, ${r.x[1].toFixed(3)})`;
    $('[data-note]').innerHTML = `|b⟩ has weight ${(r.b1 * r.b1).toFixed(2)} on the λ = 1 direction and ${(r.b2 * r.b2).toFixed(2)} on the λ = 1/κ direction. Inverting multiplies them by 1 and κ.`;
    $('.wg-foot').innerHTML = r.p < 0.05
      ? `Most of |b⟩ lies along the large eigenvalue, which inversion shrinks relative to the rest: the ancilla rarely reads 1. The success probability can be as small as 1/κ² = ${(1 / (k * k)).toPrecision(2)}.`
      : 'Reading the answer is the other cost: each success gives one sample of |x⟩, so estimating N entries to ±ε takes about N/ε² successes.';
  }
  $('[data-k]').addEventListener('input', e => { S.kappa = 10 ** Number(e.target.value); render(); });
  $('[data-b]').addEventListener('input', e => { S.beta = Number(e.target.value); render(); });
  $('[data-p]').addEventListener('input', e => { S.phi = Number(e.target.value); render(); });
  render();
}

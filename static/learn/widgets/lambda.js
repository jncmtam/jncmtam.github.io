// Projecting a surface-code memory from measured numbers. Points are Google Quantum AI's published logical
// errors per cycle: distance 3 and 5 from the 2023 paper, distance 7 from the 2025 paper. The projection
// assumes the suppression factor Lambda stays fixed: eps(d) = eps7 / Lambda^((d - 7) / 2).
import { el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const DATA = [
  { d: 3, e: 3.028e-2, src: '2023: d = 3 and 5' },
  { d: 5, e: 2.914e-2, src: '' },
  { d: 7, e: 1.43e-3, src: '2025: d = 7' },
];
const E7 = 1.43e-3, MEAS = 2.14;
export function need(lam, target) {
  if (lam <= 1) return null;
  const steps = Math.max(0, Math.ceil(Math.log(E7 / target) / Math.log(lam) - 1e-9));
  const d = 7 + 2 * steps;
  return { d, steps, eps: E7 / lam ** steps, q: 2 * d * d - 1 };
}
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = n => String(n).split('').map(c => SUP[c]).join('');

export default function mount(root) {
  const St = { lam: MEAS, t: -9 };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · From three points to a machine</span><span>surface-code memory</span></div>
    <div class="wg-body">
      <div class="wg-stage"><div data-svg></div></div>
      <div class="wg-side">
        <div class="wg-ctrl" data-lm><label>Suppression factor, Λ <output></output></label>
          <input type="range" min="1.05" max="10" step="0.01" aria-label="Suppression factor Lambda"></div>
        <div class="wg-row"><button type="button" class="wg-btn" data-meas>Use the measured 2.14</button></div>
        <div class="wg-ctrl"><span class="wg-lab">Target error per cycle</span>
          <div class="wg-seg" role="group" aria-label="Target logical error per cycle" data-tg>
            <button type="button" data-v="-6">10⁻⁶</button><button type="button" data-v="-9">10⁻⁹</button><button type="button" data-v="-12">10⁻¹²</button>
          </div></div>
        <div class="wg-read">
          <div class="wg-det"><h4>Distance needed</h4><div class="p" data-d></div><div class="cnt" data-d2></div></div>
          <div class="wg-det"><h4>Qubits per logical qubit</h4><div class="p" data-q></div><div class="cnt" data-q2></div></div>
        </div>
        <p class="wg-note">Points: Google Quantum AI's measured errors per cycle. The line assumes Λ stays the same as the code grows, which no experiment has yet shown beyond distance 7.</p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };
  const W = 560, HH = 380, L = 66, R = 536, T = 24, B = 326, DMAX = 67, LO = -13;
  const X = d => L + ((d - 3) / (DMAX - 3)) * (R - L), Y = lv => T + (lv / LO) * (B - T);
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${HH}`); svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Logical error per cycle against code distance, with measured points and a projection');
  $('[data-svg]').appendChild(svg);
  const mono = { 'font-family': 'JetBrains Mono, ui-monospace, monospace' };
  const txt = (x, y, s, a = {}) => { const t = el('text', { x, y, fill: C.mute, 'font-size': 12, 'text-anchor': 'middle', 'dominant-baseline': 'middle', ...mono, ...a }, svg); t.textContent = s; return t; };

  function draw() {
    svg.replaceChildren();
    for (let e = 0; e >= LO + 1; e -= 3) {
      el('line', { x1: L, y1: Y(e), x2: R, y2: Y(e), stroke: C.faint }, svg);
      txt(L - 8, Y(e), e ? `10${sup(e)}` : '1', { 'text-anchor': 'end', class: 'boxed' });
    }
    for (let d = 3; d <= DMAX; d += 6) txt(X(d), B + 16, String(d), { class: 'boxed' });
    txt((L + R) / 2, B + 38, 'code distance d', { fill: C.dim, class: 'minor' });
    txt(R, T - 12, 'logical error per cycle', { fill: C.dim, 'text-anchor': 'end', class: 'minor' });
    el('line', { x1: L, y1: B, x2: R, y2: B, stroke: C.rule }, svg);
    // target
    el('line', { x1: L, y1: Y(St.t), x2: R, y2: Y(St.t), stroke: C.mute, 'stroke-dasharray': '2 4' }, svg);
    txt(R - 4, Y(St.t) - 10, 'target', { 'text-anchor': 'end', fill: C.mute, class: 'minor' });
    // projection
    const pts = [];
    for (let d = 7; d <= DMAX; d += 2) { const lv = Math.log10(E7 / St.lam ** ((d - 7) / 2)); if (lv < LO) break; pts.push([X(d), Y(lv)]); }
    if (pts.length > 1) el('path', { d: 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L'), fill: 'none', stroke: C.acc, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, svg);
    const n = need(St.lam, 10 ** St.t);
    if (n && n.d <= DMAX) {
      el('line', { x1: X(n.d), y1: Y(Math.log10(n.eps)), x2: X(n.d), y2: B, stroke: C.acc, 'stroke-dasharray': '1 3' }, svg);
      el('circle', { cx: X(n.d), cy: Y(Math.log10(n.eps)), r: 6, fill: 'none', stroke: C.acc, 'stroke-width': 2 }, svg);
      txt(X(n.d) + 8, Y(Math.log10(n.eps)) + 16, `d = ${n.d}`, { 'text-anchor': 'start', fill: C.acc });
    } else if (n) txt(R - 4, B - 14, `d = ${n.d}: off the plot`, { 'text-anchor': 'end', fill: C.acc });
    // data
    DATA.forEach((p, i) => {
      const x = X(p.d), y = Y(Math.log10(p.e)), last = i === 2;
      el('circle', { cx: x, cy: y, r: 5.5, fill: last ? C.acc : C.ink }, svg);
      if (p.src) txt(x + (last ? 12 : 4), y + (last ? 16 : -16), p.src, { 'text-anchor': 'start', fill: last ? C.acc : C.ink, 'font-size': 11, class: 'minor' });
    });
  }

  function render() {
    $('[data-lm] output').textContent = St.lam.toFixed(2);
    $('[data-lm] input').value = St.lam;
    ui.querySelectorAll('[data-tg] button').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.v) === St.t));
    const n = need(St.lam, 10 ** St.t);
    $('[data-d]').textContent = n.d;
    $('[data-d2]').textContent = `${n.steps} step${n.steps === 1 ? '' : 's'} of two beyond d = 7`;
    $('[data-q]').textContent = n.q.toLocaleString('en-US');
    $('[data-q2]').textContent = `${Math.floor(1e6 / n.q).toLocaleString('en-US')} logical qubits per million`;
    draw();
    say(Math.abs(St.lam - MEAS) < 0.005
      ? `With the measured Λ = 2.14, reaching 10${sup(St.t)} per cycle takes distance ${n.d} and ${n.q.toLocaleString('en-US')} physical qubits for one logical qubit. Λ is roughly the threshold divided by the physical error rate, so halving the physical error rate would roughly double it. Try Λ = 4.`
      : `At Λ = ${St.lam.toFixed(2)}, the target needs distance ${n.d}: ${n.q.toLocaleString('en-US')} physical qubits per logical qubit${n.q > 20000 ? ', more than any quantum processor yet built holds in total' : ''}. Each step of two in distance divides the error by Λ, so the qubit count falls quickly as Λ grows.`);
  }
  $('[data-lm] input').addEventListener('input', e => { St.lam = Number(e.target.value); render(); });
  $('[data-meas]').addEventListener('click', () => { St.lam = MEAS; render(); });
  ui.querySelectorAll('[data-tg] button').forEach(b => b.addEventListener('click', () => { St.t = Number(b.dataset.v); render(); }));
  render();
}

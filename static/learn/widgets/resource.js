// A back-of-envelope resource estimator for a surface-code quantum computer. Model, stated in the widget:
// logical error per patch per code cycle 0.1 (p/0.01)^((d+1)/2); Toffolis run one after another, each taking
// d code cycles; the smallest odd d keeps the total chance of a logical failure below 1%; each logical qubit
// is a patch of 2d^2 physical qubits, and routing and magic-state factories double the area.
import { el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const PTH = 0.01, BUDGET = 0.01;
export const pL = (d, p) => 0.1 * (p / PTH) ** ((d + 1) / 2);
export function estimate(Q, NT, p, tc) {
  if (p >= PTH) return null;
  for (let d = 3; d <= 201; d += 2) {
    const cycles = NT * d, fail = Q * cycles * pL(d, p);
    if (fail <= BUDGET) return { d, phys: 2 * Q * 2 * d * d, time: cycles * tc, fail };
  }
  return null;
}
export function fmtTime(s) {
  if (s < 1) return `${(s * 1e3).toPrecision(2)} ms`;
  if (s < 120) return `${s.toPrecision(2)} s`;
  if (s < 7200) return `${(s / 60).toPrecision(2)} min`;
  if (s < 172800) return `${(s / 3600).toPrecision(2)} hours`;
  if (s < 3.15e7 * 2) return `${(s / 86400).toPrecision(2)} days`;
  return `${(s / 3.156e7).toPrecision(2)} years`;
}
export function fmtCount(n) {
  if (n < 1e4) return Math.round(n).toLocaleString('en-US');
  if (n < 1e6) return `${(n / 1e3).toPrecision(3)} thousand`;
  if (n < 1e9) return `${(n / 1e6).toPrecision(3)} million`;
  return `${(n / 1e9).toPrecision(3)} billion`;
}
const PRESETS = {
  rsa: { Q: 6189, NT: 2.62e9, label: 'RSA-2048' },
  mid: { Q: 1000, NT: 1e9, label: 'Mid-size' },
  small: { Q: 100, NT: 1e6, label: 'Small' },
};
const sup = n => String(n).replace(/-/g, '⁻').replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);

export default function mount(root) {
  const S = { Q: 6189, NT: 2.62e9, p: 1e-3, tc: 1e-6, preset: 'rsa' };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · From algorithm to machine</span><span>surface code, toy model</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px"></div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Algorithm</span><div class="wg-seg" data-ps>${Object.entries(PRESETS).map(([k, v]) => `<button type="button" data-v="${k}">${v.label}</button>`).join('')}</div></div>
        <div class="wg-ctrl"><label>Logical qubits <output data-oq></output></label><input type="range" min="1" max="4" step="0.01" data-q aria-label="Logical qubits, as a power of ten"></div>
        <div class="wg-ctrl"><label>Toffoli gates <output data-on></output></label><input type="range" min="4" max="12" step="0.01" data-n aria-label="Toffoli count, as a power of ten"></div>
        <div class="wg-ctrl"><label>Physical error rate <output data-op></output></label><input type="range" min="-4" max="-2.05" step="0.01" data-p aria-label="Physical error rate, as a power of ten"></div>
        <div class="wg-ctrl"><label>Code cycle time <output data-ot></output></label><input type="range" min="-7" max="-3" step="0.05" data-t aria-label="Code cycle time in seconds, as a power of ten"></div>
        <div class="wg-read">
          <div class="wg-det"><h4>Code distance</h4><div class="p" data-d></div><div class="cnt" data-dc></div></div>
          <div class="wg-det"><h4>Physical qubits</h4><div class="p" data-ph></div><div class="cnt" data-pc></div></div>
          <div class="wg-det"><h4>Run time</h4><div class="p" data-rt></div><div class="cnt" data-rc></div></div>
        </div>
      </div>
    </div>
    <p class="wg-note">Model: logical error per patch per cycle 0.1 (p/1%)<sup>(d+1)/2</sup>; Toffolis one after another, d cycles each; total failure kept below 1%; 2d² qubits per patch, doubled for routing and factories.</p>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 420 300'); svg.setAttribute('role', 'img'); svg.style.width = '100%'; svg.style.height = 'auto';
  $('.wg-stage').appendChild(svg);
  const g = el('g', {}, svg);
  const X0 = 58, X1 = 400, Y0 = 26, Y1 = 250, LX = [-4, -2], LY = [3, 10];
  const sx = lp => X0 + (lp - LX[0]) / (LX[1] - LX[0]) * (X1 - X0);
  const sy = ly => Y1 - (Math.min(LY[1], Math.max(LY[0], ly)) - LY[0]) / (LY[1] - LY[0]) * (Y1 - Y0);
  function syncInputs() {
    $('[data-q]').value = Math.log10(S.Q); $('[data-n]').value = Math.log10(S.NT);
    $('[data-p]').value = Math.log10(S.p); $('[data-t]').value = Math.log10(S.tc);
  }
  function render() {
    g.replaceChildren();
    ui.querySelectorAll('[data-ps] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.preset));
    $('[data-oq]').textContent = fmtCount(S.Q);
    $('[data-on]').textContent = `10${sup(Math.log10(S.NT).toFixed(1))}`;
    $('[data-op]').textContent = `${(S.p * 100).toPrecision(2)}%`;
    $('[data-ot]').textContent = S.tc < 1e-6 ? `${Math.round(S.tc * 1e9)} ns` : S.tc < 1e-3 ? `${(S.tc * 1e6).toPrecision(2)} µs` : `${(S.tc * 1e3).toPrecision(2)} ms`;
    // axes
    for (let e = LY[0]; e <= LY[1]; e++) {
      el('line', { x1: X0, y1: sy(e), x2: X1, y2: sy(e), stroke: e === LY[0] ? C.rule : C.faint }, g);
      el('text', { x: X0 - 6, y: sy(e) + 4, fill: C.dim, 'font-size': 11, 'text-anchor': 'end', class: e % 2 ? 'minor' : '' }, g).textContent = `10${sup(e)}`;
    }
    for (const e of [-4, -3, -2]) {
      el('line', { x1: sx(e), y1: Y0, x2: sx(e), y2: Y1, stroke: C.faint }, g);
      el('text', { x: sx(e), y: Y1 + 16, fill: C.dim, 'font-size': 11, 'text-anchor': 'middle' }, g).textContent = ['0.01%', '0.1%', '1%'][e + 4];
    }
    el('text', { x: (X0 + X1) / 2, y: Y1 + 34, fill: C.mute, 'font-size': 12, 'text-anchor': 'middle' }, g).textContent = 'Physical error rate';
    el('text', { x: 14, y: (Y0 + Y1) / 2, fill: C.mute, 'font-size': 12, 'text-anchor': 'middle', class: 'minor', transform: `rotate(-90 14 ${(Y0 + Y1) / 2})` }, g).textContent = 'Physical qubits';
    el('text', { x: sx(-2) - 4, y: Y0 + 12, fill: C.dim, 'font-size': 11, 'text-anchor': 'end', class: 'minor' }, g).textContent = 'threshold';
    // curve
    let d = '';
    for (let i = 0; i <= 160; i++) {
      const lp = LX[0] + (LX[1] - LX[0]) * i / 160 - 1e-6, r = estimate(S.Q, S.NT, 10 ** lp, S.tc);
      if (!r) continue;
      d += `${d ? 'L' : 'M'}${sx(lp).toFixed(1)},${sy(Math.log10(r.phys)).toFixed(1)}`;
    }
    el('path', { d, fill: 'none', stroke: C.acc, 'stroke-width': 2 }, g);
    const r = estimate(S.Q, S.NT, S.p, S.tc);
    if (r) {
      el('circle', { cx: sx(Math.log10(S.p)), cy: sy(Math.log10(r.phys)), r: 5.5, fill: C.acc, stroke: '#131314', 'stroke-width': 2 }, g);
      $('[data-d]').textContent = r.d;
      $('[data-dc]').textContent = `${fmtCount(2 * r.d * r.d)} qubits per patch`;
      $('[data-ph]').textContent = fmtCount(r.phys);
      $('[data-pc]').textContent = `for ${fmtCount(S.Q)} logical qubits`;
      $('[data-rt]').textContent = fmtTime(r.time);
      $('[data-rc]').textContent = `${fmtCount(S.NT * r.d)} code cycles`;
    } else {
      $('[data-d]').textContent = '–'; $('[data-ph]').textContent = '–'; $('[data-rt]').textContent = '–';
      $('[data-dc]').textContent = S.p >= PTH ? 'above threshold' : 'over 201 needed'; $('[data-pc]').textContent = ''; $('[data-rc]').textContent = '';
    }
    if (S.preset === 'rsa' && Math.abs(Math.log10(S.Q / 6189)) < 0.01 && Math.abs(Math.log10(S.NT / 2.62e9)) < 0.01) {
      const x = sx(-3), y = sy(Math.log10(2e7));
      el('rect', { x: x - 6, y: y - 6, width: 12, height: 12, fill: 'none', stroke: C.ink, 'stroke-width': 1.5 }, g);
      el('text', { x: x - 10, y: y - 10, fill: C.ink, 'font-size': 11, 'text-anchor': 'end', class: 'minor' }, g).textContent = 'Gidney–Ekerå 2019';
    }
    const p2 = estimate(S.Q, S.NT, S.p / 2, S.tc);
    $('.wg-foot').innerHTML = !r ? (S.p >= PTH ? 'Above the threshold no code distance helps: making the code bigger makes it worse.' : 'So close to the threshold that each step in distance gains almost nothing: the distance needed runs past 201.')
      : S.preset === 'rsa' && S.p === 1e-3 && S.tc === 1e-6 ? 'With the same counts and hardware assumptions, Gidney and Ekerå reported 20 million qubits and 8 hours, using a careful layout and several Toffolis at once. This toy model lands within a factor of three.'
        : `Halving the physical error rate would bring the distance to ${p2.d} and the machine to ${fmtCount(p2.phys)} qubits. The run time scales directly with the cycle time.`;
  }
  ui.querySelectorAll('[data-ps] button').forEach(b => b.addEventListener('click', () => { const P = PRESETS[b.dataset.v]; S.preset = b.dataset.v; S.Q = P.Q; S.NT = P.NT; syncInputs(); render(); }));
  $('[data-q]').addEventListener('input', e => { S.Q = Math.round(10 ** Number(e.target.value)); S.preset = ''; render(); });
  $('[data-n]').addEventListener('input', e => { S.NT = 10 ** Number(e.target.value); S.preset = ''; render(); });
  $('[data-p]').addEventListener('input', e => { S.p = 10 ** Number(e.target.value); render(); });
  $('[data-t]').addEventListener('input', e => { S.tc = 10 ** Number(e.target.value); render(); });
  syncInputs(); render();
}

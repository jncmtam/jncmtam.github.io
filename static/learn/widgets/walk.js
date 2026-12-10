// A walk on a line, classical and quantum. The classical walker steps left or right with probability 1/2;
// after t steps its position is binomial, with spread √t. The quantum walker carries a coin qubit: each step
// applies a coin gate (Hadamard), then moves left on coin 0 and right on coin 1. Interference pushes the
// probability outwards, and the spread grows like t. An optional chance of measuring the coin each step
// shows decoherence turning the quantum walk back into a classical one (averaged over many runs).
import { el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const R = Math.SQRT1_2, TMAX = 100, W = 2 * TMAX + 1;

export function classical(t) { // binomial over positions -t..t
  const P = new Array(W).fill(0); let row = [1];
  for (let k = 0; k < t; k++) { const nx = new Array(row.length + 1).fill(0); row.forEach((p, i) => { nx[i] += p / 2; nx[i + 1] += p / 2; }); row = nx; }
  row.forEach((p, i) => { P[TMAX - t + 2 * i] = p; });
  return P;
}
/** Hadamard walk; start 'sym' uses the coin (|0> + i|1>)/√2, 'left' uses |0>. Returns P(x) after t steps. */
export function quantum(t, start = 'sym', deco = 0, runs = 1) {
  const P = new Array(W).fill(0);
  for (let run = 0; run < runs; run++) {
    let a0r = new Float64Array(W), a0i = new Float64Array(W), a1r = new Float64Array(W), a1i = new Float64Array(W);
    if (start === 'sym') { a0r[TMAX] = R; a1i[TMAX] = R; } else a0r[TMAX] = 1;
    for (let k = 0; k < t; k++) {
      const b0r = new Float64Array(W), b0i = new Float64Array(W), b1r = new Float64Array(W), b1i = new Float64Array(W);
      for (let x = 1; x < W - 1; x++) {
        const c0r = R * (a0r[x] + a1r[x]), c0i = R * (a0i[x] + a1i[x]), c1r = R * (a0r[x] - a1r[x]), c1i = R * (a0i[x] - a1i[x]);
        b0r[x - 1] += c0r; b0i[x - 1] += c0i; b1r[x + 1] += c1r; b1i[x + 1] += c1i;
      }
      [a0r, a0i, a1r, a1i] = [b0r, b0i, b1r, b1i];
      if (deco && Math.random() < deco) { // measure the coin: keep one branch, renormalised
        let p0 = 0; for (let x = 0; x < W; x++) p0 += a0r[x] ** 2 + a0i[x] ** 2;
        const keep0 = Math.random() < p0, s = 1 / Math.sqrt(keep0 ? p0 : 1 - p0);
        for (let x = 0; x < W; x++) { if (keep0) { a0r[x] *= s; a0i[x] *= s; a1r[x] = 0; a1i[x] = 0; } else { a1r[x] *= s; a1i[x] *= s; a0r[x] = 0; a0i[x] = 0; } }
      }
    }
    for (let x = 0; x < W; x++) P[x] += (a0r[x] ** 2 + a0i[x] ** 2 + a1r[x] ** 2 + a1i[x] ** 2) / runs;
  }
  return P;
}
export const spread = P => { let m = 0, m2 = 0; P.forEach((p, i) => { const x = i - TMAX; m += p * x; m2 += p * x * x; }); return Math.sqrt(Math.max(0, m2 - m * m)); };

export default function mount(root) {
  const S = { t: 50, start: 'sym', deco: 0 };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Random walk against quantum walk</span><span>a line of ${W} sites</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px"></div>
      <div class="wg-side">
        <div class="wg-ctrl"><label>Steps t <output data-ot></output></label><input type="range" min="0" max="${TMAX}" step="1" data-t aria-label="Number of steps"></div>
        <div class="wg-ctrl"><span class="wg-lab">Starting coin</span><div class="wg-seg" data-st><button type="button" data-v="sym">(|0⟩ + i|1⟩)/√2</button><button type="button" data-v="left">|0⟩</button></div></div>
        <div class="wg-ctrl"><label>Chance of measuring the coin each step <output data-od></output></label><input type="range" min="0" max="1" step="0.05" data-d aria-label="Chance of measuring the coin each step"></div>
        <div class="wg-read">
          <div class="wg-det"><h4>Spread, classical</h4><div class="p" data-sc></div><div class="cnt">standard deviation, √t</div></div>
          <div class="wg-det"><h4>Spread, quantum</h4><div class="p" data-sq></div><div class="cnt" data-sqc></div></div>
        </div>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 480 330'); svg.setAttribute('role', 'img'); svg.style.width = '100%'; svg.style.height = 'auto';
  $('.wg-stage').appendChild(svg);
  const g = el('g', {}, svg);
  $('[data-t]').value = S.t; $('[data-d]').value = S.deco;
  const X0 = 14, WW = 452;
  function bars(P, y0, hh, color, label, top) {
    el('line', { x1: X0, y1: y0 + hh, x2: X0 + WW, y2: y0 + hh, stroke: C.rule }, g);
    el('text', { x: X0, y: y0 - 6, fill: C.mute, 'font-size': 12 }, g).textContent = label;
    const bw = WW / W;
    P.forEach((p, i) => { if (p < 1e-5) return; const v = Math.min(1, p / top) * hh; el('rect', { x: X0 + i * bw, y: y0 + hh - v, width: Math.max(1, bw), height: v, fill: color }, g); });
    [[-TMAX, '−100'], [0, '0'], [TMAX, '100']].forEach(([x, s]) => { el('text', { x: X0 + (x + TMAX + 0.5) * bw, y: y0 + hh + 13, fill: C.dim, 'font-size': 11, 'text-anchor': x < 0 ? 'start' : x > 0 ? 'end' : 'middle' }, g).textContent = s; });
  }
  function render() {
    g.replaceChildren();
    ui.querySelectorAll('[data-st] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.start));
    $('[data-ot]').textContent = S.t; $('[data-od]').textContent = S.deco.toFixed(2);
    const Pc = classical(S.t), Pq = quantum(S.t, S.start, S.deco, S.deco ? 100 : 1);
    const top = Math.max(...Pc, ...Pq, 0.02);
    bars(Pq, 28, 120, C.acc, S.deco ? `Quantum, coin measured ${Math.round(S.deco * 100)}% of steps` : 'Quantum walk, Hadamard coin', top);
    bars(Pc, 190, 120, C.mute, 'Classical random walk', top);
    if (S.t > 0) {
      const bw = WW / W, edge = S.t / Math.SQRT2;
      for (const s of [-1, 1]) { const x = X0 + (TMAX + s * edge + 0.5) * bw; el('line', { x1: x, y1: 28, x2: x, y2: 148, stroke: C.ink, 'stroke-dasharray': '3 3', opacity: 0.6 }, g); }
      el('text', { x: X0 + (TMAX + edge + 0.5) * bw + 4, y: 44, fill: C.dim, 'font-size': 11, class: 'minor' }, g).textContent = '±t/√2';
    }
    const sc = spread(Pc), sq = spread(Pq);
    $('[data-sc]').textContent = sc.toFixed(1);
    $('[data-sq]').textContent = sq.toFixed(1);
    $('[data-sqc]').textContent = S.t ? `${(sq / S.t).toFixed(2)} × t` : 'grows like t';
    $('.wg-foot').innerHTML = S.deco > 0.5 ? 'With the coin measured most steps, the interference is destroyed and the walk spreads like √t again, like the classical one. The green chart averages 100 runs.'
      : S.deco > 0 ? `With the coin measured on ${Math.round(S.deco * 100)}% of steps, only part of the interference survives and the spread shrinks. The green chart averages 100 runs.`
      : S.start === 'left' ? 'Starting with coin |0⟩ the Hadamard walk drifts to one side: the Hadamard treats |0⟩ and |1⟩ differently.'
        : `After ${S.t} steps the quantum walker has spread ${S.t ? (sq / Math.max(sc, 1e-9)).toFixed(1) : 0} times as far as the classical one. Most of its probability sits near ±t/√2.`;
  }
  $('[data-t]').addEventListener('input', e => { S.t = Number(e.target.value); render(); });
  $('[data-d]').addEventListener('input', e => { S.deco = Number(e.target.value); render(); });
  ui.querySelectorAll('[data-st] button').forEach(b => b.addEventListener('click', () => { S.start = b.dataset.v; render(); }));
  render();
}

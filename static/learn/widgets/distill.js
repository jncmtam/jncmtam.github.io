// The 15-to-1 distillation protocol. Fifteen noisy magic states each carry a Z error with probability eps.
// The four X checks of the 15-qubit code read the parity of the error pattern against the four bits of each
// qubit's label (1 to 15). A batch is kept only if every check is quiet; the output is then wrong exactly when
// the error pattern has odd weight. Exact rates come from the weight enumerator of the [15,11] Hamming code.
import { el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

// number of undetected patterns of each weight
export const ENUM = (() => {
  const A = Array(16).fill(0);
  for (let e = 0; e < 1 << 15; e++) {
    let s = 0, w = 0;
    for (let j = 0; j < 15; j++) if ((e >> j) & 1) { s ^= j + 1; w++; }
    if (!s) A[w]++;
  }
  return A;
})();
export function round15(eps) {
  let keep = 0, bad = 0;
  for (let w = 0; w <= 15; w++) { const p = ENUM[w] * eps ** w * (1 - eps) ** (15 - w); keep += p; if (w & 1) bad += p; }
  return { out: bad / keep, keep };
}
export function batch(eps, rnd = Math.random) {
  const err = Array.from({ length: 15 }, () => (rnd() < eps ? 1 : 0));
  let s = 0, w = 0;
  err.forEach((e, j) => { if (e) { s ^= j + 1; w++; } });
  return { err, checks: [0, 1, 2, 3].map(b => (s >> b) & 1), kept: s === 0, bad: s === 0 && (w & 1) === 1, w };
}
export const THRESHOLD = (() => { let lo = 0.01, hi = 0.4; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (round15(m).out < m) lo = m; else hi = m; } return lo; })();

const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = n => String(n).split('').map(c => SUP[c]).join('');
const sci = v => { if (v >= 0.01) return v.toFixed(v >= 0.1 ? 2 : 3); const e = Math.floor(Math.log10(v)), m = v / 10 ** e; return `${m.toFixed(1)}×10${sup(e)}`; };

export default function mount(root) {
  const St = { le: -2, r: 1, last: null, n: 0, kept: 0, bad: 0 };
  const eps = () => 10 ** St.le;
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · 15 states in, 1 out</span><span>15-to-1 distillation</span></div>
    <div class="wg-body">
      <div class="wg-stage"><div data-svg></div></div>
      <div class="wg-side">
        <div class="wg-ctrl" data-e><label>Error per input state, ε <output></output></label>
          <input type="range" min="-3" max="-0.6" step="0.05" value="-2" aria-label="Error probability of each input magic state"></div>
        <div class="wg-ctrl"><span class="wg-lab">Rounds of distillation</span>
          <div class="wg-seg" role="group" aria-label="Rounds" data-rs><button type="button" data-v="1">1</button><button type="button" data-v="2">2</button><button type="button" data-v="3">3</button></div></div>
        <div class="wg-row">
          <button type="button" class="wg-btn primary" data-one>Run one batch</button>
          <button type="button" class="wg-btn" data-many>Run 10,000 batches</button>
        </div>
        <div class="wg-read">
          <div class="wg-det"><h4>Output error</h4><div class="p" data-out>–</div><div class="cnt" data-out2></div></div>
          <div class="wg-det"><h4>Inputs per output</h4><div class="p" data-cost>–</div><div class="cnt" data-cost2></div></div>
        </div>
        <p class="wg-note" data-note></p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };
  const W = 560, HH = 470;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${HH}`); svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Fifteen input states with their errors and the four checks, above a plot of output error against input error');
  $('[data-svg]').appendChild(svg);
  const mono = { 'font-family': 'JetBrains Mono, ui-monospace, monospace' };
  const txt = (x, y, s, a = {}) => { const t = el('text', { x, y, fill: C.mute, 'font-size': 13, 'text-anchor': 'middle', 'dominant-baseline': 'middle', ...mono, ...a }, svg); t.textContent = s; return t; };

  // plot frame, log10 from -12 to 0 on both axes
  const L = 74, R = 530, T = 168, B = 430, LO = -12;
  const X = v => L + ((v - LO) / -LO) * (R - L), Y = v => B - ((v - LO) / -LO) * (B - T);
  const lg = v => Math.max(LO, Math.log10(v));

  function chain() {
    const es = [eps()], keeps = [];
    for (let k = 0; k < St.r; k++) { const o = round15(es[k]); keeps.push(o.keep); es.push(o.out); }
    return { es, keeps };
  }

  function draw() {
    svg.replaceChildren();
    // the batch
    const bx = 40, bw = 28, gap = 4, by = 26;
    txt(14, by - 12, 'inputs', { 'text-anchor': 'start', 'font-size': 12, fill: C.dim, class: 'minor' });
    for (let j = 0; j < 15; j++) {
      const x = bx + j * (bw + gap), e = St.last && St.last.err[j];
      el('rect', { x, y: by, width: bw, height: bw, rx: 4, fill: e ? C.acc : '#1A1A19', stroke: e ? C.acc : C.mute, 'stroke-width': 1.3 }, svg);
      if (e) txt(x + bw / 2, by + bw / 2 + 1, 'Z', { fill: '#101010', 'font-weight': 700, class: 'boxed' });
      txt(x + bw / 2, by + bw + 12, (j + 1).toString(2).padStart(4, '0'), { 'font-size': 8, fill: C.dim, class: 'minor' });
    }
    const cy = 100;
    txt(14, cy, 'checks', { 'text-anchor': 'start', 'font-size': 12, fill: C.dim, class: 'minor' });
    for (let b = 0; b < 4; b++) {
      const on = St.last && St.last.checks[b], x = 120 + b * 46;
      el('circle', { cx: x, cy, r: 13, fill: on ? C.acc : '#1A1A19', stroke: on ? C.acc : C.mute, 'stroke-width': 1.3 }, svg);
      txt(x, cy + 1, `${b + 1}`, { fill: on ? '#101010' : C.ink, 'font-size': 12, class: 'boxed' });
    }
    const verdict = !St.last ? 'no batch yet' : !St.last.kept ? 'discarded' : St.last.bad ? 'kept, but wrong' : 'kept, good';
    el('rect', { x: 330, y: cy - 16, width: 200, height: 32, rx: 6, fill: 'none', stroke: St.last && St.last.bad ? C.acc : C.rule, 'stroke-width': St.last && St.last.bad ? 2 : 1 }, svg);
    txt(430, cy + 1, verdict, { fill: St.last && St.last.kept && !St.last.bad ? C.ink : St.last && St.last.bad ? C.acc : C.mute, class: 'boxed' });

    // plot
    for (let e = 0; e >= LO; e -= 3) {
      el('line', { x1: L, y1: Y(e), x2: R, y2: Y(e), stroke: C.faint }, svg);
      el('line', { x1: X(e), y1: T, x2: X(e), y2: B, stroke: C.faint }, svg);
      txt(L - 8, Y(e), e ? `10${sup(e)}` : '1', { 'text-anchor': 'end', 'font-size': 11, class: 'boxed' });
      txt(X(e), B + 14, e ? `10${sup(e)}` : '1', { 'font-size': 11, class: 'boxed' });
    }
    txt((L + R) / 2, B + 32, 'error going in', { 'font-size': 12, fill: C.dim, class: 'minor' });
    txt(L, T - 12, 'error coming out', { 'font-size': 12, fill: C.dim, 'text-anchor': 'start', class: 'minor' });
    el('line', { x1: X(LO), y1: Y(LO), x2: X(0), y2: Y(0), stroke: C.dim, 'stroke-dasharray': '3 4' }, svg);
    txt(X(-9.6), Y(-8.7), 'no change', { 'font-size': 11, fill: C.dim, class: 'minor' });
    // exact curve
    const pts = [];
    for (let v = -6; v <= -0.32; v += 0.05) { const o = round15(10 ** v).out; if (Math.log10(o) >= LO) pts.push([X(v), Y(Math.log10(o))]); }
    el('path', { d: 'M' + pts.map(p => p.map(q => q.toFixed(1)).join(' ')).join('L'), fill: 'none', stroke: C.ink, 'stroke-width': 2 }, svg);
    txt(X(-2.2), Y(-7.6), 'one round', { 'font-size': 12, fill: C.ink, 'text-anchor': 'start', class: 'minor' });
    el('line', { x1: X(Math.log10(THRESHOLD)), y1: T, x2: X(Math.log10(THRESHOLD)), y2: B, stroke: C.mute, 'stroke-dasharray': '1 4' }, svg);
    txt(X(Math.log10(THRESHOLD)) - 4, B - 10, `threshold ${(THRESHOLD * 100).toFixed(1)}%`, { 'font-size': 11, 'text-anchor': 'end', fill: C.mute, class: 'minor' });
    // cobweb
    const { es } = chain();
    let d = `M${X(lg(es[0])).toFixed(1)} ${Y(lg(es[0])).toFixed(1)}`;
    for (let k = 0; k < St.r; k++) d += `L${X(lg(es[k])).toFixed(1)} ${Y(lg(es[k + 1])).toFixed(1)}L${X(lg(es[k + 1])).toFixed(1)} ${Y(lg(es[k + 1])).toFixed(1)}`;
    el('path', { d, fill: 'none', stroke: C.acc, 'stroke-width': 2.2 }, svg);
    for (let k = 0; k <= St.r; k++) el('circle', { cx: X(lg(es[k])), cy: Y(lg(es[k])), r: k ? 4.5 : 5.5, fill: k ? C.acc : C.ink }, svg);
    if (es[St.r] < 10 ** LO) txt(X(LO) + 6, Y(LO) - 12, `off the plot: ${sci(es[St.r])}`, { 'text-anchor': 'start', 'font-size': 12, fill: C.acc });
  }

  function render() {
    $('[data-e] output').textContent = `${sci(eps())}`;
    ui.querySelectorAll('[data-rs] button').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.v) === St.r));
    const { es, keeps } = chain(), above = eps() >= THRESHOLD;
    $('[data-out]').textContent = sci(es[St.r]);
    $('[data-out2]').textContent = St.r === 1 ? `35ε³ gives ${sci(35 * eps() ** 3)}` : `after ${St.r} rounds`;
    let cost = 1; keeps.forEach(k => { cost *= 15 / k; });
    $('[data-cost]').textContent = cost < 1e6 ? Math.round(cost).toLocaleString('en-US') : sci(cost);
    $('[data-cost2]').textContent = `first round keeps ${(keeps[0] * 100).toFixed(1)}% of batches`;
    $('[data-note]').innerHTML = St.n
      ? `Batches run at this ε: ${St.n.toLocaleString('en-US')}. Kept: ${St.kept.toLocaleString('en-US')} (${((St.kept / St.n) * 100).toFixed(1)}%, predicted ${(keeps[0] * 100).toFixed(1)}%). Wrong among kept: ${St.bad}${St.bad ? `, a rate of ${sci(St.bad / St.kept)}` : ' so far'}.`
      : 'Each input square is one noisy magic state. A green square carries a Z error. Each check reads the parity of the errors over the qubits whose label has a 1 in that position.';
    if (above) $('[data-note]').innerHTML += ' <b>Above the threshold, each round makes the states worse.</b>';
    draw();
  }
  const reset = () => { St.n = 0; St.kept = 0; St.bad = 0; St.last = null; };

  $('[data-e] input').addEventListener('input', e => { St.le = Number(e.target.value); reset(); render(); });
  ui.querySelectorAll('[data-rs] button').forEach(b => b.addEventListener('click', () => { St.r = Number(b.dataset.v); render(); }));
  $('[data-one]').addEventListener('click', () => {
    St.last = batch(eps()); St.n++; if (St.last.kept) St.kept++; if (St.last.bad) St.bad++;
    render();
    const b = St.last;
    say(!b.w ? 'No input had an error. All four checks are quiet and the output is good.'
      : !b.kept ? `${b.w} input${b.w === 1 ? ' had an error' : 's had errors'}, and ${b.checks.filter(Boolean).length} check${b.checks.filter(Boolean).length === 1 ? '' : 's'} fired. The batch is thrown away: distillation detects, it does not correct.`
      : b.bad ? `<b>${b.w} errors slipped through.</b> Their labels add to zero bit by bit, so every check is quiet, and their number is odd, so the output carries a Z error. The smallest such patterns have three errors; there are 35 of them.`
      : `${b.w} errors, all checks quiet, and an even number of them: together they act as a check of the code, and the output is good.`);
  });
  $('[data-many]').addEventListener('click', () => {
    for (let i = 0; i < 10000; i++) { const b = batch(eps()); St.n++; if (b.kept) St.kept++; if (b.bad) St.bad++; St.last = b; }
    render();
    const pr = round15(eps());
    say(`Over ${St.n.toLocaleString('en-US')} batches, ${St.bad} kept batch${St.bad === 1 ? ' was' : 'es were'} wrong. The exact rate predicts about ${(pr.out * St.kept).toFixed(pr.out * St.kept < 10 ? 2 : 0)}. At small ε you will rarely see any: that is the point of the cube in 35ε³.`);
  });
  render();
  say('Set the input error, then run batches. The plot shows the exact output error of one round, and the green steps follow the error through the rounds you choose.');
}

// Three ways of putting numbers on a quantum computer (data-mode):
//   budget  – how many gates fit before the first error: n qubits, depth d, each layer n/2 two-qubit gates and n one-qubit
//             gates (error ε2/10), plus readout; expected errors λ and the chance of none, e^(−λ)
//   rb      – randomized benchmarking of one qubit: survival A f^m + B at sequence lengths m, sampled with shot noise
//             and fitted; the error per Clifford r = (1 − f)/2 comes out independent of the preparation and measurement error
//   latency – the decoder backlog: each T gate must wait until every earlier round of syndrome data is decoded. If one
//             round takes longer to decode than to measure (ratio > 1), the waits grow geometrically
import { el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A', bad: '#FF6B6B' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const fx = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace('-', '−');
const sup = n => String(n).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const sci = x => { if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x)) + 1e-9); if (e >= -2 && e <= 3) return x >= 100 ? Math.round(x).toLocaleString('en-US') : x.toPrecision(3); return `${(x / 10 ** e).toFixed(1)}×10${sup(e)}`; };

// ---------- budget ----------
export function budget(n, d, e2, er) { const perLayer = (n / 2) * e2 + n * (e2 / 10); const lam = d * perLayer + n * er; return { lam, P: Math.exp(-lam), perLayer, dHalf: Math.max(0, (Math.LN2 - n * er) / perLayer) }; }

// ---------- randomized benchmarking ----------
/** sequence lengths 1, 2, 4, ... long enough for the decay to fall to about e^(−4) of its start */
export const rbLengths = r => [...Array(Math.min(16, Math.max(7, Math.ceil(Math.log2(1 / r)) + 2))).keys()].map(k => 2 ** k);
export const survival = (m, r, s) => 0.5 + (0.5 - s) * (1 - 2 * r) ** m;
function binom(n, p, rnd) { if (n <= 200) { let k = 0; for (let i = 0; i < n; i++) if (rnd() < p) k++; return k; } const mu = n * p, sd = Math.sqrt(n * p * (1 - p)); const u = Math.max(1e-12, rnd()), v = rnd(); return Math.min(n, Math.max(0, Math.round(mu + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)))); }
/** least-squares fit of y = A f^m + B over a grid of f, with A and B solved exactly for each f */
export function fitRB(ms, ys) {
  let best = null;
  for (let k = 0; k <= 3000; k++) {
    const f = 1 - 10 ** (-0.3 - (k / 3000) * 5.2); // 1 − f from 0.5 down to 3e-6
    let s1 = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
    ms.forEach((m, i) => { const x = f ** m; s1++; sx += x; sy += ys[i]; sxx += x * x; sxy += x * ys[i]; });
    const det = s1 * sxx - sx * sx; if (Math.abs(det) < 1e-12) continue;
    const A = (s1 * sxy - sx * sy) / det, B = (sy - A * sx) / s1;
    let err = 0; ms.forEach((m, i) => { err += (A * f ** m + B - ys[i]) ** 2; });
    if (!best || err < best.err) best = { f, A, B, err };
  }
  return best;
}

// ---------- decoder backlog ----------
/** waits (in rounds) before each of nT T gates, k rounds of computation apart, with decode/measure ratio r */
export function backlog(r, k, nT) {
  const waits = []; let t = 0;
  for (let j = 0; j < nT; j++) { t += k; const ready = Math.max(t + r, r * t); const w = ready - t; waits.push(w); t = ready; }
  return { waits, total: t };
}

const slider = (key, label, min, max, step, aria) => `<div class="wg-ctrl"><label><span>${label}</span> <output data-o="${key}"></output></label><input type="range" min="${min}" max="${max}" step="${step}" data-r="${key}" aria-label="${aria}"></div>`;

export default function mount(root) {
  const mode = root.dataset.mode || 'budget';
  const St = { ln: 1.3, ld: 1.48, le2: -2.5, ler: -2, lr: -2.5, s: 0.03, shots: 1000, seqs: 20, ratio: 0.8, k: 10, data: null };
  const TITLES = { budget: 'An error budget', rb: 'Randomized benchmarking', latency: 'Can the decoder keep up?' };
  const CTRL = {
    budget: slider('ln', 'Qubits <span style="text-transform:none">n</span>', 0.3, 3, 0.01, 'Number of qubits, logarithmic') + slider('ld', 'Depth <span style="text-transform:none">d</span> (layers)', 0, 4, 0.01, 'Circuit depth, logarithmic')
      + slider('le2', 'Two-qubit gate error <span style="text-transform:none">ε₂</span>', -4, -1, 0.01, 'Two-qubit gate error, logarithmic') + slider('ler', 'Readout error', -3, -1, 0.01, 'Readout error per qubit, logarithmic'),
    rb: slider('lr', 'True error per Clifford <span style="text-transform:none">r</span>', -4, -1.3, 0.01, 'True error per Clifford, logarithmic') + slider('s', 'Preparation and readout error', 0, 0.1, 0.002, 'State preparation and measurement error')
      + '<div class="wg-ctrl"><span class="wg-lab">Shots per sequence</span><div class="wg-seg" data-sh><button type="button" data-v="100">100</button><button type="button" data-v="1000">1,000</button></div></div><div class="wg-row"><button type="button" class="wg-btn primary" data-run>Run again</button></div>',
    latency: slider('ratio', 'Decode time ÷ round time', 0.2, 1.6, 0.01, 'Ratio of decoding time per round to the time of one round') + slider('k', 'Rounds between T gates', 1, 50, 1, 'Rounds of error correction between successive T gates'),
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
  svg.setAttribute('viewBox', '0 0 420 400'); svg.setAttribute('role', 'img'); svg.style.width = '100%'; svg.style.height = 'auto';
  $('.wg-stage').appendChild(svg);
  const g = el('g', {}, svg);
  const txt = (x, y, s, fill, extra = {}) => { el('text', { x, y, fill, 'font-size': 13, ...extra }, g).textContent = s; };
  const line = (x1, y1, x2, y2, style) => el('line', { x1, y1, x2, y2, ...style }, g);
  const poly = (pts, style) => el('path', { d: pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(''), fill: 'none', ...style }, g);
  const X0 = 56, X1 = 405, Y0 = 36, Y1 = 340;
  function frame(ylab, yticks, xticks, xlab) {
    el('rect', { x: X0, y: Y0, width: X1 - X0, height: Y1 - Y0, fill: 'none', stroke: C.faint }, g);
    yticks.forEach(([y, s]) => { txt(X0 - 6, y + 4, s, C.dim, { 'text-anchor': 'end', 'font-size': 11 }); line(X0, y, X1, y, { stroke: C.faint, 'stroke-dasharray': '2 4' }); });
    xticks.forEach(([x, s, a]) => txt(x, Y1 + 15, s, C.dim, { 'text-anchor': a || 'middle', 'font-size': 11 }));
    txt(X0, Y0 - 10, ylab, C.mute, { 'font-size': 12 });
    txt((X0 + X1) / 2, Y1 + 32, xlab, C.mute, { 'text-anchor': 'middle', 'font-size': 12, class: 'minor' });
  }

  function renderBudget() {
    const n = Math.max(2, Math.round(10 ** St.ln)), d = Math.max(1, Math.round(10 ** St.ld)), e2 = 10 ** St.le2, er = 10 ** St.ler;
    set('ln', n.toLocaleString('en-US')); set('ld', d.toLocaleString('en-US')); set('le2', sci(e2)); set('ler', sci(er));
    const b = budget(n, d, e2, er);
    $('[data-hd]').textContent = `${(n * d).toLocaleString('en-US')} qubit-layers`;
    const sx = ld => X0 + (ld / 4) * (X1 - X0), sy = p => Y1 - p * (Y1 - Y0);
    frame('Chance of no error, e^(−λ)', [[sy(0), '0'], [sy(0.5), '½'], [sy(1), '1']], [0, 1, 2, 3, 4].map(k => [sx(k), k === 0 ? '1' : `10${sup(k)}`, k === 0 ? 'start' : k === 4 ? 'end' : 'middle']), 'Depth d, in layers');
    const pts = f => [...Array(161).keys()].map(k => { const ld = k / 40; return [sx(ld), sy(budget(n, 10 ** ld, e2 * f, er).P)]; });
    poly(pts(0.1), { stroke: C.dim, 'stroke-width': 1.5, 'stroke-dasharray': '5 3' });
    poly(pts(1), { stroke: C.acc, 'stroke-width': 2.2 });
    txt(X1 - 4, Y0 + 16, 'dashed: gates 10× better', C.dim, { 'text-anchor': 'end', 'font-size': 11, class: 'minor' });
    el('circle', { cx: sx(Math.log10(d)), cy: sy(b.P), r: 6, fill: C.acc, stroke: '#131314', 'stroke-width': 2 }, g);
    read(['Expected errors λ', b.lam < 100 ? fx(b.lam, 2) : sci(b.lam), `per layer ${sci(b.perLayer)}`], ['No error at all', b.P < 1e-3 ? sci(b.P) : fx(b.P, 3), b.dHalf >= 1 ? `½ chance up to depth ${Math.round(b.dHalf).toLocaleString('en-US')}` : 'below ½ even at depth 1'],
      'Each layer: n/2 two-qubit gates with error ε₂ and n one-qubit gates with error ε₂/10. Errors are taken as independent.');
    say(b.lam < 0.1 ? 'Comfortably inside the budget: most runs finish with no error at all.'
      : b.lam < 1.5 ? 'Around one error per run is the edge: past it, the output is mostly noise without error correction or mitigation.'
        : `About ${b.lam < 100 ? Math.round(b.lam) : sci(b.lam)} errors per run. Fewer qubits, shallower circuits or better gates are needed, or error correction.`);
  }

  function sampleRB() {
    const r = 10 ** St.lr, rnd = Math.random, ms = [], ys = [];
    for (const m of rbLengths(r)) for (let q = 0; q < St.seqs; q++) { const p = survival(m, r, St.s); ms.push(m); ys.push(binom(St.shots, p, rnd) / St.shots); }
    St.data = { ms, ys, fit: fitRB(ms, ys), r, s: St.s, shots: St.shots };
  }
  function renderRB() {
    const r = 10 ** St.lr;
    set('lr', sci(r)); set('s', fx(St.s, 3));
    ui.querySelectorAll('[data-sh] button').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.v) === St.shots));
    if (!St.data || St.data.r !== r || St.data.s !== St.s || St.data.shots !== St.shots) sampleRB();
    const { ms, ys, fit } = St.data, MS = rbLengths(r), L = Math.log2(MS[MS.length - 1]);
    const sx = m => X0 + 10 + (Math.log2(m) / L) * (X1 - X0 - 20), sy = p => Y1 - ((p - 0.4) / 0.6) * (Y1 - Y0);
    frame('Survival probability', [[sy(0.5), '0.5'], [sy(0.75), '0.75'], [sy(1), '1']], MS.filter((_, i) => i % 2 === 0).map(m => [sx(m), m.toLocaleString('en-US')]), 'Sequence length m, in random Cliffords');
    ms.forEach((m, i) => el('circle', { cx: sx(m) + (Math.random() - 0.5) * 6, cy: sy(Math.max(0.4, ys[i])), r: 2, fill: C.ink, opacity: 0.35 }, g));
    const curve = (A, B, f, style) => poly([...Array(221).keys()].map(k => { const m = 2 ** ((k / 220) * L); return [sx(m), sy(Math.max(0.4, A * f ** m + B))]; }), style);
    curve(0.5 - St.s, 0.5, 1 - 2 * r, { stroke: C.dim, 'stroke-width': 1.5, 'stroke-dasharray': '5 3' });
    curve(fit.A, fit.B, fit.f, { stroke: C.acc, 'stroke-width': 2.2 });
    const rFit = (1 - fit.f) / 2;
    $('[data-hd]').textContent = `${St.seqs} sequences × ${MS.length} lengths`;
    read(['Fitted error per Clifford', sci(rFit), `true value ${sci(r)}`], ['Fitted A', fx(fit.A, 3), `true ½ − SPAM = ${fx(0.5 - St.s, 3)}`],
      'The fit is A·f<sup>m</sup> + B, with r = (1 − f)/2 for one qubit. Green: fit to the dots; dashed: the true curve.');
    say(St.s > 0.02 ? 'Preparation and readout errors lower the whole curve, which the fit absorbs into A. The decay rate, and so the gate error, is still measured correctly.'
      : 'With little preparation and readout error the curve starts near 1 and decays towards ½, the fully mixed result.');
  }

  function renderLatency() {
    const nT = 20, { waits, total } = backlog(St.ratio, St.k, nT);
    set('ratio', fx(St.ratio, 2)); set('k', String(St.k));
    const wmax = Math.max(10, ...waits), lmax = Math.ceil(Math.log10(wmax)), sy = w => Y1 - (Math.log10(Math.max(1e-2, w)) + 2) / (lmax + 2) * (Y1 - Y0);
    const yt = []; for (let e = -2; e <= lmax; e++) yt.push([sy(10 ** e), e < 0 ? String(10 ** e) : (10 ** e).toLocaleString('en-US')]);
    const bw = (X1 - X0) / nT;
    frame('Wait before each T gate, in rounds', yt, [[X0 + bw / 2, '1'], [X0 + bw * 9.5, '10'], [X1 - bw / 2, '20']], 'T gate number');
    waits.forEach((w, j) => { const y = sy(w); el('rect', { x: X0 + j * bw + bw * 0.15, y, width: bw * 0.7, height: Math.max(0.5, Y1 - y), fill: St.ratio > 1 ? C.bad : C.acc, opacity: 0.85 }, g); });
    const comp = nT * St.k;
    $('[data-hd]').textContent = St.ratio > 1 ? 'decoder too slow: backlog grows' : 'decoder keeps up';
    read(['Total time', total > 1e6 ? sci(total) : Math.round(total).toLocaleString('en-US'), `rounds, of which ${comp} compute`], ['Last wait', waits[nT - 1] > 1e6 ? sci(waits[nT - 1]) : fx(waits[nT - 1], 1), 'rounds before T gate 20'],
      'While a T gate waits, the qubits keep running error correction, and those rounds join the queue for the decoder.');
    say(St.ratio > 1 ? 'Each wait adds rounds that must themselves be decoded before the next T gate, so the waits multiply. A decoder slower than the experiment cannot finish a long computation.'
      : 'A decoder faster than the stream of syndrome data clears each backlog quickly: every T gate waits only about one round of decoding.');
  }

  const RENDER = { budget: renderBudget, rb: renderRB, latency: renderLatency };
  const render = () => { g.replaceChildren(); RENDER[mode](); };
  ui.querySelectorAll('[data-r]').forEach(inp => inp.addEventListener('input', () => { St[inp.dataset.r] = Number(inp.value); render(); }));
  ui.querySelectorAll('[data-sh] button').forEach(b => b.addEventListener('click', () => { St.shots = Number(b.dataset.v); render(); }));
  const run = $('[data-run]'); if (run) run.addEventListener('click', () => { St.data = null; render(); });
  render();
}

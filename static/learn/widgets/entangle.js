// How much entanglement survives noise? A singlet mixed with white noise, the Werner state
//   ρ = p |Ψ−⟩⟨Ψ−| + (1 − p) I/4,
// reached either directly or by depolarizing one or both qubits of a singlet. The widget shows the eigenvalues
// of ρ and of its partial transpose, and plots concurrence, entanglement of formation and log-negativity against p,
// over a strip that marks where the state is separable, entangled but local, and Bell-violating.
import { el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A', bad: '#FF6B6B' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const fx = (x, d = 3) => (Math.abs(x) < 5e-4 ? 0 : x).toFixed(d).replace('-', '−');
export const H2 = p => (p <= 1e-12 || p >= 1 - 1e-12 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p));

export const eigRho = p => [(1 + 3 * p) / 4, (1 - p) / 4, (1 - p) / 4, (1 - p) / 4];
export const eigPT = p => [(1 + p) / 4, (1 + p) / 4, (1 + p) / 4, (1 - 3 * p) / 4];
export const concurrence = p => Math.max(0, (3 * p - 1) / 2);
export const eof = p => { const c = concurrence(p); return H2((1 + Math.sqrt(1 - c * c)) / 2); };
export const logneg = p => Math.log2(1 + 2 * Math.max(0, (3 * p - 1) / 4)); // log2 ‖ρ^T_B‖₁
export const chsh = p => 2 * Math.SQRT2 * p; // largest CHSH value for the Werner state
export const fromNoise = (model, q) => (model === 'one' ? 1 - q : model === 'both' ? (1 - q) ** 2 : q);

const P_SEP = 1 / 3, P_LHV = 1 / 2, P_CHSH = 1 / Math.SQRT2;

export default function mount(root) {
  const St = { model: root.dataset.model || 'mix', x: 0.8 };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Entanglement under noise</span><span data-hd></span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px"></div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">How the noise enters</span>
          <div class="wg-seg" data-md><button type="button" data-v="mix">Mix in noise</button><button type="button" data-v="one">Depolarize one qubit</button><button type="button" data-v="both">Depolarize both</button></div></div>
        <div class="wg-ctrl"><label><span data-lx></span> <output data-o="x"></output></label><input type="range" min="0" max="1" step="0.005" data-r="x" aria-label="Noise parameter"></div>
        <div class="wg-read">
          <div class="wg-det"><h4>PT eigenvalue</h4><div class="p" data-v1></div><div class="cnt">smallest of ρ<sup>T<sub>B</sub></sup>; negative means entangled</div></div>
          <div class="wg-det"><h4>Concurrence</h4><div class="p" data-v2></div><div class="cnt" data-c2></div></div>
        </div>
        <p class="wg-note" data-note></p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 420 470'); svg.setAttribute('role', 'img'); svg.style.width = '100%'; svg.style.height = 'auto';
  svg.setAttribute('aria-label', 'Eigenvalues of the state and of its partial transpose, and entanglement measures against the singlet weight p');
  $('.wg-stage').appendChild(svg);
  const g = el('g', {}, svg);
  const txt = (x, y, s, fill, extra = {}) => { el('text', { x, y, fill, 'font-size': 13, ...extra }, g).textContent = s; };

  // eigenvalue bars: two groups of four, from −0.5 to 1
  const BY0 = 40, BY1 = 190, yv = v => BY1 - ((v + 0.5) / 1.5) * (BY1 - BY0), yZero = yv(0);
  function bars(x0, vals, title, hi) {
    txt(x0 + 80, BY0 - 14, title, C.mute, { 'text-anchor': 'middle', 'font-size': 13 });
    vals.forEach((v, i) => {
      const x = x0 + i * 42, y = Math.min(yv(v), yZero), hgt = Math.max(1, Math.abs(yv(v) - yZero));
      const col = v < -1e-9 ? C.bad : i === hi ? C.acc : C.ink;
      el('rect', { x, y, width: 30, height: hgt, fill: col, opacity: i === hi || v < 0 ? 0.95 : 0.55 }, g);
      txt(x + 15, v < 0 ? yv(v) + 16 : yv(v) - 6, fx(v, 2), v < -1e-9 ? C.bad : C.ink, { 'text-anchor': 'middle', 'font-size': 12, class: 'minor' });
    });
  }
  // measures chart
  const X0 = 46, X1 = 405, Y0 = 262, Y1 = 392, sx = p => X0 + p * (X1 - X0), sy = v => Y1 - v * (Y1 - Y0);
  const curve = (f, style) => el('path', { d: [...Array(201).keys()].map(k => { const p = k / 200; return `${k ? 'L' : 'M'}${sx(p).toFixed(1)} ${sy(f(p)).toFixed(1)}`; }).join(''), fill: 'none', ...style }, g);

  function render() {
    g.replaceChildren();
    const p = fromNoise(St.model, St.x);
    ui.querySelectorAll('[data-md] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === St.model));
    $('[data-lx]').textContent = St.model === 'mix' ? 'Singlet weight p' : 'Depolarizing strength q';
    $('[data-o="x"]').textContent = St.model === 'mix' ? fx(St.x, 3) : `${fx(St.x, 3)} → p = ${fx(p, 3)}`;

    // bars
    el('line', { x1: 14, y1: yZero, x2: 406, y2: yZero, stroke: C.rule }, g);
    txt(10, yZero + 4, '0', C.dim, { 'font-size': 11 });
    bars(28, eigRho(p), 'state ρ', 0);
    bars(232, eigPT(p), 'partial transpose', 3);

    // chart
    el('rect', { x: X0, y: Y0, width: X1 - X0, height: Y1 - Y0, fill: 'none', stroke: C.faint }, g);
    txt(X0 - 6, Y0 + 4, '1', C.dim, { 'text-anchor': 'end', 'font-size': 11 }); txt(X0 - 6, Y1 + 4, '0', C.dim, { 'text-anchor': 'end', 'font-size': 11 });
    for (const [v, s, cls] of [[P_SEP, '1/3', ''], [P_LHV, '1/2', 'minor'], [P_CHSH, '1/√2', '']]) {
      el('line', { x1: sx(v), y1: Y0, x2: sx(v), y2: Y1, stroke: C.rule, 'stroke-dasharray': '3 3' }, g);
      txt(sx(v), Y0 - 6, s, C.dim, { 'text-anchor': 'middle', 'font-size': 11, class: cls });
    }
    curve(logneg, { stroke: C.dim, 'stroke-width': 1.5, 'stroke-dasharray': '5 3' });
    curve(eof, { stroke: C.ink, 'stroke-width': 1.5 });
    curve(concurrence, { stroke: C.acc, 'stroke-width': 2 });
    const legend = [['concurrence', C.acc], ['formation', C.ink], ['log-negativity', C.dim]];
    legend.forEach(([s, col], i) => { el('line', { x1: X0 + 8, y1: Y0 + 14 + i * 16, x2: X0 + 24, y2: Y0 + 14 + i * 16, stroke: col, 'stroke-width': 2, class: 'minor' }, g); txt(X0 + 29, Y0 + 18 + i * 16, s, col, { 'font-size': 11, class: 'minor' }); });
    el('line', { x1: sx(p), y1: Y0, x2: sx(p), y2: Y1, stroke: C.acc, 'stroke-width': 1.5 }, g);
    el('circle', { cx: sx(p), cy: sy(concurrence(p)), r: 5, fill: C.acc, stroke: '#131314', 'stroke-width': 2 }, g);

    // regions strip
    const SY = Y1 + 12, SH = 14;
    const regions = [[0, P_SEP, '#3A3A38', 'separable'], [P_SEP, P_LHV, '#4E6B2A', 'local model'], [P_LHV, P_CHSH, '#6F9A33', ''], [P_CHSH, 1, C.acc, 'violates CHSH']];
    regions.forEach(([a, b, col, s]) => {
      el('rect', { x: sx(a), y: SY, width: sx(b) - sx(a), height: SH, fill: col }, g);
      if (s) txt(a === 0 ? sx(a) : b === 1 ? sx(b) : (sx(a) + sx(b)) / 2, SY + SH + 15, s, C.mute, { 'text-anchor': a === 0 ? 'start' : b === 1 ? 'end' : 'middle', 'font-size': 11, class: s === 'local model' ? 'minor' : '' });
    });
    el('path', { d: `M${sx(p)} ${SY - 2} l-6 -8 h12 z`, fill: C.ink }, g);
    txt((X0 + X1) / 2, SY + SH + 32, 'singlet weight p', C.mute, { 'text-anchor': 'middle', 'font-size': 12, class: 'minor' });

    // readouts
    const lam = (1 - 3 * p) / 4, c = concurrence(p), S = chsh(p);
    $('[data-v1]').textContent = fx(lam, 3);
    $('[data-v1]').style.color = lam < -5e-4 ? C.bad : '';
    $('[data-v2]').textContent = fx(c, 3);
    $('[data-c2]').textContent = `formation ${fx(eof(p), 3)} ebits`;
    $('[data-hd]').textContent = lam < -5e-4 ? 'entangled' : 'separable';
    $('[data-note]').innerHTML = `Best CHSH value: <b>${fx(S, 3)}</b> (local limit 2). Log-negativity ${fx(logneg(p), 3)}.`;
    const foot = p <= P_SEP + 1e-9 ? 'Separable: the partial transpose has no negative eigenvalue, so the state is a mixture of product states.'
      : p <= P_LHV + 1e-9 ? 'Entangled, yet Werner showed that for p ≤ 1/2 a local hidden-variable model reproduces every projective measurement on it.'
        : p <= P_CHSH + 1e-9 ? 'Entangled, but no CHSH test can show it: the best CHSH value stays at or below 2.'
          : 'Entangled strongly enough to violate the CHSH inequality.';
    const how = St.model === 'one' ? ' Depolarizing one qubit with strength q leaves a Werner state with p = 1 − q.' : St.model === 'both' ? ' Depolarizing both qubits with strength q gives p = (1 − q)².' : '';
    $('.wg-foot').textContent = foot + how;
  }
  ui.querySelectorAll('[data-md] button').forEach(b => b.addEventListener('click', () => {
    const p = fromNoise(St.model, St.x);
    St.model = b.dataset.v;
    St.x = St.model === 'mix' ? p : St.model === 'one' ? 1 - p : 1 - Math.sqrt(p); // keep the same state
    $('[data-r="x"]').value = St.x; render();
  }));
  const inp = $('[data-r="x"]'); inp.value = St.x;
  inp.addEventListener('input', () => { St.x = Number(inp.value); render(); });
  render();
}

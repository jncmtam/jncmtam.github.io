// Two qubits with real amplitudes. A = cos a |0> + sin a |1>, B = cos b |0> + sin b |1>.
// Their tensor product has amplitudes c_xy = A_x B_y (A is the left, more significant, qubit).
// A CNOT with A as control can be applied; the product test c00 c11 - c01 c10 then fails.
import { el } from './sphere.js';

const C = { acc: '#80B918', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const D = Math.PI / 180;
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const f3 = x => { const v = Math.abs(x) < 0.0005 ? 0 : x; return (v < 0 ? '−' : '') + Math.abs(v).toFixed(3); };
const LBL = ['|00⟩', '|01⟩', '|10⟩', '|11⟩'];

export default function mount(root) {
  const S = { a: 30, b: 60, cnot: false, shot: null };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Two qubits, product or entangled</span><span>tensor product</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px"></div>
      <div class="wg-side">
        <div class="wg-ctrl"><label>Qubit A: angle a <output data-o="a"></output></label>
          <input type="range" min="0" max="180" step="1" value="30" data-r="a" aria-label="Angle of qubit A"></div>
        <div class="wg-ctrl"><label>Qubit B: angle b <output data-o="b"></output></label>
          <input type="range" min="0" max="180" step="1" value="60" data-r="b" aria-label="Angle of qubit B"></div>
        <div class="wg-row">
          <button type="button" class="wg-btn" data-plus>A = |+⟩, B = |0⟩</button>
          <button type="button" class="wg-btn primary" data-cnot>Apply CNOT</button>
          <button type="button" class="wg-btn" data-reset>Undo CNOT</button>
        </div>
        <div class="wg-row">
          <button type="button" class="wg-btn" data-measure>Measure A once</button>
        </div>
        <div class="wg-state" data-read style="white-space:normal;font-size:14px;line-height:1.7"></div>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const svg = el('svg', { viewBox: '0 0 520 380', role: 'img', 'aria-label': 'Amplitudes of the two-qubit state' }, $('.wg-stage'));
  const font = { 'font-family': 'Inter, system-ui, sans-serif' };
  const text = (x, y, s, attrs = {}) => { const t = el('text', { x, y, fill: C.mute, 'font-size': 14, 'text-anchor': 'middle', ...font, ...attrs }, svg); t.textContent = s; return t; };

  function amps() {
    const A = [Math.cos(S.a * D), Math.sin(S.a * D)], B = [Math.cos(S.b * D), Math.sin(S.b * D)];
    let c = [A[0] * B[0], A[0] * B[1], A[1] * B[0], A[1] * B[1]];
    if (S.cnot) c = [c[0], c[1], c[3], c[2]];
    return { A, B, c };
  }

  // a qubit drawn as an arrow in the plane of its two real amplitudes
  function dial(cx, cy, r, v, title, col) {
    el('circle', { cx, cy, r, fill: 'none', stroke: C.rule }, svg);
    el('line', { x1: cx - r - 6, y1: cy, x2: cx + r + 6, y2: cy, stroke: C.faint }, svg);
    el('line', { x1: cx, y1: cy - r - 6, x2: cx, y2: cy + r + 6, stroke: C.faint }, svg);
    text(cx + r + 9, cy + 4, '|0⟩', { 'font-size': 11, fill: C.dim, 'text-anchor': 'start', class: 'minor' });
    text(cx, cy - r - 10, '|1⟩', { 'font-size': 11, fill: C.dim });
    if (v) {
      el('line', { x1: cx, y1: cy, x2: cx + r * v[0], y2: cy - r * v[1], stroke: col, 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
      el('circle', { cx: cx + r * v[0], cy: cy - r * v[1], r: 4, fill: col }, svg);
    } else text(cx, cy + 5, 'no state', { 'font-size': 12, fill: C.dim, class: 'minor' });
    [].concat(title).forEach((line, i) => text(cx, cy + r + 24 + (narrow.matches ? 24 : 16) * i, line, { fill: i ? C.mute : C.ink, 'font-size': i ? 12 : 13 }));
  }

  const narrow = matchMedia('(max-width:600px)');
  function render() {
    svg.innerHTML = '';
    const { A, B, c } = amps();
    $('[data-o="a"]').textContent = `${S.a}°`; $('[data-o="b"]').textContent = `${S.b}°`;
    const prod = c[0] * c[3] - c[1] * c[2], conc = 2 * Math.abs(prod), entangled = conc > 0.002;

    // bars for the four amplitudes, signed
    const base = 150, top = 30, bw = 64, gap = 40, x0 = 30;
    el('line', { x1: x0 - 10, y1: base, x2: x0 + 4 * bw + 3 * gap + 10, y2: base, stroke: C.rule }, svg);
    el('line', { x1: x0 - 10, y1: base - 110, x2: x0 + 4 * bw + 3 * gap + 10, y2: base - 110, stroke: C.faint, 'stroke-dasharray': '3 4' }, svg);
    text(x0 - 14, base - 106, '1', { 'font-size': 11, fill: C.dim, 'text-anchor': 'end' });
    text(x0 - 14, base + 4, '0', { 'font-size': 11, fill: C.dim, 'text-anchor': 'end' });
    c.forEach((v, k) => {
      const x = x0 + k * (bw + gap), hgt = 110 * Math.abs(v);
      el('rect', { x, y: v >= 0 ? base - hgt : base, width: bw, height: Math.max(hgt, 0.5), fill: v >= 0 ? C.acc : C.ink, 'fill-opacity': 0.9 }, svg);
      text(x + bw / 2, v >= 0 ? base - hgt - 8 : base + hgt + 16, f3(v), { 'font-size': 12, fill: C.ink });
      text(x + bw / 2, top - 8, LBL[k], { 'font-size': 14, fill: C.ink });
    });

    // what B is left in after each result on A
    const pA = [c[0] ** 2 + c[1] ** 2, c[2] ** 2 + c[3] ** 2];
    const bAfter = k => pA[k] > 1e-9 ? [c[2 * k] / Math.sqrt(pA[k]), c[2 * k + 1] / Math.sqrt(pA[k])] : null;
    // when the pair is a product, read each qubit's own state back out of the four amplitudes
    let fA = A, fB = B;
    if (S.cnot && !entangled) {
      const k = pA[0] >= pA[1] ? 0 : 1, n = Math.sqrt(pA[k]);
      fB = [c[2 * k] / n, c[2 * k + 1] / n];
      if (fB[0] < -1e-9 || (Math.abs(fB[0]) <= 1e-9 && fB[1] < 0)) fB = [-fB[0], -fB[1]];
      fA = [c[0] * fB[0] + c[1] * fB[1], c[2] * fB[0] + c[3] * fB[1]];
    }
    const alone = narrow.matches ? 'entangled' : 'no state of its own';
    dial(62, 292, 34, entangled ? null : fA, entangled ? ['qubit A', alone] : 'qubit A', C.ink);
    dial(188, 292, 34, entangled ? null : fB, entangled ? ['qubit B', alone] : 'qubit B', C.mute);
    const hl = S.shot;
    const ifA = k => narrow.matches ? [`B if A=${k}`, `${Math.round(100 * pA[k])}%`] : [`B if A reads ${k}`, `chance ${Math.round(100 * pA[k])}%`];
    dial(326, 292, 34, bAfter(0), ifA(0), hl === 1 ? C.dim : C.acc);
    dial(452, 292, 34, bAfter(1), ifA(1), hl === 0 ? C.dim : C.acc);
    if (hl !== null) el('rect', { x: (hl ? 452 : 326) - 62, y: 236, width: 124, height: 140, fill: 'none', stroke: C.acc, 'stroke-dasharray': '4 4' }, svg);

    $('[data-read]').innerHTML = `c<sub>00</sub>c<sub>11</sub> − c<sub>01</sub>c<sub>10</sub> = <b>${f3(prod)}</b><br>
      concurrence 2|…| = <b>${f3(conc)}</b><br>verdict: <b style="color:${entangled ? C.ink : C.acc}">${entangled ? 'entangled' : 'product state'}</b>`;
    const foot = $('.wg-foot');
    if (S.shot !== null) foot.innerHTML = `A read <b>${S.shot}</b> (probability ${Math.round(100 * pA[S.shot])}%). B is now in the highlighted state. ${entangled ? 'Which state B is left in depended on A\'s result.' : 'For a product state, B is left in the same state either way.'}`;
    else if (!S.cnot) foot.innerHTML = 'Every bar is a product A<sub>x</sub>·B<sub>y</sub>, so c<sub>00</sub>c<sub>11</sub> = c<sub>01</sub>c<sub>10</sub> whatever the angles, and B is left in the same state whatever A reads. Now set A = |+⟩, B = |0⟩ and apply CNOT.';
    else if (conc > 0.99) foot.innerHTML = '<b>A Bell state.</b> Only |00⟩ and |11⟩ remain, the product test fails as badly as it can, and A alone no longer has a state of its own. Measuring A now decides B.';
    else if (entangled) foot.innerHTML = 'CNOT swapped the |10⟩ and |11⟩ bars. The four amplitudes no longer factor into A times B, and B\'s state after a measurement depends on what A read.';
    else foot.innerHTML = 'CNOT acted, yet the state is still a product: when A is certain (0°, 90° or 180°) or B is |+⟩ or |−⟩ (45° or 135°), CNOT does not entangle.';
  }

  ui.querySelectorAll('input[type=range]').forEach(r => r.addEventListener('input', () => { S[r.dataset.r] = Number(r.value); S.shot = null; render(); }));
  const setR = (k, v) => { S[k] = v; ui.querySelector(`[data-r="${k}"]`).value = v; };
  $('[data-plus]').addEventListener('click', () => { setR('a', 45); setR('b', 0); S.cnot = false; S.shot = null; render(); });
  $('[data-cnot]').addEventListener('click', () => { S.cnot = true; S.shot = null; render(); });
  $('[data-reset]').addEventListener('click', () => { S.cnot = false; S.shot = null; render(); });
  $('[data-measure]').addEventListener('click', () => {
    const { c } = amps(); const p0 = c[0] ** 2 + c[1] ** 2;
    S.shot = Math.random() < p0 ? 0 : 1; render();
  });
  narrow.addEventListener('change', render);
  render();
}

// The complex plane: two draggable numbers z and w, their sum (interference) or product (turning),
// and the N-th roots of unity with the sum of their j-th powers, drawn tip to tail.
import { el } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const W = 480, H = 400, O = [240, 200], U = 80; // origin and pixels per unit
const uid = Math.random().toString(36).slice(2, 7);
const toS = ([x, y]) => [O[0] + U * x, O[1] - U * y];
const deg = a => { let d = (a * 180) / Math.PI; if (d < 0) d += 360; return Math.round(d) % 360; };
const f2 = x => (Math.abs(x) < 0.005 ? '0.00' : x.toFixed(2));
const cform = ([x, y]) => `${f2(x)} ${y < 0 ? '−' : '+'} ${f2(Math.abs(y))}i`;
const pform = ([x, y]) => `${f2(Math.hypot(x, y))}·e<sup>i·${deg(Math.atan2(y, x))}°</sup>`;

export default function mount(root) {
  const S = { mode: 'add', z: [1.2, 0.5], w: [-0.6, 0.9], N: 6, j: 1 };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · The complex plane</span><span>arrows that add and turn</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px"></div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Mode</span>
          <div class="wg-seg" role="group" aria-label="Mode">
            <button type="button" data-m="add" aria-pressed="true">Add</button>
            <button type="button" data-m="mul" aria-pressed="false">Multiply</button>
            <button type="button" data-m="roots" aria-pressed="false">Roots of unity</button>
          </div></div>
        <div data-zw>
          <p class="wg-note" style="margin-bottom:8px">Drag the white dot (z) and the grey dot (w), or focus one with Tab and use the arrow keys.</p>
          <div class="wg-row" data-presets></div>
        </div>
        <div data-rt hidden>
          <div class="wg-ctrl"><label>Number of roots, N <output data-o="N"></output></label>
            <input type="range" min="2" max="12" step="1" value="6" data-r="N" aria-label="Number of roots of unity"></div>
          <div class="wg-ctrl" style="margin-top:12px"><label>Power j <output data-o="j"></output></label>
            <input type="range" min="0" max="12" step="1" value="1" data-r="j" aria-label="Power j of each root"></div>
        </div>
        <div class="wg-state" data-read style="white-space:normal;font-size:14px;line-height:1.7"></div>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Complex plane' }, $('.wg-stage'));
  const font = { 'font-family': 'Inter, system-ui, sans-serif' };
  const defs = el('defs', {}, svg);
  for (const [id, col] of [['pa', C.ink], ['pb', C.mute], ['pc', C.acc], ['pd', C.dim]]) {
    const m = el('marker', { id: `${id}${uid}`, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
    el('path', { d: 'M0 0L10 5L0 10z', fill: col }, m);
  }
  // fixed grid
  const grid = el('g', {}, svg);
  for (let k = -3; k <= 3; k++) {
    el('line', { x1: O[0] + k * U, y1: 0, x2: O[0] + k * U, y2: H, stroke: C.faint }, grid);
    el('line', { x1: 0, y1: O[1] + k * U, x2: W, y2: O[1] + k * U, stroke: C.faint }, grid);
  }
  el('line', { x1: 0, y1: O[1], x2: W, y2: O[1], stroke: C.rule, 'stroke-width': 1.5 }, grid);
  el('line', { x1: O[0], y1: 0, x2: O[0], y2: H, stroke: C.rule, 'stroke-width': 1.5 }, grid);
  el('circle', { cx: O[0], cy: O[1], r: U, fill: 'none', stroke: C.dim, 'stroke-dasharray': '3 4' }, grid);
  const lab = (x, y, s, a = {}) => { const t = el('text', { x, y, fill: C.dim, 'font-size': 13, ...font, ...a }, grid); t.textContent = s; };
  lab(W - 8, O[1] - 8, 'Re', { 'text-anchor': 'end' }); lab(O[0] + 8, 16, 'Im');
  lab(O[0] + U + 4, O[1] + 16, '1'); lab(O[0] + 6, O[1] - U - 4, 'i'); lab(O[0] - U - 16, O[1] + 16, '−1');
  const layer = el('g', {}, svg);

  const arrow = (from, to, col, mk, extra = {}) => {
    const [x1, y1] = toS(from), [x2, y2] = toS(to);
    if (Math.hypot(x2 - x1, y2 - y1) < 3) return;
    el('line', { x1, y1, x2, y2, stroke: col, 'stroke-width': 2.5, 'marker-end': `url(#${mk}${uid})`, ...extra }, layer);
  };
  const text = (p, s, col, dx = 8, dy = -8) => { const [x, y] = toS(p); const t = el('text', { x: x + dx, y: y + dy, fill: col, 'font-size': 15, 'font-weight': 600, ...font }, layer); t.textContent = s; };

  // draggable handles
  const handles = {};
  for (const [k, col] of [['z', C.ink], ['w', C.mute]]) {
    const g = el('g', { tabindex: 0, role: 'slider', 'aria-label': `Complex number ${k}; arrow keys move it`, style: 'cursor:grab;outline:none' }, svg);
    el('circle', { r: 16, fill: 'transparent' }, g);
    el('circle', { r: 7, fill: col, stroke: '#101010', 'stroke-width': 2 }, g);
    handles[k] = g;
    const pt = ev => {
      const m = svg.getScreenCTM().inverse(); const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
      const q = p.matrixTransform(m);
      return [Math.max(-2.9, Math.min(2.9, (q.x - O[0]) / U)), Math.max(-2.4, Math.min(2.4, (O[1] - q.y) / U))];
    };
    g.addEventListener('pointerdown', ev => {
      ev.preventDefault(); g.setPointerCapture(ev.pointerId); g.style.cursor = 'grabbing';
      const move = e => { let p = pt(e); if (Math.hypot(p[0] - Math.cos(Math.atan2(p[1], p[0])), p[1] - Math.sin(Math.atan2(p[1], p[0]))) < 0.06) { const a = Math.atan2(p[1], p[0]); p = [Math.cos(a), Math.sin(a)]; } S[k] = p; render(); };
      const up = () => { g.removeEventListener('pointermove', move); g.removeEventListener('pointerup', up); g.style.cursor = 'grab'; };
      g.addEventListener('pointermove', move); g.addEventListener('pointerup', up);
    });
    g.addEventListener('keydown', e => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (!d) return; e.preventDefault();
      S[k] = [Math.max(-2.9, Math.min(2.9, S[k][0] + 0.05 * d[0])), Math.max(-2.4, Math.min(2.4, S[k][1] + 0.05 * d[1]))]; render();
    });
  }

  const PRESETS = {
    add: [['Equal and opposite', [[1, 0.4], [-1, -0.4]]], ['Equal, 90° apart', [[1, 0], [0, 1]]], ['Lined up', [[0.8, 0.6], [0.4, 0.3]]]],
    mul: [['w = i', [[1.2, 0.5], [0, 1]]], ['w = −1', [[1.2, 0.5], [-1, 0]]], ['w = e^{i·45°}', [[1.2, 0.5], [Math.SQRT1_2, Math.SQRT1_2]]], ['w = z*', [[1.2, 0.5], [1.2, -0.5]]]],
  };
  function presets() {
    const box = $('[data-presets]'); box.innerHTML = '';
    for (const [name, [z, w]] of PRESETS[S.mode] || []) {
      const b = h(`<button type="button" class="wg-btn">${name.replace('e^{i·45°}', 'e<sup>i·45°</sup>')}</button>`);
      b.addEventListener('click', () => { S.z = [...z]; S.w = [...w]; render(); });
      box.appendChild(b);
    }
  }

  function render() {
    layer.innerHTML = '';
    const foot = $('.wg-foot'), read = $('[data-read]');
    const zw = S.mode !== 'roots';
    $('[data-zw]').hidden = !zw; $('[data-rt]').hidden = zw;
    for (const k of ['z', 'w']) { handles[k].style.display = zw ? '' : 'none'; const [x, y] = toS(S[k]); handles[k].setAttribute('transform', `translate(${x} ${y})`); }
    const [zx, zy] = S.z, [wx, wy] = S.w;
    if (S.mode === 'add') {
      const s = [zx + wx, zy + wy];
      arrow([0, 0], S.w, C.dim, 'pd', { 'stroke-dasharray': '4 4' });
      arrow(S.z, s, C.mute, 'pb');
      arrow([0, 0], S.z, C.ink, 'pa');
      arrow([0, 0], s, C.acc, 'pc');
      text(S.z, 'z', C.ink); text(S.w, 'w', C.mute); text(s, 'z + w', C.acc);
      const az = Math.hypot(zx, zy), aw = Math.hypot(wx, wy);
      const dphi = az && aw ? Math.atan2(wy, wx) - Math.atan2(zy, zx) : 0;
      const cross = 2 * az * aw * Math.cos(dphi);
      const tot = (zx + wx) ** 2 + (zy + wy) ** 2;
      read.innerHTML = `z = ${cform(S.z)} = ${pform(S.z)}<br>w = ${cform(S.w)} = ${pform(S.w)}<br>
        |z|² + |w|² = <b>${f2(az * az + aw * aw)}</b><br>2|z||w|cos Δφ = <b>${f2(cross)}</b> <small>(Δφ = ${deg(dphi)}°)</small><br>
        |z + w|² = <b style="color:${C.acc}">${f2(tot)}</b>`;
      const dd = deg(dphi);
      if (tot < 0.02 && az > 0.2) foot.innerHTML = '<b>Complete cancellation.</b> Equal sizes and a phase difference of 180°: two ways to an outcome that add to nothing, like detector D1 in Lesson 1.1.';
      else if (Math.abs(cross) < 0.03 && az > 0.2 && aw > 0.2) foot.innerHTML = 'At a 90° difference the cross term vanishes and <b>|z + w|² = |z|² + |w|²</b>: the arrows add like probabilities, with no interference.';
      else if (dd < 4 || dd > 356) foot.innerHTML = 'Lined up: the sum is as long as it can be, <b>(|z| + |w|)²</b>. This is constructive interference.';
      else foot.innerHTML = 'The green arrow is z + w, with w placed tip to tail. Only the <b>difference</b> of the two angles enters the cross term. Turn both arrows together and |z + w|² stays the same.';
    } else if (S.mode === 'mul') {
      const p = [zx * wx - zy * wy, zx * wy + zy * wx];
      arrow([0, 0], S.w, C.mute, 'pb'); arrow([0, 0], S.z, C.ink, 'pa'); arrow([0, 0], p, C.acc, 'pc');
      text(S.z, 'z', C.ink); text(S.w, 'w', C.mute); text(p, 'z·w', C.acc);
      const az = Math.hypot(zx, zy), aw = Math.hypot(wx, wy);
      read.innerHTML = `z = ${pform(S.z)}<br>w = ${pform(S.w)}<br>z·w = ${cform(p)} = <b style="color:${C.acc}">${pform(p)}</b><br>
        sizes: ${f2(az)} × ${f2(aw)} = ${f2(az * aw)}<br>angles: ${deg(Math.atan2(zy, zx))}° + ${deg(Math.atan2(wy, wx))}° = ${deg(Math.atan2(zy, zx) + Math.atan2(wy, wx))}°`;
      if (Math.abs(aw - 1) < 0.02) foot.innerHTML = `w is on the unit circle, so multiplying by it is a pure turn by <b>${deg(Math.atan2(wy, wx))}°</b>. The length of z does not change, and neither would a probability.`;
      else if (Math.abs(wx - zx) < 0.02 && Math.abs(wy + zy) < 0.02) foot.innerHTML = 'w is the conjugate of z. The angles cancel and z·z* lands on the positive real axis at <b>|z|²</b>: this is how an amplitude becomes a probability.';
      else foot.innerHTML = 'Sizes multiply and angles add. Drag w onto the dashed unit circle (it snaps) to see a pure turn.';
    } else {
      const { N, j } = S;
      const step = Math.min(0.55, 2.4 / N), start = [-2.75, -2.15];
      for (let k = 0; k < N; k++) {
        const a = (2 * Math.PI * k) / N; const [x, y] = toS([Math.cos(a), Math.sin(a)]);
        el('circle', { cx: x, cy: y, r: 3.5, fill: C.dim }, layer);
      }
      // each term omega^{jk} as a spoke from the origin
      for (let k = N - 1; k >= 0; k--) {
        const a = (2 * Math.PI * j * k) / N;
        arrow([0, 0], [Math.cos(a), Math.sin(a)], k === 0 ? C.ink : C.mute, k === 0 ? 'pa' : 'pb', { 'stroke-width': 1.6 });
      }
      // the same terms placed tip to tail, bottom left
      let acc = [...start];
      for (let k = 0; k < N; k++) {
        const a = (2 * Math.PI * j * k) / N; const nxt = [acc[0] + Math.cos(a) * step, acc[1] + Math.sin(a) * step];
        arrow(acc, nxt, k === 0 ? C.ink : C.mute, k === 0 ? 'pa' : 'pb', { 'stroke-width': 2 });
        acc = nxt;
      }
      const sum = [(acc[0] - start[0]) / step, (acc[1] - start[1]) / step];
      const mag = Math.hypot(...sum);
      if (mag > 0.05) arrow(start, acc, C.acc, 'pc', { 'stroke-width': 3 });
      { const [x, y] = toS(start); const t = el('text', { x: x, y: y + 22, fill: C.dim, 'font-size': 12, ...font }, layer); t.textContent = 'tip to tail'; }
      $('[data-o="N"]').textContent = N; $('[data-o="j"]').textContent = j;
      read.innerHTML = `ω = e<sup>2πi/${N}</sup>, a ${f2(360 / N)}° step<br>terms ω<sup>${j}k</sup>, k = 0 … ${N - 1}: spokes from 0, and tip to tail at the bottom left<br>sum = <b style="color:${C.acc}">${mag < 1e-9 ? '0' : f2(sum[0])}</b>`;
      if (j % N === 0) foot.innerHTML = `j = ${j} is a multiple of N, so every term is 1 and the arrows line up: the sum is <b>${N}</b>.`;
      else foot.innerHTML = `The ${N} arrows close into a loop and the sum is <b>0</b>. Raise j to a multiple of N and they line up instead. The quantum Fourier transform relies on exactly this.`;
    }
  }

  ui.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => {
    S.mode = b.dataset.m; ui.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b));
    presets(); render();
  }));
  ui.querySelectorAll('input[type=range]').forEach(r => r.addEventListener('input', () => { S[r.dataset.r] = Number(r.value); render(); }));
  presets(); render();
}


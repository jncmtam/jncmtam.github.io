// A real 2x2 matrix acting on the plane: the unit circle and the basis arrows before and after,
// a draggable test vector v with its image Av, the real eigenvector directions, and checks for
// unitary (orthogonal columns of length 1) and Hermitian (symmetric).
import { el } from './sphere.js';

const C = { acc: '#80B918', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const W = 460, H = 400, O = [230, 200], U = 70;
const toS = ([x, y]) => [O[0] + U * x, O[1] - U * y];
const f2 = x => { const v = Math.abs(x) < 0.005 ? 0 : x; return (v < 0 ? '−' : '') + Math.abs(v).toFixed(2); };
const uid = Math.random().toString(36).slice(2, 7);
const R2 = Math.SQRT1_2;
const PRESETS = {
  I: [[1, 0], [0, 1]], X: [[0, 1], [1, 0]], Z: [[1, 0], [0, -1]], H: [[R2, R2], [R2, -R2]],
  Rotation: null, Stretch: [[2, 1], [1, 2]], Shear: [[1, 1], [0, 1]],
};

export default function mount(root) {
  const S = { m: [[0, 1], [1, 0]], v: [1.2, -0.6], preset: 'X', rot: 30 };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · A matrix acting on the plane</span><span>unitary, Hermitian, eigenvectors</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px"></div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Preset</span>
          <div class="wg-seg" role="group" aria-label="Preset matrix">${Object.keys(PRESETS).map(k => `<button type="button" data-p="${k}" aria-pressed="${k === 'X'}">${k}</button>`).join('')}</div></div>
        <div class="wg-ctrl" data-rotbox hidden><label>Rotation angle <output data-o="rot"></output></label>
          <input type="range" min="-180" max="180" step="1" value="30" data-rot aria-label="Rotation angle in degrees"></div>
        <div class="wg-ctrl"><span class="wg-lab">Entries</span>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 12px" data-ent></div></div>
        <div class="wg-state" data-read style="white-space:normal;font-size:14px;line-height:1.7"></div>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const ent = $('[data-ent]');
  const names = [['a', 0, 0], ['b', 0, 1], ['c', 1, 0], ['d', 1, 1]];
  const sliders = {};
  for (const [n, i, j] of names) {
    const box = h(`<div class="wg-ctrl"><label>${n} <output></output></label><input type="range" min="-2" max="2" step="0.05" aria-label="Matrix entry ${n}"></div>`);
    const r = box.querySelector('input');
    r.addEventListener('input', () => { S.m[i][j] = Number(r.value); S.preset = null; mark(); render(); });
    sliders[n] = { r, o: box.querySelector('output'), i, j };
    ent.appendChild(box);
  }

  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'The plane before and after the matrix' }, $('.wg-stage'));
  const font = { 'font-family': 'Inter, system-ui, sans-serif' };
  const defs = el('defs', {}, svg);
  for (const [id, col] of [['a', C.ink], ['b', C.mute], ['c', C.acc], ['d', C.dim]]) {
    const m = el('marker', { id: `t${id}${uid}`, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
    el('path', { d: 'M0 0L10 5L0 10z', fill: col }, m);
  }
  const grid = el('g', {}, svg);
  for (let k = -3; k <= 3; k++) {
    el('line', { x1: O[0] + k * U, y1: 0, x2: O[0] + k * U, y2: H, stroke: C.faint }, grid);
    el('line', { x1: 0, y1: O[1] + k * U, x2: W, y2: O[1] + k * U, stroke: C.faint }, grid);
  }
  el('line', { x1: 0, y1: O[1], x2: W, y2: O[1], stroke: C.rule, 'stroke-width': 1.5 }, grid);
  el('line', { x1: O[0], y1: 0, x2: O[0], y2: H, stroke: C.rule, 'stroke-width': 1.5 }, grid);
  el('circle', { cx: O[0], cy: O[1], r: U, fill: 'none', stroke: C.dim, 'stroke-dasharray': '3 4' }, grid);
  const layer = el('g', {}, svg);
  const handle = el('g', { tabindex: 0, role: 'slider', 'aria-label': 'Test vector v; arrow keys turn it', style: 'cursor:grab;outline:none' }, svg);
  el('circle', { r: 16, fill: 'transparent' }, handle);
  el('circle', { r: 6, fill: C.ink, stroke: '#101010', 'stroke-width': 2 }, handle);

  const arrow = (from, to, col, mk, extra = {}) => {
    const [x1, y1] = toS(from), [x2, y2] = toS(to);
    if (Math.hypot(x2 - x1, y2 - y1) < 3) return;
    el('line', { x1, y1, x2, y2, stroke: col, 'stroke-width': 2.5, 'marker-end': `url(#t${mk}${uid})`, ...extra }, layer);
  };
  const label = (p, s, col, dx = 6, dy = -6) => { const [x, y] = toS(p); const t = el('text', { x: x + dx, y: y + dy, fill: col, 'font-size': 14, 'font-weight': 600, ...font }, layer); t.textContent = s; };
  const apply = ([x, y]) => [S.m[0][0] * x + S.m[0][1] * y, S.m[1][0] * x + S.m[1][1] * y];

  function eig() {
    const [[a, b], [c, d]] = S.m, tr = a + d, det = a * d - b * c, disc = tr * tr / 4 - det;
    if (disc < -1e-9) return { complex: true, re: tr / 2, im: Math.sqrt(-disc) };
    const s = Math.sqrt(Math.max(disc, 0)), ls = [tr / 2 + s, tr / 2 - s], vs = [];
    for (const l of (s < 1e-9 ? [ls[0]] : ls)) {
      // a vector in the null space of A - l I
      let v = Math.abs(b) > 1e-9 || Math.abs(a - l) > 1e-9 ? [b, l - a] : [l - d, c];
      if (Math.hypot(...v) < 1e-9) v = [1, 0];
      const n = Math.hypot(...v); vs.push({ l, v: [v[0] / n, v[1] / n] });
    }
    if (s < 1e-9 && Math.abs(b) < 1e-9 && Math.abs(c) < 1e-9) return { all: ls[0], vs: [] };
    return { vs };
  }

  function mark() { ui.querySelectorAll('[data-p]').forEach(x => x.setAttribute('aria-pressed', x.dataset.p === S.preset)); $('[data-rotbox]').hidden = S.preset !== 'Rotation'; }

  function render() {
    layer.innerHTML = '';
    const [[a, b], [c, d]] = S.m;
    for (const k in sliders) { const s = sliders[k]; s.r.value = S.m[s.i][s.j]; s.o.textContent = f2(S.m[s.i][s.j]); }
    $('[data-o="rot"]').textContent = `${S.rot}°`;
    // eigenvector lines
    const E = eig();
    if (E.vs) for (const { l, v } of E.vs) {
      el('line', { x1: O[0] - 3.2 * U * v[0], y1: O[1] + 3.2 * U * v[1], x2: O[0] + 3.2 * U * v[0], y2: O[1] - 3.2 * U * v[1], stroke: C.acc, 'stroke-opacity': 0.45, 'stroke-width': 1.5, 'stroke-dasharray': '7 5' }, layer);
      const side = v[1] < -0.01 || (Math.abs(v[1]) <= 0.01 && v[0] < 0) ? -1 : 1;
      label([side * 2.45 * v[0], side * 2.45 * v[1]], `λ = ${f2(l)}`, C.acc, -20, -8);
    }
    // the image of the unit circle
    let path = '';
    for (let k = 0; k <= 96; k++) { const t = (2 * Math.PI * k) / 96; const [x, y] = toS(apply([Math.cos(t), Math.sin(t)])); path += `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }
    el('path', { d: path + 'Z', fill: C.acc, 'fill-opacity': 0.08, stroke: C.acc, 'stroke-width': 2 }, layer);
    // basis vectors before (faint) and after
    arrow([0, 0], [1, 0], C.dim, 'd', { 'stroke-width': 1.5 }); arrow([0, 0], [0, 1], C.dim, 'd', { 'stroke-width': 1.5 });
    arrow([0, 0], [a, c], C.ink, 'a'); label([a, c], 'A|0⟩', C.ink);
    arrow([0, 0], [b, d], C.mute, 'b'); label([b, d], 'A|1⟩', C.mute);
    // the test vector and its image
    const Av = apply(S.v);
    arrow([0, 0], S.v, C.ink, 'a', { 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }); label(S.v, 'v', C.ink, 8, 14);
    arrow([0, 0], Av, C.acc, 'c', { 'stroke-width': 2 }); label(Av, 'Av', C.acc, 8, 14);
    const [hx, hy] = toS(S.v); handle.setAttribute('transform', `translate(${hx} ${hy})`);

    const n0 = Math.hypot(a, c), n1 = Math.hypot(b, d), dot = a * b + c * d, det = a * d - b * c;
    const unitary = Math.abs(n0 - 1) < 0.01 && Math.abs(n1 - 1) < 0.01 && Math.abs(dot) < 0.01;
    const herm = Math.abs(b - c) < 0.005;
    const cross = S.v[0] * Av[1] - S.v[1] * Av[0], onEig = Math.hypot(...Av) > 0.05 && Math.abs(cross) < 0.03 * Math.hypot(...Av);
    let ev;
    if (E.complex) ev = `complex: ${f2(E.re)} ± ${f2(E.im)}i (no real eigenvector)`;
    else if (E.all !== undefined) ev = `${f2(E.all)} (every vector)`;
    else ev = E.vs.map(x => f2(x.l)).join(', ');
    $('[data-read]').innerHTML = `A = [[${f2(a)}, ${f2(b)}], [${f2(c)}, ${f2(d)}]]<br>
      unitary: <b style="color:${unitary ? C.acc : C.ink}">${unitary ? 'yes' : 'no'}</b> · Hermitian: <b style="color:${herm ? C.acc : C.ink}">${herm ? 'yes' : 'no'}</b><br>
      trace ${f2(a + d)} · determinant ${f2(det)}<br>eigenvalues: ${ev}`;

    const foot = $('.wg-foot');
    if (onEig) foot.innerHTML = `<b>v lies on an eigenvector line.</b> A only stretches it, by ${f2(Math.hypot(...Av) / Math.hypot(...S.v) * Math.sign(Av[0] * S.v[0] + Av[1] * S.v[1]))}, without turning it.`;
    else if (S.preset === 'Rotation') foot.innerHTML = 'A rotation keeps the circle a circle, so it is unitary, but it turns every real direction: its eigenvalues are complex, e<sup>±iθ</sup>, and its eigenvectors need complex entries.';
    else if (S.preset === 'Shear') foot.innerHTML = 'The shear squashes the circle into a tilted ellipse, so it is not unitary, and it has only one eigenvector line. As a gate it would create probability out of nothing.';
    else if (S.preset === 'Stretch') foot.innerHTML = 'Symmetric, so Hermitian: two perpendicular eigenvector lines, with eigenvalues 3 and 1. It stretches the circle, so it is not unitary. An observable, not a gate.';
    else if (unitary && herm) foot.innerHTML = 'Unitary and Hermitian: the circle stays a circle, the two eigenvector lines are perpendicular, and the eigenvalues are +1 and −1. Drag v onto a green line.';
    else if (unitary) foot.innerHTML = 'Unitary: the columns are perpendicular and of length 1, so the circle maps onto itself.';
    else if (herm) foot.innerHTML = 'Hermitian (symmetric): the eigenvector lines are perpendicular and the eigenvalues real, whatever the stretch.';
    else foot.innerHTML = 'Neither unitary nor Hermitian. Drag v around and look for directions that A only stretches.';
  }

  const pt = ev => {
    const m = svg.getScreenCTM().inverse(); const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
    const q = p.matrixTransform(m); return [Math.max(-3, Math.min(3, (q.x - O[0]) / U)), Math.max(-2.8, Math.min(2.8, (O[1] - q.y) / U))];
  };
  handle.addEventListener('pointerdown', ev => {
    ev.preventDefault(); handle.setPointerCapture(ev.pointerId);
    const move = e => { S.v = pt(e); render(); };
    const up = () => { handle.removeEventListener('pointermove', move); handle.removeEventListener('pointerup', up); };
    handle.addEventListener('pointermove', move); handle.addEventListener('pointerup', up);
  });
  handle.addEventListener('keydown', e => {
    const s = { ArrowLeft: 1, ArrowUp: 1, ArrowRight: -1, ArrowDown: -1 }[e.key]; if (!s) return; e.preventDefault();
    const r = Math.hypot(...S.v) || 1, t = Math.atan2(S.v[1], S.v[0]) + s * Math.PI / 90; S.v = [r * Math.cos(t), r * Math.sin(t)]; render();
  });
  const setRot = () => { const t = (S.rot * Math.PI) / 180; S.m = [[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]]; };
  ui.querySelectorAll('[data-p]').forEach(btn => btn.addEventListener('click', () => {
    S.preset = btn.dataset.p;
    if (S.preset === 'Rotation') setRot(); else S.m = PRESETS[S.preset].map(r => [...r]);
    mark(); render();
  }));
  $('[data-rot]').addEventListener('input', e => { S.rot = Number(e.target.value); S.preset = 'Rotation'; setRot(); mark(); render(); });
  mark(); render();
}

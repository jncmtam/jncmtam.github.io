// A spin interferometer, after the neutron experiments of 1975. Each neutron takes two paths through a
// three-slab silicon crystal; on the lower path a magnetic field along z turns its spin by alpha.
// The path is qubit 0 and the spin is qubit 1 of a two-qubit state; P(D0) = cos^2(alpha/4) for any spin state.
import { State, gates, rz, cx, bloch, fromAngles } from '../qsim.js';
import { Sphere, el } from './sphere.js';

const D = Math.PI / 180;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const pc = p => `${Math.round(100 * p)}%`;
const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38' };
const SPIN = { across: fromAngles(Math.PI / 2, 0), along: fromAngles(0, 0) };

function run(alpha, spin) {
  const [a, b] = SPIN[spin];
  const s = State.from([a, cx(0), b, cx(0)]);
  s.apply(gates.H, 0).controlled(rz(alpha * D), 0, 1).apply(gates.H, 0);
  return s.prob(0, 0);
}

export default function mount(root) {
  const S = { alpha: 0, spin: 'across', sweep: null };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Turning a spin on one path</span><span>neutrons, 1975</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:10px 8px 8px"></div>
      <div class="wg-side">
        <div class="wg-ctrl"><label>Turn inside the magnet <output></output></label>
          <input type="range" min="0" max="720" step="1" value="0" aria-label="Spin turn on the lower path, in degrees"></div>
        <div class="wg-row">
          <button type="button" class="wg-btn" data-go="360">Set 360°</button>
          <button type="button" class="wg-btn" data-go="720">Set 720°</button>
          <button type="button" class="wg-btn primary" data-sweep>Sweep 0° → 720°</button>
        </div>
        <div class="wg-ctrl"><span class="wg-lab">Spin enters</span>
          <div class="wg-seg" role="group" aria-label="Spin enters">
            <button type="button" data-s="across" aria-pressed="true">Across the field</button>
            <button type="button" data-s="along" aria-pressed="false">Along the field</button>
          </div></div>
        <div class="wg-read">
          <div class="wg-det"><h4>Detector D0</h4><div class="p" data-p="0"></div></div>
          <div class="wg-det"><h4>Detector D1</h4><div class="p" data-p="1"></div></div>
        </div>
        <p class="wg-note" data-arrows></p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const range = $('input[type=range]');
  const stage = $('.wg-stage');

  // ---------- the interferometer ----------
  const svg = el('svg', { viewBox: '0 0 640 322', role: 'img' }, stage);
  const P = { src: [30, 165], b1: [120, 165], up: [310, 75], lo: [310, 255], b3: [500, 165] };
  const font = { 'font-family': 'Inter, system-ui, sans-serif' };
  const text = (x, y, s, attrs = {}) => { const t = el('text', { x, y, fill: C.mute, 'font-size': 14, ...font, ...attrs }, svg); t.textContent = s; return t; };
  // three slabs cut from one crystal
  for (const x of [120, 310, 500]) el('rect', { x: x - 6, y: 52, width: 12, height: 226, fill: '#232322', stroke: '#45453F' }, svg);
  text(20, 310, 'one silicon crystal, three slabs', { class: 'minor', fill: C.dim, 'font-size': 12 });
  const beam = (a, b, w = 2.4, o = 1) => el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: C.ink, 'stroke-width': w, opacity: o, 'stroke-linecap': 'round' }, svg);
  beam(P.src, P.b1); beam(P.b1, P.up, 2, 0.8); beam(P.b1, P.lo, 2, 0.8); beam(P.up, P.b3, 2, 0.8); beam(P.lo, P.b3, 2, 0.8);
  el('circle', { cx: P.src[0], cy: P.src[1], r: 7, fill: C.ink }, svg);
  text(P.src[0] - 4, P.src[1] + 28, 'neutrons', { class: 'minor', 'font-size': 12 });
  // magnet on the lower path
  const mid = [(P.b1[0] + P.lo[0]) / 2, (P.b1[1] + P.lo[1]) / 2];
  const ang = Math.atan2(P.lo[1] - P.b1[1], P.lo[0] - P.b1[0]) / D;
  const mag = el('g', { transform: `translate(${mid[0]} ${mid[1]}) rotate(${ang})` }, svg);
  el('rect', { x: -44, y: -19, width: 88, height: 38, rx: 3, fill: 'rgba(166,255,46,0.14)', stroke: C.acc, 'stroke-width': 1.4 }, mag);
  text(mid[0] + 12, mid[1] - 38, 'magnetic field', { fill: C.acc, 'font-size': 13, class: 'boxed', 'text-anchor': 'middle' });
  // outputs and detectors
  const out0 = [600, 120], out1 = [600, 210];
  const ob0 = beam(P.b3, out0, 4), ob1 = beam(P.b3, out1, 4);
  for (const [o, name] of [[out0, 'D0'], [out1, 'D1']]) {
    el('rect', { x: o[0], y: o[1] - 16, width: 22, height: 32, fill: '#2A2A28', stroke: C.mute }, svg);
    text(o[0] + 11, o[1] + (name === 'D0' ? -26 : 36), name, { 'text-anchor': 'middle', fill: C.ink, 'font-size': 15 });
  }
  // spin spheres for each path
  const mini = (cxp, cy) => new Sphere(svg, { cx: cxp, cy, R: 30, labels: false, axes: true, az: -28, el: 14 });
  const spUp = mini(215, 34);
  const spLo = mini(400, 272);
  text(258, 30, 'spin, upper path', { 'font-size': 12, class: 'minor' });
  text(440, 270, 'spin after', { 'font-size': 12, class: 'minor' });
  text(440, 285, 'the magnet', { 'font-size': 12, class: 'minor' });

  // ---------- the curve ----------
  const plot = el('svg', { viewBox: '0 0 640 176', role: 'img', 'aria-label': 'Probability of D0 against the turn angle, from 0 to 720 degrees' }, stage);
  const X = a => 64 + (a / 720) * 540, Y = p => 140 - p * 112;
  el('line', { x1: X(0), y1: Y(0), x2: X(720), y2: Y(0), stroke: C.rule }, plot);
  for (const a of [0, 180, 360, 540, 720]) {
    el('line', { x1: X(a), y1: Y(0), x2: X(a), y2: Y(1), stroke: a === 360 || a === 720 ? '#3A3A38' : '#262625' }, plot);
    const t = el('text', { x: X(a), y: 162, 'text-anchor': 'middle', fill: C.dim, 'font-size': 13, ...font }, plot); t.textContent = `${a}°`;
  }
  for (const p of [0, 1]) { const t = el('text', { x: 54, y: Y(p) + 4, 'text-anchor': 'end', fill: C.dim, 'font-size': 13, ...font }, plot); t.textContent = p; }
  const yl = el('text', { x: 14, y: Y(0.5) + 4, fill: C.mute, 'font-size': 13, ...font, class: 'minor' }, plot); yl.textContent = 'P(D0)';
  const curve = f => { let d = ''; for (let a = 0; a <= 720; a += 4) d += `${a ? 'L' : 'M'}${X(a).toFixed(1)} ${Y(f(a)).toFixed(1)}`; return d; };
  el('path', { d: curve(a => Math.cos(a * D / 2) ** 2), fill: 'none', stroke: C.dim, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, plot);
  el('path', { d: curve(a => Math.cos(a * D / 4) ** 2), fill: 'none', stroke: C.acc, 'stroke-width': 2.6 }, plot);
  // legend in HTML, so it stays readable on small screens
  stage.appendChild(h(`<p class="wg-note" style="padding:2px 12px 6px;display:flex;flex-wrap:wrap;gap:4px 18px">
    <span><i style="display:inline-block;width:28px;border-top:3px solid ${C.acc};vertical-align:middle;margin-right:6px"></i>spin one-half: repeats every 720°</span>
    <span><i style="display:inline-block;width:28px;border-top:2px dashed ${C.dim};vertical-align:middle;margin-right:6px"></i>if one full turn were a full return</span></p>`));
  const cursor = el('line', { y1: Y(0) + 4, y2: Y(1) - 4, stroke: C.ink, 'stroke-width': 1 }, plot);
  const dot = el('circle', { r: 6, fill: C.acc, stroke: '#101010', 'stroke-width': 2 }, plot);

  // ---------- update ----------
  function render() {
    const a = S.alpha, p0 = run(a, S.spin), p1 = 1 - p0;
    $('output').textContent = `${a}°`;
    range.value = a;
    $('[data-p="0"]').textContent = pc(p0); $('[data-p="1"]').textContent = pc(p1);
    $('[data-p="0"]').classList.toggle('zero', p0 < 0.005); $('[data-p="1"]').classList.toggle('zero', p1 < 0.005);
    ob0.setAttribute('opacity', 0.12 + 0.88 * p0); ob1.setAttribute('opacity', 0.12 + 0.88 * p1);
    ob0.setAttribute('stroke', p0 > 0.005 ? C.acc : C.dim); ob1.setAttribute('stroke', p1 > 0.005 ? C.acc : C.dim);
    const [sa, sb] = SPIN[S.spin];
    const r0 = bloch(sa, sb);
    const rt = [Math.cos(a * D) * r0[0] - Math.sin(a * D) * r0[1], Math.sin(a * D) * r0[0] + Math.cos(a * D) * r0[1], r0[2]];
    spUp.draw({ r: r0, arrow: C.ink });
    spLo.draw({ r: rt, axis: [0, 0, 1] });
    cursor.setAttribute('x1', X(a)); cursor.setAttribute('x2', X(a));
    dot.setAttribute('cx', X(a)); dot.setAttribute('cy', Y(p0));
    const dotp = r0[0] * rt[0] + r0[1] * rt[1] + r0[2] * rt[2];
    $('[data-arrows]').innerHTML = `Spin arrows on the two paths: <b>${dotp > 0.999 ? 'pointing the same way' : dotp < -0.999 ? 'pointing opposite ways' : `${Math.round(Math.acos(Math.max(-1, Math.min(1, dotp))) / D)}° apart`}</b>.`;
    svg.setAttribute('aria-label', `Spin interferometer. The spin on the lower path is turned by ${a} degrees. D0 receives ${pc(p0)} of the neutrons, D1 ${pc(p1)}.`);

    let m;
    const near = v => Math.abs(a - v) <= 3;
    if (near(0)) m = 'No turn: the two paths are identical, and every neutron reaches D0, just as photons did in Lesson 1.1.';
    else if (near(720)) m = 'Two full turns, and every neutron is back at D0. The counts repeat every 720°, the pattern both 1975 experiments reported.';
    else if (near(360)) m = 'One full turn. The two spin arrows point the same way again, yet every neutron now reaches <b>D1</b>. The turned path carries a factor of −1, and next to the untouched path that sign is a relative phase.';
    else if (S.spin === 'along') m = `The spin lies along the field, so its arrow never moves. The counts swing anyway: the turn shows up only as a phase, e<sup>−iα/2</sup>, which the sphere does not draw. P(D0) = cos²(α/4) = ${p0.toFixed(2)}.`;
    else if (near(180) || near(540)) m = 'Half a turn: the arrows point opposite ways, so the spin now records which path each neutron took. With that record, the two paths stop interfering and the neutrons split evenly.';
    else m = `P(D0) = cos²(α/4) = ${p0.toFixed(2)}. Compare the green curve with the dashed one, which would hold if a 360° turn brought the spin all the way back.`;
    $('.wg-foot').innerHTML = m;
  }

  const set = a => { S.alpha = Math.max(0, Math.min(720, Math.round(a))); render(); };
  const stopSweep = () => { if (S.sweep) { cancelAnimationFrame(S.sweep); S.sweep = null; } };
  range.addEventListener('input', () => { stopSweep(); set(Number(range.value)); });
  ui.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { stopSweep(); set(Number(b.dataset.go)); }));
  $('[data-sweep]').addEventListener('click', () => {
    stopSweep();
    if (reduced) { set(720); return; }
    const t0 = performance.now(), dur = 6000;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      set(720 * p);
      S.sweep = p < 1 ? requestAnimationFrame(step) : null;
    };
    S.sweep = requestAnimationFrame(step);
  });
  ui.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => {
    S.spin = b.dataset.s;
    ui.querySelectorAll('[data-s]').forEach(x => x.setAttribute('aria-pressed', x === b));
    render();
  }));
  render();
}

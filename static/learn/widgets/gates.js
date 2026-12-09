// Any sequence of one-qubit gates is one turn of the Bloch sphere (times a global phase).
// The reader builds a sequence; the widget multiplies the matrices, finds the single equivalent turn,
// and draws both routes: gate by gate (green) and in one turn (white, dashed).
import { cx, cmul, cadd, cscale, conj, carg, expi, gates, rot, bloch } from '../qsim.js';
import { Sphere, el } from './sphere.js';

const D = Math.PI / 180;
const S2 = Math.SQRT1_2;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const clean = x => (Math.abs(x) < 5e-4 ? 0 : x);
const fx = (x, d = 2) => clean(x).toFixed(d).replace('-', '−');
const mm = (A, B) => [0, 1].map(i => [0, 1].map(j => cadd(cmul(A[i][0], B[0][j]), cmul(A[i][1], B[1][j]))));
const mv = (U, [a, b]) => [cadd(cmul(U[0][0], a), cmul(U[0][1], b)), cadd(cmul(U[1][0], a), cmul(U[1][1], b))];
const I2 = [[cx(1), cx(0)], [cx(0), cx(1)]];
const dag = U => [[conj(U[0][0]), conj(U[1][0])], [conj(U[0][1]), conj(U[1][1])]];

const FIXED = {
  X: { n: [1, 0, 0], t: 180, U: gates.X }, Y: { n: [0, 1, 0], t: 180, U: gates.Y }, Z: { n: [0, 0, 1], t: 180, U: gates.Z },
  H: { n: [S2, 0, S2], t: 180, U: gates.H },
  S: { n: [0, 0, 1], t: 90, U: gates.S }, 'S†': { n: [0, 0, 1], t: -90, U: dag(gates.S) },
  T: { n: [0, 0, 1], t: 45, U: gates.T }, 'T†': { n: [0, 0, 1], t: -45, U: dag(gates.T) },
};
const ROT = { Rx: [1, 0, 0], Ry: [0, 1, 0], Rz: [0, 0, 1] };
const STARTS = { '|0⟩': [cx(1), cx(0)], '|+⟩': [cx(S2), cx(S2)], '|+i⟩': [cx(S2), cx(0, S2)] };
const NAMED = [[[1, 0, 0], 'x'], [[0, 1, 0], 'y'], [[0, 0, 1], 'z'], [[S2, 0, S2], 'the H axis, between x and z']];

function gate(label, ang) {
  if (FIXED[label]) return { label, ...FIXED[label] };
  const n = ROT[label];
  return { label: `${label}(${ang}°)`, n, t: ang, U: rot(n, ang * D) };
}

// U = e^{iγ} (cos(α/2) I − i sin(α/2) n·σ) with 0 ≤ α ≤ 180°
function decompose(U) {
  const det = csub2(cmul(U[0][0], U[1][1]), cmul(U[0][1], U[1][0]));
  let g = carg(det) / 2;
  let V = U.map(r => r.map(z => cmul(z, expi(-g))));
  if (V[0][0].re < 0) { V = V.map(r => r.map(z => cscale(z, -1))); g += Math.PI; }
  const a = V[0][0], b = V[1][0];
  const c = Math.max(-1, Math.min(1, a.re));
  const alpha = 2 * Math.acos(c), s = Math.sin(alpha / 2);
  let n = s > 1e-6 ? [-b.im / s, b.re / s, -a.im / s] : null;
  // a half turn about n is the same turn as one about −n; keep the axis pointing forwards and move the sign into the phase
  if (n && alpha / D > 179.99) {
    const lead = n.find(x => Math.abs(x) > 1e-6);
    if (lead < 0) { n = n.map(x => -x); g += Math.PI; }
  }
  return { alpha: alpha / D, n, g: ((g / D) % 360 + 540) % 360 - 180 };
}
function csub2(a, b) { return cx(a.re - b.re, a.im - b.im); }

function fz(z) {
  const re = clean(z.re), im = clean(z.im);
  if (!im) return fx(re);
  if (!re) return `${fx(im)}i`;
  return `${fx(re)}${im < 0 ? '−' : '+'}${fx(Math.abs(im))}i`;
}

export default function mount(root) {
  const S = { seq: [], start: '|0⟩', ang: 90, anim: null, pos: null };
  const preset = (root.dataset.preset || '').split(/\s+/).filter(Boolean);

  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Many gates, one turn</span><span>drag the sphere to look around</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px 8px 12px">
        <p class="wg-note" style="padding:4px 12px 0"><b style="color:var(--acc)">Green</b>: the arrow's path gate by gate. <b>White, dashed</b>: the single turn that does the same.</p>
      </div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Add a gate</span>
          <div class="wg-seg" data-fixed></div></div>
        <div class="wg-ctrl"><label>Rotation angle <output data-o></output></label>
          <input type="range" min="-180" max="180" step="15" value="90" data-ang aria-label="Rotation angle in degrees">
          <div class="wg-seg" data-rot style="margin-top:8px"></div></div>
        <div><span class="wg-lab">Sequence, applied left to right</span><div class="wg-state" data-seq style="white-space:normal;font-size:14px"></div></div>
        <div class="wg-row">
          <button type="button" class="wg-btn primary" data-play="steps">Play gate by gate</button>
          <button type="button" class="wg-btn" data-play="one">Play as one turn</button>
        </div>
        <div class="wg-row">
          <button type="button" class="wg-btn" data-undo>Undo</button>
          <button type="button" class="wg-btn" data-clear>Clear</button>
          <button type="button" class="wg-btn" data-rand>+20 random</button>
          <div class="wg-seg" role="group" aria-label="Starting state" data-starts></div>
        </div>
        <div style="display:grid;gap:12px">
          <div><span class="wg-lab">Matrix of the sequence</span><div class="wg-state" data-mat style="font-size:13px"></div></div>
          <div><span class="wg-lab">The same as</span><p class="wg-note" data-net></p></div>
        </div>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };

  const svg = el('svg', { viewBox: '0 0 560 470', role: 'img', tabindex: 0, style: 'touch-action:pan-y;cursor:grab' });
  $('.wg-stage').prepend(svg);
  const sphere = new Sphere(svg, { cx: 280, cy: 238, R: 168 });

  for (const k of Object.keys(FIXED)) {
    const b = h(`<button type="button" style="min-width:42px;font-family:var(--mono)">${k}</button>`);
    b.addEventListener('click', () => add(gate(k)));
    $('[data-fixed]').appendChild(b);
  }
  for (const k of Object.keys(ROT)) {
    const b = h(`<button type="button" style="font-family:var(--mono)">${k}</button>`);
    b.addEventListener('click', () => add(gate(k, S.ang)));
    $('[data-rot]').appendChild(b);
  }
  for (const k of Object.keys(STARTS)) {
    const b = h(`<button type="button" aria-pressed="${k === S.start}">${k}</button>`);
    b.addEventListener('click', () => {
      S.start = k; stop();
      ui.querySelectorAll('[data-starts] button').forEach(x => x.setAttribute('aria-pressed', x === b));
      render();
    });
    $('[data-starts]').appendChild(b);
  }

  const total = () => S.seq.reduce((U, g) => mm(g.U, U), I2);

  // arrow positions along the gate-by-gate route, and along the single turn
  function routes() {
    let amps = STARTS[S.start];
    const steps = [bloch(...amps)];
    for (const g of S.seq) {
      const k = Math.max(4, Math.round(Math.abs(g.t) / 8));
      for (let i = 1; i <= k; i++) steps.push(bloch(...mv(rot(g.n, (g.t * i / k) * D), amps)));
      amps = mv(g.U, amps);
    }
    const net = decompose(total());
    const one = [bloch(...STARTS[S.start])];
    if (net.n) for (let i = 1; i <= 60; i++) one.push(bloch(...mv(rot(net.n, net.alpha * (i / 60) * D), STARTS[S.start])));
    return { steps, one, net, end: bloch(...amps) };
  }

  function add(g) {
    stop();
    S.seq.push(g);
    render();
    const { net } = routes();
    say(S.seq.length === 1
      ? `${g.label} turns the sphere ${Math.abs(g.t)}° about ${axisName(g.n)}. Add more gates: however many you add, the panel on the right still names one turn.`
      : `${S.seq.length} gates, and still a single turn: ${netText(net)}.`);
  }

  function axisName(n) {
    for (const [v, name] of NAMED) {
      const d = v[0] * n[0] + v[1] * n[1] + v[2] * n[2];
      if (d > 0.9999) return name;
      if (d < -0.9999) return `−${name.length === 1 ? name : '(' + name + ')'}`;
    }
    return `the axis (${n.map(x => fx(x)).join(', ')})`;
  }
  function netText(net) {
    if (!net.n || net.alpha < 0.05) return 'no turn at all';
    return `${fx(net.alpha, 1).replace('.0', '')}° about ${axisName(net.n)}`;
  }
  function phaseText(g) {
    const r = Math.round(g);
    if (Math.abs(r) < 1) return '1';
    if (Math.abs(Math.abs(r) - 180) < 1) return '−1';
    if (r === 90) return 'i';
    if (r === -90) return '−i';
    return `e<sup>i·${String(r).replace("-", "−")}°</sup>`;
  }

  function play(kind) {
    stop();
    const R = routes(), path = kind === 'one' ? R.one : R.steps;
    if (path.length < 2) { say('Add a gate first.'); return; }
    const dur = reduced ? 0 : Math.min(5200, kind === 'one' ? 1400 : 260 * Math.max(1, S.seq.length));
    if (!dur) { S.pos = null; render(); return; }
    const t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      S.pos = path[Math.min(path.length - 1, Math.floor(p * (path.length - 1)))];
      draw(R, true);
      if (p < 1) S.anim = requestAnimationFrame(step);
      else {
        S.anim = null; S.pos = null; render();
        say(kind === 'one'
          ? `One turn of ${netText(R.net)} lands the arrow exactly where the whole sequence did.`
          : `The arrow zig-zags through ${S.seq.length} gate${S.seq.length > 1 ? 's' : ''}. Now press <i>Play as one turn</i>.`);
      }
    };
    S.anim = requestAnimationFrame(step);
  }
  function stop() { if (S.anim) { cancelAnimationFrame(S.anim); S.anim = null; S.pos = null; } }

  function draw(R, moving) {
    const r = S.pos || R.end;
    sphere.draw({ r, trail: R.steps, axis: R.net.n && R.net.alpha > 0.05 ? R.net.n : null, ghost: S.seq.length ? R.steps[0] : null });
    if (R.one.length > 1) {
      const d = R.one.map((v, i) => { const [X, Y] = sphere.pt(v); return `${i ? 'L' : 'M'}${X.toFixed(1)} ${Y.toFixed(1)}`; }).join('');
      el('path', { d, fill: 'none', stroke: '#FAFAF7', 'stroke-width': 2, 'stroke-dasharray': '5 5', opacity: 0.8 }, sphere.g);
    }
    if (!moving) svg.setAttribute('aria-label', `Bloch sphere. ${S.seq.length} gates applied to ${S.start}. The whole sequence equals ${netText(R.net)}.`);
  }

  function render() {
    const R = routes();
    draw(R, false);
    const seq = S.seq.length > 40 ? [`… ${S.seq.length - 40} earlier`, ...S.seq.slice(-40).map(g => g.label)] : S.seq.map(g => g.label);
    $('[data-seq]').textContent = seq.length ? seq.join(' · ') : 'empty: add gates above';
    const U = total();
    $('[data-mat]').innerHTML = `<div>[ ${fz(U[0][0])} , ${fz(U[0][1])} ]</div><div>[ ${fz(U[1][0])} , ${fz(U[1][1])} ]</div>`;
    const ph = phaseText(R.net.g);
    $('[data-net]').innerHTML = !R.net.n || R.net.alpha < 0.05
      ? `No turn: every arrow stays put.${ph !== '1' ? ` The matrix is ${ph} times the identity, a global phase.` : ''}`
      : `<b>One turn of ${netText(R.net)}</b>${ph !== '1' ? `, times the global phase ${ph}` : ''}.`;
    $('[data-o]').textContent = `${S.ang}°`;
  }

  $('[data-ang]').addEventListener('input', e => { S.ang = Number(e.target.value); $('[data-o]').textContent = `${S.ang}°`; });
  ui.querySelectorAll('[data-play]').forEach(b => b.addEventListener('click', () => play(b.dataset.play)));
  $('[data-undo]').addEventListener('click', () => { stop(); S.seq.pop(); render(); say(S.seq.length ? `Back to ${S.seq.length} gates.` : 'The sequence is empty.'); });
  $('[data-clear]').addEventListener('click', () => { stop(); S.seq = []; render(); say('Cleared. Try X then Z, then clear and try Z then X: the matrices differ by a sign, the turn is the same.'); });
  $('[data-rand]').addEventListener('click', () => {
    stop();
    const pool = ['H', 'S', 'T', 'X', 'Y', 'Z', 'S†', 'T†'];
    for (let i = 0; i < 20; i++) S.seq.push(gate(pool[Math.floor(Math.random() * pool.length)]));
    render();
    say(`${S.seq.length} gates in a tangle, one turn in the end: ${netText(routes().net)}. Compilers make this merge before a circuit reaches the hardware.`);
  });

  let drag = null;
  svg.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, az: sphere.az, el: sphere.el }; svg.setPointerCapture(e.pointerId); svg.style.cursor = 'grabbing'; });
  svg.addEventListener('pointermove', e => {
    if (!drag) return;
    const k = 300 / svg.getBoundingClientRect().width;
    sphere.az = drag.az - (e.clientX - drag.x) * 0.5 * k;
    sphere.el = Math.max(-80, Math.min(80, drag.el + (e.clientY - drag.y) * 0.5 * k));
    if (!S.anim) draw(routes(), true);
  });
  const end = () => { drag = null; svg.style.cursor = 'grab'; };
  svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
  svg.addEventListener('keydown', e => {
    const k = { ArrowLeft: [8, 0], ArrowRight: [-8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
    if (!k) return;
    e.preventDefault();
    sphere.az += k[0]; sphere.el = Math.max(-80, Math.min(80, sphere.el + k[1]));
    if (!S.anim) draw(routes(), true);
  });

  for (const p of preset) { const [k, a] = p.split(':'); S.seq.push(gate(k, Number(a))); }
  render();
  say(S.seq.length
    ? `This sequence is already loaded. It equals ${netText(routes().net)}. Press <i>Play gate by gate</i>, then <i>Play as one turn</i>.`
    : 'Add gates one at a time and watch the panel on the right: it always names a single turn. Then press <i>+20 random</i>.');
}

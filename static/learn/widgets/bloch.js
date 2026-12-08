// The Bloch sphere: every one-qubit state is a point on a sphere, every one-qubit gate turns the sphere.
// The widget keeps the full amplitudes, global phase included, so a 360-degree turn shows its minus sign.
import { cx, cmul, cadd, conj, cabs, carg, cabs2, gates, rot, bloch, fromAngles } from '../qsim.js';
import { Sphere, el } from './sphere.js';

const D = Math.PI / 180;
const S2 = Math.SQRT1_2;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const clean = x => (Math.abs(x) < 5e-4 ? 0 : x);
const fx = (x, d = 3) => clean(x).toFixed(d).replace('-', '−');
const deg = x => `${Math.round(clean(x))}°`;
const mv = (U, [a, b]) => [cadd(cmul(U[0][0], a), cmul(U[0][1], b)), cadd(cmul(U[1][0], a), cmul(U[1][1], b))];

function fc(z) {
  const re = clean(z.re), im = clean(z.im);
  if (!im) return fx(re);
  if (!re) return `${fx(im)}i`;
  return `(${fx(re)} ${im < 0 ? '−' : '+'} ${fx(Math.abs(im))}i)`;
}
function ketText([a, b]) {
  const first = fc(a);
  const re = clean(b.re), im = clean(b.im);
  let second;
  if (!im) second = `${re < 0 ? '−' : '+'} ${fx(Math.abs(re))}`;
  else second = `+ ${fc(b)}`;
  return `|ψ⟩ = ${first} |0⟩ ${second} |1⟩`;
}
// a unit complex number as words: 1, −1, i, −i or e^{i·γ}
function factor(z) {
  const g = Math.round(carg(z) / D);
  if (Math.abs(g) < 1 || Math.abs(g) === 360) return '1';
  if (Math.abs(Math.abs(g) - 180) < 1) return '−1';
  if (Math.abs(g - 90) < 1) return 'i';
  if (Math.abs(g + 90) < 1) return '−i';
  return `e<sup>i·${g}°</sup>`;
}

const PRESETS = {
  '|0⟩': [cx(1), cx(0)], '|1⟩': [cx(0), cx(1)],
  '|+⟩': [cx(S2), cx(S2)], '|−⟩': [cx(S2), cx(-S2)],
  '|+i⟩': [cx(S2), cx(0, S2)], '|−i⟩': [cx(S2), cx(0, -S2)],
};
const GATES = {
  X: { n: [1, 0, 0], t: 180, say: '<b>X</b> turns the sphere 180° about the x axis. It swaps |0⟩ and |1⟩: the quantum NOT.' },
  Y: { n: [0, 1, 0], t: 180, say: '<b>Y</b> turns the sphere 180° about the y axis. Like X it swaps the poles, but it also changes the relative phase.' },
  Z: { n: [0, 0, 1], t: 180, say: '<b>Z</b> turns the sphere 180° about the z axis. It flips the sign of β, so P(0) stays put while |+⟩ and |−⟩ trade places.' },
  H: { n: [S2, 0, S2], t: 180, say: '<b>H</b> turns the sphere 180° about the axis halfway between x and z. It swaps the poles with |+⟩ and |−⟩. This is the beam splitter of Lesson 1.1.' },
  S: { n: [0, 0, 1], t: 90, say: '<b>S</b> turns the sphere 90° about z: a phase of 90° on β, a quarter turn of the glass plate in Lesson 1.1.' },
  T: { n: [0, 0, 1], t: 45, say: '<b>T</b> turns the sphere 45° about z. Eight T gates make a full turn of the arrow.' },
};
const AXES = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };

export default function mount(root) {
  const S = {
    amps: PRESETS['|0⟩'], trail: [], axis: null, anim: null,
    turn: null, // { axis, total, start } while the reader keeps turning about one axis
    turnAxis: 'z', th: 0, ph: 0,
  };

  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · The Bloch sphere</span><span>drag the sphere to look around</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px 8px 12px">
        <div class="wg-bars" style="padding:4px 12px 0" data-bars>
          <div class="wg-bar"><span>P(0)</span><div class="wg-trk"><i></i></div><span data-n></span></div>
          <div class="wg-bar"><span>P(1)</span><div class="wg-trk"><i></i></div><span data-n></span></div>
        </div>
        <p class="wg-note" style="padding:8px 12px 0" data-xyz></p>
      </div>
      <div class="wg-side">
        <div><span class="wg-lab">State</span><div class="wg-state" data-state></div></div>
        <div class="wg-ctrl"><label>θ, the height <output data-o="th"></output></label>
          <input type="range" min="0" max="180" step="1" value="0" data-r="th" aria-label="Theta, in degrees"></div>
        <div class="wg-ctrl"><label>φ, the relative phase <output data-o="ph"></output></label>
          <input type="range" min="0" max="359" step="1" value="0" data-r="ph" aria-label="Phi, in degrees"></div>
        <div class="wg-ctrl"><span class="wg-lab">Start from</span>
          <div class="wg-seg" data-presets></div></div>
        <div class="wg-ctrl"><span class="wg-lab">Apply a gate</span>
          <div class="wg-seg" data-gates></div></div>
        <div class="wg-ctrl"><span class="wg-lab">Turn about an axis</span>
          <div class="wg-row">
            <div class="wg-seg" role="group" aria-label="Turning axis" data-axes></div>
            <button type="button" class="wg-btn" data-turn="90">+90°</button>
            <button type="button" class="wg-btn primary" data-turn="360">+360°</button>
          </div>
          <p class="wg-note" data-turnread></p></div>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const foot = $('.wg-foot');

  const svg = el('svg', { viewBox: '0 0 560 470', role: 'img', tabindex: 0, style: 'touch-action:pan-y;cursor:grab' });
  $('.wg-stage').prepend(svg);
  const sphere = new Sphere(svg, { cx: 280, cy: 238, R: 168 });

  for (const k of Object.keys(PRESETS)) {
    const b = h(`<button type="button">${k}</button>`);
    b.addEventListener('click', () => { setState(PRESETS[k]); say(`Started from ${k}. ${where(PRESETS[k])}`); });
    $('[data-presets]').appendChild(b);
  }
  for (const k of Object.keys(GATES)) {
    const b = h(`<button type="button" style="min-width:42px;font-family:var(--mono)">${k}</button>`);
    b.addEventListener('click', () => gate(k));
    $('[data-gates]').appendChild(b);
  }
  for (const k of Object.keys(AXES)) {
    const b = h(`<button type="button" aria-pressed="${k === S.turnAxis}" style="min-width:36px;font-family:var(--mono)">${k}</button>`);
    b.addEventListener('click', () => {
      S.turnAxis = k; S.turn = null;
      ui.querySelectorAll('[data-axes] button').forEach(x => x.setAttribute('aria-pressed', x === b));
      render();
    });
    $('[data-axes]').appendChild(b);
  }

  // ---------- state ----------
  function where([a, b]) {
    const [x, y, z] = bloch(a, b);
    if (z > 0.999) return 'The arrow points to the north pole.';
    if (z < -0.999) return 'The arrow points to the south pole.';
    if (Math.abs(z) < 1e-3) return 'The arrow lies on the equator: a measurement gives 0 or 1 with equal chance.';
    return `P(0) = ${fx((1 + z) / 2, 2)}, read off the height of the arrow.`;
  }

  function anglesFrom([a, b]) {
    const th = 2 * Math.acos(Math.min(1, cabs(a)));
    if (cabs(a) > 1e-6 && cabs(b) > 1e-6) S.ph = ((((carg(b) - carg(a)) / D) % 360) + 360) % 360;
    S.th = th / D;
  }

  function setState(amps, { keepTurn = false } = {}) {
    finish();
    S.amps = amps; S.trail = []; S.axis = null;
    if (!keepTurn) S.turn = null;
    anglesFrom(amps);
    render();
  }

  function animate(n, t, U, done) {
    finish();
    const start = S.amps;
    const dur = reduced ? 0 : Math.max(380, 620 * (Math.abs(t) / 180));
    S.axis = n; S.trail = [bloch(...start)];
    const end = () => {
      S.anim = null;
      S.amps = U ? mv(U, start) : mv(rot(n, t * D), start);
      S.trail.push(bloch(...S.amps));
      anglesFrom(S.amps);
      done();
    };
    if (!dur) { end(); return; }
    const t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      const e = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
      S.amps = mv(rot(n, e * t * D), start);
      S.trail.push(bloch(...S.amps));
      render(true);
      if (p < 1) S.anim.raf = requestAnimationFrame(step); else end();
    };
    S.anim = { raf: requestAnimationFrame(step), end };
  }
  function finish() { if (S.anim) { cancelAnimationFrame(S.anim.raf); S.anim.end(); } }

  function gate(k) {
    const g = GATES[k];
    S.turn = null;
    animate(g.n, g.t, gates[k], () => { render(); say(g.say); });
  }

  function turn(t) {
    const axis = S.turnAxis;
    if (!S.turn || S.turn.axis !== axis) S.turn = { axis, total: 0, start: S.amps };
    const tr = S.turn;
    animate(AXES[axis], t, null, () => {
      tr.total += t;
      render();
      const ov = cadd(cmul(conj(tr.start[0]), S.amps[0]), cmul(conj(tr.start[1]), S.amps[1]));
      const same = Math.abs(cabs(ov) - 1) < 1e-9;
      const r0 = bloch(...tr.start);
      const still = Math.abs(Math.abs(r0[0] * AXES[axis][0] + r0[1] * AXES[axis][1] + r0[2] * AXES[axis][2]) - 1) < 1e-9;
      if (still) say(`The arrow lies on the turning axis, so it has not moved at all. The amplitudes have: both are now multiplied by ${factor(ov)}. A turn can change a state in a way the sphere does not draw.`);
      else if (same && tr.total % 720 === 360) say(`The arrow is back where it started, yet every amplitude has been multiplied by <b>−1</b>. On its own that sign is a global phase, which no measurement can see. Press +360° again.`);
      else if (same && tr.total % 720 === 0) say('Two full turns, and the amplitudes are back to their starting values. The arrow turns at twice the rate of the amplitudes: that is the half-angle in cos(θ/2).');
      else say(`Turned ${tr.total}° about ${axis} so far. The amplitudes of a state turn by half the angle the arrow turns. Keep going to a full 360°.`);
    });
  }

  function say(msg) { foot.innerHTML = msg; }

  // ---------- drawing ----------
  function render(moving = false) {
    const [a, b] = S.amps;
    const r = bloch(a, b);
    sphere.draw({ r, trail: S.trail, axis: S.axis });
    const p0 = cabs2(a), p1 = cabs2(b);
    ui.querySelectorAll('.wg-bar').forEach((bar, k) => {
      const p = k ? p1 : p0;
      bar.querySelector('i').style.width = `${100 * p}%`;
      bar.querySelector('[data-n]').textContent = fx(p, 2);
    });
    $('[data-state]').textContent = ketText(S.amps);
    $('[data-xyz]').textContent = `Arrow (x, y, z) = (${fx(r[0], 2)}, ${fx(r[1], 2)}, ${fx(r[2], 2)}). Its height is z = P(0) − P(1).`;
    if (!moving) {
      $('[data-r="th"]').value = Math.round(S.th);
      $('[data-r="ph"]').value = Math.round(S.ph) % 360;
    }
    $('[data-o="th"]').textContent = deg(S.th);
    const atPole = cabs(a) < 1e-6 || cabs(b) < 1e-6;
    $('[data-o="ph"]').textContent = atPole ? 'any' : deg(S.ph);
    const tr = S.turn;
    $('[data-turnread]').innerHTML = tr && tr.axis === S.turnAxis && tr.total
      ? `Turned <b>${tr.total}°</b> about ${tr.axis}. Compared with the start, the state is ${relation(tr.start)}.`
      : 'Choose an axis, then turn. A counter keeps track of the total.';
    svg.setAttribute('aria-label', `Bloch sphere. The state arrow points to x ${fx(r[0], 2)}, y ${fx(r[1], 2)}, z ${fx(r[2], 2)}. Probability of 0 is ${fx(p0, 2)}.`);
  }
  function relation(start) {
    const ov = cadd(cmul(conj(start[0]), S.amps[0]), cmul(conj(start[1]), S.amps[1]));
    if (Math.abs(cabs(ov) - 1) < 1e-9) return `the same point, with amplitudes × ${factor(ov)}`;
    return 'a different point';
  }

  // ---------- input ----------
  ui.querySelectorAll('input[type=range]').forEach(rg => rg.addEventListener('input', () => {
    S[rg.dataset.r] = Number(rg.value);
    const th = S.th, ph = S.ph;
    setState(fromAngles(th * D, ph * D));
    S.th = th; S.ph = ph; render();
    say(`θ sets the height of the arrow, and with it P(0) = cos²(θ/2) = ${fx(Math.cos(th * D / 2) ** 2, 2)}. φ swings the arrow around the vertical axis and never changes P(0): it is the relative phase, the glass plate of Lesson 1.1.`);
  }));
  ui.querySelectorAll('[data-turn]').forEach(b => b.addEventListener('click', () => turn(Number(b.dataset.turn))));

  let drag = null;
  svg.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, az: sphere.az, el: sphere.el }; svg.setPointerCapture(e.pointerId); svg.style.cursor = 'grabbing'; });
  svg.addEventListener('pointermove', e => {
    if (!drag) return;
    const k = 300 / svg.getBoundingClientRect().width;
    sphere.az = drag.az - (e.clientX - drag.x) * 0.5 * k;
    sphere.el = Math.max(-80, Math.min(80, drag.el + (e.clientY - drag.y) * 0.5 * k));
    render(true);
  });
  const stop = () => { drag = null; svg.style.cursor = 'grab'; };
  svg.addEventListener('pointerup', stop); svg.addEventListener('pointercancel', stop);
  svg.addEventListener('keydown', e => {
    const k = { ArrowLeft: [8, 0], ArrowRight: [-8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
    if (!k) return;
    e.preventDefault();
    sphere.az += k[0]; sphere.el = Math.max(-80, Math.min(80, sphere.el + k[1]));
    render(true);
  });

  render();
  say('Drag the sphere to look around it. Pick a starting state, press a gate and watch the arrow turn. Then try the puzzle: start from |+⟩ and turn 360° about z.');
}

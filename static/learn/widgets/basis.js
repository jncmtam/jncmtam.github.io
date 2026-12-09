// Measuring a qubit along any axis of the Bloch sphere. The chance of "+" is cos²(Θ/2), where Θ is the
// angle between the state's arrow and the measurement axis; the answer moves the arrow onto the axis.
// Hardware only reads 0 or 1, so other axes are measured by first turning the chosen axis to the pole.
import { Sphere, el } from './sphere.js';

const D = Math.PI / 180;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const clean = x => (Math.abs(x) < 5e-4 ? 0 : x);
const fx = (x, d = 2) => clean(x).toFixed(d).replace('-', '−');
const vec = (th, ph) => [Math.sin(th * D) * Math.cos(ph * D), Math.sin(th * D) * Math.sin(ph * D), Math.cos(th * D)];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = v => { const n = Math.hypot(...v) || 1; return v.map(x => x / n); };
const angles = v => [Math.acos(Math.max(-1, Math.min(1, v[2]))) / D, ((Math.atan2(v[1], v[0]) / D) + 360) % 360];

const STATES = { '|0⟩': [0, 0], '|1⟩': [180, 0], '|+⟩': [90, 0], '|−⟩': [90, 180], '|+i⟩': [90, 90], '|−i⟩': [90, 270] };
const AXES = {
  z: { th: 0, ph: 0, plus: '|0⟩', minus: '|1⟩', hw: 'Read 0 or 1 directly: this is the axis the hardware reads.' },
  x: { th: 90, ph: 0, plus: '|+⟩', minus: '|−⟩', hw: 'Apply <b>H</b>, then read: 0 means |+⟩, 1 means |−⟩.' },
  y: { th: 90, ph: 90, plus: '|+i⟩', minus: '|−i⟩', hw: 'Apply <b>S†</b>, then <b>H</b>, then read: 0 means |+i⟩, 1 means |−i⟩.' },
};

export default function mount(root) {
  const S = { th: 0, ph: 0, mth: 90, mph: 0, r: vec(0, 0), shots: [0, 0], strip: [], log: [], anim: null, trail: [] };

  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Measuring along any axis</span><span>drag the sphere to look around</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px 8px 12px">
        <div class="wg-bars" style="padding:4px 12px 0">
          <div class="wg-bar" style="grid-template-columns:3.2em minmax(0,1fr) 4.2em"><span data-l="0"></span><div class="wg-trk"><i></i><em></em></div><span data-n></span></div>
          <div class="wg-bar" style="grid-template-columns:3.2em minmax(0,1fr) 4.2em"><span data-l="1"></span><div class="wg-trk"><i></i><em></em></div><span data-n></span></div>
        </div>
        <p class="wg-note" style="padding:8px 12px 0">Green: share of answers so far. White tick: the prediction cos²(Θ/2).</p>
        <div style="padding:8px 12px 0"><div class="wg-strip" data-strip></div></div>
      </div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Prepare the qubit</span>
          <div class="wg-seg" data-states></div></div>
        <div class="wg-ctrl"><label>Arrow tilt θ <output data-o="th"></output></label>
          <input type="range" min="0" max="180" step="1" value="0" data-r="th" aria-label="State tilt theta, in degrees"></div>
        <div class="wg-ctrl"><label>Arrow turn φ <output data-o="ph"></output></label>
          <input type="range" min="0" max="359" step="1" value="0" data-r="ph" aria-label="State turn phi, in degrees"></div>
        <div class="wg-ctrl"><span class="wg-lab">Measure along</span>
          <div class="wg-seg" role="group" aria-label="Measurement axis" data-axes></div></div>
        <div class="wg-ctrl" data-custom style="display:none"><label>Axis tilt <output data-o="mth"></output></label>
          <input type="range" min="0" max="180" step="1" value="45" data-r="mth" aria-label="Axis tilt, in degrees">
          <label style="margin-top:8px">Axis turn <output data-o="mph"></output></label>
          <input type="range" min="0" max="359" step="1" value="0" data-r="mph" aria-label="Axis turn, in degrees"></div>
        <p class="wg-note" data-read></p>
        <p class="wg-note" data-hw></p>
        <div class="wg-row">
          <button type="button" class="wg-btn primary" data-measure>Measure this qubit</button>
          <button type="button" class="wg-btn" data-copies>100 fresh copies</button>
          <button type="button" class="wg-btn" data-reset>Clear</button>
        </div>
        <div><span class="wg-lab">This qubit's answers</span><div class="wg-state" data-log></div></div>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const foot = $('.wg-foot');
  const say = m => { foot.innerHTML = m; };

  const svg = el('svg', { viewBox: '0 0 560 470', role: 'img', tabindex: 0, style: 'touch-action:pan-y;cursor:grab' });
  $('.wg-stage').prepend(svg);
  const sphere = new Sphere(svg, { cx: 280, cy: 238, R: 168 });

  let axisKey = 'x';
  const axisInfo = () => AXES[axisKey] || { plus: '+n', minus: '−n', hw: `Apply <b>Rz(−${Math.round(S.mph)}°)</b>, then <b>Ry(−${Math.round(S.mth)}°)</b>, then read: 0 means +n.` };
  const axisVec = () => vec(S.mth, S.mph);

  for (const [k, [th, ph]] of Object.entries(STATES)) {
    const b = h(`<button type="button">${k}</button>`);
    b.addEventListener('click', () => { prepare(th, ph); say(`Prepared ${k}. Now pick an axis and measure.`); });
    $('[data-states]').appendChild(b);
  }
  for (const k of ['z', 'x', 'y', 'other']) {
    const b = h(`<button type="button" aria-pressed="${k === axisKey}" style="min-width:42px;font-family:var(--mono)">${k}</button>`);
    b.addEventListener('click', () => setAxis(k));
    $('[data-axes]').appendChild(b);
  }

  function setAxis(k) {
    finish();
    axisKey = k;
    if (AXES[k]) { S.mth = AXES[k].th; S.mph = AXES[k].ph; }
    else if (k === 'other' && [0, 90].includes(S.mth)) { S.mth = 45; S.mph = 0; }
    $('[data-custom]').style.display = k === 'other' ? '' : 'none';
    ui.querySelectorAll('[data-axes] button').forEach(x => x.setAttribute('aria-pressed', x.textContent === k));
    S.shots = [0, 0]; S.strip = [];
    render();
    const a = axisInfo();
    say(k === 'other'
      ? 'Tilt and turn the axis anywhere. Its two ends are the two answers this measurement can give.'
      : `Measuring along ${k}: the two possible answers are ${a.plus} and ${a.minus}, the ends of the ${k} axis.`);
  }

  function prepare(th, ph) {
    finish();
    S.th = th; S.ph = ph; S.r = vec(th, ph);
    S.shots = [0, 0]; S.strip = []; S.log = []; S.trail = [];
    render();
  }

  const pPlus = () => (1 + dot(S.r, axisVec())) / 2;

  function record(k) {
    S.shots[k]++;
    S.strip.push(k);
    if (S.strip.length > 40) S.strip.shift();
  }

  function measure() {
    finish();
    const n = axisVec(), p = pPlus();
    const k = Math.random() < p ? 0 : 1;
    record(k);
    const a = axisInfo();
    const name = axisKey === 'other' ? 'n' : axisKey;
    const prev = [...S.log];
    S.log.push({ axis: name, n, k });
    if (S.log.length > 6) S.log.shift();
    const target = k ? n.map(x => -x) : n;
    const msg = explain(prev, name, n, k, p, a);
    moveTo(target, () => { render(); say(msg); });
  }

  function explain(prev, name, n, k, p, a) {
    const got = k ? a.minus : a.plus, pk = k ? 1 - p : p;
    const last = prev[prev.length - 1];
    const same = (m, v) => Math.abs(dot(m, v)) > 0.9999;
    if (last && same(last.n, n) && pk > 0.9999)
      return `Same axis, same answer: <b>${got}</b>, with certainty. After a measurement the qubit sits at the point it answered, so asking again repeats the answer.`;
    const earlier = prev.slice(0, -1).reverse().find(e => same(e.n, n));
    if (earlier && last && !same(last.n, n)) {
      const before = (dot(earlier.n, n) > 0 ? earlier.k : 1 - earlier.k) === 0 ? a.plus : a.minus;
      if (before !== got)
        return `Along ${name} this qubit answered <b>${before}</b> before, and now it answers <b>${got}</b>. The ${last.axis} measurement in between moved the arrow off the ${name} axis, so the old answer was erased. This is the chain of magnets in the lesson.`;
      return `Along ${name} the answer is <b>${got}</b> again, but this time it was a gamble at ${fx(pk)}: the ${last.axis} measurement in between erased the old answer, and chance happened to give it back.`;
    }
    if (pk < 1e-9) return `<b>${got}</b>.`;
    return `Answer: <b>${got}</b>, which had probability ${fx(pk)}. The arrow has jumped to that end of the axis. Measure again along the same axis and you get ${got} every time.`;
  }

  function copies() {
    finish();
    const p = pPlus();
    for (let s = 0; s < 100; s++) record(Math.random() < p ? 0 : 1);
    render();
    const N = S.shots[0] + S.shots[1];
    say(`${N} copies so far, each prepared the same way and measured once. The share of ${axisInfo().plus} is ${fx(S.shots[0] / N)}, against the prediction ${fx(p)}. Each copy is used up by its measurement; the qubit on the sphere is left as it was.`);
  }

  function moveTo(target, done) {
    const start = S.r;
    const dur = reduced ? 0 : 520;
    const end = () => {
      S.anim = null; S.r = target;
      [S.th, S.ph] = angles(target);
      done();
    };
    if (!dur) { end(); return; }
    let mid = null;
    if (dot(start, target) < -0.999) mid = norm(Math.abs(start[2]) < 0.9 ? [start[1], -start[0], 0] : [1, 0, 0]);
    S.trail = [start];
    const t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - (1 - p) ** 3;
      let v;
      if (mid) v = e < 0.5 ? norm(start.map((x, i) => x * (1 - 2 * e) + mid[i] * 2 * e)) : norm(mid.map((x, i) => x * (2 - 2 * e) + target[i] * (2 * e - 1)));
      else v = norm(start.map((x, i) => x * (1 - e) + target[i] * e));
      S.r = v; S.trail.push(v);
      render(true);
      if (p < 1) S.anim.raf = requestAnimationFrame(step); else end();
    };
    S.anim = { raf: requestAnimationFrame(step), end };
  }
  function finish() { if (S.anim) { cancelAnimationFrame(S.anim.raf); S.anim.end(); } }

  // ---------- drawing ----------
  function render(moving = false) {
    const n = axisVec(), a = axisInfo();
    sphere.draw({ r: S.r, axis: n, trail: S.trail });
    const g = sphere.g;
    // the two answers: rings at the ends of the axis
    for (const [v, col, lab] of [[n, '#A6FF2E', a.plus], [n.map(x => -x), '#FAFAF7', a.minus]]) {
      const [X, Y] = sphere.pt(v);
      el('circle', { cx: X, cy: Y, r: 12, fill: 'none', stroke: col, 'stroke-width': 1.6, opacity: 0.9 }, g);
      if (axisKey === 'other') {
        const [LX, LY] = sphere.pt(v.map(x => x * 1.2));
        el('text', { x: LX, y: LY, 'text-anchor': 'middle', 'dominant-baseline': 'middle', fill: col, 'font-size': 18, 'font-family': 'Inter, system-ui, sans-serif' }, g).textContent = lab;
      }
    }
    // the angle Θ between the arrow and the axis
    const c = dot(S.r, n);
    if (c < 0.995 && c > -0.995) {
      let d = '';
      for (let k = 0; k <= 24; k++) {
        const t = k / 24, p = norm(n.map((x, i) => x * (1 - t) + S.r[i] * t)).map(x => x * 0.3);
        const [X, Y] = sphere.pt(p);
        d += `${k ? 'L' : 'M'}${X.toFixed(1)} ${Y.toFixed(1)}`;
      }
      el('path', { d, fill: 'none', stroke: '#FAFAF7', 'stroke-width': 1.4, opacity: 0.8 }, g);
      const [X, Y] = sphere.pt(norm(n.map((x, i) => x + S.r[i])).map(x => x * 0.42));
      el('text', { x: X, y: Y, 'text-anchor': 'middle', 'dominant-baseline': 'middle', fill: '#FAFAF7', 'font-size': 17, 'font-style': 'italic', 'font-family': 'Inter, system-ui, sans-serif', class: 'minor' }, g).textContent = 'Θ';
    }

    const p = pPlus(), N = S.shots[0] + S.shots[1];
    const Th = Math.acos(Math.max(-1, Math.min(1, c))) / D;
    ui.querySelectorAll('.wg-bar').forEach((bar, k) => {
      bar.querySelector('[data-l]').textContent = k ? a.minus : a.plus;
      bar.querySelector('i').style.width = `${N ? (100 * S.shots[k]) / N : 0}%`;
      bar.querySelector('em').style.left = `${100 * (k ? 1 - p : p)}%`;
      bar.querySelector('[data-n]').textContent = N ? `${S.shots[k]}` : '–';
    });
    $('[data-strip]').replaceChildren(...S.strip.map(k => { const s = document.createElement('span'); s.textContent = k ? '−' : '+'; if (k) s.className = 'one'; return s; }));
    $('[data-read]').innerHTML = `Angle between arrow and axis: <b>Θ = ${Math.round(Th)}°</b>. P(${a.plus}) = cos²(Θ/2) = <b>${fx(p)}</b>, P(${a.minus}) = <b>${fx(1 - p)}</b>.`;
    $('[data-hw]').innerHTML = `On a chip: ${a.hw}`;
    $('[data-log]').textContent = S.log.length ? S.log.map(e => `${e.axis}${e.k ? '−' : '+'}`).join('  →  ') : 'none yet';
    if (!moving) {
      $('[data-r="th"]').value = Math.round(S.th); $('[data-r="ph"]').value = Math.round(S.ph) % 360;
      $('[data-r="mth"]').value = Math.round(S.mth); $('[data-r="mph"]').value = Math.round(S.mph) % 360;
    }
    const pole = S.th < 0.5 || S.th > 179.5;
    $('[data-o="th"]').textContent = `${Math.round(S.th)}°`;
    $('[data-o="ph"]').textContent = pole ? 'any' : `${Math.round(S.ph) % 360}°`;
    $('[data-o="mth"]').textContent = `${Math.round(S.mth)}°`;
    $('[data-o="mph"]').textContent = `${Math.round(S.mph) % 360}°`;
    svg.setAttribute('aria-label', `Bloch sphere with the state arrow and the measurement axis. The angle between them is ${Math.round(Th)} degrees, so the probability of ${a.plus} is ${fx(p)}.`);
  }

  // ---------- input ----------
  ui.querySelectorAll('input[type=range]').forEach(rg => rg.addEventListener('input', () => {
    finish();
    const k = rg.dataset.r;
    S[k] = Number(rg.value);
    if (k === 'th' || k === 'ph') { S.r = vec(S.th, S.ph); S.log = []; S.trail = []; }
    S.shots = [0, 0]; S.strip = [];
    render();
    if (k === 'th' || k === 'ph') say(`P(${axisInfo().plus}) depends only on the angle Θ between the arrow and the axis. Turn the arrow until Θ is 90°: then the answer is a coin toss.`);
  }));
  $('[data-measure]').addEventListener('click', measure);
  $('[data-copies]').addEventListener('click', copies);
  $('[data-reset]').addEventListener('click', () => { finish(); S.shots = [0, 0]; S.strip = []; S.log = []; S.trail = []; render(); say('Counts cleared. The qubit stays where it is.'); });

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

  S.mth = 90; S.mph = 0;
  render();
  say('The qubit starts at |0⟩, the dashed line is the x axis. Press <i>Measure this qubit</i>, then measure along z, then along x again, and read the history below the buttons.');
}

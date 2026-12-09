// Teleportation, one step at a time. Qubit 1 holds Alice's unknown state, qubits 2 and 3 a Bell pair
// shared with Bob. The widget shows Alice's qubit 1 and Bob's qubit 3 on their own Bloch spheres
// (an arrow shorter than 1 means the qubit has no state of its own), and the four branches of the protocol.
import { State, gates, cx, cmul, conj, cadd, cabs2, fromAngles } from '../qsim.js';
import { Sphere, el, NS } from './sphere.js';

const D = Math.PI / 180;
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const clean = x => (Math.abs(x) < 5e-4 ? 0 : x);
const fx = (x, d = 2) => clean(x).toFixed(d).replace('-', '−');
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', rule: '#5C5C57', box: '#1D1D1B' };
// course qubit k (1, 2, 3) is simulator bit 3 − k, so qubit 1 is the leftmost label
const B = k => 3 - k;

const STEPS = [
  'Alice holds an unknown state in qubit 1. Qubits 2 and 3 start in |0⟩.',
  'H and a CNOT make a Bell pair of qubits 2 and 3. Qubit 3 travels to Bob. Bob\'s arrow has length 0: his qubit alone is a fair coin.',
  'Alice applies a CNOT from qubit 1 to qubit 2. Her unknown state is now entangled with the pair. Nothing has happened at Bob\'s end.',
  'Alice applies H to qubit 1. The four branches below are now exact: in each, Bob already holds the unknown state, turned by one of I, X, Z or XZ.',
  'Alice measures qubits 1 and 2 and gets two bits. Bob\'s qubit is now in one of the four turned versions, but he does not yet know which.',
  'The two bits reach Bob by an ordinary message. He applies X if the second bit is 1, then Z if the first is 1. His qubit is now Alice\'s original state.',
];

function cfmt(z) {
  const re = clean(z.re), im = clean(z.im);
  if (!im) return fx(re);
  if (!re) return `${fx(im)}i`;
  return `(${fx(re)}${im < 0 ? '−' : '+'}${fx(Math.abs(im))}i)`;
}
function ket1(a, b) {
  const sb = clean(b.re) < 0 && !clean(b.im) ? ['−', cfmt({ re: -b.re, im: 0 })] : ['+', cfmt(b)];
  return `${cfmt(a)}|0⟩ ${sb[0]} ${sb[1]}|1⟩`;
}

export default function mount(root) {
  const S = { th: 70, ph: 40, step: 0, m: null, fix: true, runs: null };

  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Teleporting a qubit</span><span>step <span data-k></span> of 5</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:10px 10px 14px;display:grid;gap:10px;align-content:start">
        <div data-circ></div>
        <div data-sph></div>
        <div style="padding:0 8px"><span class="wg-lab">The four branches</span><div class="wg-state" data-br style="white-space:normal;font-size:13px;line-height:1.7"></div></div>
      </div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Alice's unknown state</span><div class="wg-seg" data-pre></div></div>
        <div class="wg-ctrl"><label>Tilt θ <output data-o="th"></output></label>
          <input type="range" min="0" max="180" step="1" value="70" data-r="th" aria-label="Tilt of the state to teleport, in degrees"></div>
        <div class="wg-ctrl"><label>Turn φ <output data-o="ph"></output></label>
          <input type="range" min="0" max="359" step="1" value="40" data-r="ph" aria-label="Turn of the state to teleport, in degrees"></div>
        <div class="wg-row">
          <button type="button" class="wg-btn primary" data-next>Next step</button>
          <button type="button" class="wg-btn" data-reset>Start again</button>
        </div>
        <label class="wg-check"><input type="checkbox" checked data-fix> Bob applies the correction</label>
        <div class="wg-read">
          <div class="wg-det"><h4>Alice's bits</h4><div class="p" data-bits>–</div><div class="cnt">sent to Bob</div></div>
          <div class="wg-det"><h4>Bob's fidelity</h4><div class="p" data-f></div><div class="cnt">with the original</div></div>
        </div>
        <div class="wg-row"><button type="button" class="wg-btn" data-runs>Teleport 1,000 times</button></div>
        <p class="wg-note" data-runout></p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);

  // ---------- the physics ----------
  const psi = () => fromAngles(S.th * D, S.ph * D);
  function stateAt(step, m) {
    const [a, b] = psi();
    const s = new State(3);
    s.amps = s.amps.map(() => cx(0));
    s.amps[0] = a; s.amps[1 << B(1)] = b;
    if (step >= 1) { s.apply(gates.H, B(2)); s.controlled(gates.X, B(2), B(3)); }
    if (step >= 2) s.controlled(gates.X, B(1), B(2));
    if (step >= 3) s.apply(gates.H, B(1));
    if (step >= 4) { s.project(B(1), m[0]); s.project(B(2), m[1]); s.normalize(); }
    if (step >= 5 && S.fix) { if (m[1]) s.apply(gates.X, B(3)); if (m[0]) s.apply(gates.Z, B(3)); }
    return s;
  }
  // Bloch vector of one qubit of the three, from its reduced state
  function arrow(s, k) {
    const bit = 1 << B(k);
    let p0 = 0, p1 = 0, r10 = cx(0);
    for (let i = 0; i < 8; i++) {
      if (i & bit) continue;
      const a0 = s.amps[i], a1 = s.amps[i | bit];
      p0 += cabs2(a0); p1 += cabs2(a1);
      r10 = cadd(r10, cmul(a1, conj(a0)));
    }
    return [2 * r10.re, 2 * r10.im, p0 - p1];
  }
  const blochOf = ([a, b]) => { const ab = cmul(conj(a), b); return [2 * ab.re, 2 * ab.im, cabs2(a) - cabs2(b)]; };

  // ---------- drawing ----------
  const csvg = document.createElementNS(NS, 'svg'); csvg.setAttribute('viewBox', '0 0 560 150'); csvg.setAttribute('role', 'img');
  $('[data-circ]').appendChild(csvg);
  const ssvg = el('svg', { viewBox: '0 0 560 270', role: 'img' }); $('[data-sph]').appendChild(ssvg);
  const gA = el('g', {}, ssvg), gB = el('g', {}, ssvg), gL = el('g', {}, ssvg);
  const sA = new Sphere(gA, { cx: 140, cy: 150, R: 95, labels: false });
  const sB = new Sphere(gB, { cx: 420, cy: 150, R: 95, labels: false });

  function drawCircuit() {
    csvg.replaceChildren();
    const y = [0, 28, 72, 116];
    const lab = ['', 'q1 Alice', 'q2 Alice', 'q3 Bob'];
    for (let k = 1; k <= 3; k++) {
      el('line', { x1: 92, y1: y[k], x2: 548, y2: y[k], stroke: C.rule, 'stroke-width': 1.3 }, csvg);
      el('text', { x: 4, y: y[k], 'dominant-baseline': 'middle', fill: C.mute, 'font-size': 13, 'font-family': 'JetBrains Mono, ui-monospace, monospace', class: 'minor' }, csvg).textContent = lab[k];
    }
    const on = n => (S.step >= n ? 1 : 0.28);
    const box = (x, k, t, n) => {
      const g = el('g', { opacity: on(n) }, csvg);
      el('rect', { x: x - 14, y: y[k] - 14, width: 28, height: 28, rx: 4, fill: C.box, stroke: C.acc, 'stroke-width': 1.3 }, g);
      el('text', { x, y: y[k] + 1, 'text-anchor': 'middle', 'dominant-baseline': 'middle', fill: C.ink, 'font-size': 15, 'font-family': 'JetBrains Mono, ui-monospace, monospace', class: 'boxed' }, g).textContent = t;
      return g;
    };
    const cnot = (x, c, t, n) => {
      const g = el('g', { opacity: on(n) }, csvg);
      el('line', { x1: x, y1: y[c], x2: x, y2: y[t], stroke: C.acc, 'stroke-width': 1.5 }, g);
      el('circle', { cx: x, cy: y[c], r: 5, fill: C.acc }, g);
      el('circle', { cx: x, cy: y[t], r: 11, fill: C.box, stroke: C.acc, 'stroke-width': 1.5 }, g);
      el('line', { x1: x - 11, y1: y[t], x2: x + 11, y2: y[t], stroke: C.acc, 'stroke-width': 1.5 }, g);
      el('line', { x1: x, y1: y[t] - 11, x2: x, y2: y[t] + 11, stroke: C.acc, 'stroke-width': 1.5 }, g);
    };
    box(130, 2, 'H', 1); cnot(172, 2, 3, 1);
    cnot(226, 1, 2, 2);
    box(272, 1, 'H', 3);
    const meas = (x, k, n, bit) => {
      const g = box(x, k, '', n);
      el('path', { d: `M${x - 8} ${y[k] + 6} A 9 9 0 0 1 ${x + 8} ${y[k] + 6}`, fill: 'none', stroke: C.ink, 'stroke-width': 1.3 }, g);
      el('line', { x1: x, y1: y[k] + 6, x2: x + 7, y2: y[k] - 7, stroke: C.ink, 'stroke-width': 1.3 }, g);
      if (S.step >= 4 && S.m) el('text', { x: x + 22, y: y[k] - 12, fill: C.acc, 'font-size': 15, 'font-family': 'JetBrains Mono, ui-monospace, monospace' }, csvg).textContent = S.m[bit];
    };
    meas(324, 1, 4, 0); meas(324, 2, 4, 1);
    // classical wires: two lines each, from the meters down to Bob's corrections
    const g = el('g', { opacity: on(5) }, csvg);
    for (const [k, xt] of [[2, 420], [1, 476]]) {
      for (const d of [-2, 2]) {
        el('path', { d: `M338 ${y[k] + d} H${xt + d} V${y[3] - 14}`, fill: 'none', stroke: C.mute, 'stroke-width': 1 }, g);
      }
    }
    box(420, 3, 'X', 5); box(476, 3, 'Z', 5);
    csvg.setAttribute('aria-label', `Teleportation circuit, step ${S.step} of 5.`);
  }

  function drawSpheres(st) {
    const ra = arrow(st, 1), rb = arrow(st, 3), r0 = blochOf(psi());
    sA.draw({ r: ra, ghost: S.step ? r0 : null });
    sB.draw({ r: rb, ghost: r0, arrow: S.step >= 5 && S.fix ? C.acc : '#C8C8C2' });
    gL.replaceChildren();
    const t = (x, s) => { el('text', { x, y: 30, 'text-anchor': 'middle', fill: C.mute, 'font-size': 15, 'font-family': 'JetBrains Mono, ui-monospace, monospace' }, gL).textContent = s; };
    t(140, 'Alice · qubit 1'); t(420, 'Bob · qubit 3');
    ssvg.setAttribute('aria-label', `Alice's qubit 1 has an arrow of length ${fx(Math.hypot(...ra))}. Bob's qubit 3 has an arrow of length ${fx(Math.hypot(...rb))}; the faint arrow is the original state.`);
    return { rb, r0 };
  }

  function branches(st) {
    if (S.step < 3) {
      $('[data-br]').innerHTML = S.step === 0
        ? 'Not yet: Alice and Bob do not share anything.'
        : 'Not yet clean: run the next steps to split the state into four branches.';
      return;
    }
    const lines = [];
    for (const m1 of [0, 1]) for (const m2 of [0, 1]) {
      const i0 = (m1 << B(1)) | (m2 << B(2));
      const a = st.amps[i0], b = st.amps[i0 | 1];
      const n = Math.sqrt(cabs2(a) + cabs2(b));
      const fixName = [m2 ? 'X' : '', m1 ? 'Z' : ''].filter(Boolean).join(' then ') || 'nothing';
      const chosen = S.step >= 4 && S.m && S.m[0] === m1 && S.m[1] === m2;
      if (S.step >= 4 && !chosen) continue;
      const amps = n > 1e-9 ? ket1(cmul(a, cx(1 / n)), cmul(b, cx(1 / n))) : '–';
      lines.push(`<div${chosen ? ' style="color:var(--acc)"' : ''}>Alice reads <b>${m1}${m2}</b> (p = ${fx(S.step >= 4 ? 1 : n * n)}) → Bob holds ${amps}${S.step >= 5 ? '' : `; fix: ${fixName}`}</div>`);
    }
    $('[data-br]').innerHTML = lines.join('');
  }

  function render() {
    const m = S.m || [0, 0];
    const st = stateAt(S.step, m);
    drawCircuit();
    const { rb, r0 } = drawSpheres(st);
    branches(st);
    const F = (1 + dot(rb, r0)) / 2;
    $('[data-f]').textContent = fx(F);
    $('[data-bits]').textContent = S.step >= 4 && S.m ? `${S.m[0]}${S.m[1]}` : '–';
    $('[data-k]').textContent = S.step;
    $('[data-next]').disabled = S.step >= 5;
    $('[data-o="th"]').textContent = `${S.th}°`;
    $('[data-o="ph"]').textContent = S.th === 0 || S.th === 180 ? 'any' : `${S.ph}°`;
    $('[data-r="th"]').value = S.th; $('[data-r="ph"]').value = S.ph;
    let msg = STEPS[S.step];
    if (S.step === 5 && !S.fix) msg = `Bob skips the correction. His qubit is the original turned by ${[S.m[1] ? 'X' : '', S.m[0] ? 'Z' : ''].filter(Boolean).join(' and ') || 'nothing'}${S.m[0] || S.m[1] ? ', which is the wrong state unless he is lucky' : ', so this time he got lucky'}. Without Alice's two bits he cannot know which.`;
    $('.wg-foot').innerHTML = msg;
  }

  function next() {
    if (S.step >= 5) return;
    S.step++;
    if (S.step === 4) {
      const st = stateAt(3, [0, 0]);
      const p = [0, 1, 2, 3].map(k => { const m1 = k >> 1, m2 = k & 1; const i0 = (m1 << B(1)) | (m2 << B(2)); return cabs2(st.amps[i0]) + cabs2(st.amps[i0 | 1]); });
      let r = Math.random(), k = 0;
      while (k < 3 && r >= p[k]) { r -= p[k]; k++; }
      S.m = [k >> 1, k & 1];
    }
    render();
  }

  function runs() {
    const r0 = blochOf(psi());
    const count = [0, 0, 0, 0];
    let Fsum = 0;
    for (let i = 0; i < 1000; i++) {
      const k = Math.floor(Math.random() * 4), m = [k >> 1, k & 1];
      count[k]++;
      const rb = arrow(stateAt(5, m), 3);
      Fsum += (1 + dot(rb, r0)) / 2;
    }
    $('[data-runout]').innerHTML = `Alice's bits: 00 ×${count[0]}, 01 ×${count[1]}, 10 ×${count[2]}, 11 ×${count[3]}. Bob's average fidelity: <b>${fx(Fsum / 1000)}</b>${S.fix ? '. The bits are random and carry nothing about the state; the state arrives anyway.' : '. Without the correction Bob does no better than a guess.'}`;
  }

  // ---------- input ----------
  const PRE = { '|0⟩': [0, 0], '|1⟩': [180, 0], '|+⟩': [90, 0], '|+i⟩': [90, 90], 'Other': [70, 40] };
  for (const [k, [th, ph]] of Object.entries(PRE)) {
    const b = h(`<button type="button">${k}</button>`);
    b.addEventListener('click', () => { S.th = th; S.ph = ph; S.runs = null; $('[data-runout]').textContent = ''; render(); });
    $('[data-pre]').appendChild(b);
  }
  ui.querySelectorAll('input[type=range]').forEach(rg => rg.addEventListener('input', () => { S[rg.dataset.r] = Number(rg.value); $('[data-runout]').textContent = ''; render(); }));
  $('[data-next]').addEventListener('click', next);
  $('[data-reset]').addEventListener('click', () => { S.step = 0; S.m = null; $('[data-runout]').textContent = ''; render(); });
  $('[data-fix]').addEventListener('change', e => { S.fix = e.target.checked; $('[data-runout]').textContent = ''; render(); });
  $('[data-runs]').addEventListener('click', runs);

  render();
}

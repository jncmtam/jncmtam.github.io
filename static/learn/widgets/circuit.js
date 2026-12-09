// A small circuit composer for two or three qubits. Gates are placed column by column; a step slider shows
// the state after any column, as amplitudes (bar = probability, dial = phase), and shots can be sampled.
// Course convention: qubit 1 is the top wire and the leftmost label in |q1 q2 ...>.
// Options on the root element: data-qubits (2 or 3), data-preset ("H:1 CX:1>2 ..."), data-init ("00"),
// data-presets ("Name=ops;Name=ops"), data-title.
import { State, gates, cx, cabs, carg, cabs2, sample } from '../qsim.js';
import { NS, el } from './sphere.js';

const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const clean = x => (Math.abs(x) < 5e-4 ? 0 : x);
const fx = (x, d = 2) => clean(x).toFixed(d).replace('-', '−');
const conjT = U => [[{ re: U[0][0].re, im: -U[0][0].im }, { re: U[1][0].re, im: -U[1][0].im }], [{ re: U[0][1].re, im: -U[0][1].im }, { re: U[1][1].re, im: -U[1][1].im }]];
const ONE = { H: gates.H, X: gates.X, Y: gates.Y, Z: gates.Z, S: gates.S, 'S†': conjT(gates.S), T: gates.T };
const TWO = { CX: 'CNOT', CZ: 'CZ', SWAP: 'SWAP' };
const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', box: '#1D1D1B' };

function amp(z) {
  const re = clean(z.re), im = clean(z.im);
  if (!im) return fx(re);
  if (!re) return `${fx(im)}i`;
  return `${fx(re)}${im < 0 ? '−' : '+'}${fx(Math.abs(im))}i`;
}
function coef(z) { // a coefficient in front of a ket, with its sign pulled out
  const re = clean(z.re), im = clean(z.im);
  if (!im) return [re < 0 ? '−' : '+', fx(Math.abs(re))];
  if (!re) return [im < 0 ? '−' : '+', `${fx(Math.abs(im))}i`];
  return ['+', `(${amp(z)})`];
}

export default function mount(root) {
  const n = Math.min(3, Math.max(2, Number(root.dataset.qubits) || 2));
  const S = {
    ops: [], step: 0, pick: 'H', init: (root.dataset.init || '0'.repeat(n)).split('').map(Number),
    shots: null,
  };
  const presets = (root.dataset.presets || '').split(';').filter(Boolean).map(p => p.split('='));

  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · ${root.dataset.title || 'Build a circuit'}</span><span>${n} qubits · ${2 ** n} amplitudes</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:10px 12px 14px;display:grid;gap:12px;align-content:start">
        <div data-svg></div>
        <div class="wg-ctrl" style="padding:0 6px"><label>Show the state after column <output data-o></output></label>
          <input type="range" min="0" max="0" step="1" value="0" data-step aria-label="Column of the circuit"></div>
        <div data-amps style="display:grid;gap:6px;padding:0 6px"></div>
        <p class="wg-note" data-info style="padding:0 6px"></p>
      </div>
      <div class="wg-side">
        ${presets.length ? '<div class="wg-ctrl"><span class="wg-lab">Load a circuit</span><div class="wg-seg" data-presets></div></div>' : ''}
        <div class="wg-ctrl"><span class="wg-lab">1. Choose a gate</span><div class="wg-seg" data-pal></div></div>
        <div class="wg-ctrl"><span class="wg-lab" data-wherelab>2. Place it on</span><div class="wg-seg" data-where></div></div>
        <div class="wg-row">
          <button type="button" class="wg-btn" data-undo>Undo</button>
          <button type="button" class="wg-btn" data-clear>Clear</button>
          <button type="button" class="wg-btn primary" data-shots>Measure 100 times</button>
        </div>
        <p class="wg-note">Tap a starting |0⟩ on the left of the diagram to make it |1⟩.</p>
        <div><span class="wg-lab">State after this column</span><div class="wg-state" data-ket style="white-space:normal"></div></div>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };

  // ---------- palette ----------
  for (const k of [...Object.keys(ONE), ...Object.keys(TWO)]) {
    const b = h(`<button type="button" aria-pressed="${k === S.pick}" style="min-width:42px;font-family:var(--mono)">${TWO[k] || k}</button>`);
    b.addEventListener('click', () => { S.pick = k; ui.querySelectorAll('[data-pal] button').forEach(x => x.setAttribute('aria-pressed', x === b)); places(); });
    $('[data-pal]').appendChild(b);
  }
  for (const [name, ops] of presets) {
    const b = h(`<button type="button">${name}</button>`);
    b.addEventListener('click', () => { S.ops = parse(ops); S.shots = null; S.step = S.ops.length; render(); say(`Loaded <b>${name}</b>. Drag the column slider back to 0 and step through it.`); });
    $('[data-presets]').appendChild(b);
  }
  function places() {
    const box = $('[data-where]');
    box.replaceChildren();
    if (ONE[S.pick]) {
      $('[data-wherelab]').textContent = '2. Place it on';
      for (let w = 0; w < n; w++) {
        const b = h(`<button type="button" style="font-family:var(--mono)">q${w + 1}</button>`);
        b.addEventListener('click', () => add({ g: S.pick, w: [w] }));
        box.appendChild(b);
      }
    } else {
      $('[data-wherelab]').textContent = S.pick === 'CX' ? '2. Control → target' : '2. Between';
      for (let a = 0; a < n; a++) for (let b2 = 0; b2 < n; b2++) {
        if (a === b2 || (S.pick !== 'CX' && b2 < a)) continue;
        const b = h(`<button type="button" style="font-family:var(--mono)">q${a + 1}${S.pick === 'CX' ? '→' : '–'}q${b2 + 1}</button>`);
        b.addEventListener('click', () => add({ g: S.pick, w: [a, b2] }));
        box.appendChild(b);
      }
    }
  }

  function parse(str) {
    return str.trim().split(/\s+/).filter(Boolean).map(tok => {
      const [g, arg] = tok.split(':');
      const w = arg.split(/[>,]/).map(x => Number(x) - 1);
      return { g, w };
    });
  }

  // ---------- simulation ----------
  const bit = w => n - 1 - w; // wire 0 (q1) is the most significant bit
  function stateAt(k) {
    const s = new State(n);
    for (let w = 0; w < n; w++) if (S.init[w]) s.apply(gates.X, bit(w));
    for (const op of S.ops.slice(0, k)) {
      if (ONE[op.g]) s.apply(ONE[op.g], bit(op.w[0]));
      else if (op.g === 'CX') s.controlled(gates.X, bit(op.w[0]), bit(op.w[1]));
      else if (op.g === 'CZ') s.controlled(gates.Z, bit(op.w[0]), bit(op.w[1]));
      else if (op.g === 'SWAP') {
        const [a, b] = op.w.map(bit);
        s.controlled(gates.X, a, b); s.controlled(gates.X, b, a); s.controlled(gates.X, a, b);
      }
    }
    return s;
  }
  const label = i => Array.from({ length: n }, (_, w) => (i >> bit(w)) & 1).join('');

  function add(op) {
    if (S.ops.length >= 12) { say('This composer holds twelve columns. Undo or clear to make room.'); return; }
    S.ops.push(op); S.step = S.ops.length; S.shots = null;
    render();
    say(describe(op));
  }
  function describe(op) {
    const q = w => `q${w + 1}`;
    if (op.g === 'CX') return `<b>CNOT</b> with control ${q(op.w[0])} and target ${q(op.w[1])}: wherever ${q(op.w[0])} is 1, the value of ${q(op.w[1])} is flipped. Every amplitude moves to the string with that bit flipped.`;
    if (op.g === 'CZ') return `<b>CZ</b> between ${q(op.w[0])} and ${q(op.w[1])}: the amplitude of every string where both are 1 changes sign. Nothing else moves.`;
    if (op.g === 'SWAP') return `<b>SWAP</b> exchanges ${q(op.w[0])} and ${q(op.w[1])}.`;
    return `<b>${op.g}</b> on ${q(op.w[0])}. A one-qubit gate acts on each pair of strings that differ only in ${q(op.w[0])}.`;
  }

  // ---------- drawing ----------
  const W = 560, top = 34, gap = 64, x0 = 112, dx = 36;
  const H = top * 2 + gap * (n - 1);
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('role', 'img');
  $('[data-svg]').appendChild(svg);

  function drawCircuit() {
    svg.replaceChildren();
    const y = w => top + gap * w;
    const cols = Math.max(S.ops.length, 6);
    const step = Math.min(dx, (W - x0 - 30) / cols);
    const X = k => x0 + step * (k + 0.5);
    for (let w = 0; w < n; w++) {
      el('line', { x1: 70, y1: y(w), x2: W - 12, y2: y(w), stroke: '#5C5C57', 'stroke-width': 1.4 }, svg);
      el('text', { x: 6, y: y(w), 'dominant-baseline': 'middle', fill: C.mute, 'font-size': 15, 'font-family': 'JetBrains Mono, ui-monospace, monospace', class: 'minor' }, svg).textContent = `q${w + 1}`;
      const g = el('g', { style: 'cursor:pointer', tabindex: 0, role: 'button', 'aria-label': `Starting state of qubit ${w + 1}: ${S.init[w]}. Press to toggle.` }, svg);
      el('rect', { x: 34, y: y(w) - 17, width: 40, height: 34, rx: 5, fill: C.box, stroke: S.init[w] ? C.acc : C.rule }, g);
      el('text', { x: 54, y: y(w) + 1, 'text-anchor': 'middle', 'dominant-baseline': 'middle', fill: C.ink, 'font-size': 17, 'font-family': 'Inter, system-ui, sans-serif' }, g).textContent = `|${S.init[w]}⟩`;
      const flip = () => { S.init[w] ^= 1; S.shots = null; render(); say(`Qubit ${w + 1} now starts in |${S.init[w]}⟩.`); };
      g.addEventListener('click', flip);
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
    }
    S.ops.forEach((op, k) => {
      const g = el('g', { opacity: k < S.step ? 1 : 0.3 }, svg);
      const cxk = X(k), sz = Math.min(30, step - 4);
      if (ONE[op.g]) {
        el('rect', { x: cxk - sz / 2, y: y(op.w[0]) - sz / 2, width: sz, height: sz, rx: 4, fill: C.box, stroke: C.acc, 'stroke-width': 1.4 }, g);
        el('text', { x: cxk, y: y(op.w[0]) + 1, 'text-anchor': 'middle', 'dominant-baseline': 'middle', fill: C.ink, 'font-size': op.g.length > 1 ? 13 : 16, 'font-family': 'JetBrains Mono, ui-monospace, monospace', class: 'boxed' }, g).textContent = op.g;
      } else {
        const [a, b] = op.w;
        el('line', { x1: cxk, y1: y(a), x2: cxk, y2: y(b), stroke: C.acc, 'stroke-width': 1.6 }, g);
        if (op.g === 'CX') {
          el('circle', { cx: cxk, cy: y(a), r: 5.5, fill: C.acc }, g);
          el('circle', { cx: cxk, cy: y(b), r: 12, fill: C.box, stroke: C.acc, 'stroke-width': 1.6 }, g);
          el('line', { x1: cxk - 12, y1: y(b), x2: cxk + 12, y2: y(b), stroke: C.acc, 'stroke-width': 1.6 }, g);
          el('line', { x1: cxk, y1: y(b) - 12, x2: cxk, y2: y(b) + 12, stroke: C.acc, 'stroke-width': 1.6 }, g);
        } else if (op.g === 'CZ') {
          for (const w of op.w) el('circle', { cx: cxk, cy: y(w), r: 5.5, fill: C.acc }, g);
        } else {
          for (const w of op.w) for (const s of [-1, 1]) el('line', { x1: cxk - 7, y1: y(w) - 7 * s, x2: cxk + 7, y2: y(w) + 7 * s, stroke: C.acc, 'stroke-width': 2 }, g);
        }
      }
    });
    // the column cursor
    const xc = S.step === 0 ? x0 : X(S.step - 1) + step / 2;
    el('line', { x1: xc, y1: 8, x2: xc, y2: H - 8, stroke: C.ink, 'stroke-width': 1.2, 'stroke-dasharray': '4 4', opacity: 0.7 }, svg);
    svg.setAttribute('aria-label', `Circuit with ${S.ops.length} gates on ${n} qubits. ${S.ops.map(o => `${TWO[o.g] || o.g} on ${o.w.map(w => 'q' + (w + 1)).join(o.g === 'CX' ? ' controlling ' : ' and ')}`).join('; ') || 'No gates yet'}.`);
  }

  function dial(z) {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 22 22'); s.setAttribute('width', '22'); s.setAttribute('height', '22');
    s.setAttribute('aria-hidden', 'true');
    const r = cabs(z);
    el('circle', { cx: 11, cy: 11, r: 9, fill: 'none', stroke: '#5C5C57', 'stroke-width': 1 }, s);
    if (r > 1e-6) {
      const a = carg(z);
      el('line', { x1: 11, y1: 11, x2: 11 + 9 * Math.cos(a), y2: 11 - 9 * Math.sin(a), stroke: C.acc, 'stroke-width': 2, 'stroke-linecap': 'round' }, s);
    }
    return s;
  }

  function render() {
    S.step = Math.min(S.step, S.ops.length);
    drawCircuit();
    const st = stateAt(S.step), P = st.probs();
    const rg = $('[data-step]');
    rg.max = String(S.ops.length); rg.value = String(S.step);
    $('[data-o]').textContent = `${S.step} of ${S.ops.length}`;
    const box = $('[data-amps]');
    box.replaceChildren();
    for (let i = 0; i < st.dim; i++) {
      const row = h(`<div style="display:grid;grid-template-columns:3.4em minmax(0,1fr) 22px 6.4em${S.shots ? ' 2.6em' : ''};gap:8px;align-items:center;font:400 13px var(--mono)">
        <span>|${label(i)}⟩</span><div class="wg-trk" style="height:16px"><i style="width:${100 * P[i]}%"></i></div><span data-d></span><span style="text-align:right;color:var(--wg-mute)">${P[i] > 1e-9 ? amp(st.amps[i]) : '0'}</span>${S.shots ? `<span style="text-align:right">${S.shots[i] || 0}×</span>` : ''}</div>`);
      row.querySelector('[data-d]').appendChild(dial(st.amps[i]));
      box.appendChild(row);
    }
    // the state as a sum of kets
    const terms = [];
    st.amps.forEach((z, i) => { if (cabs2(z) > 1e-9) { const [sg, c] = coef(z); terms.push([sg, `${c === '1.00' ? '' : c}|${label(i)}⟩`]); } });
    $('[data-ket]').textContent = terms.map(([sg, t], k) => (k ? ` ${sg} ` : sg === '−' ? '−' : '') + t).join('');
    // what each qubit does on its own, and whether two qubits are entangled
    const parts = Array.from({ length: n }, (_, w) => `P(q${w + 1} = 1) = ${fx(st.prob(bit(w), 1))}`).join(' · ');
    let ent = '';
    if (n === 2) {
      const [a, b, c, d] = st.amps;
      const conc = 2 * cabs({ re: a.re * d.re - a.im * d.im - (b.re * c.re - b.im * c.im), im: a.re * d.im + a.im * d.re - (b.re * c.im + b.im * c.re) });
      ent = conc > 1e-6
        ? ` <b>Entangled</b>: no pair of one-qubit states multiplies to this state (entanglement ${fx(conc)} on a scale from 0 to 1).`
        : ' <b>Product state</b>: each qubit has a state of its own.';
    }
    $('[data-info]').innerHTML = parts + '.' + ent;
  }

  function shots() {
    const st = stateAt(S.ops.length);
    const out = sample(st.probs(), 100);
    S.shots = {}; out.forEach(k => { S.shots[k] = (S.shots[k] || 0) + 1; });
    S.step = S.ops.length;
    render();
    const seen = Object.entries(S.shots).sort((a, b) => b[1] - a[1]).map(([k, c]) => `${label(Number(k))} ×${c}`).join(', ');
    let extra = '';
    if (n === 2 && S.shots[1] === undefined && S.shots[2] === undefined && S.shots[0] && S.shots[3]) extra = ' The two qubits always agree, yet each on its own is a coin toss.';
    if (n === 2 && S.shots[0] === undefined && S.shots[3] === undefined && S.shots[1] && S.shots[2]) extra = ' The two qubits always disagree, yet each on its own is a coin toss.';
    say(`100 runs of the whole circuit, each measured at the end: ${seen}.${extra}`);
  }

  // ---------- input ----------
  $('[data-step]').addEventListener('input', e => {
    S.step = Number(e.target.value); render();
    const op = S.ops[S.step - 1];
    say(S.step === 0 ? 'Column 0: the qubits as they start.' : `After column ${S.step}. ${describe(op)}`);
  });
  $('[data-undo]').addEventListener('click', () => { S.ops.pop(); S.step = S.ops.length; S.shots = null; render(); say('Removed the last gate.'); });
  $('[data-clear]').addEventListener('click', () => { S.ops = []; S.step = 0; S.shots = null; render(); say('Cleared. Every qubit starts in its starting state on the left.'); });
  $('[data-shots]').addEventListener('click', shots);

  S.ops = root.dataset.preset ? parse(root.dataset.preset) : [];
  S.step = S.ops.length;
  places();
  render();
  say(S.ops.length
    ? 'A circuit is loaded. Drag the column slider to step through it, or add gates of your own.'
    : 'Choose a gate, then a wire. Bars show probabilities; the dials show the phase of each amplitude.');
}

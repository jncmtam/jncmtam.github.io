// Three attempts at copying an unknown qubit, and how good each copy is.
// A copy is drawn as an arrow inside its own Bloch ball; a shorter arrow is a noisier copy.
// Fidelity of a copy with arrow s to the original with arrow r is (1 + r·s) / 2, the chance it passes a test for r.
import { Sphere, el } from './sphere.js';

const D = Math.PI / 180;
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const fx = (x, d = 2) => (Math.abs(x) < 5e-4 ? 0 : x).toFixed(d).replace('-', '−');
const vec = (th, ph) => [Math.sin(th * D) * Math.cos(ph * D), Math.sin(th * D) * Math.sin(ph * D), Math.cos(th * D)];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const MACHINES = {
  cnot: {
    name: 'CNOT copier', avg: 2 / 3,
    copy: r => [0, 0, r[2]],
    say: (r, F) => `A CNOT onto a blank |0⟩ turns α|0⟩ + β|1⟩ into α|00⟩ + β|11⟩. That is one entangled pair, not two copies. Each output alone keeps only the height of the arrow, and passes a test for the original with probability <b>${fx(F)}</b>.`,
  },
  measure: {
    name: 'Measure, then prepare two', avg: 2 / 3,
    copy: r => [0, 0, r[2]],
    say: (r, F) => `Measure along z and prepare two qubits in the answer. Each copy is right about the height and knows nothing about the turn: fidelity <b>${fx(F)}</b>. The CNOT copier does no better than this.`,
  },
  best: {
    name: 'Best possible', avg: 5 / 6,
    copy: r => r.map(x => (2 / 3) * x),
    say: (r, F) => `The best machine for unknown inputs, found by Vladimír Bužek and Mark Hillery, gives two copies that point the right way with arrows shrunk to two thirds. Fidelity <b>${fx(F)}</b> for every input, and nothing does better.`,
  },
};

export default function mount(root) {
  const S = { th: 60, ph: 30, m: 'cnot' };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Trying to copy a qubit</span><span>one input, two outputs</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px 8px 12px"></div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Copying machine</span><div class="wg-seg" role="group" aria-label="Copying machine" data-m></div></div>
        <div class="wg-ctrl"><span class="wg-lab">Unknown input</span><div class="wg-seg" data-pre></div></div>
        <div class="wg-ctrl"><label>Input tilt θ <output data-o="th"></output></label>
          <input type="range" min="0" max="180" step="1" value="60" data-r="th" aria-label="Input tilt theta in degrees"></div>
        <div class="wg-ctrl"><label>Input turn φ <output data-o="ph"></output></label>
          <input type="range" min="0" max="359" step="1" value="30" data-r="ph" aria-label="Input turn phi in degrees"></div>
        <div class="wg-read">
          <div class="wg-det"><h4>Each copy</h4><div class="p" data-f></div><div class="cnt">fidelity with the input</div></div>
          <div class="wg-det"><h4>Averaged over inputs</h4><div class="p" data-avg></div><div class="cnt">a perfect copier would give 1</div></div>
        </div>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);

  const svg = el('svg', { viewBox: '0 0 560 400', role: 'img' });
  $('.wg-stage').appendChild(svg);
  const gIn = el('g', {}, svg), gA = el('g', {}, svg), gB = el('g', {}, svg), gT = el('g', {}, svg);
  const big = new Sphere(gIn, { cx: 160, cy: 212, R: 118 });
  const ca = new Sphere(gA, { cx: 430, cy: 112, R: 70, labels: false });
  const cb = new Sphere(gB, { cx: 430, cy: 300, R: 70, labels: false });
  const txt = (x, y, t, cls) => { const e = el('text', { x, y, 'text-anchor': 'middle', fill: '#A5A5A0', 'font-size': 15, 'font-family': 'JetBrains Mono, ui-monospace, monospace', ...(cls ? { class: cls } : {}) }, gT); e.textContent = t; return e; };

  for (const [k, m] of Object.entries(MACHINES)) {
    const b = h(`<button type="button" aria-pressed="${k === S.m}">${m.name}</button>`);
    b.addEventListener('click', () => { S.m = k; ui.querySelectorAll('[data-m] button').forEach(x => x.setAttribute('aria-pressed', x === b)); render(); });
    $('[data-m]').appendChild(b);
  }
  const PRE = { '|0⟩': [0, 0], '|1⟩': [180, 0], '|+⟩': [90, 0], '|+i⟩': [90, 90] };
  for (const [k, [th, ph]] of Object.entries(PRE)) {
    const b = h(`<button type="button">${k}</button>`);
    b.addEventListener('click', () => { S.th = th; S.ph = ph; render(); });
    $('[data-pre]').appendChild(b);
  }

  function render() {
    const r = vec(S.th, S.ph), M = MACHINES[S.m], s = M.copy(r);
    const F = (1 + dot(r, s)) / 2;
    big.draw({ r });
    ca.draw({ r: s, ghost: r }); cb.draw({ r: s, ghost: r });
    gT.replaceChildren();
    txt(160, 30, 'input');
    txt(430, 26, 'copy 1'); txt(430, 214, 'copy 2');
    // an arrow from the input to the machine's outputs
    el('path', { d: 'M296 212 C 330 212, 334 150, 352 128 M296 212 C 330 212, 334 270, 352 288', fill: 'none', stroke: '#5C5C57', 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }, gT);
    $('[data-f]').textContent = fx(F);
    $('[data-avg]').textContent = M.avg === 5 / 6 ? '5/6 ≈ 0.83' : '2/3 ≈ 0.67';
    $('[data-o="th"]').textContent = `${S.th}°`;
    $('[data-o="ph"]').textContent = S.th === 0 || S.th === 180 ? 'any' : `${S.ph}°`;
    $('[data-r="th"]').value = S.th; $('[data-r="ph"]').value = S.ph;
    let msg = M.say(r, F);
    if (S.m !== 'best' && (S.th === 0 || S.th === 180)) msg = `A basis state copies perfectly: fidelity <b>1.00</b>. Copying ${S.th ? '|1⟩' : '|0⟩'} is just copying a classical bit. Now tilt the input.`;
    $('.wg-foot').innerHTML = msg;
    svg.setAttribute('aria-label', `Input arrow at tilt ${S.th} degrees. ${M.name}: each copy has fidelity ${fx(F)} with the input.`);
  }

  ui.querySelectorAll('input[type=range]').forEach(rg => rg.addEventListener('input', () => { S[rg.dataset.r] = Number(rg.value); render(); }));
  render();
}

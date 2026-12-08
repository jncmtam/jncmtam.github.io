// Reversible circuits on a few bits: NOT, CNOT and Toffoli gates, with the value on every wire after every gate,
// the truth table, and Bennett's compute, copy, uncompute construction for the AND of three bits.
import { el } from './sphere.js';

const C = { acc: '#80B918', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

const X = t => ({ t: 'X', c: [], x: t }), CX = (c, t) => ({ t: 'CX', c: [c], x: t }), CCX = (a, b, t) => ({ t: 'CCX', c: [a, b], x: t });
const PRESETS = {
  and: { name: 'AND', wires: ['a', 'b', 'c'], anc: [2], gates: [CCX(0, 1, 2)], out: { 2: 'a AND b' },
    note: 'A Toffoli with its target starting at 0 writes <b>a AND b</b> onto the target and keeps a and b, so nothing is lost.' },
  or: { name: 'OR', wires: ['a', 'b', 'c'], anc: [2], gates: [X(0), X(1), CCX(0, 1, 2), X(2), X(0), X(1)], out: { 2: 'a OR b' },
    note: 'NOT both inputs, AND them with a Toffoli, NOT the result: <b>a OR b = NOT(NOT a AND NOT b)</b>. The last two NOTs put a and b back.' },
  swap: { name: 'SWAP', wires: ['a', 'b'], anc: [], gates: [CX(0, 1), CX(1, 0), CX(0, 1)], out: { 0: 'b', 1: 'a' },
    note: 'Three CNOTs in alternating directions exchange two bits, with no spare bit needed. Follow a value along the wires.' },
  half: { name: 'Half adder', wires: ['a', 'b', 'c'], anc: [2], gates: [CCX(0, 1, 2), CX(0, 1)], out: { 1: 'sum a ⊕ b', 2: 'carry ab' },
    note: 'The Toffoli writes the carry, ab; the CNOT turns b into the sum, a ⊕ b. Input a is kept, so the step can be undone.' },
  and3: { name: 'AND of 3, with cleanup', wires: ['a', 'b', 'c', 't', 'out'], anc: [3, 4], gates: [CCX(0, 1, 3), CCX(3, 2, 4), CCX(0, 1, 3)], out: { 3: 'scratch', 4: 'a AND b AND c' }, uncompute: 2,
    note: 'Compute a AND b on the scratch wire t, copy (t AND c) to the output, then repeat the first Toffoli to <b>uncompute</b> t back to 0.' },
};

function run(p, bits, upto = Infinity, skipU = false) {
  const v = [...bits], trace = [[...v]];
  p.gates.forEach((g, i) => {
    if (i >= upto) return;
    if (skipU && i === p.uncompute) { trace.push([...v]); return; }
    if (g.c.every(k => v[k])) v[g.x] ^= 1;
    trace.push([...v]);
  });
  return trace;
}

export default function mount(root) {
  const S = { key: 'half', bits: [1, 1, 0, 0, 0], uncompute: true };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Reversible circuits</span><span>NOT, CNOT, Toffoli</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px"></div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Circuit</span>
          <div class="wg-seg" role="group" aria-label="Circuit">${Object.entries(PRESETS).map(([k, p]) => `<button type="button" data-k="${k}" aria-pressed="${k === 'half'}">${p.name}</button>`).join('')}</div></div>
        <div class="wg-ctrl"><span class="wg-lab">Inputs (click to flip)</span><div class="wg-row" data-in></div></div>
        <label class="wg-check" data-ubox hidden><input type="checkbox" checked> Uncompute step</label>
        <div data-tt style="font:400 13px/1.5 var(--mono);overflow-x:auto"></div>
        <p class="wg-note" data-perm></p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const svg = el('svg', { viewBox: '0 0 560 320', role: 'img', 'aria-label': 'Reversible circuit with the value on each wire' }, $('.wg-stage'));
  const font = { 'font-family': 'Inter, system-ui, sans-serif' };
  const text = (x, y, s, a = {}) => { const t = el('text', { x, y, fill: C.mute, 'font-size': 14, 'text-anchor': 'middle', ...font, ...a }, svg); t.textContent = s; return t; };

  function render() {
    const p = PRESETS[S.key], n = p.wires.length, skipU = p.uncompute !== undefined && !S.uncompute;
    p.anc.forEach(k => { S.bits[k] = 0; });
    const bits = S.bits.slice(0, n);
    const trace = run(p, bits, Infinity, skipU);
    svg.innerHTML = '';
    const top = n <= 3 ? 70 : 40, dy = n <= 3 ? 80 : 60, G = p.gates.length;
    const x0 = 92, x1 = 450, colW = (x1 - x0) / (G + 1), gx = i => x0 + colW * (i + 1);
    const wy = k => top + k * dy;
    for (let k = 0; k < n; k++) {
      el('line', { x1: x0 - 14, y1: wy(k), x2: x1 + 14, y2: wy(k), stroke: C.rule, 'stroke-width': 1.5 }, svg);
      text(24, wy(k) + 5, p.wires[k], { fill: C.ink, 'font-size': 16, 'font-weight': 600 });
      if (p.out[k]) text(x1 + 22, wy(k) + 5, p.out[k], { 'text-anchor': 'start', 'font-size': 12, fill: k === 3 && S.key === 'and3' && trace.at(-1)[3] ? C.ink : C.dim, class: 'minor' });
    }
    // value badges: on the input, and after each gate
    const badge = (x, k, v, bright) => {
      el('rect', { x: x - 10, y: wy(k) - 11, width: 20, height: 22, rx: 3, fill: v ? C.acc : '#232322', stroke: v ? C.acc : '#45453F', 'fill-opacity': bright ? 1 : 0.85 }, svg);
      text(x, wy(k) + 5, String(v), { fill: v ? '#101010' : C.mute, 'font-size': 13, 'font-weight': 600 });
    };
    for (let k = 0; k < n; k++) badge(x0 - 30 + 0, k, trace[0][k], true);
    p.gates.forEach((g, i) => {
      const x = gx(i), off = skipU && i === p.uncompute;
      const ys = [...g.c, g.x].map(wy);
      if (g.c.length) el('line', { x1: x, y1: Math.min(...ys), x2: x, y2: Math.max(...ys), stroke: off ? C.faint : C.ink, 'stroke-width': 1.5 }, svg);
      g.c.forEach(c => el('circle', { cx: x, cy: wy(c), r: 6, fill: off ? C.faint : C.ink }, svg));
      el('circle', { cx: x, cy: wy(g.x), r: 13, fill: '#101010', stroke: off ? C.faint : C.ink, 'stroke-width': 1.5 }, svg);
      el('line', { x1: x - 13, y1: wy(g.x), x2: x + 13, y2: wy(g.x), stroke: off ? C.faint : C.ink, 'stroke-width': 1.5 }, svg);
      el('line', { x1: x, y1: wy(g.x) - 13, x2: x, y2: wy(g.x) + 13, stroke: off ? C.faint : C.ink, 'stroke-width': 1.5 }, svg);
      if (off) text(x, wy(n - 1) + 40, 'off', { fill: C.dim, 'font-size': 12 });
      else if (p.uncompute === i) text(x, wy(n - 1) + 40, 'uncompute', { fill: C.dim, 'font-size': 12, class: 'minor' });
      // values after this gate, between this column and the next
      const bx = x + colW / 2;
      for (let k = 0; k < n; k++) badge(bx, k, trace[i + 1][k], i === G - 1);
    });

    // input buttons
    const box = $('[data-in]'); box.innerHTML = '';
    p.wires.forEach((w, k) => {
      const anc = p.anc.includes(k);
      const b = h(`<button type="button" class="wg-btn" ${anc ? 'disabled title="Ancilla, starts at 0"' : ''}>${w} = ${S.bits[k]}${anc ? ' (ancilla)' : ''}</button>`);
      if (!anc) b.addEventListener('click', () => { S.bits[k] ^= 1; render(); });
      box.appendChild(b);
    });
    $('[data-ubox]').style.display = p.uncompute === undefined ? 'none' : '';

    // truth table over the data inputs, ancillas at 0
    const ins = p.wires.map((_, k) => k).filter(k => !p.anc.includes(k));
    let rows = '';
    for (let m = 0; m < 1 << ins.length; m++) {
      const v = new Array(n).fill(0); ins.forEach((k, j) => { v[k] = (m >> (ins.length - 1 - j)) & 1; });
      const o = run(p, v, Infinity, skipU).at(-1);
      const cur = v.every((b, k) => b === S.bits[k]);
      rows += `<tr style="${cur ? `color:${C.acc}` : ''}"><td>${v.join('')}</td><td>→</td><td>${o.join('')}</td></tr>`;
    }
    $('[data-tt]').innerHTML = `<span class="wg-lab">Truth table (${p.wires.join('')})</span><table style="border-collapse:collapse;margin-top:4px"><tbody>${rows}</tbody></table>`;
    // permutation check over every state of every wire
    const seen = new Set();
    for (let m = 0; m < 1 << n; m++) { const v = Array.from({ length: n }, (_, k) => (m >> (n - 1 - k)) & 1); seen.add(run(p, v, Infinity, skipU).at(-1).join('')); }
    $('[data-perm]').innerHTML = `All ${1 << n} settings of the ${n} wires go to ${seen.size} different outputs: the circuit is a <b>permutation</b>, so it can be run backwards.`;

    const foot = $('.wg-foot');
    if (S.key === 'and3' && skipU) {
      const t = trace.at(-1)[3];
      foot.innerHTML = t ? '<b>Garbage.</b> Without the uncompute step the scratch wire t is left holding a AND b. In a quantum computer that leftover bit would record which inputs were used and wipe out interference between them.'
        : 'Without the uncompute step, t is left holding a AND b; with these inputs it happens to be 0. Set a = b = 1 to see the garbage.';
    } else foot.innerHTML = p.note;
  }

  ui.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => {
    S.key = b.dataset.k; ui.querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', x === b));
    S.bits = [1, 1, 1, 0, 0]; render();
  }));
  $('[data-ubox] input').addEventListener('change', e => { S.uncompute = e.target.checked; render(); });
  render();
}

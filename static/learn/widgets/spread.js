// How one fault spreads through CNOT gates. A fault (X, Y or Z) is placed on one wire between two gates and
// pushed through the rest of the circuit: a CNOT copies X from control to target and Z from target to
// control. Four circuits compare a transversal CNOT, CNOTs inside one block, a weight-4 check measured with
// one helper qubit (the hook error), and the same check with a flag qubit.
import { el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

export const CIRCUITS = {
  transversal: { label: 'Transversal CNOT', wires: ['a₁', 'a₂', 'a₃', 'b₁', 'b₂', 'b₃'], gates: [[0, 3], [1, 4], [2, 5]], blocks: [[0, 1, 2], [3, 4, 5]], names: ['block A', 'block B'] },
  inside: { label: 'Inside one block', wires: ['q₁', 'q₂', 'q₃', 'q₄'], gates: [[0, 1], [1, 2], [2, 3]], blocks: [[0, 1, 2, 3]], names: ['the block'] },
  check: { label: 'Check, one helper', wires: ['d₁', 'd₂', 'd₃', 'd₄', 's'], gates: [[4, 0], [4, 1], [4, 2], [4, 3]], blocks: [[0, 1, 2, 3]], names: ['the data'], stab: [0, 1, 2, 3], meas: { 4: 'X' }, init: { 4: '|+⟩' } },
  flag: { label: 'Check with a flag', wires: ['d₁', 'd₂', 'd₃', 'd₄', 's', 'f'], gates: [[4, 0], [4, 5], [4, 1], [4, 2], [4, 5], [4, 3]], blocks: [[0, 1, 2, 3]], names: ['the data'], stab: [0, 1, 2, 3], meas: { 4: 'X', 5: 'Z' }, init: { 4: '|+⟩', 5: '|0⟩' } },
};

// snaps[j] is the Pauli on every wire along segment j, the stretch before gate j (j = gates.length: after the last)
export function propagate(cir, fault) {
  const n = cir.wires.length, x = Array(n).fill(0), z = Array(n).fill(0), snaps = [];
  for (let j = 0; j <= cir.gates.length; j++) {
    if (fault && fault.slot === j) { if (fault.t !== 'Z') x[fault.w] ^= 1; if (fault.t !== 'X') z[fault.w] ^= 1; }
    snaps.push({ x: x.slice(), z: z.slice() });
    if (j < cir.gates.length) { const [c, t] = cir.gates[j]; x[t] ^= x[c]; z[c] ^= z[t]; }
  }
  return snaps;
}
// errors left in each block, allowing for the check itself (an X-type check on the data) when there is one
export function outcome(cir, fault) {
  const s = propagate(cir, fault), f = s[s.length - 1];
  const wt = (xs, zs, B) => B.filter(w => xs[w] || zs[w]).length;
  const per = cir.blocks.map(B => {
    const raw = wt(f.x, f.z, B);
    if (!cir.stab) return raw;
    const x2 = f.x.slice(); cir.stab.forEach(w => { x2[w] ^= 1; });
    return Math.min(raw, wt(x2, f.z, B));
  });
  const meas = {};
  for (const [w, b] of Object.entries(cir.meas || {})) meas[w] = b === 'X' ? f.z[w] : f.x[w];
  return { snaps: s, fin: f, per, meas };
}
export function allFaults(cir) {
  const out = [];
  cir.wires.forEach((_, w) => { for (let slot = 0; slot <= cir.gates.length; slot++) for (const t of ['X', 'Y', 'Z']) out.push({ w, slot, t }); });
  return out;
}

export default function mount(root) {
  const St = { cir: root.dataset.start || 'check', t: 'X', fault: null };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · How one fault spreads</span><span data-name></span></div>
    <div class="wg-body">
      <div class="wg-stage"><div data-svg></div></div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Circuit</span>
          <div class="wg-seg" role="group" aria-label="Circuit" data-cir>${Object.entries(CIRCUITS).map(([k, c]) => `<button type="button" data-v="${k}">${c.label}</button>`).join('')}</div></div>
        <div class="wg-ctrl"><span class="wg-lab">Fault to place</span>
          <div class="wg-seg" role="group" aria-label="Fault type" data-ft><button type="button" data-v="X">X</button><button type="button" data-v="Y">Y</button><button type="button" data-v="Z">Z</button></div></div>
        <div class="wg-row">
          <button type="button" class="wg-btn primary" data-all>Try every single fault</button>
          <button type="button" class="wg-btn" data-clear>Clear</button>
        </div>
        <div class="wg-read">
          <div class="wg-det"><h4>Errors left</h4><div class="p" data-ne>0</div><div class="cnt" data-ne2></div></div>
          <div class="wg-det"><h4>Measured</h4><div class="p" data-nm>–</div><div class="cnt" data-nm2></div></div>
        </div>
        <p class="wg-note" data-note></p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };
  const W = 560;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'A circuit of CNOT gates with one fault and the errors it spreads to');
  $('[data-svg]').appendChild(svg);
  const mono = { 'font-family': 'JetBrains Mono, ui-monospace, monospace' };
  const txt = (x, y, s, a = {}, p = svg) => { const t = el('text', { x, y, fill: C.mute, 'font-size': 14, 'text-anchor': 'middle', 'dominant-baseline': 'middle', ...mono, ...a }, p); t.textContent = s; return t; };

  function draw() {
    svg.replaceChildren();
    const cir = CIRCUITS[St.cir], n = cir.wires.length, ng = cir.gates.length;
    const gap = 46, y0 = 34, HH = y0 + (n - 1) * gap + 40;
    svg.setAttribute('viewBox', `0 0 ${W} ${HH}`);
    const xL = 92, xR = cir.meas ? 470 : 520, step = (xR - xL) / (ng + 1);
    const gx = j => xL + (j + 1) * step, Y = w => y0 + w * gap;
    const segA = j => (j === 0 ? xL : gx(j - 1)), segB = j => (j === ng ? xR : gx(j));
    const out = outcome(cir, St.fault), S = out.snaps;
    // block bands
    cir.blocks.forEach((B, i) => {
      if (cir.blocks.length < 2) return;
      el('rect', { x: 6, y: Y(B[0]) - 18, width: W - 12, height: Y(B[B.length - 1]) - Y(B[0]) + 36, rx: 6, fill: i ? '#1C1C1B' : '#191918', stroke: C.faint }, svg);
      txt(W - 14, Y(B[0]) - 6, cir.names[i], { 'font-size': 11, fill: C.dim, 'text-anchor': 'end', class: 'minor' });
    });
    cir.wires.forEach((name, w) => {
      el('line', { x1: xL, y1: Y(w), x2: xR, y2: Y(w), stroke: C.dim, 'stroke-width': 1.3 }, svg);
      txt(20, Y(w), name, { 'text-anchor': 'start', fill: cir.stab && !cir.stab.includes(w) ? C.ink : C.mute, class: 'boxed' });
      if (cir.init && cir.init[w]) txt(xL - 22, Y(w), cir.init[w], { 'font-size': 12, fill: C.dim, class: 'minor' });
      if (cir.meas && cir.meas[w] !== undefined) {
        el('rect', { x: xR, y: Y(w) - 14, width: 46, height: 28, rx: 4, fill: '#1A1A19', stroke: out.meas[w] ? C.acc : C.mute, 'stroke-width': out.meas[w] ? 2 : 1.3 }, svg);
        txt(xR + 23, Y(w) + 1, `M${cir.meas[w]}`, { 'font-size': 13, fill: out.meas[w] ? C.acc : C.ink, class: 'boxed' });
      }
    });
    // spread of the fault
    for (let j = 0; j <= ng; j++) {
      cir.wires.forEach((_, w) => {
        const px = S[j].x[w], pz = S[j].z[w];
        if (!px && !pz) return;
        const a = St.fault && St.fault.slot === j && St.fault.w === w ? (segA(j) + segB(j)) / 2 : segA(j);
        el('line', { x1: a, y1: Y(w), x2: segB(j), y2: Y(w), stroke: C.acc, 'stroke-width': 4, opacity: 0.55 }, svg);
        if (!(St.fault && St.fault.slot === j && St.fault.w === w)) txt((segA(j) + segB(j)) / 2, Y(w) - 13, px && pz ? 'Y' : px ? 'X' : 'Z', { 'font-size': 12, fill: C.acc, class: 'boxed' });
      });
    }
    // gates
    cir.gates.forEach(([c, t], j) => {
      const x = gx(j);
      el('line', { x1: x, y1: Y(c), x2: x, y2: Y(t) + (t > c ? 11 : -11), stroke: C.ink, 'stroke-width': 1.6 }, svg);
      el('circle', { cx: x, cy: Y(c), r: 5, fill: C.ink }, svg);
      el('circle', { cx: x, cy: Y(t), r: 11, fill: '#141414', stroke: C.ink, 'stroke-width': 1.6 }, svg);
      el('line', { x1: x - 11, y1: Y(t), x2: x + 11, y2: Y(t), stroke: C.ink, 'stroke-width': 1.6 }, svg);
      el('line', { x1: x, y1: Y(t) - 11, x2: x, y2: Y(t) + 11, stroke: C.ink, 'stroke-width': 1.6 }, svg);
    });
    // fault marker
    if (St.fault) {
      const { w, slot, t } = St.fault, x = (segA(slot) + segB(slot)) / 2;
      el('rect', { x: x - 12, y: Y(w) - 12, width: 24, height: 24, rx: 4, fill: C.acc }, svg);
      txt(x, Y(w) + 1, t, { fill: '#101010', 'font-weight': 700, class: 'boxed' });
    }
    // click targets, drawn last so they sit on top
    cir.wires.forEach((_, w) => {
      for (let j = 0; j <= ng; j++) {
        const r = el('rect', { x: segA(j) + 4, y: Y(w) - 18, width: Math.max(8, segB(j) - segA(j) - 8), height: 36, fill: 'transparent', style: 'cursor:pointer' }, svg);
        r.addEventListener('click', () => {
          St.fault = St.fault && St.fault.w === w && St.fault.slot === j && St.fault.t === St.t ? null : { w, slot: j, t: St.t };
          render(); say(explain());
        });
      }
    });
    txt(W / 2, HH - 12, 'click a wire between gates to place the fault', { 'font-size': 12, fill: C.dim, class: 'minor' });
  }

  function explain() {
    const cir = CIRCUITS[St.cir];
    if (!St.fault) return 'Click a wire, between two gates, to put a fault there. The green trail shows where it spreads.';
    const o = outcome(cir, St.fault), mx = Math.max(...o.per), wname = cir.wires[St.fault.w];
    if (St.cir === 'transversal') return `A ${St.fault.t} fault on ${wname} leaves ${o.per[0]} error${o.per[0] === 1 ? '' : 's'} in block A and ${o.per[1]} in block B. Each gate touches one qubit of each block, so a fault can reach the other block but never a second qubit of its own.`;
    if (St.cir === 'inside') return mx > 1
      ? `<b>One fault, ${mx} errors in one block.</b> The CNOTs pass the error along the block. A distance-3 code corrects one error per block, so this gadget is not fault-tolerant.`
      : `This fault stays at ${mx} error${mx === 1 ? '' : 's'}. Try an X early on q₁, or a Z late on q₄.`;
    const flagged = St.cir === 'flag' && o.meas[5];
    const base = mx >= 2
      ? `<b>Hook error.</b> One fault on the helper left ${mx} errors on the data, counted after multiplying by the check itself. In a distance-3 code, two errors can be corrected the wrong way.`
      : `This fault leaves ${mx} error${mx === 1 ? '' : 's'} on the data, which a distance-3 code can correct.`;
    const syn = o.meas[4] ? ' The check outcome is flipped.' : '';
    if (St.cir === 'flag') return base + syn + (flagged ? ' <b>The flag fired</b>, so the decoder knows this round may contain a hook error and can treat it specially.' : ' The flag stayed quiet.');
    return base + syn;
  }

  function tryAll() {
    const cir = CIRCUITS[St.cir], F = allFaults(cir);
    let bad = 0, worst = null, wv = -1, badFlag = 0;
    for (const f of F) {
      const o = outcome(cir, f), m = Math.max(...o.per);
      if (m >= 2) { bad++; if (St.cir === 'flag' && o.meas[5]) badFlag++; }
      const key = m * 2 + (St.cir === 'flag' && !o.meas[5] ? 1 : 0);
      if (key > wv) { wv = key; worst = f; }
    }
    St.fault = worst; render();
    const n = F.length;
    if (St.cir === 'transversal') return say(`All ${n} single faults checked: none leaves more than one error in any block. That is what makes a transversal gate fault-tolerant. The circuit shows one fault that reaches both blocks.`);
    if (St.cir === 'inside') return say(`${bad} of ${n} single faults leave two or more errors in the block. The worst is shown.`);
    if (St.cir === 'check') return say(`${bad} of ${n} single faults leave two errors on the data, all of them X or Y faults on the helper between the second and third gates. The worst is shown: that is the hook error.`);
    return say(`${bad} of ${n} single faults leave two errors on the data, and the flag fires for ${badFlag === bad ? 'every one of them' : `${badFlag} of them`}. No single fault leaves a hook error unannounced, which is what one extra qubit buys.`);
  }

  function render() {
    const cir = CIRCUITS[St.cir];
    ui.querySelectorAll('[data-cir] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === St.cir));
    ui.querySelectorAll('[data-ft] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === St.t));
    $('[data-name]').textContent = cir.label;
    const o = outcome(cir, St.fault);
    $('[data-ne]').textContent = cir.blocks.length > 1 ? o.per.join(' + ') : o.per[0];
    $('[data-ne2]').textContent = cir.blocks.length > 1 ? 'block A + block B' : cir.stab ? 'on the data, up to the check' : 'in the block';
    const ms = Object.keys(cir.meas || {});
    $('[data-nm]').textContent = ms.length ? ms.map(w => (o.meas[w] ? 'flip' : 'ok')).join(' · ') : '–';
    $('[data-nm2]').textContent = ms.length ? ms.map(w => (Number(w) === 4 ? 'check outcome' : 'flag')).join(' · ') : 'no measurement here';
    $('[data-note]').innerHTML = {
      transversal: 'Two blocks of three qubits, with a CNOT from each qubit of block A to the matching qubit of block B.',
      inside: 'CNOTs between qubits of the same block, as in an encoding circuit.',
      check: 'Measuring the check XXXX on four data qubits with one helper s, prepared in |+⟩ and read in the X basis.',
      flag: 'The same check with a flag qubit f. Two extra CNOTs from s to f bracket the middle of the circuit.',
    }[St.cir];
    draw();
  }

  ui.querySelectorAll('[data-cir] button').forEach(b => b.addEventListener('click', () => { St.cir = b.dataset.v; St.fault = null; render(); say(explain()); }));
  ui.querySelectorAll('[data-ft] button').forEach(b => b.addEventListener('click', () => { St.t = b.dataset.v; if (St.fault) St.fault = { ...St.fault, t: St.t }; render(); say(explain()); }));
  $('[data-all]').addEventListener('click', tryAll);
  $('[data-clear]').addEventListener('click', () => { St.fault = null; render(); say(explain()); });
  if (St.cir === 'check') St.fault = { w: 4, slot: 2, t: 'X' };
  render(); say(St.fault ? explain() : 'Click a wire, between two gates, to put a fault there. The green trail shows where it spreads.');
}

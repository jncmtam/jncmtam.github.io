// Lattice surgery on two distance-3 surface-code patches, simulated exactly as a 21-qubit stabilizer state.
// Physical layout: 3 columns (x) by 7 rows (y); patch A is rows 0-2, the seam row 3, patch B rows 4-6.
// The picture is drawn turned on its side, so A sits on the left, the seam in the middle and B on the right.
// Merging measures the checks of one 3 x 7 patch: the four new Z checks multiply to Zbar_A Zbar_B.
import { el, NS } from './sphere.js';
import { mul } from './tableau.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const FILL = { X: '#5C5C56', Z: '#30302D' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const NQ = 21, WD = 3;
const qi = (x, y) => y * WD + x;

// rotated surface code on a WD x hd rectangle starting at row y0; X type where px + py is even (global rows)
export function rect(hd, y0) {
  const out = [];
  for (let py = -1; py < hd; py++) for (let px = -1; px < WD; px++) {
    const t = (px + py + y0) % 2 === 0 ? 'X' : 'Z', qs = [];
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const x = px + dx, y = py + dy; if (x >= 0 && x < WD && y >= 0 && y < hd) qs.push(qi(x, y + y0)); }
    const edgeTB = py === -1 || py === hd - 1, edgeLR = px === -1 || px === WD - 1;
    if (qs.length === 4 || (qs.length === 2 && ((edgeTB && t === 'X') || (edgeLR && t === 'Z'))))
      out.push({ t, qs, px, py: py + y0, side: qs.length === 4 ? null : py === -1 ? 'top' : py === hd - 1 ? 'bottom' : px === -1 ? 'left' : 'right' });
  }
  return out;
}
export const A = rect(3, 0), B = rect(3, 4), M = rect(7, 0);
const key = c => `${c.t}:${c.qs.slice().sort((a, b) => a - b).join(',')}`;
const OLD = new Set([...A, ...B].map(key));
export const NEWZ = M.filter(c => c.t === 'Z' && !OLD.has(key(c)));
export const SEAM = [0, 1, 2].map(x => qi(x, 3));

export const pauli = (t, qs, r = 0) => { const x = new Uint8Array(NQ), z = new Uint8Array(NQ); qs.forEach(q => { if (t !== 'Z') x[q] = 1; if (t !== 'X') z[q] = 1; }); return { x, z, r }; };
export const L = {
  ZA: pauli('Z', [0, 1, 2].map(x => qi(x, 2))), ZB: pauli('Z', [0, 1, 2].map(x => qi(x, 4))),
  XA: pauli('X', [0, 1, 2].map(y => qi(0, y))), XB: pauli('X', [4, 5, 6].map(y => qi(0, y))),
};
L.ZZ = mul(L.ZA, L.ZB); L.XX = mul(L.XA, L.XB);
const anti = (a, b) => { let s = 0; for (let i = 0; i < NQ; i++) s ^= (a.x[i] & b.z[i]) ^ (a.z[i] & b.x[i]); return s; };

export function sign(gens, P) {
  if (gens.some(g => anti(g, P))) return null;
  const rows = gens.map((g, i) => ({ v: [...g.x, ...g.z], c: [i] }));
  const piv = [];
  for (let col = 0; col < 2 * NQ; col++) {
    const r = rows.findIndex((w, k) => !w.used && w.v[col]);
    if (r < 0) continue;
    rows[r].used = true; piv.push([col, r]);
    rows.forEach((w, k) => { if (k !== r && w.v[col]) { w.v = w.v.map((b, j) => b ^ rows[r].v[j]); const s = new Set(w.c); rows[r].c.forEach(i => (s.has(i) ? s.delete(i) : s.add(i))); w.c = [...s]; } });
  }
  let t = [...P.x, ...P.z], use = new Set();
  for (const [col, r] of piv) if (t[col]) { t = t.map((b, j) => b ^ rows[r].v[j]); rows[r].c.forEach(i => (use.has(i) ? use.delete(i) : use.add(i))); }
  let acc = pauli('I', []);
  for (const i of use) acc = mul(acc, gens[i]);
  return acc.r;
}
export function measure(gens, P, rnd = Math.random) {
  const an = gens.map((g, i) => (anti(g, P) ? i : -1)).filter(i => i >= 0);
  if (!an.length) return sign(gens, P);
  const p = an[0];
  for (const i of an.slice(1)) gens[i] = mul(gens[i], gens[p]);
  const out = rnd() < 0.5 ? 0 : 1;
  gens[p] = { x: P.x.slice(), z: P.z.slice(), r: out };
  return out;
}
// generators of the two patches in the chosen logical states, with the seam in |+>
export function start(sa, sb) {
  const g = [];
  [[A, sa, L.ZA, L.XA], [B, sb, L.ZB, L.XB]].forEach(([cs, s, Z, X]) => {
    cs.forEach(c => g.push(pauli(c.t, c.qs)));
    g.push(s === '+' ? { ...X, r: 0 } : { ...Z, r: s === '1' ? 1 : 0 });
  });
  SEAM.forEach(q => g.push(pauli('X', [q])));
  return g;
}
export function merge(gens, rnd) { return M.map(c => measure(gens, pauli(c.t, c.qs), rnd)); }
export function split(gens, rnd) {
  const s = SEAM.map(q => measure(gens, pauli('X', [q]), rnd));
  const ca = A.map(c => measure(gens, pauli(c.t, c.qs), rnd)), cb = B.map(c => measure(gens, pauli(c.t, c.qs), rnd));
  return { s, ca, cb };
}

export default function mount(root) {
  const St = { sa: '+', sb: '+', phase: 'apart', gens: null, mo: null, so: null, tally: null };
  const reset = () => { St.gens = start(St.sa, St.sb); St.phase = 'apart'; St.mo = null; St.so = null; };
  reset();
  const opts = [['0', '|<span style="text-decoration:overline">0</span>⟩'], ['1', '|<span style="text-decoration:overline">1</span>⟩'], ['+', '|<span style="text-decoration:overline">+</span>⟩']];
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Merging two patches</span><span>21 qubits, simulated exactly</span></div>
    <div class="wg-body">
      <div class="wg-stage"><div data-svg></div></div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Patch A starts in</span>
          <div class="wg-seg" role="group" aria-label="State of patch A" data-pa>${opts.map(([v, l]) => `<button type="button" data-v="${v}">${l}</button>`).join('')}</div></div>
        <div class="wg-ctrl"><span class="wg-lab">Patch B starts in</span>
          <div class="wg-seg" role="group" aria-label="State of patch B" data-pb>${opts.map(([v, l]) => `<button type="button" data-v="${v}">${l}</button>`).join('')}</div></div>
        <div class="wg-row">
          <button type="button" class="wg-btn primary" data-merge>Merge</button>
          <button type="button" class="wg-btn" data-split>Split</button>
          <button type="button" class="wg-btn" data-many>Merge 1,000 times</button>
        </div>
        <div class="wg-read" style="grid-template-columns:1fr 1fr">
          <div class="wg-det"><h4>Z̄<sub>A</sub>Z̄<sub>B</sub></h4><div class="p" data-zz></div></div>
          <div class="wg-det"><h4>X̄<sub>A</sub>X̄<sub>B</sub></h4><div class="p" data-xx></div></div>
          <div class="wg-det"><h4>Z̄<sub>A</sub></h4><div class="p" data-za></div></div>
          <div class="wg-det"><h4>Z̄<sub>B</sub></h4><div class="p" data-zb></div></div>
        </div>
        <p class="wg-note" data-note></p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };
  const W = 560, HH = 270, S = 64, X0 = (W - 6 * S) / 2, Y0 = 70;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${HH}`); svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Two surface-code patches side by side with a row of seam qubits between them');
  $('[data-svg]').appendChild(svg);
  const mono = { 'font-family': 'JetBrains Mono, ui-monospace, monospace' };
  const txt = (x, y, s, a = {}) => { const t = el('text', { x, y, fill: C.mute, 'font-size': 13, 'text-anchor': 'middle', 'dominant-baseline': 'middle', ...mono, ...a }, svg); t.textContent = s; return t; };
  // physical (x, y) is drawn at column y, row x
  const P = q => [X0 + Math.floor(q / WD) * S, Y0 + (q % WD) * S];
  const OUT = { top: [-1, 0], bottom: [1, 0], left: [0, -1], right: [0, 1] };

  function plaq(c, fill, stroke, sw, label) {
    const pts = c.qs.map(P);
    if (c.qs.length === 4) {
      const [a, b, cc, d] = pts;
      el('path', { d: `M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${d[0]} ${d[1]}L${cc[0]} ${cc[1]}Z`, fill, stroke, 'stroke-width': sw }, svg);
    } else {
      const [a, b] = pts, dx = b[0] - a[0], dy = b[1] - a[1], n = OUT[c.side];
      const sweep = dy * n[0] - dx * n[1] > 0 ? 1 : 0;
      el('path', { d: `M${a[0]} ${a[1]}A${S / 2} ${S / 2} 0 0 ${sweep} ${b[0]} ${b[1]}Z`, fill, stroke, 'stroke-width': sw }, svg);
    }
    if (label) {
      let cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
      if (c.qs.length === 2) { const n = OUT[c.side]; cx += n[0] * S * 0.22; cy += n[1] * S * 0.22; }
      txt(cx, cy + 1, label, { fill: fill === C.acc ? '#101010' : C.ink, 'font-weight': 700, class: 'boxed' });
    }
  }

  function draw() {
    svg.replaceChildren();
    const merged = St.phase === 'merged';
    const cs = merged ? M : [...A, ...B];
    const newSet = new Set(NEWZ.map(key));
    cs.forEach((c, i) => {
      const isNew = merged && newSet.has(key(c));
      if (isNew) { const v = St.mo[i]; plaq(c, v ? C.acc : FILL.Z, C.acc, 2.2, v ? '−' : '+'); }
      else plaq(c, FILL[c.t], C.rule, 1, '');
    });
    if (St.phase === 'split') {
      [...A, ...B].forEach((c, i) => { const v = i < A.length ? St.so.ca[i] : St.so.cb[i - A.length]; if (v) plaq(c, C.acc, C.acc, 2, '−'); });
    }
    // patch labels
    txt(X0 + S, 24, 'patch A', { fill: C.ink });
    txt(X0 + 5 * S, 24, 'patch B', { fill: C.ink });
    txt(X0 + 3 * S, 24, 'seam', { fill: C.dim, 'font-size': 12, class: 'minor' });
    // qubits
    for (let q = 0; q < NQ; q++) {
      const [x, y] = P(q), seam = SEAM.includes(q);
      el('circle', { cx: x, cy: y, r: 11, fill: '#151515', stroke: seam ? C.acc : C.mute, 'stroke-width': seam ? 1.8 : 1.4, 'stroke-dasharray': seam && St.phase === 'apart' ? '3 3' : 'none' }, svg);
      if (seam) {
        const lab = St.phase === 'apart' ? '+' : St.phase === 'split' ? (St.so.s[SEAM.indexOf(q)] ? '−' : '+') : '';
        if (lab) txt(x, y + 1, lab, { fill: C.acc, 'font-size': 13, class: 'boxed' });
      }
    }
    const foot = St.phase === 'merged'
      ? `new Z checks: ${NEWZ.map(c => (St.mo[M.findIndex(m => key(m) === key(c))] ? '−1' : '+1')).join(' × ')} = ${mergeOut() ? '−1' : '+1'}`
      : St.phase === 'split' ? 'seam qubits measured in the X basis' : 'seam qubits prepared in |+⟩';
    txt(W / 2, HH - 18, foot, { 'font-size': 13, fill: St.phase === 'merged' ? C.acc : C.dim });
  }
  const mergeOut = () => NEWZ.reduce((s, c) => s ^ St.mo[M.findIndex(m => key(m) === key(c))], 0);
  const show = s => (s === null ? 'random' : s ? '−1' : '+1');
  const val = P => show(sign(St.gens, P));
  // X̄AX̄B runs through the seam while merged; after the split its sign is corrected by the seam outcome on its path
  const valXX = () => {
    if (St.phase === 'merged') return show(sign(St.gens, mul(L.XX, pauli('X', [SEAM[0]]))));
    const s = sign(St.gens, L.XX);
    return show(St.phase === 'split' && s !== null ? s ^ St.so.s[0] : s);
  };

  function render() {
    ui.querySelectorAll('[data-pa] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === St.sa));
    ui.querySelectorAll('[data-pb] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === St.sb));
    $('[data-zz]').textContent = val(L.ZZ); $('[data-xx]').textContent = valXX();
    $('[data-za]').textContent = val(L.ZA); $('[data-zb]').textContent = val(L.ZB);
    $('[data-merge]').disabled = St.phase === 'merged'; $('[data-split]').disabled = St.phase !== 'merged';
    [$('[data-merge]'), $('[data-split]')].forEach(b => { b.style.opacity = b.disabled ? 0.4 : 1; });
    $('[data-note]').innerHTML = St.tally
      ? `Merged ${St.tally.n.toLocaleString('en-US')} times from these inputs: Z̄<sub>A</sub>Z̄<sub>B</sub> came out +1 ${St.tally.p.toLocaleString('en-US')} times and −1 ${(St.tally.n - St.tally.p).toLocaleString('en-US')} times.`
      : 'Values shown are for the encoded qubits: +1 or −1 when the state fixes them, random when a measurement of them would be a coin toss. After a split, X̄<sub>A</sub>X̄<sub>B</sub> includes the correction from the seam.';
    draw();
  }

  ui.querySelectorAll('[data-pa] button').forEach(b => b.addEventListener('click', () => { St.sa = b.dataset.v; St.tally = null; reset(); render(); say(intro()); }));
  ui.querySelectorAll('[data-pb] button').forEach(b => b.addEventListener('click', () => { St.sb = b.dataset.v; St.tally = null; reset(); render(); say(intro()); }));
  const intro = () => `Two separate patches${St.sa === '+' && St.sb === '+' ? ', both in |+̄⟩, so Z̄<sub>A</sub>Z̄<sub>B</sub> is random and X̄<sub>A</sub>X̄<sub>B</sub> is +1' : ''}. The seam qubits wait in |+⟩. Press <i>Merge</i>.`;
  $('[data-merge]').addEventListener('click', () => {
    if (St.phase === 'merged' || St.phase === 'split') reset();
    St.mo = merge(St.gens); St.phase = 'merged'; render();
    const m = mergeOut();
    say(`Merged. The checks of one long patch were measured. The four new Z checks across the seam gave random-looking values, but their product is Z̄<sub>A</sub>Z̄<sub>B</sub>, here <b>${m ? '−1' : '+1'}</b>. Nothing else about the two logical qubits was learned: X̄<sub>A</sub>X̄<sub>B</sub>, which now runs through the seam, keeps its value.${St.sa === '+' && St.sb === '+' ? ' Starting from |+̄+̄⟩, the patches now hold an entangled pair.' : ''}`);
  });
  $('[data-split]').addEventListener('click', () => {
    St.so = split(St.gens); St.phase = 'split'; render();
    const lit = St.so.ca.concat(St.so.cb).filter(Boolean).length;
    say(`Split. Measuring the seam qubits in the X basis cut the long patch in two again. Z̄<sub>A</sub>Z̄<sub>B</sub> keeps the value the merge found.${lit ? ` ${lit} check${lit === 1 ? ' beside the seam now reads' : 's beside the seam now read'} −1, fixed by the seam outcomes: the controller records them in its Pauli frame.` : ''} The seam outcome on the path of X̄<sub>A</sub>X̄<sub>B</sub> was ${St.so.s[0] ? '−1, so its sign is flipped in the frame' : '+1, so its sign stands'}; the panel shows the corrected value.`);
  });
  $('[data-many]').addEventListener('click', () => {
    let p = 0; const n = 1000;
    for (let i = 0; i < n; i++) { const g = start(St.sa, St.sb), mo = merge(g); const m = NEWZ.reduce((s, c) => s ^ mo[M.findIndex(x => key(x) === key(c))], 0); if (!m) p++; }
    St.tally = { n, p }; reset(); render();
    say(St.sa === '+' || St.sb === '+'
      ? 'With a |+̄⟩ input, Z̄<sub>A</sub>Z̄<sub>B</sub> has no fixed value, so the merge outcome is a fair coin. Each run still leaves the two patches in a definite joint state.'
      : `With Z̄ eigenstates as inputs, the merge outcome is the same every time: the product of the four new checks always equals Z̄<sub>A</sub>Z̄<sub>B</sub>, ${St.sa === St.sb ? '+1' : '−1'} here.`);
  });
  render(); say(intro());
}

// Three qubits tracked two ways: by their stabilizer generators (Pauli strings with signs, updated by the
// rules of Aaronson and Gottesman) and by their eight amplitudes. Clifford gates keep the generators Pauli
// strings; a T gate on a qubit that some generator touches with X or Y turns that generator into a sum of
// two strings, and the stabilizer description stops. Qubit 1 is the leftmost letter and the leftmost bit.
import { el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const N = 3, D = 1 << N, r2 = Math.SQRT1_2;

// ---------- stabilizer rows: {x:[], z:[], r:0|1} ----------
const gfun = (x1, z1, x2, z2) => (!x1 && !z1 ? 0 : x1 && z1 ? z2 - x2 : x1 ? z2 * (2 * x2 - 1) : x2 * (1 - 2 * z2));
export function mul(a, b) {
  let e = 2 * a.r + 2 * b.r;
  for (let j = 0; j < a.x.length; j++) e += gfun(b.x[j], b.z[j], a.x[j], a.z[j]);
  return { x: a.x.map((v, j) => v ^ b.x[j]), z: a.z.map((v, j) => v ^ b.z[j]), r: ((e % 4) + 4) % 4 === 2 ? 1 : 0 };
}
export const G = {
  H: (g, q) => { g.r ^= g.x[q] & g.z[q]; [g.x[q], g.z[q]] = [g.z[q], g.x[q]]; },
  S: (g, q) => { g.r ^= g.x[q] & g.z[q]; g.z[q] ^= g.x[q]; },
  X: (g, q) => { g.r ^= g.z[q]; },
  Z: (g, q) => { g.r ^= g.x[q]; },
  CX: (g, c, t) => { g.r ^= g.x[c] & g.z[t] & (g.x[t] ^ g.z[c] ^ 1); g.x[t] ^= g.x[c]; g.z[c] ^= g.z[t]; },
};
export const pstr = g => (g.r ? '−' : '+') + g.x.map((v, j) => (v && g.z[j] ? 'Y' : v ? 'X' : g.z[j] ? 'Z' : 'I')).join('');
export const fresh = () => Array.from({ length: N }, (_, i) => ({ x: Array(N).fill(0), z: Array.from({ length: N }, (_, j) => (j === i ? 1 : 0)), r: 0 }));

// ---------- state vector: [re, im] pairs; qubit q (0-based) is bit N-1-q ----------
const bit = q => 1 << (N - 1 - q);
export const SV = {
  H: (v, q) => { const b = bit(q); for (let i = 0; i < D; i++) if (!(i & b)) { const a = v[i], c = v[i | b]; v[i] = [r2 * (a[0] + c[0]), r2 * (a[1] + c[1])]; v[i | b] = [r2 * (a[0] - c[0]), r2 * (a[1] - c[1])]; } },
  ph: (v, q, c, s) => { const b = bit(q); for (let i = 0; i < D; i++) if (i & b) { const [re, im] = v[i]; v[i] = [re * c - im * s, re * s + im * c]; } },
  X: (v, q) => { const b = bit(q); for (let i = 0; i < D; i++) if (!(i & b)) [v[i], v[i | b]] = [v[i | b], v[i]]; },
  CX: (v, c, t) => { const bc = bit(c), bt = bit(t); for (let i = 0; i < D; i++) if (i & bc && !(i & bt)) [v[i], v[i | bt]] = [v[i | bt], v[i]]; },
};

export default function mount(root) {
  const St = { q: 0, stab: fresh(), v: null, ok: true, hist: [], broke: null, last: '' };
  const reset = () => { St.stab = fresh(); St.v = Array.from({ length: D }, (_, i) => (i ? [0, 0] : [1, 0])); St.ok = true; St.hist = []; St.broke = null; };
  reset();
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Tracking Pauli strings</span><span>three qubits</span></div>
    <div class="wg-body">
      <div class="wg-stage">
        <div data-svg></div>
        <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:14px;padding:6px 8px 10px">
          <div class="wg-det"><h4>Stabilizer generators</h4><div class="wg-state" data-stab style="white-space:normal;font-size:17px;line-height:1.7"></div></div>
          <div class="wg-det"><h4>State vector</h4><div class="wg-state" data-sv style="white-space:normal;font-size:14px;line-height:1.6"></div></div>
        </div>
      </div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Act on qubit</span>
          <div class="wg-seg" role="group" aria-label="Qubit" data-qs>${[0, 1, 2].map(q => `<button type="button" data-v="${q}">${q + 1}</button>`).join('')}</div></div>
        <div class="wg-ctrl"><span class="wg-lab">Gate</span>
          <div class="wg-row" data-gates>
            <button type="button" class="wg-btn" data-g="H">H</button><button type="button" class="wg-btn" data-g="S">S</button>
            <button type="button" class="wg-btn" data-g="X">X</button><button type="button" class="wg-btn" data-g="Z">Z</button>
            <button type="button" class="wg-btn" data-g="T">T</button><button type="button" class="wg-btn" data-g="M">Measure Z</button>
          </div></div>
        <div class="wg-ctrl"><span class="wg-lab">CNOT from this qubit to</span>
          <div class="wg-row" data-cx>${[0, 1, 2].map(q => `<button type="button" class="wg-btn" data-t="${q}">qubit ${q + 1}</button>`).join('')}</div></div>
        <div class="wg-row">
          <button type="button" class="wg-btn" data-pre="bell">Make a Bell pair</button>
          <button type="button" class="wg-btn" data-pre="ghz">Make GHZ</button>
          <button type="button" class="wg-btn" data-reset>Reset</button>
        </div>
        <p class="wg-note" data-note></p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };
  const W = 560, HH = 150;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${HH}`); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'The circuit applied so far');
  $('[data-svg]').appendChild(svg);
  const mono = { 'font-family': 'JetBrains Mono, ui-monospace, monospace' };

  function drawCircuit() {
    svg.replaceChildren();
    const ys = [32, 75, 118], x0 = 54, step = 40, H = St.hist.slice(-12);
    ys.forEach((y, q) => {
      el('line', { x1: x0 - 8, y1: y, x2: W - 14, y2: y, stroke: C.dim, 'stroke-width': 1.3 }, svg);
      const t = el('text', { x: 14, y: y + 1, fill: C.mute, 'font-size': 14, 'dominant-baseline': 'middle', ...mono }, svg); t.textContent = `q${q + 1}`;
    });
    H.forEach((g, i) => {
      const x = x0 + 14 + i * step, bad = g.bad;
      if (g.g === 'CX') {
        el('line', { x1: x, y1: ys[g.c], x2: x, y2: ys[g.t] + (g.t > g.c ? 11 : -11), stroke: C.ink, 'stroke-width': 1.6 }, svg);
        el('circle', { cx: x, cy: ys[g.c], r: 5, fill: C.ink }, svg);
        el('circle', { cx: x, cy: ys[g.t], r: 11, fill: 'none', stroke: C.ink, 'stroke-width': 1.6 }, svg);
        el('line', { x1: x - 11, y1: ys[g.t], x2: x + 11, y2: ys[g.t], stroke: C.ink, 'stroke-width': 1.6 }, svg);
      } else {
        el('rect', { x: x - 14, y: ys[g.q] - 14, width: 28, height: 28, rx: 4, fill: '#1A1A19', stroke: bad ? C.acc : g.g === 'M' ? C.mute : C.ink, 'stroke-width': bad ? 2.2 : 1.4 }, svg);
        const t = el('text', { x, y: ys[g.q] + 1, fill: bad ? C.acc : C.ink, 'font-size': 14, 'text-anchor': 'middle', 'dominant-baseline': 'middle', class: 'boxed', ...mono }, svg);
        t.textContent = g.g === 'M' ? (g.out === undefined ? 'M' : g.out ? '1' : '0') : g.g;
      }
    });
    if (!H.length) { const t = el('text', { x: W / 2, y: HH / 2, fill: C.dim, 'font-size': 13, 'text-anchor': 'middle', 'dominant-baseline': 'middle', class: 'minor', ...mono }, svg); t.textContent = 'all qubits start in |0⟩'; t.setAttribute('y', 52); }
  }
  const fmtC = ([re, im]) => {
    const f = x => { const a = Math.abs(x); return Math.abs(a - r2) < 1e-6 ? '1/√2' : Math.abs(a - 0.5) < 1e-6 ? '1/2' : Math.abs(a - 1) < 1e-6 ? '1' : Math.abs(a - 0.5 * r2) < 1e-6 ? '1/(2√2)' : a.toFixed(3); };
    if (Math.abs(im) < 1e-9) return (re < 0 ? '−' : '+') + f(re);
    if (Math.abs(re) < 1e-9) return (im < 0 ? '−' : '+') + (Math.abs(Math.abs(im) - 1) < 1e-9 ? '' : f(im)) + 'i';
    return `+(${re.toFixed(3)}${im < 0 ? '−' : '+'}${Math.abs(im).toFixed(3)}i)`;
  };
  function render() {
    ui.querySelectorAll('[data-qs] button').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.v) === St.q));
    ui.querySelectorAll('[data-cx] button').forEach(b => { b.disabled = Number(b.dataset.t) === St.q; b.style.opacity = b.disabled ? 0.35 : 1; });
    $('[data-stab]').innerHTML = St.ok
      ? St.stab.map(g => `<div>${pstr(g)}</div>`).join('')
      : `<div style="color:var(--wg-dim);text-decoration:line-through">${St.stab.map(pstr).join('<br>')}</div><small>${St.broke}</small>`;
    const terms = [];
    St.v.forEach((a, i) => { if (a[0] * a[0] + a[1] * a[1] > 1e-12) terms.push(`${fmtC(a)}|${i.toString(2).padStart(N, '0')}⟩`); });
    let s = terms.join(' ').replace(/^\+/, '');
    $('[data-sv]').innerHTML = s;
    $('[data-note]').innerHTML = St.ok
      ? `Three signed Pauli strings, 3 × 7 bits in all, fix the state completely. The eight amplitudes on the right are the same state written out.`
      : `The stabilizer description has stopped. The state vector still works, but it doubles with each qubit added.`;
    drawCircuit();
  }

  function apply(g, a, b) {
    if (St.hist.length && St.hist.length >= 60) St.hist.shift();
    if (g === 'CX') {
      if (St.ok) St.stab.forEach(s => G.CX(s, a, b));
      SV.CX(St.v, a, b); St.hist.push({ g, c: a, t: b });
      return `CNOT from qubit ${a + 1} to ${b + 1}: an X on qubit ${a + 1} now also carries an X onto qubit ${b + 1}, and a Z on qubit ${b + 1} carries a Z back onto qubit ${a + 1}.`;
    }
    const q = a;
    if (g === 'T') {
      SV.ph(St.v, q, r2, r2);
      const hit = St.stab.map(s => s.x[q]).some(Boolean);
      St.hist.push({ g, q, bad: St.ok && hit });
      if (!St.ok) return 'T applied to the state vector.';
      if (!hit) return `T on qubit ${q + 1} only changed a global phase: no generator has an X or Y on that qubit, so the qubit is in a Z eigenstate, and T is diagonal.`;
      const row = St.stab.find(s => s.x[q]);
      St.ok = false;
      St.broke = `T turned the ${row.z[q] ? 'Y' : 'X'} on qubit ${q + 1} of ${pstr(row)} into a sum of two Pauli strings with weights 1/√2.`;
      return `<b>The description breaks.</b> T X T† = (X + Y)/√2, which is not a Pauli string. ${St.broke} From here on, tracking the state means tracking sums of strings, and their number can double with each T gate.`;
    }
    if (g === 'M') {
      // random if some generator anticommutes with Z_q
      const p = St.ok ? St.stab.findIndex(s => s.x[q]) : -1;
      const b0 = bit(q);
      let p1 = 0; St.v.forEach((a2, i) => { if (i & b0) p1 += a2[0] ** 2 + a2[1] ** 2; });
      const out = Math.random() < p1 ? 1 : 0;
      const keep = Math.sqrt(out ? p1 : 1 - p1);
      St.v = St.v.map((a2, i) => (((i & b0) ? 1 : 0) === out ? [a2[0] / keep, a2[1] / keep] : [0, 0]));
      St.hist.push({ g, q, out });
      if (!St.ok) return `Measured qubit ${q + 1}: outcome ${out}, with probability ${(out ? p1 : 1 - p1).toFixed(3)}.`;
      if (p >= 0) {
        St.stab.forEach((s, i) => { if (i !== p && s.x[q]) St.stab[i] = mul(s, St.stab[p]); });
        St.stab[p] = { x: Array(N).fill(0), z: Array.from({ length: N }, (_, j) => (j === q ? 1 : 0)), r: out };
        return `Measured qubit ${q + 1}: outcome ${out}. The result was random, a coin toss, because the generator that touched qubit ${q + 1} with X or Y anticommutes with Z on it. That generator is replaced by ${out ? '−' : '+'}Z on qubit ${q + 1}.`;
      }
      // determined: find the product of generators equal to ±Z_q
      for (let m = 1; m < 1 << N; m++) {
        let acc = { x: Array(N).fill(0), z: Array(N).fill(0), r: 0 };
        for (let i = 0; i < N; i++) if ((m >> i) & 1) acc = mul(acc, St.stab[i]);
        if (acc.x.every(v => !v) && acc.z.every((v, j) => v === (j === q ? 1 : 0)))
          return `Measured qubit ${q + 1}: outcome ${out}, and it was certain in advance. Z on qubit ${q + 1} is a product of the generators, ${acc.r ? '−' : '+'}Z${q + 1}, so the generators already said the outcome would be ${acc.r ? 1 : 0}. Nothing changes.`;
      }
      return `Measured qubit ${q + 1}: outcome ${out}.`;
    }
    if (St.ok) St.stab.forEach(s => G[g](s, q));
    if (g === 'H') SV.H(St.v, q); else if (g === 'S') SV.ph(St.v, q, 0, 1); else if (g === 'X') SV.X(St.v, q); else if (g === 'Z') SV.ph(St.v, q, -1, 0);
    St.hist.push({ g, q });
    return {
      H: `H on qubit ${q + 1} swapped X and Z in that position of every generator, and turned a Y into −Y.`,
      S: `S on qubit ${q + 1} turned X into Y and Y into −X in that position, and left Z alone.`,
      X: `X on qubit ${q + 1} flipped the sign of every generator with a Z or Y there. The strings themselves are unchanged.`,
      Z: `Z on qubit ${q + 1} flipped the sign of every generator with an X or Y there.`,
    }[g];
  }

  ui.querySelectorAll('[data-qs] button').forEach(b => b.addEventListener('click', () => { St.q = Number(b.dataset.v); render(); }));
  ui.querySelectorAll('[data-gates] button').forEach(b => b.addEventListener('click', () => { const m = apply(b.dataset.g, St.q); render(); say(m); }));
  ui.querySelectorAll('[data-cx] button').forEach(b => b.addEventListener('click', () => { const t = Number(b.dataset.t); if (t === St.q) return; const m = apply('CX', St.q, t); render(); say(m); }));
  ui.querySelectorAll('[data-pre]').forEach(b => b.addEventListener('click', () => {
    reset(); apply('H', 0); apply('CX', 0, 1); if (b.dataset.pre === 'ghz') apply('CX', 1, 2);
    render();
    say(b.dataset.pre === 'ghz'
      ? 'GHZ state: +XXX, +ZZI and +IZZ. Now measure qubit 1 twice, or measure qubit 2 after qubit 1, and see which outcomes are random and which are fixed.'
      : 'Bell pair on qubits 1 and 2: +XXI and +ZZI, with qubit 3 still fixed by +IIZ. Try S on qubit 1, then H on both.');
  }));
  $('[data-reset]').addEventListener('click', () => { reset(); render(); say('Back to |000⟩, fixed by +ZII, +IZI and +IIZ.'); });
  render();
  say('All three qubits start in |0⟩, so the generators are +ZII, +IZI and +IIZ. Apply H to qubit 1, then a CNOT from qubit 1 to qubit 2, and watch the strings change.');
}

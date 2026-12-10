// The quantum Fourier transform, four ways (data-mode):
//   "qft"    a basis state |x> becomes a product of qubits that turn by x/2, x/4, ... of a full turn;
//   "period" a periodic state becomes peaks near the multiples of N/r;
//   "qpe"    phase estimation with t counting qubits: the distribution of the estimate of a phase φ;
//   "shor"   order finding for a small N: the peaks, one measurement, continued fractions and the gcd step.
// Course convention: qubit 1 is the top wire and the most significant bit; QFT|x> = Σ_y e^{2πi xy/N}|y>/√N.
import { el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const TAU = 2 * Math.PI;
const bin = (x, n) => x.toString(2).padStart(n, '0');
const f3 = x => (Math.abs(x) < 5e-4 ? '0' : x.toFixed(3));
const pct = x => `${(100 * x).toFixed(x > 0.995 && x < 1 ? 1 : 0)}%`;

export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export function order(a, N) { let x = a % N, r = 1; while (x !== 1) { x = (x * a) % N; r++; if (r > N) return 0; } return r; }
export function powmod(a, e, N) { let r = 1, b = a % N; while (e > 0) { if (e & 1) r = (r * b) % N; b = (b * b) % N; e >>= 1; } return r; }

/** Output distribution of the QFT on N points applied to the uniform superposition of x0, x0 + r, ... below N. */
export function periodProbs(N, r, x0 = 0) {
  const xs = []; for (let x = x0; x < N; x += r) xs.push(x);
  const P = [];
  for (let y = 0; y < N; y++) {
    let re = 0, im = 0;
    for (const x of xs) { const a = (TAU * ((x * y) % N)) / N; re += Math.cos(a); im += Math.sin(a); }
    P.push((re * re + im * im) / (N * xs.length));
  }
  return P;
}
/** Phase estimation with t counting qubits: P(m) for m = 0 .. 2^t - 1. */
export function qpeProbs(phi, t) {
  const T = 1 << t, P = [];
  for (let m = 0; m < T; m++) {
    const d = phi - m / T;
    let re = 0, im = 0;
    for (let k = 0; k < T; k++) { re += Math.cos(TAU * k * d); im += Math.sin(TAU * k * d); }
    P.push((re * re + im * im) / (T * T));
  }
  return P;
}
/** Order finding for a^x mod N with a Q-point register. Returns the order r and the output distribution. */
export function shorProbs(N, a, Q) {
  const r = order(a, N), P = new Array(Q).fill(0);
  const lo = Math.floor(Q / r), nHi = Q % r; // nHi offsets have lo + 1 terms, the rest lo terms
  for (let y = 0; y < Q; y++) {
    const th = (TAU * ((r * y) % Q)) / Q;
    let re = 0, im = 0, sLo = 0, sHi = 0;
    for (let j = 0; j <= lo; j++) {
      if (j === lo) sLo = re * re + im * im;
      re += Math.cos(th * j); im += Math.sin(th * j);
    }
    sHi = re * re + im * im;
    P[y] = (nHi * sHi + (r - nHi) * sLo) / (Q * Q);
  }
  return { r, P };
}
/** Continued-fraction convergents p/q of y/Q with q < maxDen. */
export function convergents(y, Q, maxDen) {
  const out = []; let [p0, q0, p1, q1] = [0, 1, 1, 0]; let a = y, b = Q;
  while (b) {
    const t = Math.floor(a / b);[a, b] = [b, a - t * b];
    const p2 = t * p1 + p0, q2 = t * q1 + q0;
    if (q2 >= maxDen) break;
    out.push([p2, q2]);[p0, q0, p1, q1] = [p1, q1, p2, q2];
  }
  return out;
}

function hist(g, P, { x0, y0, w, hgt, marks = [], hi = -1, label = '', cut = 1 }) {
  const N = P.length, bw = w / N, top = Math.max(cut, 1e-9);
  el('line', { x1: x0, y1: y0 + hgt, x2: x0 + w, y2: y0 + hgt, stroke: C.rule }, g);
  for (const m of marks) el('line', { x1: x0 + (m + 0.5) * bw, y1: y0, x2: x0 + (m + 0.5) * bw, y2: y0 + hgt, stroke: C.faint, 'stroke-width': 1, 'stroke-dasharray': '2 3' }, g);
  for (let i = 0; i < N; i++) {
    const v = Math.min(1, P[i] / top) * hgt;
    if (v < 0.4) continue;
    el('rect', { x: x0 + i * bw + (bw > 3 ? 0.6 : 0), y: y0 + hgt - v, width: Math.max(0.8, bw - (bw > 3 ? 1.2 : 0)), height: v, fill: i === hi ? C.ink : C.acc }, g);
  }
  if (label) el('text', { x: x0, y: y0 - 6, fill: C.mute, 'font-size': 12 }, g).textContent = label;
  const tick = (i, s) => { const t = el('text', { x: x0 + (i + 0.5) * bw, y: y0 + hgt + 14, fill: C.dim, 'font-size': 11, 'text-anchor': 'middle' }, g); t.textContent = s; };
  tick(0, '0'); tick(N - 1, String(N - 1));
  if (N >= 8) tick(N / 2, String(N / 2));
}
function dial(g, cx, cy, r, turns, { stroke = C.acc, width = 2, label = '' } = {}) {
  el('circle', { cx, cy, r, fill: 'none', stroke: '#5C5C57', 'stroke-width': 1 }, g);
  const a = TAU * turns;
  el('line', { x1: cx, y1: cy, x2: cx + r * Math.cos(a), y2: cy - r * Math.sin(a), stroke, 'stroke-width': width, 'stroke-linecap': 'round' }, g);
  if (label) el('text', { x: cx, y: cy + r + 14, fill: C.mute, 'font-size': 11, 'text-anchor': 'middle' }, g).textContent = label;
}

export default function mount(root) {
  const mode = root.dataset.mode || 'qft';
  const S = { n: 3, x: 5, nb: 6, r: 6, x0: 0, t: 5, phi: 0.3, N: 15, a: 7, log: [], meas: null };
  const titles = { qft: 'The QFT of a basis state', period: 'The QFT finds a period', qpe: 'Phase estimation', shor: 'Order finding and factoring' };
  const side = {
    qft: `<div class="wg-ctrl"><span class="wg-lab">Qubits</span><div class="wg-seg" data-k="n"><button type="button" data-v="3">3</button><button type="button" data-v="4">4</button><button type="button" data-v="5">5</button></div></div>
      <div class="wg-ctrl"><label>Input basis state x <output data-o="x"></output></label><input type="range" min="0" max="7" step="1" data-r="x" aria-label="Input x"></div>
      <div class="wg-det"><h4>Turn of each output qubit</h4><div class="wg-state" data-turns style="white-space:normal;font-size:14px"></div></div>`,
    period: `<div class="wg-ctrl"><span class="wg-lab">Register size N</span><div class="wg-seg" data-k="nb"><button type="button" data-v="5">32</button><button type="button" data-v="6">64</button><button type="button" data-v="7">128</button></div></div>
      <div class="wg-ctrl"><label>Period r <output data-o="r"></output></label><input type="range" min="2" max="16" step="1" data-r="r" aria-label="Period r"></div>
      <div class="wg-ctrl"><label>Offset x₀ <output data-o="x0"></output></label><input type="range" min="0" max="5" step="1" data-r="x0" aria-label="Offset"></div>
      <div class="wg-row"><button type="button" class="wg-btn primary" data-meas>Measure once</button></div>
      <div class="wg-read"><div class="wg-det"><h4>N / r</h4><div class="p" data-nr></div></div><div class="wg-det"><h4>On a peak</h4><div class="p" data-on></div><div class="cnt">nearest whole number to a multiple of N/r</div></div></div>
      <div class="wg-det"><h4>Last measurement</h4><div class="wg-state" data-cf style="white-space:normal;font-size:14px"><small>None yet</small></div></div>`,
    qpe: `<div class="wg-ctrl"><span class="wg-lab">Counting qubits t</span><div class="wg-seg" data-k="t"><button type="button" data-v="3">3</button><button type="button" data-v="4">4</button><button type="button" data-v="5">5</button><button type="button" data-v="6">6</button><button type="button" data-v="8">8</button></div></div>
      <div class="wg-ctrl"><label>Phase φ in turns <output data-o="phi"></output></label><input type="range" min="0" max="0.999" step="0.001" data-r="phi" aria-label="Phase in turns"></div>
      <div class="wg-row" data-pre><button type="button" class="wg-btn" data-p="0.25">1/4</button><button type="button" class="wg-btn" data-p="0.625">5/8</button><button type="button" class="wg-btn" data-p="0.3333333">1/3</button><button type="button" class="wg-btn" data-p="0.1">0.1</button></div>
      <div class="wg-read"><div class="wg-det"><h4>Best estimate</h4><div class="p" data-best></div><div class="cnt" data-bestc></div></div><div class="wg-det"><h4>Within one step</h4><div class="p" data-near></div><div class="cnt">either neighbour of φ</div></div></div>`,
    shor: `<div class="wg-ctrl"><span class="wg-lab">Number to factor N</span><div class="wg-seg" data-k="N"><button type="button" data-v="15">15</button><button type="button" data-v="21">21</button><button type="button" data-v="33">33</button><button type="button" data-v="35">35</button></div></div>
      <div class="wg-ctrl"><span class="wg-lab">Base a (coprime to N)</span><div class="wg-seg" data-as></div></div>
      <div class="wg-row"><button type="button" class="wg-btn primary" data-meas>Run and measure once</button><button type="button" class="wg-btn" data-clr>Clear</button></div>
      <div class="wg-det"><h4>Classical post-processing</h4><div class="wg-state" data-cf style="white-space:normal;font-size:14px"><small>No measurement yet</small></div></div>`,
  }[mode];
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · ${titles[mode]}</span><span data-hd></span></div>
    <div class="wg-body"><div class="wg-stage" style="padding:8px"></div><div class="wg-side">${side}</div></div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 480 330'); svg.setAttribute('role', 'img'); svg.style.width = '100%'; svg.style.height = 'auto';
  $('.wg-stage').appendChild(svg);
  const g = el('g', {}, svg);

  ui.querySelectorAll('[data-k]').forEach(box => box.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    S[box.dataset.k] = Number(b.dataset.v); S.meas = null; S.log = [];
    if (box.dataset.k === 'N') S.a = 2;
    render();
  })));
  ui.querySelectorAll('[data-r]').forEach(r => r.addEventListener('input', () => { S[r.dataset.r] = Number(r.value); S.meas = null; render(); }));
  ui.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { S.phi = Number(b.dataset.p); render(); }));
  if ($('[data-clr]')) $('[data-clr]').addEventListener('click', () => { S.log = []; S.meas = null; render(); say('Cleared.'); });
  if ($('[data-meas]')) $('[data-meas]').addEventListener('click', measure);

  let cache = {};
  function draw(P) {
    let r = Math.random(), y = 0;
    for (; y < P.length - 1; y++) { r -= P[y]; if (r < 0) break; }
    return y;
  }
  function measure() {
    if (mode === 'period') {
      const N = 1 << S.nb, P = periodProbs(N, S.r, S.x0), y = draw(P);
      S.meas = y;
      const cf = convergents(y, N, Math.ceil(Math.sqrt(N)) + 1);
      const last = cf.length ? cf[cf.length - 1] : [0, 1];
      $('[data-cf]').innerHTML = `y = ${y}, so y/N = ${y}/${N} = ${(y / N).toFixed(4)}<br>Convergents with small denominators: ${cf.length ? cf.map(([p, q]) => `${p}/${q}`).join(', ') : 'none'}<br>Guess for r: <b>${last[1]}</b>${last[1] === S.r ? ' (correct)' : S.r % last[1] === 0 ? ` (a divisor of r = ${S.r})` : ''}`;
      render(true);
      say(y === 0 ? 'The outcome 0 says nothing about r. Measure again.' : `Measured y = ${y}. Continued fractions turn y/N into a nearby fraction with a small denominator, a candidate for r.`);
      return;
    }
    const { r, P, Q } = shorData();
    const y = draw(P);
    S.meas = y;
    const cf = convergents(y, Q, S.N);
    const rr = cf.length ? cf[cf.length - 1][1] : 1;
    S.log.push(rr);
    const L = S.log.reduce((u, v) => (u * v) / gcd(u, v), 1);
    const ok = powmod(S.a, L, S.N) === 1;
    let msg = `y = ${y}, y/Q = ${y}/${Q} ≈ ${(y / Q).toFixed(5)}<br>Convergents with denominator below N: ${cf.map(([p, q]) => `${p}/${q}`).join(', ') || 'none'}<br>Denominator: ${rr}`;
    if (S.log.length > 1) msg += `; lcm of all denominators so far: ${L}`;
    msg += `<br>Check: ${S.a}<sup>${L}</sup> mod ${S.N} = ${powmod(S.a, L, S.N)} ${ok ? '✓' : '✗'}`;
    if (ok) {
      if (L % 2) msg += `<br>The order ${L} is odd: choose another a.`;
      else {
        const half = powmod(S.a, L / 2, S.N);
        if (half === S.N - 1) msg += `<br>${S.a}<sup>${L / 2}</sup> ≡ −1 mod ${S.N}: this a gives only trivial factors. Choose another a.`;
        else { const p = gcd(half - 1, S.N), q = gcd(half + 1, S.N); msg += `<br>${S.a}<sup>${L / 2}</sup> mod ${S.N} = ${half}<br>gcd(${half} − 1, ${S.N}) = <b>${p}</b>, gcd(${half} + 1, ${S.N}) = <b>${q}</b>`; }
      }
    }
    $('[data-cf]').innerHTML = msg;
    render(true);
    say(ok ? (L === r ? `Found the order r = ${r}.` : 'Found a multiple of the order.') : 'This denominator is not the order: the measured fraction shared a factor with r. Measure again; the lcm of the denominators soon reaches r.');
  }
  function shorData() {
    const key = `${S.N},${S.a}`;
    if (!cache[key]) { let Q = 1; while (Q < S.N * S.N) Q *= 2; cache[key] = { ...shorProbs(S.N, S.a, Q), Q }; }
    return cache[key];
  }

  function render(keep) {
    g.replaceChildren();
    svg.setAttribute('viewBox', `0 0 480 ${{ period: 322, qpe: 284, shor: 304 }[mode] || 330}`);
    ui.querySelectorAll('[data-k]').forEach(box => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.v) === S[box.dataset.k])));
    if (mode === 'qft') {
      const N = 1 << S.n; S.x = Math.min(S.x, N - 1);
      const rg = $('[data-r="x"]'); rg.max = N - 1; rg.value = S.x;
      $('[data-o="x"]').textContent = `${S.x} = ${bin(S.x, S.n)}`;
      $('[data-hd]').textContent = `${S.n} qubits · N = ${N}`;
      const R = Math.min(34, 190 / S.n / 1.4), gap = 480 / S.n;
      el('text', { x: 8, y: 16, fill: C.mute, 'font-size': 12 }, g).textContent = 'Output qubits: the phase of each one’s |1⟩, in turns';
      let lines = '';
      for (let l = 1; l <= S.n; l++) {
        const turn = (S.x / 2 ** l) % 1;
        dial(g, gap * (l - 0.5), 30 + R + 4, R, turn, { width: 2.5, label: `qubit ${l}: ${f3(turn)}` });
        lines += `qubit ${l}: x/2${l > 1 ? `<sup>${l}</sup>` : ''} = ${S.x}/${2 ** l} → ${f3(turn)} turn<br>`;
      }
      $('[data-turns]').innerHTML = lines;
      const top = 30 + 2 * R + 34;
      el('text', { x: 8, y: top, fill: C.mute, 'font-size': 12 }, g).textContent = `Amplitudes of the output: the phase of |y⟩ is x·y/N = ${S.x}·y/${N} turns`;
      const per = 8, rows = N / per, cell = 480 / per, rr = Math.min(13, (330 - top - 20) / rows / 2 - 7);
      svg.setAttribute('viewBox', `0 0 480 ${Math.ceil(top + 16 + rows * (2 * rr + 18))}`);
      for (let y = 0; y < N; y++) {
        const cx = cell * ((y % per) + 0.5), cy = top + 16 + rr + Math.floor(y / per) * (2 * rr + 18);
        dial(g, cx, cy, rr, (S.x * y) / N, { width: 2 });
        el('text', { x: cx + rr + 4, y: cy + 4, fill: C.dim, 'font-size': 10, class: 'minor' }, g).textContent = bin(y, S.n);
      }
      say(S.x === 0 ? 'x = 0: every output qubit points the same way, and the output is the uniform superposition.'
        : `Qubit ${S.n} turns by x/${N} of a full turn and depends on every bit of x; qubit 1 turns by x/2, which only sees the last bit (${S.x % 2}).`);
    } else if (mode === 'period') {
      const N = 1 << S.nb; S.x0 = Math.min(S.x0, S.r - 1);
      const r0 = $('[data-r="r"]'); r0.value = S.r; $('[data-o="r"]').textContent = S.r;
      const r1 = $('[data-r="x0"]'); r1.max = S.r - 1; r1.value = S.x0; $('[data-o="x0"]').textContent = S.x0;
      $('[data-hd]').textContent = `N = ${N} · ${Math.ceil((N - S.x0) / S.r)} terms`;
      const inp = new Array(N).fill(0); let M = 0; for (let x = S.x0; x < N; x += S.r) M++;
      for (let x = S.x0; x < N; x += S.r) inp[x] = 1 / M;
      const P = periodProbs(N, S.r, S.x0);
      const marks = []; for (let k = 0; k < S.r; k++) marks.push(Math.round((k * N) / S.r));
      hist(g, inp, { x0: 16, y0: 28, w: 448, hgt: 100, label: 'Before the QFT: x₀, x₀ + r, x₀ + 2r, …', cut: Math.max(...inp) });
      hist(g, P, { x0: 16, y0: 190, w: 448, hgt: 110, marks, hi: keep ? S.meas : -1, label: 'After the QFT: peaks near multiples of N/r (dotted)', cut: Math.max(...P) });
      $('[data-nr]').textContent = (N / S.r).toFixed(N % S.r ? 2 : 0);
      let on = 0; for (let k = 0; k < S.r; k++) on += P[Math.round((k * N) / S.r) % N];
      $('[data-on]').textContent = pct(on);
      if (!keep) { $('[data-cf]').innerHTML = '<small>None yet</small>'; say(N % S.r ? `r = ${S.r} does not divide N = ${N}, so the peaks are spread a little around each multiple of N/r. Most of the probability is still near them.` : `r = ${S.r} divides N = ${N}: the output is exactly the multiples of N/r = ${N / S.r}, each with probability 1/${S.r}. The offset only changes phases.`); }
    } else if (mode === 'qpe') {
      const T = 1 << S.t, P = qpeProbs(S.phi, S.t);
      const rg = $('[data-r="phi"]'); rg.value = S.phi; $('[data-o="phi"]').textContent = S.phi.toFixed(3);
      $('[data-hd]').textContent = `t = ${S.t} · ${T} outcomes`;
      const cx = 78, cy = 150, R = 62;
      el('circle', { cx, cy, r: R, fill: 'none', stroke: '#5C5C57' }, g);
      if (T <= 64) for (let m = 0; m < T; m++) { const a = TAU * m / T; el('line', { x1: cx + (R - 5) * Math.cos(a), y1: cy - (R - 5) * Math.sin(a), x2: cx + (R + 3) * Math.cos(a), y2: cy - (R + 3) * Math.sin(a), stroke: C.dim, 'stroke-width': 1 }, g); }
      el('line', { x1: cx, y1: cy, x2: cx + R * Math.cos(TAU * S.phi), y2: cy - R * Math.sin(TAU * S.phi), stroke: C.ink, 'stroke-width': 2.5, 'stroke-linecap': 'round' }, g);
      el('text', { x: cx, y: cy + R + 26, fill: C.mute, 'font-size': 12, 'text-anchor': 'middle' }, g).textContent = 'φ and the grid m/2ᵗ';
      let best = 0; for (let m = 1; m < T; m++) if (P[m] > P[best]) best = m;
      hist(g, P, { x0: 168, y0: 40, w: 300, hgt: 220, hi: best, label: 'Chance of each outcome m (estimate m/2ᵗ)', cut: 1 });
      const fl = Math.floor(S.phi * T) % T, near = P[fl] + P[(fl + 1) % T];
      $('[data-best]').textContent = `${best}/${T}`;
      $('[data-bestc]').textContent = `= ${(best / T).toFixed(4)}, probability ${pct(P[best])}`;
      $('[data-near]').textContent = pct(near);
      const exact = Math.abs(S.phi * T - Math.round(S.phi * T)) < 1e-6;
      say(exact ? `φ·2ᵗ = ${Math.round(S.phi * T)} is a whole number, so the estimate is exact: the outcome ${Math.round(S.phi * T)} has probability 1.` : `φ falls between grid points. The nearest one comes out with probability ${pct(P[best])}, never below 4/π² ≈ 40.5%, and one of the two neighbours with probability ${pct(near)}, never below 8/π² ≈ 81%.`);
    } else {
      const as = $('[data-as]'); as.replaceChildren();
      for (let a = 2; a < S.N - 1; a++) if (gcd(a, S.N) === 1) {
        const b = h(`<button type="button" aria-pressed="${a === S.a}">${a}</button>`);
        b.addEventListener('click', () => { S.a = a; S.log = []; S.meas = null; render(); });
        as.appendChild(b);
      }
      if (gcd(S.a, S.N) !== 1 || S.a >= S.N - 1) { S.a = [...as.children].length ? Number(as.children[0].textContent) : 2; as.children[0]?.setAttribute('aria-pressed', 'true'); }
      const { r, P, Q } = shorData();
      $('[data-hd]').textContent = `N = ${S.N} · register Q = ${Q} ≥ N²`;
      const seq = []; for (let x = 0; x < 24; x++) seq.push(powmod(S.a, x, S.N));
      el('text', { x: 8, y: 16, fill: C.mute, 'font-size': 12 }, g).textContent = `f(x) = ${S.a}^x mod ${S.N} for x = 0, 1, 2, …   (order r = ${r})`;
      const cw = 464 / 24;
      seq.forEach((v, x) => {
        const X = 8 + x * cw;
        el('rect', { x: X + 1, y: 26, width: cw - 2, height: 24, fill: x < r ? '#2E3B1C' : '#1D1D1B', stroke: x % r === 0 ? C.acc : C.rule }, g);
        el('text', { x: X + cw / 2, y: 43, fill: C.ink, 'font-size': 11, 'text-anchor': 'middle' }, g).textContent = v;
      });
      const marks = []; for (let k = 0; k < r; k++) marks.push(Math.round((k * Q) / r));
      hist(g, P, { x0: 16, y0: 92, w: 448, hgt: 190, marks, hi: keep ? S.meas : -1, label: `After the QFT on ${Math.log2(Q)} qubits: peaks near multiples of Q/r = ${(Q / r).toFixed(1)}`, cut: Math.max(...P) });
      if (!keep && !S.log.length) { $('[data-cf]').innerHTML = '<small>No measurement yet</small>'; say(`The sequence repeats every ${r} steps. Run the circuit: the measured y sits near a multiple of Q/r, and continued fractions recover r from y/Q.`); }
    }
  }
  render();
}

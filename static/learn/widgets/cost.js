// The cost of state-vector simulation. Memory is 2^n amplitudes at 16 bytes (or 8), against the
// 2n(2n+1) bits of a stabilizer table for Clifford-only circuits. A button times real Hadamard gates on
// state vectors of 12 to 22 qubits in this browser, and the measured speed is used to extrapolate.
import { el } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const UNITS = ['bytes', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB', 'EiB', 'ZiB'];
const NMAX = 60, BENCH = [12, 14, 16, 18, 20, 22];

// bytes given as log2, so that 2^60 * 16 stays exact
function fmtBytes(l2) {
  if (l2 < 10) return `${Math.round(2 ** l2)} bytes`;
  const u = Math.min(UNITS.length - 1, Math.floor(l2 / 10)), v = 2 ** (l2 - 10 * u);
  return `${v >= 100 ? Math.round(v) : v.toFixed(v >= 10 ? 0 : 1).replace(/\.0$/, '')} ${UNITS[u]}`;
}
function fmtTime(s) {
  if (s < 1e-3) return `${(s * 1e6).toFixed(s < 1e-5 ? 2 : 0)} µs`;
  if (s < 1) return `${(s * 1e3).toFixed(s < 0.01 ? 2 : 0)} ms`;
  if (s < 120) return `${s.toFixed(s < 10 ? 1 : 0)} s`;
  if (s < 7200) return `${(s / 60).toFixed(0)} min`;
  if (s < 172800) return `${(s / 3600).toFixed(1)} h`;
  if (s < 3.156e7 * 2) return `${(s / 86400).toFixed(0)} days`;
  const y = s / 3.156e7;
  return y < 1e6 ? `${Math.round(y).toLocaleString('en')} years` : `${y.toExponential(1).replace('e+', ' × 10^')} years`;
}
const fmtCount = l2 => (l2 <= 40 ? Math.round(2 ** l2).toLocaleString('en') : `2^${l2} ≈ ${(2 ** l2).toExponential(2).replace('e+', ' × 10^')}`);
const tableBytesL2 = n => Math.log2(Math.max(1, Math.ceil((2 * n * (2 * n + 1)) / 8)));

// one Hadamard on qubit q of a state vector held as two typed arrays
function hadamard(re, im, q) {
  const bit = 1 << q, r = Math.SQRT1_2, N = re.length;
  for (let i = 0; i < N; i++) {
    if (i & bit) continue;
    const j = i | bit, ar = re[i], ai = im[i], br = re[j], bi = im[j];
    re[i] = r * (ar + br); im[i] = r * (ai + bi);
    re[j] = r * (ar - br); im[j] = r * (ai - bi);
  }
}

export default function mount(root) {
  const S = { n: 30, bytes: 16, bench: [], running: false };

  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · The cost of a full state vector</span><span>measured in this browser</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:10px 12px 12px;display:grid;gap:10px;align-content:start">
        <div data-svg></div>
        <div class="wg-read" style="grid-template-columns:repeat(2,minmax(0,1fr))">
          <div class="wg-det"><h4>Amplitudes</h4><div class="p" data-amp style="font-size:18px"></div></div>
          <div class="wg-det"><h4>State vector</h4><div class="p" data-mem></div><div class="cnt" data-memc></div></div>
          <div class="wg-det"><h4>Stabilizer table</h4><div class="p" data-tab></div><div class="cnt">Clifford-only circuits</div></div>
          <div class="wg-det"><h4>One gate, at your speed</h4><div class="p" data-gt>–</div><div class="cnt" data-gtc>measure first</div></div>
        </div>
      </div>
      <div class="wg-side">
        <div class="wg-ctrl" data-n><label>Qubits <output></output></label>
          <input type="range" min="1" max="${NMAX}" step="1" value="30" aria-label="Number of qubits"></div>
        <div class="wg-ctrl"><span class="wg-lab">Bytes per amplitude</span>
          <div class="wg-seg" role="group" aria-label="Precision" data-prec>
            <button type="button" data-b="16">16, double</button><button type="button" data-b="8">8, single</button>
          </div></div>
        <div class="wg-row"><button type="button" class="wg-btn primary" data-bench>Measure this browser</button></div>
        <div data-table style="font:400 13px/1.7 var(--mono);color:var(--wg-mute)"></div>
        <p class="wg-note">The measurement applies real Hadamard gates to state vectors of 12 to 22 qubits held in this page, with the same loop as the lesson's code. Larger sizes are extrapolated: each qubit doubles the work.</p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };

  // ---------- chart: memory against qubits, log scale ----------
  const W = 560, H = 290, X0 = 62, X1 = 544, Y0 = 14, Y1 = 246, YMAX = 70;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }, $('[data-svg]'));
  const sx = n => X0 + ((n - 1) / (NMAX - 1)) * (X1 - X0);
  const sy = l2 => Y1 - (Math.min(YMAX, Math.max(0, l2)) / YMAX) * (Y1 - Y0);
  const txt = (x, y, s, a = {}) => { const t = el('text', { x, y, fill: C.dim, 'font-size': 13, 'font-family': 'JetBrains Mono, ui-monospace, monospace', ...a }, svg); t.textContent = s; return t; };
  const svL2 = n => n + Math.log2(S.bytes);

  function draw() {
    svg.replaceChildren();
    for (let u = 1; u <= 6; u++) {
      const y = sy(10 * u);
      el('line', { x1: X0, y1: y, x2: X1, y2: y, stroke: C.faint }, svg);
      txt(X0 - 8, y + 4, `1 ${UNITS[u]}`, { 'text-anchor': 'end' });
    }
    for (const n of [10, 20, 30, 40, 50, 60]) {
      el('line', { x1: sx(n), y1: Y0, x2: sx(n), y2: Y1, stroke: C.faint }, svg);
      txt(sx(n), Y1 + 20, String(n), { 'text-anchor': 'middle' });
    }
    txt((X0 + X1) / 2, H - 4, 'qubits', { 'text-anchor': 'middle', class: 'minor' });
    const line = (f, a) => el('path', { d: Array.from({ length: NMAX }, (_, k) => `${k ? 'L' : 'M'}${sx(k + 1).toFixed(1)} ${sy(f(k + 1)).toFixed(1)}`).join(''), fill: 'none', ...a }, svg);
    line(tableBytesL2, { stroke: C.mute, 'stroke-width': 2, 'stroke-dasharray': '6 5' });
    line(svL2, { stroke: C.acc, 'stroke-width': 2.6 });
    txt(sx(44), sy(svL2(44)) - 12, 'state vector', { fill: C.acc, 'text-anchor': 'end', class: 'minor' });
    txt(sx(58), sy(tableBytesL2(58)) - 12, 'stabilizer table', { fill: C.mute, 'text-anchor': 'end', class: 'minor' });
    const n = S.n;
    el('line', { x1: sx(n), y1: Y0, x2: sx(n), y2: Y1, stroke: C.ink, 'stroke-width': 1, opacity: 0.5, 'stroke-dasharray': '2 4' }, svg);
    el('circle', { cx: sx(n), cy: sy(svL2(n)), r: 6, fill: C.acc }, svg);
    el('circle', { cx: sx(n), cy: sy(tableBytesL2(n)), r: 5, fill: C.mute }, svg);
    svg.setAttribute('aria-label', `Memory against number of qubits on a logarithmic scale. A full state vector of ${n} qubits takes ${fmtBytes(svL2(n))}; a stabilizer table for a Clifford-only circuit takes ${fmtBytes(tableBytesL2(n))}.`);
  }

  // seconds per amplitude per gate, from the largest size measured
  const speed = () => { const b = S.bench[S.bench.length - 1]; return b ? b.ms / 1e3 / 2 ** b.n : null; };

  function render() {
    $('[data-n] output').textContent = S.n;
    ui.querySelectorAll('[data-prec] button').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.b) === S.bytes));
    $('[data-amp]').textContent = fmtCount(S.n);
    $('[data-mem]').textContent = fmtBytes(svL2(S.n));
    $('[data-memc]').textContent = `${S.bytes} bytes each`;
    $('[data-tab]').textContent = fmtBytes(tableBytesL2(S.n));
    const sp = speed();
    if (sp) {
      const t = sp * 2 ** S.n;
      $('[data-gt]').textContent = fmtTime(t);
      $('[data-gtc]').textContent = `1,000 gates: ${fmtTime(1000 * t)}`;
    }
    $('[data-table]').innerHTML = S.bench.length
      ? S.bench.map(b => `${String(b.n).padStart(2, ' ')} qubits&nbsp; ${b.ms < 1 ? b.ms.toFixed(3) : b.ms.toFixed(1)} ms per gate`).join('<br>')
      : '';
    draw();
  }

  function note() {
    const n = S.n, mem = fmtBytes(svL2(n));
    if (n <= 30) return `${n} qubits need ${mem} for the full list, within reach of a laptop or desktop. Every extra qubit doubles both the memory and the time per gate.`;
    if (n <= 36) return `${n} qubits need ${mem}: a large workstation or server.`;
    if (n <= 46) return `${n} qubits need ${mem}. That takes a cluster or a supercomputer, with the list split across many machines.`;
    if (n <= 49) return `${n} qubits need ${mem}. Only the very largest supercomputers have this much memory.`;
    if (n <= 53) return `${n} qubits need ${mem}, more than the memory of any computer built so far. Google's 2019 circuits used 53 qubits; IBM's argument relied on disk storage, and the later record avoided the full list altogether.`;
    return `${n} qubits need ${mem}. A full state vector is out of the question; only methods that exploit the circuit's structure, or its lack of T gates, can go here.`;
  }

  async function bench() {
    if (S.running) return;
    S.running = true; S.bench = [];
    const btn = $('[data-bench]'); btn.disabled = true;
    for (const n of BENCH) {
      btn.textContent = `Measuring ${n} qubits…`;
      await new Promise(r => setTimeout(r, 30));
      const N = 1 << n, re = new Float64Array(N), im = new Float64Array(N);
      re[0] = 1;
      let gates = 0, t0 = performance.now(), dt = 0;
      while (dt < 60 || gates < 3) { hadamard(re, im, gates % n); gates++; dt = performance.now() - t0; }
      S.bench.push({ n, ms: dt / gates });
      render();
    }
    btn.textContent = 'Measure again'; btn.disabled = false; S.running = false;
    const b = S.bench, ratio = (b[b.length - 1].ms / b[b.length - 2].ms);
    say(`Going from ${b[b.length - 2].n} to ${b[b.length - 1].n} qubits multiplied the time per gate by ${ratio.toFixed(1)}; two more qubits should give 4. At this speed, one gate on ${S.n} qubits would take ${fmtTime(speed() * 2 ** S.n)}, if the memory existed.`);
  }

  $('[data-n] input').addEventListener('input', e => { S.n = Number(e.target.value); render(); say(note()); });
  ui.querySelectorAll('[data-prec] button').forEach(b => b.addEventListener('click', () => { S.bytes = Number(b.dataset.b); render(); say(note()); }));
  $('[data-bench]').addEventListener('click', bench);

  render();
  say('Drag the qubit count from 1 to 60 and watch the green line climb through the units, while the grey line for Clifford-only circuits barely moves. Then press <i>Measure this browser</i>.');
}

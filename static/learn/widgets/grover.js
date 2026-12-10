// Grover search two ways (data-mode):
//   "rotate" the state lives in the plane of |α> (all unmarked items) and |β> (all marked items). The oracle
//            reflects it across |α>, the diffusion across the start state |s>; together they turn it by 2θ,
//            with sin θ = sqrt(M/N). Bars show every item's amplitude, and a curve the success probability.
//   "race"   brute-force search at R classical queries per second against (π/4)·sqrt(N) Grover steps of
//            τ seconds each: where the two times cross, and how long that takes.
import { el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const pct = x => `${(100 * x).toFixed(x > 0.999 && x < 1 ? 2 : 1)}%`;

export const theta = (M, N) => Math.asin(Math.sqrt(M / N));
export const success = (k, M, N) => Math.sin((2 * k + 1) * theta(M, N)) ** 2;
export const bestK = (M, N) => Math.max(0, Math.round(Math.PI / (4 * theta(M, N)) - 0.5));
/** Crossover of N/(2R) seconds (classical) and (π/4)·sqrt(N)·tau seconds (Grover). */
export function crossover(R, tau) { const s = (Math.PI / 2) * R * tau; return { N: s * s, T: (s * s) / (2 * R) }; }

function human(sec) {
  if (sec < 1e-3) return `${(sec * 1e6).toPrecision(2)} μs`;
  if (sec < 1) return `${(sec * 1e3).toPrecision(2)} ms`;
  if (sec < 120) return `${sec.toPrecision(2)} s`;
  if (sec < 7200) return `${(sec / 60).toPrecision(2)} minutes`;
  if (sec < 172800) return `${(sec / 3600).toPrecision(2)} hours`;
  if (sec < 3.15e7 * 2) return `${(sec / 86400).toPrecision(2)} days`;
  if (sec < 3.15e7 * 1e4) return `${(sec / 3.15e7).toPrecision(2)} years`;
  return `${(sec / 3.15e7).toExponential(1).replace('e+', ' × 10^')} years`;
}
const sup = s => s.replace(/10\^(\d+)/g, '10<sup>$1</sup>');

export default function mount(root) {
  const mode = root.dataset.mode || 'rotate';
  if (mode === 'race') return race(root);
  const S = { n: 4, M: 1, a: 0, b: 0, k: 0, half: false, trail: [], marked: [] };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Grover search as a rotation</span><span data-hd></span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px"></div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Qubits n</span><div class="wg-seg" data-ns>${[2, 3, 4, 5, 6, 8, 10].map(v => `<button type="button" data-v="${v}">${v}</button>`).join('')}</div></div>
        <div class="wg-ctrl"><label>Marked items M <output data-om></output></label><input type="range" min="1" max="8" step="1" value="1" data-m aria-label="Number of marked items"></div>
        <div class="wg-row">
          <button type="button" class="wg-btn" data-or>Oracle</button>
          <button type="button" class="wg-btn" data-di>Diffusion</button>
          <button type="button" class="wg-btn primary" data-step>Grover step</button>
          <button type="button" class="wg-btn" data-reset>Reset</button>
        </div>
        <div class="wg-read">
          <div class="wg-det"><h4>Success now</h4><div class="p" data-p></div><div class="cnt" data-pk></div></div>
          <div class="wg-det"><h4>Best number of steps</h4><div class="p" data-best></div><div class="cnt" data-bc></div></div>
        </div>
        <p class="wg-note" data-th></p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 480 420'); svg.setAttribute('role', 'img'); svg.style.width = '100%'; svg.style.height = 'auto';
  $('.wg-stage').appendChild(svg);
  const g = el('g', {}, svg);

  function reset() {
    const N = 1 << S.n, th = theta(S.M, N);
    S.a = Math.cos(th); S.b = Math.sin(th); S.k = 0; S.half = false; S.trail = [[S.a, S.b]];
    const idx = [...Array(Math.min(N, 32)).keys()];
    const k = N > 32 ? Math.max(1, Math.round((32 * S.M) / N)) : S.M; // a fair sample when only 32 items are drawn
    S.marked = new Set(idx.sort(() => Math.random() - 0.5).slice(0, k));
  }
  const oracle = () => { S.b = -S.b; S.half = !S.half; S.trail.push([S.a, S.b]); };
  const diffusion = () => {
    const N = 1 << S.n, th = theta(S.M, N), sa = Math.cos(th), sb = Math.sin(th), d = S.a * sa + S.b * sb;
    S.a = 2 * d * sa - S.a; S.b = 2 * d * sb - S.b;
    if (S.half) { S.k++; S.half = false; }
    S.trail.push([S.a, S.b]);
  };

  function render() {
    const N = 1 << S.n, th = theta(S.M, N);
    g.replaceChildren();
    ui.querySelectorAll('[data-ns] button').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.v) === S.n));
    const rg = $('[data-m]'); rg.max = Math.max(1, Math.floor(N / 2)); rg.value = S.M; $('[data-om]').textContent = `${S.M} of ${N}`;
    $('[data-hd]').textContent = `N = ${N} · θ = ${(th * 180 / Math.PI).toFixed(2)}°`;

    // the plane of |α> and |β>
    const O = [110, 150], R = 110;
    const P = ([x, y]) => [O[0] + R * x, O[1] - R * y];
    el('circle', { cx: O[0], cy: O[1], r: R, fill: 'none', stroke: C.faint }, g);
    el('line', { x1: O[0] - R - 6, y1: O[1], x2: O[0] + R + 6, y2: O[1], stroke: C.rule }, g);
    el('line', { x1: O[0], y1: O[1] + R + 6, x2: O[0], y2: O[1] - R - 6, stroke: C.rule }, g);
    el('text', { x: O[0] + R + 8, y: O[1] + 4, fill: C.mute, 'font-size': 12 }, g).textContent = '|α⟩';
    el('text', { x: O[0] - 10, y: O[1] - R - 10, fill: C.mute, 'font-size': 12 }, g).textContent = '|β⟩ marked';
    const [sx, sy] = P([Math.cos(th) * 1.08, Math.sin(th) * 1.08]), [nx, ny] = P([-Math.cos(th) * 1.08, -Math.sin(th) * 1.08]);
    el('line', { x1: nx, y1: ny, x2: sx, y2: sy, stroke: C.dim, 'stroke-dasharray': '4 4' }, g);
    el('text', { x: sx + 4, y: sy, fill: C.dim, 'font-size': 12 }, g).textContent = '|s⟩';
    S.trail.slice(0, -1).forEach(([x, y]) => { const [X, Y] = P([x, y]); el('circle', { cx: X, cy: Y, r: 2.5, fill: C.dim }, g); });
    const [X, Y] = P([S.a, S.b]);
    el('line', { x1: O[0], y1: O[1], x2: X, y2: Y, stroke: C.acc, 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
    el('text', { x: 8, y: 290, fill: C.mute, 'font-size': 12 }, g).textContent = 'Oracle: reflect across |α⟩. Diffusion: across |s⟩.';

    // every item's amplitude (up to 32 shown)
    const show = Math.min(N, 32), x0 = 250, w = 222, mid = 150, hh = 100, bw = w / show;
    const ua = S.a / Math.sqrt(N - S.M), ma = S.b / Math.sqrt(S.M), scale = hh / Math.max(Math.abs(ma), Math.abs(ua), 1 / Math.sqrt(N)) * 0.95;
    el('text', { x: x0, y: 30, fill: C.mute, 'font-size': 12 }, g).textContent = N > 32 ? `Amplitudes of 32 of the ${N} items` : `Amplitude of each of the ${N} items`;
    el('line', { x1: x0, y1: mid, x2: x0 + w, y2: mid, stroke: C.rule }, g);
    const mean = (S.M * ma + (N - S.M) * ua) / N;
    for (let i = 0; i < show; i++) {
      const v = (S.marked.has(i) ? ma : ua) * scale;
      el('rect', { x: x0 + i * bw + 0.5, y: v > 0 ? mid - v : mid, width: Math.max(1, bw - 1), height: Math.abs(v), fill: S.marked.has(i) ? C.ink : C.acc }, g);
    }
    el('line', { x1: x0, y1: mid - mean * scale, x2: x0 + w, y2: mid - mean * scale, stroke: C.mute, 'stroke-dasharray': '3 3' }, g);
    el('text', { x: x0 + w, y: mid - mean * scale - 4, fill: C.mute, 'font-size': 11, 'text-anchor': 'end', class: 'minor' }, g).textContent = 'mean';
    el('text', { x: x0, y: mid + hh + 18, fill: C.dim, 'font-size': 11 }, g).textContent = 'white: marked · green: unmarked';

    // success probability against the number of steps
    const K = Math.max(4, Math.min(60, Math.ceil(2.4 * bestK(S.M, N)) + 2)), px = 40, pw = 420, py = 312, ph = 80;
    el('line', { x1: px, y1: py + ph, x2: px + pw, y2: py + ph, stroke: C.rule }, g);
    el('line', { x1: px, y1: py, x2: px, y2: py + ph, stroke: C.rule }, g);
    el('text', { x: px - 6, y: py + 4, fill: C.dim, 'font-size': 11, 'text-anchor': 'end' }, g).textContent = '1';
    el('text', { x: px - 6, y: py + ph + 4, fill: C.dim, 'font-size': 11, 'text-anchor': 'end' }, g).textContent = '0';
    el('text', { x: px + pw, y: py + ph + 14, fill: C.dim, 'font-size': 11, 'text-anchor': 'end' }, g).textContent = `${K} steps`;
    el('text', { x: px + 4, y: py - 6, fill: C.mute, 'font-size': 12 }, g).textContent = 'Chance of measuring a marked item after k steps';
    let d = '';
    for (let i = 0; i <= 240; i++) { const k = (i / 240) * K; d += `${i ? 'L' : 'M'}${(px + (k / K) * pw).toFixed(1)} ${(py + ph - success(k, S.M, N) * ph).toFixed(1)}`; }
    el('path', { d, fill: 'none', stroke: C.dim, 'stroke-width': 1.5 }, g);
    for (let k = 0; k <= K; k++) el('circle', { cx: px + (k / K) * pw, cy: py + ph - success(k, S.M, N) * ph, r: 2.2, fill: C.mute }, g);
    if (S.k <= K) el('circle', { cx: px + (S.k / K) * pw, cy: py + ph - success(S.k, S.M, N) * ph, r: 5, fill: C.acc }, g);

    const pNow = S.b * S.b, kb = bestK(S.M, N);
    $('[data-p]').textContent = pct(pNow);
    $('[data-pk]').textContent = `after ${S.k} step${S.k === 1 ? '' : 's'}${S.half ? ' and an oracle' : ''}`;
    $('[data-best]').textContent = kb;
    $('[data-bc]').textContent = `gives ${pct(success(kb, S.M, N))}; guessing needs about ${(N / S.M / 2).toFixed(N / S.M < 20 ? 1 : 0)} tries`;
    $('[data-th]').innerHTML = `Each step turns the state by 2θ = ${(2 * th * 180 / Math.PI).toFixed(2)}°. About π/(4θ) ≈ ${(Math.PI / (4 * th)).toFixed(1)} steps bring it near |β⟩.`;
  }
  ui.querySelectorAll('[data-ns] button').forEach(b => b.addEventListener('click', () => { S.n = Number(b.dataset.v); S.M = Math.min(S.M, (1 << S.n) / 2); reset(); render(); say(`N = ${1 << S.n} items, ${S.M} marked.`); }));
  $('[data-m]').addEventListener('input', e => { S.M = Number(e.target.value); reset(); render(); say(`${S.M} marked item${S.M > 1 ? 's' : ''} of ${1 << S.n}.`); });
  $('[data-or]').addEventListener('click', () => { oracle(); render(); say('The oracle flipped the sign of every marked amplitude: a reflection across |α⟩. The probabilities did not change.'); });
  $('[data-di]').addEventListener('click', () => { diffusion(); render(); say('The diffusion reflected every amplitude about the mean (the dashed line): a reflection across |s⟩.'); });
  $('[data-step]').addEventListener('click', () => {
    if (S.half) diffusion(); else { oracle(); diffusion(); }
    render();
    const N = 1 << S.n, kb = bestK(S.M, N);
    say(S.k < kb ? `Step ${S.k}: the state turned by 2θ towards |β⟩.` : S.k === kb ? `Step ${S.k} is the best stopping point: measure now.` : `Step ${S.k}: past the best point, the state is turning away from |β⟩ and the success probability falls.`);
  });
  $('[data-reset]').addEventListener('click', () => { reset(); render(); say('Back to the uniform superposition |s⟩.'); });
  reset(); render();
  say('Press Oracle and Diffusion in turn, or Grover step, and watch the arrow turn towards the marked direction.');
}

function race(root) {
  const S = { lr: 9, lt: -3 };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Brute force against Grover</span><span>time to search N items</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px"></div>
      <div class="wg-side">
        <div class="wg-ctrl"><label>Classical guesses per second <output data-or></output></label><input type="range" min="6" max="18" step="0.5" data-r aria-label="Classical guesses per second, as a power of ten"></div>
        <div class="wg-ctrl"><label>Time per Grover step <output data-ot></output></label><input type="range" min="-7" max="-1" step="0.25" data-t aria-label="Time per Grover step, as a power of ten seconds"></div>
        <div class="wg-read">
          <div class="wg-det"><h4>Break-even size</h4><div class="p" data-n></div><div class="cnt" data-nb></div></div>
          <div class="wg-det"><h4>Time at break-even</h4><div class="p" data-tt></div><div class="cnt">for both machines</div></div>
        </div>
        <p class="wg-note">Brute force checks N/2 items on average. Grover needs about (π/4)·√N steps, and each step runs the oracle on an error-corrected machine. Classical search also splits across many processors; Grover gains only the square root of the number of machines.</p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 480 330'); svg.setAttribute('role', 'img'); svg.style.width = '100%'; svg.style.height = 'auto';
  $('.wg-stage').appendChild(svg);
  const g = el('g', {}, svg);
  $('[data-r]').value = S.lr; $('[data-t]').value = S.lt;
  const X0 = 52, W = 410, Y0 = 20, H = 270, B = [10, 90], T = [-6, 20];
  const px = b => X0 + ((b - B[0]) / (B[1] - B[0])) * W, py = lt => Y0 + H - ((lt - T[0]) / (T[1] - T[0])) * H;
  function render() {
    g.replaceChildren();
    const R = 10 ** S.lr, tau = 10 ** S.lt;
    $('[data-or]').innerHTML = `10<sup>${S.lr}</sup>`;
    $('[data-ot]').textContent = human(tau);
    el('rect', { x: X0, y: Y0, width: W, height: H, fill: 'none', stroke: C.rule }, g);
    for (const [lt, s] of [[0, '1 s'], [Math.log10(3600), 'hour'], [Math.log10(86400), 'day'], [Math.log10(3.15e7), 'year'], [Math.log10(3.15e10), '1,000 years'], [Math.log10(4.35e17), 'age of universe']]) {
      el('line', { x1: X0, y1: py(lt), x2: X0 + W, y2: py(lt), stroke: C.faint }, g);
      el('text', { x: X0 + 4, y: py(lt) - 3, fill: C.dim, 'font-size': 11 }, g).textContent = s;
    }
    for (let b = 10; b <= 90; b += 10) el('text', { x: px(b), y: Y0 + H + 14, fill: C.dim, 'font-size': 11, 'text-anchor': 'middle' }, g).textContent = `2${String(b).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')}`;
    el('text', { x: X0 + W / 2, y: Y0 + H + 30, fill: C.mute, 'font-size': 12, 'text-anchor': 'middle' }, g).textContent = 'Number of items N';
    const line = (f, stroke, label) => {
      let d = '', pen = false;
      for (let b = B[0]; b <= B[1]; b += 0.5) {
        const lt = f(b); if (lt < T[0] || lt > T[1]) { pen = false; continue; }
        d += `${pen ? 'L' : 'M'}${px(b).toFixed(1)} ${py(lt).toFixed(1)}`; pen = true;
      }
      el('path', { d, fill: 'none', stroke, 'stroke-width': 2.5 }, g);
      const bl = B[1] - 4, lt = f(bl);
      if (lt > T[0] && lt < T[1]) el('text', { x: px(bl), y: py(lt) - 8, fill: stroke, 'font-size': 12, 'text-anchor': 'end' }, g).textContent = label;
    };
    const lc = b => b * Math.log10(2) - Math.log10(2 * R), lq = b => Math.log10(Math.PI / 4) + (b / 2) * Math.log10(2) + Math.log10(tau);
    line(lc, C.mute, 'brute force');
    line(lq, C.acc, 'Grover');
    const { N, T: Tx } = crossover(R, tau), bx = Math.log2(N);
    if (bx >= B[0] && bx <= B[1] && Math.log10(Tx) <= T[1]) {
      el('circle', { cx: px(bx), cy: py(Math.log10(Tx)), r: 5, fill: 'none', stroke: C.ink, 'stroke-width': 2 }, g);
    }
    $('[data-n]').innerHTML = `2<sup>${bx.toFixed(0)}</sup>`;
    $('[data-nb]').textContent = `about ${N.toExponential(1).replace('e+', ' × 10^')} items`;
    $('[data-tt]').innerHTML = sup(human(Tx));
    $('.wg-foot').innerHTML = `Grover wins only for searches longer than about <b>${sup(human(Tx))}</b>. Below that, brute force at 10<sup>${S.lr}</sup> guesses per second finishes first.`;
  }
  ['r', 't'].forEach(k => $(`[data-${k}]`).addEventListener('input', e => { S[k === 'r' ? 'lr' : 'lt'] = Number(e.target.value); render(); }));
  render();
}

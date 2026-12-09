// T gates by magic-state injection, with feed-forward. Each step entangles the data qubit with a magic
// state T|+⟩ by a CNOT and measures the magic qubit. Outcome 0 (probability 1/2) leaves T|ψ⟩; outcome 1
// leaves T†|ψ⟩, which an S gate turns into T|ψ⟩. An H follows each step, so a correction that waits until
// the end no longer works. Seven steps, as in a Toffoli gate, give 2^7 = 128 possible routes.
import { Sphere, el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const r2 = Math.SQRT1_2;
// one-qubit states as [re0, im0, re1, im1]
const START = { '0': [1, 0, 0, 0], '+': [r2, 0, r2, 0], '+i': [r2, 0, 0, r2] };
const phase1 = (v, c, s) => [v[0], v[1], v[2] * c - v[3] * s, v[2] * s + v[3] * c]; // diag(1, e^{iφ})
const T = v => phase1(v, r2, r2), Tdg = v => phase1(v, r2, -r2), S = v => phase1(v, 0, 1);
const H = v => [r2 * (v[0] + v[2]), r2 * (v[1] + v[3]), r2 * (v[0] - v[2]), r2 * (v[1] - v[3])];
const fid = (a, b) => { const re = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], im = a[0] * b[1] - a[1] * b[0] + a[2] * b[3] - a[3] * b[2]; return re * re + im * im; };
const bloch = v => [2 * (v[0] * v[2] + v[1] * v[3]), 2 * (v[0] * v[3] - v[1] * v[2]), v[0] * v[0] + v[1] * v[1] - v[2] * v[2] - v[3] * v[3]];

export default function mount(root) {
  const St = { start: '+', n: 7, policy: 'now', seen: new Map(), runs: 0, fsum: 0, last: null };

  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · T gates with feed-forward</span><span>magic-state injection</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px 10px 12px"><div data-svg></div></div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Start state</span>
          <div class="wg-seg" role="group" aria-label="Start state" data-st>
            <button type="button" data-v="0">|0⟩</button><button type="button" data-v="+">|+⟩</button><button type="button" data-v="+i">|+i⟩</button>
          </div></div>
        <div class="wg-ctrl" data-n><label>T steps <output></output></label>
          <input type="range" min="1" max="7" step="1" value="7" aria-label="Number of T steps"></div>
        <div class="wg-ctrl"><span class="wg-lab">After outcome 1, apply S</span>
          <div class="wg-seg" role="group" aria-label="When to apply the S correction" data-pol>
            <button type="button" data-v="now">At once</button><button type="button" data-v="end">At the end</button><button type="button" data-v="never">Never</button>
          </div></div>
        <div class="wg-row">
          <button type="button" class="wg-btn primary" data-run="1">Run once</button>
          <button type="button" class="wg-btn" data-run="1000">Run 1,000 times</button>
        </div>
        <div class="wg-read" style="grid-template-columns:repeat(2,minmax(0,1fr))">
          <div class="wg-det"><h4>Routes seen</h4><div class="p" data-rs>0</div><div class="cnt" data-rn></div></div>
          <div class="wg-det"><h4>Average fidelity</h4><div class="p" data-af>–</div><div class="cnt" data-ex></div></div>
        </div>
        <p class="wg-note" data-last></p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };

  // run the protocol along a given list of outcomes
  function play(bits, policy = St.policy) {
    let v = START[St.start], tgt = START[St.start], owed = 0;
    for (const m of bits) {
      tgt = H(T(tgt));
      v = m ? Tdg(v) : T(v);
      if (m && policy === 'now') v = S(v);
      if (m) owed++;
      v = H(v);
    }
    if (policy === 'end') for (let k = 0; k < owed; k++) v = S(v);
    return { v, tgt, f: fid(v, tgt) };
  }
  const bitsOf = (r, n) => Array.from({ length: n }, (_, k) => (r >> (n - 1 - k)) & 1);
  function expected(policy) {
    let s = 0; const N = 1 << St.n;
    for (let r = 0; r < N; r++) s += play(bitsOf(r, St.n), policy).f;
    return s / N;
  }

  // ---------- drawing ----------
  const W = 560, HH = 400;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${HH}`); svg.setAttribute('role', 'img');
  $('[data-svg]').appendChild(svg);
  const mono = { 'font-family': 'JetBrains Mono, ui-monospace, monospace' };
  const txt = (x, y, s, a = {}) => { const t = el('text', { x, y, fill: C.mute, 'font-size': 14, 'text-anchor': 'middle', 'dominant-baseline': 'middle', ...mono, ...a }, svg); t.textContent = s; return t; };
  const box = (x, y, label, on = true, dash = false) => {
    el('rect', { x: x - 17, y: y - 17, width: 34, height: 34, rx: 5, fill: '#1A1A19', stroke: on ? C.acc : C.dim, 'stroke-width': 1.6, 'stroke-dasharray': dash ? '4 3' : 'none', opacity: on || dash ? 1 : 0.5 }, svg);
    txt(x, y + 1, label, { fill: on ? C.ink : C.dim, 'font-size': 16, class: 'boxed' });
  };

  function drawCircuit() {
    const y1 = 44, y2 = 112, x0 = 70, x1 = 318;
    txt(30, y1, '|ψ⟩', { fill: C.ink, 'font-size': 15, class: 'minor' });
    txt(30, y2, 'T|+⟩', { fill: C.acc, 'font-size': 15, class: 'minor' });
    el('line', { x1: x0 - 14, y1: y1, x2: x1, y2: y1, stroke: C.dim, 'stroke-width': 1.4 }, svg);
    el('line', { x1: x0 - 14, y1: y2, x2: 192, y2: y2, stroke: C.dim, 'stroke-width': 1.4 }, svg);
    // CNOT: data controls, magic target
    const xc = 112;
    el('line', { x1: xc, y1: y1, x2: xc, y2: y2 + 12, stroke: C.ink, 'stroke-width': 1.6 }, svg);
    el('circle', { cx: xc, cy: y1, r: 5.5, fill: C.ink }, svg);
    el('circle', { cx: xc, cy: y2, r: 12, fill: 'none', stroke: C.ink, 'stroke-width': 1.6 }, svg);
    el('line', { x1: xc - 12, y1: y2, x2: xc + 12, y2: y2, stroke: C.ink, 'stroke-width': 1.6 }, svg);
    // measurement
    const xm = 192;
    el('rect', { x: xm - 18, y: y2 - 16, width: 36, height: 32, rx: 5, fill: '#1A1A19', stroke: C.ink, 'stroke-width': 1.4 }, svg);
    el('path', { d: `M${xm - 11} ${y2 + 7} A 12 12 0 0 1 ${xm + 11} ${y2 + 7}`, fill: 'none', stroke: C.ink, 'stroke-width': 1.4 }, svg);
    el('line', { x1: xm, y1: y2 + 8, x2: xm + 9, y2: y2 - 9, stroke: C.ink, 'stroke-width': 1.4 }, svg);
    // classical wire to the S box
    const xs = 252, on = St.policy === 'now';
    for (const dx of [-2, 2]) {
      el('path', { d: `M${xm + 18} ${y2 + dx} H${xs + dx} V${y1 + 17}`, fill: 'none', stroke: on ? C.acc : C.dim, 'stroke-width': 1.2, opacity: on ? 1 : 0.5, 'stroke-dasharray': St.policy === 'never' ? '3 4' : 'none' }, svg);
    }
    box(xs, y1, 'S', on, St.policy === 'end');
    box(300, y1, 'H', true);
    txt(xs + 22, y2 - 18, St.policy === 'now' ? 'if 1' : St.policy === 'end' ? 'later' : 'ignored', { 'font-size': 12, fill: on ? C.acc : C.dim, 'text-anchor': 'start', class: 'minor' });
    txt(180, 150, `repeated ${St.n} time${St.n === 1 ? '' : 's'}`, { 'font-size': 13, fill: C.dim });
  }

  const sph = new Sphere(svg, { cx: 462, cy: 86, R: 58, az: -28, el: 16 });
  function drawTree() {
    const n = St.n, top = 186, bot = 372, L = 24, R = W - 24, N = 1 << n;
    const xAt = (lvl, idx) => L + ((idx + 0.5) / (1 << lvl)) * (R - L);
    const yAt = lvl => top + (lvl / n) * (bot - top);
    let d = '';
    for (let lvl = 0; lvl < n; lvl++) for (let i = 0; i < (1 << lvl); i++)
      for (const c of [0, 1]) d += `M${xAt(lvl, i).toFixed(1)} ${yAt(lvl).toFixed(1)}L${xAt(lvl + 1, 2 * i + c).toFixed(1)} ${yAt(lvl + 1).toFixed(1)}`;
    el('path', { d, fill: 'none', stroke: C.rule, 'stroke-width': 1 }, svg);
    // leaves that have been reached
    for (let r = 0; r < N; r++) {
      const seen = St.seen.has(r);
      el('circle', { cx: xAt(n, r), cy: bot + 7, r: N > 64 ? 1.6 : 2.6, fill: seen ? C.ink : C.faint }, svg);
    }
    if (St.last) {
      let i = 0, p = `M${xAt(0, 0).toFixed(1)} ${yAt(0).toFixed(1)}`;
      St.last.bits.forEach((m, lvl) => { i = 2 * i + m; p += `L${xAt(lvl + 1, i).toFixed(1)} ${yAt(lvl + 1).toFixed(1)}`; });
      el('path', { d: p, fill: 'none', stroke: C.acc, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }, svg);
    }
    el('circle', { cx: xAt(0, 0), cy: yAt(0), r: 4, fill: C.ink }, svg);
    txt(L, top - 10, 'outcome 0 ← each fork → outcome 1', { 'text-anchor': 'start', 'font-size': 12, fill: C.dim, class: 'minor' });
    txt(R, top - 10, `${N} routes`, { 'text-anchor': 'end', 'font-size': 13, fill: C.mute });
  }

  function draw() {
    svg.replaceChildren(sph.g);
    drawCircuit();
    const out = St.last ? St.last : play(new Array(St.n).fill(0));
    sph.draw({ r: bloch(out.v), ghost: bloch(out.tgt) });
    drawTree();
    svg.setAttribute('aria-label', `One injection step: CNOT from the data qubit to a magic state, measurement of the magic qubit, an S gate on the data qubit if the outcome is 1, then H. Below, a tree of ${1 << St.n} possible routes through ${St.n} steps, ${St.seen.size} reached so far.`);
  }

  function render() {
    ui.querySelectorAll('[data-st] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === St.start));
    ui.querySelectorAll('[data-pol] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === St.policy));
    $('[data-n] output').textContent = St.n;
    $('[data-rs]').textContent = St.seen.size;
    $('[data-rn]').textContent = `of ${1 << St.n} possible`;
    $('[data-af]').textContent = St.runs ? (St.fsum / St.runs).toFixed(3) : '–';
    $('[data-ex]').textContent = `expected ${expected(St.policy).toFixed(3)}`;
    $('[data-last]').innerHTML = St.last
      ? `Last run: outcomes <b style="font-family:var(--mono)">${St.last.bits.join('')}</b>, fidelity with the target ${St.last.f.toFixed(3)}. On the sphere, green is the output and white the target.`
      : 'Each step measures the magic qubit: 0 and 1 are equally likely, whatever the data qubit holds. The sphere shows the target in white.';
    draw();
  }

  function clear() { St.seen = new Map(); St.runs = 0; St.fsum = 0; St.last = null; }
  function run(N) {
    for (let k = 0; k < N; k++) {
      const bits = Array.from({ length: St.n }, () => (Math.random() < 0.5 ? 1 : 0));
      const res = play(bits);
      const r = bits.reduce((a, b) => 2 * a + b, 0);
      St.seen.set(r, (St.seen.get(r) || 0) + 1);
      St.runs++; St.fsum += res.f;
      St.last = { bits, ...res };
    }
    render();
    say(note());
  }
  function note() {
    if (St.policy === 'now') return `Every route ends at the target: whenever the outcome is 1 the machine applies S before the next H, so each step is exactly T. The ${1 << St.n} routes differ only in which corrections were made.`;
    if (St.policy === 'end') return `The S gates arrive, but too late. S and T commute, so a single step could be fixed at any time, but an H stands between the steps, and S on the far side of H is a different gate. Almost every route with an outcome 1 ends away from the target, and the average falls toward 0.5, the score of a random guess.`;
    return 'Without corrections, every outcome 1 leaves T† where T was wanted. Almost every route other than all zeros ends away from the target, and the average falls toward 0.5, the score of a random guess.';
  }

  ui.querySelectorAll('[data-st] button').forEach(b => b.addEventListener('click', () => { St.start = b.dataset.v; clear(); render(); say(note()); }));
  ui.querySelectorAll('[data-pol] button').forEach(b => b.addEventListener('click', () => { St.policy = b.dataset.v; clear(); render(); say(note()); }));
  $('[data-n] input').addEventListener('input', e => { St.n = Number(e.target.value); clear(); render(); });
  ui.querySelectorAll('[data-run]').forEach(b => b.addEventListener('click', () => run(Number(b.dataset.run))));

  render();
  say(`Seven T steps, as in a Toffoli gate, each injected from a magic state. Press <i>Run once</i> a few times and watch the route through the forks, then run 1,000 times. Then choose <i>At the end</i> or <i>Never</i>.`);
}

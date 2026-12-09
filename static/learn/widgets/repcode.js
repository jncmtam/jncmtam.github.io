// The repetition code: send each bit n times and take the majority. Under bit flips with probability p
// per copy, the block fails when more than half the copies flip. Under phase flips, the quantum version
// a|00…0⟩ + b|11…1⟩ fails when an odd number of copies get a Z, which grows more likely as n grows.
import { el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const binom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
export const failBit = (n, p) => { let s = 0; for (let k = Math.floor(n / 2) + 1; k <= n; k++) s += binom(n, k) * p ** k * (1 - p) ** (n - k); return s; };
export const failPhase = (n, p) => (1 - (1 - 2 * p) ** n) / 2;

export default function mount(root) {
  const NS_ = [1, 3, 5, 7, 9];
  const St = { n: 3, p: 0.1, noise: 'bit', sent: 0, bad: 0, strip: [] };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · The repetition code</span><span>majority vote</span></div>
    <div class="wg-body">
      <div class="wg-stage"><div data-svg></div></div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Copies of each bit, n</span>
          <div class="wg-seg" role="group" aria-label="Number of copies" data-n>${NS_.map(n => `<button type="button" data-v="${n}">${n}</button>`).join('')}</div></div>
        <div class="wg-ctrl" data-p><label>Flip probability per copy, p <output></output></label>
          <input type="range" min="0" max="0.5" step="0.005" value="0.1" aria-label="Flip probability per copy"></div>
        <div class="wg-ctrl"><span class="wg-lab">Noise</span>
          <div class="wg-seg" role="group" aria-label="Kind of noise" data-noise>
            <button type="button" data-v="bit">Bit flips</button><button type="button" data-v="phase">Phase flips (qubits)</button>
          </div></div>
        <div class="wg-read">
          <div class="wg-det"><h4>Block fails</h4><div class="p" data-pl>–</div><div class="cnt" data-pl2></div></div>
          <div class="wg-det"><h4>Sent so far</h4><div class="p" data-mc>0</div><div class="cnt" data-mc2></div></div>
        </div>
        <div class="wg-row"><button type="button" class="wg-btn primary" data-send>Send 1,000 blocks</button><button type="button" class="wg-btn" data-reset>Reset count</button></div>
        <div class="wg-strip" data-strip aria-label="The last 40 blocks: filled squares failed"></div>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };
  const W = 560, HH = 380, L = 70, R = 500, T = 20, B = 316;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${HH}`); svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Chance that a block fails against the flip probability, for 1 to 9 copies');
  $('[data-svg]').appendChild(svg);
  const mono = { 'font-family': 'JetBrains Mono, ui-monospace, monospace' };
  const txt = (x, y, s, a = {}) => { const t = el('text', { x, y, fill: C.mute, 'font-size': 13, 'text-anchor': 'middle', 'dominant-baseline': 'middle', ...mono, ...a }, svg); t.textContent = s; return t; };
  const xs = p => L + (p / 0.5) * (R - L), ys = v => T + (Math.min(6, -Math.log10(Math.max(v, 1e-6))) / 6) * (B - T);
  const F = (n, p) => (St.noise === 'bit' ? failBit(n, p) : failPhase(n, p));

  function draw() {
    svg.replaceChildren();
    for (let e = 0; e <= 6; e += 1) {
      el('line', { x1: L, y1: ys(10 ** -e), x2: R, y2: ys(10 ** -e), stroke: C.faint }, svg);
      if (e % 2 === 0) txt(L - 8, ys(10 ** -e), e ? `10⁻${'⁰¹²³⁴⁵⁶'[e]}` : '1', { 'text-anchor': 'end', 'font-size': 12, class: 'boxed' });
    }
    for (const p of [0, 0.1, 0.2, 0.3, 0.4, 0.5]) txt(xs(p), B + 18, `${Math.round(p * 100)}%`, { 'font-size': 12, class: 'boxed' });
    txt((L + R) / 2, B + 42, 'flip probability per copy, p', { 'font-size': 12, fill: C.dim, class: 'minor' });
    el('line', { x1: L, y1: B, x2: R, y2: B, stroke: C.rule }, svg);
    for (const n of NS_) {
      let d = '';
      for (let i = 1; i <= 200; i++) { const p = (0.5 * i) / 200; d += (i > 1 ? 'L' : 'M') + xs(p).toFixed(1) + ' ' + ys(F(n, p)).toFixed(1); }
      const on = n === St.n;
      el('path', { d, fill: 'none', stroke: on ? C.acc : n === 1 ? C.ink : C.dim, 'stroke-width': on ? 2.6 : n === 1 ? 1.4 : 1.1, 'stroke-dasharray': n === 1 && !on ? '4 4' : 'none' }, svg);
    }
    // label the curves at p = 0.05 for bit flips, at the right for phase flips
    if (St.noise === 'bit') {
      for (const n of NS_) { const p = 0.06; if (F(n, p) > 1e-6) txt(xs(p) - 6, ys(F(n, p)), `n=${n}`, { 'text-anchor': 'end', 'font-size': 12, fill: n === St.n ? C.acc : C.mute, class: n === St.n ? '' : 'minor' }); }
    } else {
      for (const n of [1, 9]) txt(xs(0.02) + 6, ys(F(n, 0.02)) + (n === 1 ? 12 : -12), `n=${n}`, { 'text-anchor': 'start', 'font-size': 12, fill: C.mute, class: 'minor' });
    }
    const v = F(St.n, St.p);
    el('line', { x1: xs(St.p), y1: T, x2: xs(St.p), y2: B, stroke: C.ink, 'stroke-width': 1, opacity: 0.4 }, svg);
    el('circle', { cx: xs(St.p), cy: ys(v), r: 5, fill: C.acc }, svg);
  }
  const fmt = v => (v >= 0.001 ? `${(v * 100).toFixed(v >= 0.1 ? 1 : 2)}%` : v > 0 ? `1 in ${Math.round(1 / v).toLocaleString('en-US')}` : '0');
  function render() {
    ui.querySelectorAll('[data-n] button').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.v) === St.n));
    ui.querySelectorAll('[data-noise] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === St.noise));
    $('[data-p] output').textContent = `${(St.p * 100).toFixed(1)}%`;
    const v = F(St.n, St.p);
    $('[data-pl]').textContent = fmt(v);
    $('[data-pl2]').textContent = St.p === 0 ? 'no noise' : v < St.p ? `${(St.p / v).toFixed(St.p / v >= 10 ? 0 : 1)}× better than one copy` : v > St.p ? `${(v / St.p).toFixed(1)}× worse than one copy` : 'same as one copy';
    $('[data-mc]').textContent = St.sent.toLocaleString('en-US');
    $('[data-mc2]').textContent = St.sent ? `${St.bad.toLocaleString('en-US')} failed (${((100 * St.bad) / St.sent).toFixed(2)}%)` : 'press Send';
    const s = $('[data-strip]'); s.replaceChildren(...St.strip.map(b => { const e = document.createElement('span'); if (b) e.className = 'one'; e.textContent = b ? '✕' : ''; return e; }));
    draw();
  }
  function note() {
    if (St.noise === 'phase') return `For qubits, a block is a|${'0'.repeat(St.n)}⟩ + b|${'1'.repeat(St.n)}⟩. A Z on any one copy flips the sign between the two terms, and so does any odd number of them. The copies give the phase more places to be hit, so the block fails more often as n grows: ${fmt(F(St.n, St.p))} for n = ${St.n} against ${fmt(St.p)} for a bare qubit.`;
    if (St.n === 1) return 'One copy fails whenever it flips. Choose 3 copies and see the curve drop below this one for every p under 50%.';
    if (St.p >= 0.5) return 'At p = 50% each copy is a coin toss and no vote can recover the bit.';
    const k = Math.floor(St.n / 2) + 1;
    return `With ${St.n} copies the vote fails only when ${k} or more flip. For small p that is roughly ${binom(St.n, k)} × p<sup>${k}</sup>, so each extra pair of copies multiplies the error by another factor of about p.`;
  }
  function send() {
    for (let k = 0; k < 1000; k++) {
      let flips = 0; for (let i = 0; i < St.n; i++) if (Math.random() < St.p) flips++;
      const bad = St.noise === 'bit' ? flips > St.n / 2 : flips % 2 === 1;
      St.sent++; if (bad) St.bad++;
      if (k >= 960) St.strip.push(bad ? 1 : 0);
    }
    St.strip = St.strip.slice(-40);
    render();
    say(`${note()} Compare the running count with the curve: they should agree to within the scatter of random sampling.`);
  }
  const resetCount = () => { St.sent = 0; St.bad = 0; St.strip = []; };
  ui.querySelectorAll('[data-n] button').forEach(b => b.addEventListener('click', () => { St.n = Number(b.dataset.v); resetCount(); render(); say(note()); }));
  ui.querySelectorAll('[data-noise] button').forEach(b => b.addEventListener('click', () => { St.noise = b.dataset.v; resetCount(); render(); say(note()); }));
  $('[data-p] input').addEventListener('input', e => { St.p = Number(e.target.value); resetCount(); render(); say(note()); });
  $('[data-send]').addEventListener('click', send);
  $('[data-reset]').addEventListener('click', () => { resetCount(); render(); });
  render();
  say(note());
}

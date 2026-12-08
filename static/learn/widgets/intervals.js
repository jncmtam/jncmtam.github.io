// Confidence intervals from repeated experiments. Each experiment takes N shots of a qubit with P(0) = p,
// estimates p, and draws the usual 95% interval p_hat ± 1.96 sqrt(p_hat (1 - p_hat) / N).
// About 95% of the intervals should contain the true p, whatever N is; for small N and p near 0 or 1 they do not.
import { el } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const W = 520, X0 = 40, X1 = 500;

export default function mount(root) {
  const S = { p: 0.3, N: 100, batch: [], all: [], hits: 0 };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Error bars from repeated experiments</span><span>95% intervals</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px"></div>
      <div class="wg-side">
        <div class="wg-ctrl"><label>True probability of 0, p <output></output></label>
          <input type="range" min="0.01" max="0.99" step="0.01" value="0.3" aria-label="True probability p"></div>
        <div class="wg-ctrl"><span class="wg-lab">Shots per experiment, N</span>
          <div class="wg-seg" role="group" aria-label="Shots per experiment">${[10, 100, 1000, 10000].map(n => `<button type="button" data-n="${n}" aria-pressed="${n === 100}">${n.toLocaleString('en')}</button>`).join('')}</div></div>
        <div class="wg-row">
          <button type="button" class="wg-btn primary" data-run>Run 50 experiments</button>
          <button type="button" class="wg-btn" data-reset>Clear</button>
        </div>
        <div class="wg-read">
          <div class="wg-det"><h4>Intervals so far</h4><div class="p" data-tot>0</div></div>
          <div class="wg-det"><h4>Contain the true p</h4><div class="p" data-hit>–</div></div>
        </div>
        <p class="wg-note" data-se></p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const range = $('input[type=range]');
  const svg = el('svg', { viewBox: `0 0 ${W} 390`, role: 'img', 'aria-label': 'Confidence intervals and a histogram of estimates' }, $('.wg-stage'));
  const font = { 'font-family': 'Inter, system-ui, sans-serif' };
  const text = (x, y, s, a = {}) => { const t = el('text', { x, y, fill: C.dim, 'font-size': 12, 'text-anchor': 'middle', ...font, ...a }, svg); t.textContent = s; };

  const seTrue = () => Math.sqrt(S.p * (1 - S.p) / S.N);
  const win = () => [0, 1];

  function experiment() {
    let k = 0; for (let i = 0; i < S.N; i++) if (Math.random() < S.p) k++;
    const est = k / S.N, se = Math.sqrt(est * (1 - est) / S.N);
    return { est, lo: est - 1.96 * se, hi: est + 1.96 * se };
  }

  function render() {
    svg.innerHTML = '';
    const [lo, hi] = win(), sx = v => X0 + ((v - lo) / (hi - lo)) * (X1 - X0);
    const clip = v => Math.max(X0 - 6, Math.min(X1 + 6, sx(v)));
    $('output').textContent = S.p.toFixed(2);
    // intervals of the latest batch
    S.batch.forEach((r, i) => {
      const y = 14 + i * 5;
      const hit = r.lo <= S.p && S.p <= r.hi;
      el('line', { x1: clip(r.lo), y1: y, x2: Math.max(clip(r.hi), clip(r.lo) + 1), y2: y, stroke: hit ? C.dim : C.ink, 'stroke-width': hit ? 2 : 3 }, svg);
      el('circle', { cx: clip(r.est), cy: y, r: hit ? 1.6 : 2.4, fill: hit ? C.mute : C.ink }, svg);
    });
    if (!S.batch.length) text(W / 2, 130, 'Press “Run 50 experiments”', { 'font-size': 14 });
    // axis
    const ay = 272;
    el('line', { x1: X0, y1: ay, x2: X1, y2: ay, stroke: C.rule }, svg);
    const span = hi - lo, stepRaw = span / 5, mag = 10 ** Math.floor(Math.log10(stepRaw));
    const step = [1, 2, 5, 10].map(m => m * mag).find(s => s >= stepRaw);
    for (let t = Math.ceil(lo / step) * step; t <= hi + 1e-9; t += step) {
      el('line', { x1: sx(t), y1: ay, x2: sx(t), y2: ay + 5, stroke: C.rule }, svg);
      text(sx(t), ay + 18, t.toFixed(step < 0.01 ? 3 : 2));
    }
    // true p
    el('line', { x1: sx(S.p), y1: 6, x2: sx(S.p), y2: 382, stroke: C.acc, 'stroke-width': 2 }, svg);
    // histogram of all estimates
    const bins = 100, cnt = new Array(bins).fill(0);
    for (const e of S.all) { const b = Math.floor(((e - lo) / (hi - lo)) * bins); if (b >= 0 && b < bins) cnt[b]++; }
    const mx = Math.max(1, ...cnt), hy = 382, hh = 62, bw = (X1 - X0) / bins;
    cnt.forEach((n, b) => { if (n) el('rect', { x: X0 + b * bw + 0.5, y: hy - (hh * n) / mx, width: bw - 1, height: (hh * n) / mx, fill: C.mute, 'fill-opacity': 0.55 }, svg); });
    text(X0, 312, 'all estimates so far', { 'text-anchor': 'start', 'font-size': 11, fill: C.dim, class: 'minor' });

    const tot = S.all.length;
    $('[data-tot]').textContent = tot.toLocaleString('en');
    $('[data-hit]').textContent = tot ? `${(100 * S.hits / tot).toFixed(1)}%` : '–';
    $('[data-se]').innerHTML = `One experiment's standard error here is √(p(1−p)/N) = <b>${seTrue().toFixed(4)}</b>, so a 95% interval is about ±${(1.96 * seTrue()).toFixed(4)} wide.`;
    const foot = $('.wg-foot'), rate = tot ? S.hits / tot : 1, miss = S.batch.filter(r => !(r.lo <= S.p && S.p <= r.hi)).length;
    if (!tot) foot.innerHTML = 'Each experiment takes N shots, estimates p, and draws an interval of ±1.96 standard errors around its estimate. The green line is the true p.';
    else if (S.N <= 10 && (S.p < 0.15 || S.p > 0.85) && rate < 0.9) foot.innerHTML = `Only <b>${(100 * rate).toFixed(0)}%</b> of the intervals contain p. With 10 shots and p near the edge, many experiments see no 0s (or no 1s) at all, and the formula gives an interval of zero width. The normal approximation has broken down.`;
    else if (tot < 300) foot.innerHTML = `${miss} of these 50 intervals miss the true value (bright). Run more experiments: the fraction that contains p settles near 95%.`;
    else foot.innerHTML = `${(100 * rate).toFixed(1)}% of ${tot.toLocaleString('en')} intervals contain p. Change N: the bars shrink as 1/√N, and the fraction that misses stays about the same.`;
  }

  const clear = () => { S.batch = []; S.all = []; S.hits = 0; render(); };
  range.addEventListener('input', () => { S.p = Number(range.value); clear(); });
  ui.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => {
    S.N = Number(b.dataset.n); ui.querySelectorAll('[data-n]').forEach(x => x.setAttribute('aria-pressed', x === b)); clear();
  }));
  $('[data-run]').addEventListener('click', () => {
    S.batch = Array.from({ length: 50 }, experiment);
    for (const r of S.batch) { S.all.push(r.est); if (r.lo <= S.p && S.p <= r.hi) S.hits++; }
    render();
  });
  $('[data-reset]').addEventListener('click', clear);
  render();
}

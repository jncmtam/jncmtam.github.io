// Information carried by two pure qubit states, drawn in the x–z disc of the Bloch ball.
// The states sit at angles ±a/2 from the z axis, so their overlap is |<ψ1|ψ2>| = cos(a/2). Modes:
//   entropy      – mix them with weights p and 1 − p; compare the Shannon entropy of the labels with S(ρ)
//   holevo       – measure along an axis; the mutual information never exceeds the Holevo quantity χ
//   discriminate – tell them apart with the Helstrom measurement or unambiguously, and run trials
import { el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const D = Math.PI / 180;
const fx = (x, d = 3) => (Math.abs(x) < 5e-4 ? 0 : x).toFixed(d).replace('-', '−');
export const H2 = p => (p <= 1e-12 || p >= 1 - 1e-12 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p));
export const S = r => H2((1 + Math.min(1, r)) / 2); // entropy of a qubit with Bloch length r

/** the two states' Bloch vectors (x, z) for opening angle a (radians) */
export const states = a => [[Math.sin(a / 2), Math.cos(a / 2)], [-Math.sin(a / 2), Math.cos(a / 2)]];
export function mix(a, p) { const [s1, s2] = states(a); return [p * s1[0] + (1 - p) * s2[0], p * s1[1] + (1 - p) * s2[1]]; }
export const chi = (a, p) => S(Math.hypot(...mix(a, p))); // pure states: χ = S(ρ)
/** mutual information between the label and a ±1 measurement along the axis at angle m from z */
export function mutual(a, p, m) {
  const n = [Math.sin(m), Math.cos(m)], [s1, s2] = states(a);
  const q1 = (1 + n[0] * s1[0] + n[1] * s1[1]) / 2, q2 = (1 + n[0] * s2[0] + n[1] * s2[1]) / 2;
  return H2(p * q1 + (1 - p) * q2) - p * H2(q1) - (1 - p) * H2(q2);
}
export function bestMutual(a, p) { let b = 0, bm = 0; for (let k = 0; k <= 720; k++) { const m = (k / 720) * Math.PI, v = mutual(a, p, m); if (v > b) { b = v; bm = m; } } return { I: b, m: bm }; }
export const helstrom = (a, p = 0.5) => 0.5 * (1 + Math.sqrt(Math.max(0, 1 - 4 * p * (1 - p) * Math.cos(a / 2) ** 2)));
export const usd = a => 1 - Math.cos(a / 2); // equal priors

const slider = (key, label, min, max, step, aria) => `<div class="wg-ctrl"><label>${label} <output data-o="${key}"></output></label><input type="range" min="${min}" max="${max}" step="${step}" data-r="${key}" aria-label="${aria}"></div>`;

export default function mount(root) {
  const mode = root.dataset.mode || 'entropy';
  const St = { a: 90, p: 0.5, m: 0, strat: 'hel', trials: null };
  if (mode === 'holevo') St.m = 20;
  const TITLES = { entropy: 'Mixing two states', holevo: 'How much can a measurement learn?', discriminate: 'Telling two states apart' };
  const controls = slider('a', 'Angle between the states', 0, 180, 1, 'Angle between the two states on the Bloch sphere, in degrees')
    + (mode !== 'discriminate' ? slider('p', 'Probability of state 1', 0, 1, 0.01, 'Probability of the first state') : '')
    + (mode === 'holevo' ? slider('m', 'Measurement axis', 0, 180, 1, 'Angle of the measurement axis from z, in degrees') + '<div class="wg-row"><button type="button" class="wg-btn primary" data-best>Find the best axis</button></div>' : '')
    + (mode === 'discriminate' ? '<div class="wg-ctrl"><span class="wg-lab">Strategy</span><div class="wg-seg" data-st><button type="button" data-v="hel">Fewest errors</button><button type="button" data-v="usd">Never wrong</button></div></div><div class="wg-row"><button type="button" class="wg-btn primary" data-run>Run 1,000 trials</button></div>' : '');
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · ${TITLES[mode]}</span><span data-hd></span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px"></div>
      <div class="wg-side">
        ${controls}
        <div class="wg-read">
          <div class="wg-det"><h4 data-h1></h4><div class="p" data-v1></div><div class="cnt" data-c1></div></div>
          <div class="wg-det"><h4 data-h2></h4><div class="p" data-v2></div><div class="cnt" data-c2></div></div>
        </div>
        <p class="wg-note" data-note></p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };
  const set = (k, v) => { const o = ui.querySelector(`[data-o="${k}"]`); if (o) o.textContent = v; };
  const read = (a, b, note = '') => { $('[data-h1]').textContent = a[0]; $('[data-v1]').textContent = a[1]; $('[data-c1]').textContent = a[2]; $('[data-h2]').textContent = b[0]; $('[data-v2]').textContent = b[1]; $('[data-c2]').textContent = b[2]; $('[data-note]').innerHTML = note; };
  ui.querySelectorAll('[data-r]').forEach(inp => { inp.value = St[inp.dataset.r]; });

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 420 470'); svg.setAttribute('role', 'img'); svg.style.width = '100%'; svg.style.height = 'auto';
  $('.wg-stage').appendChild(svg);
  const g = el('g', {}, svg);
  const cx = 210, cy = 150, R = 118, P = ([x, z], k = 1) => [cx + R * k * x, cy - R * k * z];
  const pt = (v, fill, r = 6) => { const [X, Y] = P(v); el('circle', { cx: X, cy: Y, r, fill, stroke: '#131314', 'stroke-width': 2 }, g); };
  const seg = (a, b, style) => { const [x1, y1] = P(a), [x2, y2] = P(b); el('line', { x1, y1, x2, y2, ...style }, g); };
  const txt = (x, y, s, fill, extra = {}) => { el('text', { x, y, fill, 'font-size': 13, ...extra }, g).textContent = s; };

  function disc() {
    el('circle', { cx, cy, r: R, fill: '#161615', stroke: '#45453F', 'stroke-width': 1.2 }, g);
    seg([0, -1.1], [0, 1.1], { stroke: C.rule }); seg([-1.1, 0], [1.1, 0], { stroke: C.rule });
    const lab = [[[0, 1.2], '|0⟩'], [[0, -1.2], '|1⟩'], [[1.22, 0], '|+⟩'], [[-1.22, 0], '|−⟩']];
    for (const [v, s] of lab) { const [X, Y] = P(v); txt(X, Y + 5, s, C.dim, { 'text-anchor': 'middle', 'font-size': 15 }); }
  }
  // chart frame below the disc
  const X0 = 46, X1 = 405, Y0 = 318, Y1 = 440;
  function frame(xlab, ylab, ymax, xt) {
    el('rect', { x: X0, y: Y0, width: X1 - X0, height: Y1 - Y0, fill: 'none', stroke: C.faint }, g);
    txt(X0 - 6, Y0 + 4, ymax, C.dim, { 'text-anchor': 'end', 'font-size': 11 }); txt(X0 - 6, Y1 + 4, '0', C.dim, { 'text-anchor': 'end', 'font-size': 11 });
    xt.forEach(([f, s]) => txt(X0 + f * (X1 - X0), Y1 + 15, s, C.dim, { 'text-anchor': f === 0 ? 'start' : f === 1 ? 'end' : 'middle', 'font-size': 11 }));
    txt((X0 + X1) / 2, Y1 + 30, xlab, C.mute, { 'text-anchor': 'middle', 'font-size': 12, class: 'minor' });
    txt(X0, Y0 - 8, ylab, C.mute, { 'font-size': 12 });
  }
  const path = (f, n, sx, sy, style) => el('path', { d: [...Array(n + 1).keys()].map(k => { const t = k / n; return `${k ? 'L' : 'M'}${sx(t).toFixed(1)} ${sy(f(t)).toFixed(1)}`; }).join(''), fill: 'none', ...style }, g);

  function render() {
    g.replaceChildren(); disc();
    const a = St.a * D, p = St.p, [s1, s2] = states(a), r = mix(a, p), ov = Math.cos(a / 2);
    set('a', `${St.a}°`); set('p', p.toFixed(2)); set('m', `${St.m}°`);
    $('[data-hd]').textContent = `overlap |⟨ψ₁|ψ₂⟩| = ${fx(ov, 2)}`;
    const sx = t => X0 + t * (X1 - X0), sy = v => Y1 - v * (Y1 - Y0);
    if (mode === 'entropy' || mode === 'holevo') {
      seg(s1, s2, { stroke: C.dim, 'stroke-dasharray': '3 4' });
      pt(s1, C.ink); pt(s2, C.ink); pt(r, C.acc, 7);
      const [X1p, Y1p] = P(s1, 1.12), [X2p, Y2p] = P(s2, 1.12);
      txt(X1p + 4, Y1p, 'ψ₁', C.ink, { class: 'minor' }); txt(X2p - 4, Y2p, 'ψ₂', C.ink, { 'text-anchor': 'end', class: 'minor' });
    }
    if (mode === 'entropy') {
      const Sv = S(Math.hypot(...r)), Hp = H2(p);
      frame('Length of the Bloch vector', 'S(ρ), bits', '1', [[0, '0'], [0.5, '0.5'], [1, '1']]);
      path(t => S(t), 100, sx, sy, { stroke: C.acc, 'stroke-width': 2 });
      el('line', { x1: X0, y1: sy(Hp), x2: X1, y2: sy(Hp), stroke: C.ink, 'stroke-dasharray': '4 3', opacity: 0.7 }, g);
      txt(X1 - 4, sy(Hp) - 5, `H(p) = ${fx(Hp, 2)}`, C.ink, { 'text-anchor': 'end', 'font-size': 11, class: 'minor' });
      el('circle', { cx: sx(Math.hypot(...r)), cy: sy(Sv), r: 5.5, fill: C.acc, stroke: '#131314', 'stroke-width': 2 }, g);
      read(['Shannon entropy H(p)', `${fx(Hp)} bits`, 'of the labels 1, 2'], ['Von Neumann S(ρ)', `${fx(Sv)} bits`, `1,000 copies fit in about ${Math.ceil(1000 * Sv)} qubits`],
        `S(ρ) ≤ H(p), with equality only when the states are orthogonal (angle 180°).`);
      say(St.a > 178 ? 'Orthogonal states: the mixture is as uncertain as the labels, S(ρ) = H(p).'
        : St.a < 2 ? 'The two states are the same: the mixture is pure and S(ρ) = 0, whatever the labels.'
          : 'Overlapping states make a purer mixture than the labels suggest: S(ρ) is below H(p).');
    }
    if (mode === 'holevo') {
      const m = St.m * D, n = [Math.sin(m), Math.cos(m)];
      seg(n.map(x => -x), n.map(x => x), { stroke: C.acc, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' });
      // arrowhead at the + end, and a "+" label just inside the disc, off to the side of the axis
      const [Xn, Yn] = P(n), ux = n[0], uz = -n[1];
      el('path', { d: `M${Xn} ${Yn} l${(-9 * ux - 5 * uz).toFixed(1)} ${(-9 * uz + 5 * ux).toFixed(1)} l${(10 * uz).toFixed(1)} ${(-10 * ux).toFixed(1)} z`, fill: C.acc }, g);
      const [Xl, Yl] = P(n, 0.8); txt(Xl - 12 * uz, Yl + 12 * ux + 5, '+', C.acc, { 'font-size': 15, 'text-anchor': 'middle' });
      const I = mutual(a, p, m), X = chi(a, p), Hp = H2(p), best = bestMutual(a, p);
      frame('Measurement axis, angle from z', 'bits', fx(Math.max(Hp, 0.05), 2), [[0, '0°'], [0.5, '90°'], [1, '180°']]);
      const top = Math.max(Hp, 0.05), syb = v => Y1 - (v / top) * (Y1 - Y0);
      path(t => mutual(a, p, t * Math.PI), 180, sx, syb, { stroke: C.acc, 'stroke-width': 2 });
      el('line', { x1: X0, y1: syb(X), x2: X1, y2: syb(X), stroke: C.ink, 'stroke-dasharray': '4 3' }, g);
      txt(X1 - 4, syb(X) - 5, `χ = ${fx(X, 2)}`, C.ink, { 'text-anchor': 'end', 'font-size': 11 });
      if (Hp - X > 0.04) { el('line', { x1: X0, y1: syb(Hp), x2: X1, y2: syb(Hp), stroke: C.dim, 'stroke-dasharray': '2 3' }, g); txt(X0 + 4, syb(Hp) + 13, `H(X) = ${fx(Hp, 2)}`, C.dim, { 'font-size': 11, class: 'minor' }); }
      el('circle', { cx: sx(m / Math.PI), cy: syb(I), r: 5.5, fill: C.acc, stroke: '#131314', 'stroke-width': 2 }, g);
      read(['Information gained', `${fx(I)} bits`, `best axis: ${fx(best.I)} bits at ${Math.round(best.m / D)}°`], ['Holevo bound χ', `${fx(X)} bits`, `the labels hold H(X) = ${fx(Hp)} bits`],
        'For pure states χ = S(ρ). No measurement on a single copy learns more than χ.');
      say(I > X - 1e-3 ? 'This measurement reaches χ, which happens only in special cases such as orthogonal states.'
        : `This axis learns ${fx(I, 3)} bits of the ${fx(Hp, 3)} bits in the label. Every axis stays below χ = ${fx(X, 3)}.`);
    }
    if (mode === 'discriminate') {
      pt(s1, C.ink); pt(s2, C.ink);
      const [X1p, Y1p] = P(s1, 1.12), [X2p, Y2p] = P(s2, 1.12);
      txt(X1p + 4, Y1p, 'ψ₁', C.ink); txt(X2p - 4, Y2p, 'ψ₂', C.ink, { 'text-anchor': 'end' });
      ui.querySelectorAll('[data-st] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === St.strat));
      let succ, err, inc;
      if (St.strat === 'hel') {
        // measure along x: + means ψ1
        seg([-1.15, 0], [1.15, 0], { stroke: C.acc, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' });
        txt(...P([1.02, 0.08]), 'guess ψ₁', C.acc, { 'font-size': 12, class: 'minor' }); txt(...P([-1.02, 0.08]), 'guess ψ₂', C.acc, { 'font-size': 12, 'text-anchor': 'end', class: 'minor' });
        succ = helstrom(a); err = 1 - succ; inc = 0;
      } else {
        // POVM elements along the antipodes of the states, and an inconclusive element along z
        const c = 1 / (1 + ov), e1 = s2.map(x => -x), e2 = s1.map(x => -x);
        for (const [e, lab] of [[e1, 'says ψ₁'], [e2, 'says ψ₂']]) { seg([0, 0], e.map(x => x * c), { stroke: C.acc, 'stroke-width': 3 }); const [X, Y] = P(e, 1.05); txt(X, Y + (e[1] < 0 ? 14 : -4), lab, C.acc, { 'font-size': 12, 'text-anchor': e[0] > 0 ? 'start' : 'end', class: 'minor' }); }
        // the inconclusive element is (2·ov/(1 + ov))·|0⟩⟨0|; segment lengths show each element's weight
        const wq = 2 * ov / (1 + ov);
        seg([0, 0], [0, Math.max(0.04, wq)], { stroke: C.mute, 'stroke-width': 3, 'stroke-dasharray': '4 3' });
        const [Xq, Yq] = P([0, Math.max(0.04, wq) + 0.08]); txt(Xq + 6, Yq, 'don\'t know', C.mute, { 'font-size': 12, class: 'minor' });
        succ = usd(a); err = 0; inc = ov;
      }
      // bars for success, error, inconclusive
      const bars = [['correct', succ, C.acc], ['wrong', err, C.ink], ['don\'t know', inc, C.dim]], bw = (X1 - X0) / 3;
      txt(X0, Y0 - 8, 'Probabilities, exact (bars) and from trials (ticks)', C.mute, { 'font-size': 12, class: 'minor' });
      bars.forEach(([lab, v, col], i) => {
        const x = X0 + i * bw + 14, w = bw - 28, hgt = v * (Y1 - Y0);
        el('rect', { x, y: Y1 - hgt, width: w, height: Math.max(0.5, hgt), fill: col, opacity: 0.85 }, g);
        txt(x + w / 2, Y1 + 15, lab, C.mute, { 'text-anchor': 'middle', 'font-size': 12 });
        txt(x + w / 2, Y1 - hgt - 6, fx(v, 3), C.ink, { 'text-anchor': 'middle', 'font-size': 12 });
        if (St.trials && St.trials.strat === St.strat && St.trials.a === St.a) { const f = St.trials.c[i] / 1000, y = Y1 - f * (Y1 - Y0); el('line', { x1: x - 6, y1: y, x2: x + w + 6, y2: y, stroke: C.ink, 'stroke-width': 2 }, g); }
      });
      el('line', { x1: X0, y1: Y1, x2: X1, y2: Y1, stroke: C.rule }, g);
      read(['Success', fx(succ), St.strat === 'hel' ? '½(1 + √(1 − |⟨ψ₁|ψ₂⟩|²))' : '1 − |⟨ψ₁|ψ₂⟩|'], [St.strat === 'hel' ? 'Error' : 'Inconclusive', fx(St.strat === 'hel' ? err : inc), St.strat === 'hel' ? 'never zero unless orthogonal' : 'but never wrong'],
        St.trials && St.trials.strat === St.strat && St.trials.a === St.a ? `Last run: ${St.trials.c[0]} correct, ${St.trials.c[1]} wrong, ${St.trials.c[2]} inconclusive out of 1,000.` : 'Each trial picks ψ₁ or ψ₂ with probability ½.');
      say(St.strat === 'hel' ? 'The best measurement for the fewest errors is along the axis that splits the two states symmetrically. It always answers, and is sometimes wrong.'
        : 'A three-outcome measurement never confuses the states: each conclusive outcome is impossible for one of them. The price is a "don\'t know" outcome, with probability equal to the overlap.');
    }
  }
  ui.querySelectorAll('[data-r]').forEach(inp => inp.addEventListener('input', () => { St[inp.dataset.r] = Number(inp.value); render(); }));
  if (mode === 'holevo') $('[data-best]').addEventListener('click', () => { St.m = Math.round(bestMutual(St.a * D, St.p).m / D); ui.querySelector('[data-r="m"]').value = St.m; render(); });
  if (mode === 'discriminate') {
    ui.querySelectorAll('[data-st] button').forEach(b => b.addEventListener('click', () => { St.strat = b.dataset.v; render(); }));
    $('[data-run]').addEventListener('click', () => {
      const a = St.a * D, ov = Math.cos(a / 2), c = [0, 0, 0];
      const [s1, s2] = states(a), cc = 1 / (1 + ov);
      for (let k = 0; k < 1000; k++) {
        const first = Math.random() < 0.5, s = first ? s1 : s2, u = Math.random();
        if (St.strat === 'hel') {
          const plus = u < (1 + s[0]) / 2; // outcome + of the x measurement means "ψ₁"
          c[plus === first ? 0 : 1]++;
        } else {
          // E₁ = c·|ψ₂⊥⟩⟨ψ₂⊥| has Bloch vector −s₂, so P(E₁ | s) = c·(1 − s·s₂)/2; likewise E₂
          const pe1 = cc * (1 - (s[0] * s2[0] + s[1] * s2[1])) / 2, pe2 = cc * (1 - (s[0] * s1[0] + s[1] * s1[1])) / 2;
          const out = u < pe1 ? 1 : u < pe1 + pe2 ? 2 : 0;
          c[out === 0 ? 2 : (out === 1) === first ? 0 : 1]++;
        }
      }
      St.trials = { strat: St.strat, a: St.a, c }; render();
    });
  }
  render();
}

// One qubit as a point in the Bloch ball. A density matrix is ρ = (I + x X + y Y + z Z)/2 with |r| ≤ 1:
// the surface holds pure states, the inside mixed ones. Modes:
//   mixed    – choose r; see ρ, its purity and eigenvalues, and two different ensembles that give the same ρ
//   reduced  – one half of a two-qubit pure state; the more B records about A, the shorter A's vector
//   channel  – bit flip, phase flip, depolarizing, amplitude damping: the ball is squeezed into an ellipsoid
//   decay    – free precession with T1 and T2, an optional spread of detunings and a spin echo
//   distance – two states, their trace distance and fidelity, and what depolarizing does to both
import { Sphere, el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const D = Math.PI / 180;
const fx = (x, d = 3) => (Math.abs(x) < 5e-4 ? 0 : x).toFixed(d).replace('-', '−');
const len = v => Math.hypot(v[0], v[1], v[2]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const H2 = p => (p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p));
export const entropy = r => H2((1 + Math.min(1, len(r))) / 2);
export const purity = r => (1 + dot(r, r)) / 2;
export const vec = (r, th, ph) => [r * Math.sin(th) * Math.cos(ph), r * Math.sin(th) * Math.sin(ph), r * Math.cos(th)];

/** ρ as text, two rows */
export function rhoText(r) {
  const [x, y, z] = r, c = (re, im) => (Math.abs(im) < 5e-4 ? fx(re) : `${fx(re)}${im < 0 ? '−' : '+'}${fx(Math.abs(im))}i`);
  return [`${fx((1 + z) / 2)}   ${c(x / 2, -y / 2)}`, `${c(x / 2, y / 2)}   ${fx((1 - z) / 2)}`];
}

/** chord through r along unit u, ending on the sphere: endpoints and the weight of the first */
export function chord(r, u) {
  const b = dot(r, u), disc = Math.sqrt(Math.max(0, b * b - dot(r, r) + 1)), t1 = -b + disc, t2 = -b - disc;
  const A = r.map((x, i) => x + t1 * u[i]), B = r.map((x, i) => x + t2 * u[i]);
  return { A, B, w: t1 - t2 > 1e-9 ? -t2 / (t1 - t2) : 1 };
}

// channels as affine maps r -> T r + t on the Bloch ball (T diagonal here)
export const CHANNELS = {
  bit: { name: 'Bit flip', map: p => ({ T: [1, 1 - 2 * p, 1 - 2 * p], t: [0, 0, 0] }),
    kraus: p => [`√${fx(1 - p, 2)} · I`, `√${fx(p, 2)} · X`], note: 'X with probability p' },
  phase: { name: 'Phase flip', map: p => ({ T: [1 - 2 * p, 1 - 2 * p, 1], t: [0, 0, 0] }),
    kraus: p => [`√${fx(1 - p, 2)} · I`, `√${fx(p, 2)} · Z`], note: 'Z with probability p' },
  dep: { name: 'Depolarizing', map: p => ({ T: [1 - p, 1 - p, 1 - p], t: [0, 0, 0] }),
    kraus: p => [`√${fx(1 - 3 * p / 4, 2)} · I`, `√${fx(p / 4, 2)} · X`, `√${fx(p / 4, 2)} · Y`, `√${fx(p / 4, 2)} · Z`], note: 'replaced by I/2 with probability p' },
  amp: { name: 'Amplitude damping', map: g => ({ T: [Math.sqrt(1 - g), Math.sqrt(1 - g), 1 - g], t: [0, 0, g] }),
    kraus: g => [`[[1, 0], [0, ${fx(Math.sqrt(1 - g), 2)}]]`, `[[0, ${fx(Math.sqrt(g), 2)}], [0, 0]]`], note: '|1⟩ decays to |0⟩ with probability γ' },
};
export function applyN(ch, p, r, n) {
  const { T, t } = CHANNELS[ch].map(p);
  let v = r.slice();
  for (let k = 0; k < n; k++) v = v.map((x, i) => T[i] * x + t[i]);
  return v;
}

/** Bloch vector of one spin after time t: precession at detuning d (cycles per unit time), relaxation T1, T2, optional π pulse about x at te */
export function spin(r0, t, d, T1, T2, te = null) {
  const free = (r, s) => {
    const a = 2 * Math.PI * d * s, c = Math.cos(a), sn = Math.sin(a), e2 = Math.exp(-s / T2);
    return [(r[0] * c - r[1] * sn) * e2, (r[0] * sn + r[1] * c) * e2, 1 + (r[2] - 1) * Math.exp(-s / T1)];
  };
  if (te === null || t <= te) return free(r0, t);
  const m = free(r0, te);
  return free([m[0], -m[1], -m[2]], t - te);
}
// fixed Gaussian quantiles, so the ensemble is the same every frame
const NQ = 41, QUANT = [...Array(NQ).keys()].map(k => { const u = (k + 0.5) / NQ; // inverse normal by bisection on erf
  let lo = -5, hi = 5; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (0.5 * (1 + erf(m / Math.SQRT2)) < u) lo = m; else hi = m; } return (lo + hi) / 2; });
function erf(x) { const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a);
  return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a)); }
export function ensemble(r0, t, d, sig, T1, T2, te = null) {
  if (!sig) return spin(r0, t, d, T1, T2, te);
  const s = [0, 0, 0];
  for (const q of QUANT) { const v = spin(r0, t, d + sig * q, T1, T2, te); s[0] += v[0] / NQ; s[1] += v[1] / NQ; s[2] += v[2] / NQ; }
  return s;
}
/** fidelity (squared form) and trace distance of two qubit states */
export function fid(a, b) { return (1 + dot(a, b) + Math.sqrt(Math.max(0, (1 - dot(a, a)) * (1 - dot(b, b))))) / 2; }
export const tdist = (a, b) => len(a.map((x, i) => x - b[i])) / 2;

const slider = (key, label, min, max, step, aria) => `<div class="wg-ctrl"><label>${label} <output data-o="${key}"></output></label><input type="range" min="${min}" max="${max}" step="${step}" data-r="${key}" aria-label="${aria}"></div>`;

export default function mount(root) {
  const mode = root.dataset.mode || 'mixed';
  const S = {
    r: 0.6, th: 50, ph: 30, u: null, // mixed
    p: 0.5, be: 120, // reduced
    ch: 'amp', q: 0.3, n: 1, // channel
    T1: Number(root.dataset.t1 || 100), T2: Number(root.dataset.t2 || 80), det: Number(root.dataset.det || 0.05), sig: Number(root.dataset.sig || 0), echo: false, start: 'plus', t: 0, timer: 0, // decay
    th1: 30, r1: 1, th2: 110, r2: 1, dp: 0, // distance
  };
  const unit = root.dataset.unit || 'µs', funit = root.dataset.funit || 'MHz';
  const tp = x => (x >= 999.5 ? Math.round(x).toLocaleString('en-US') : x.toPrecision(3));
  const TITLES = { mixed: 'Mixed states in the Bloch ball', reduced: 'Half of an entangled pair', channel: 'A channel squeezes the ball', decay: 'Relaxation and dephasing', distance: 'How far apart are two states?' };
  const controls = {
    mixed: slider('r', 'Length of the Bloch vector', 0, 1, 0.01, 'Length of the Bloch vector') + slider('th', 'Tilt θ', 0, 180, 1, 'Tilt in degrees') + slider('ph', 'Turn φ', 0, 359, 1, 'Turn in degrees')
      + `<div class="wg-row"><button type="button" class="wg-btn primary" data-ens>Show another ensemble</button></div>`,
    reduced: slider('p', 'Weight of the |0⟩ branch', 0, 1, 0.01, 'Weight of the first branch') + slider('be', 'How different B\'s records are', 0, 180, 1, 'Angle between the two states of B, in degrees'),
    channel: `<div class="wg-ctrl"><span class="wg-lab">Channel</span><div class="wg-seg" data-ch>${Object.entries(CHANNELS).map(([k, v]) => `<button type="button" data-v="${k}">${v.name}</button>`).join('')}</div></div>`
      + slider('q', 'Strength', 0, 1, 0.01, 'Strength of the channel') + slider('n', 'Times applied', 1, 8, 1, 'Number of times the channel is applied')
      + slider('th', 'Input tilt θ', 0, 180, 1, 'Tilt of the input state') + slider('ph', 'Input turn φ', 0, 359, 1, 'Turn of the input state'),
    decay: `<div class="wg-ctrl"><span class="wg-lab">Start in</span><div class="wg-seg" data-st><button type="button" data-v="plus">|+⟩, for T2</button><button type="button" data-v="one">|1⟩, for T1</button></div></div>`
      + slider('T1', 'T1', 1, 3, 0.01, 'T1, logarithmic') + slider('T2', 'T2', 0, 3.3, 0.01, 'T2, logarithmic')
      + slider('det', 'Detuning', 0, 0.2, 0.001, 'Detuning') + slider('sig', 'Spread of detunings', 0, 0.02, 0.0005, 'Spread of detunings')
      + `<label class="wg-check"><input type="checkbox" data-echo> Spin echo: a π pulse halfway</label>`
      + slider('t', 'Time', 0, 1, 0.001, 'Time') + `<div class="wg-row"><button type="button" class="wg-btn primary" data-play>Play</button></div>`,
    distance: slider('th1', 'State 1: tilt θ', 0, 180, 1, 'Tilt of state 1') + slider('r1', 'State 1: length', 0, 1, 0.01, 'Length of state 1')
      + slider('th2', 'State 2: tilt θ', 0, 180, 1, 'Tilt of state 2') + slider('r2', 'State 2: length', 0, 1, 0.01, 'Length of state 2')
      + slider('dp', 'Depolarize both, p', 0, 1, 0.01, 'Depolarizing strength applied to both'),
  };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · ${TITLES[mode]}</span><span data-hd></span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px"></div>
      <div class="wg-side">
        ${controls[mode]}
        <div class="wg-read">
          <div class="wg-det"><h4 data-h1></h4><div class="p" data-v1></div><div class="cnt" data-c1></div></div>
          <div class="wg-det"><h4 data-h2></h4><div class="p" data-v2></div><div class="cnt" data-c2></div></div>
        </div>
        <div class="wg-state" data-mat style="white-space:pre-wrap;font-size:13px;line-height:1.6"></div>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };
  const set = (k, v) => { const o = ui.querySelector(`[data-o="${k}"]`); if (o) o.textContent = v; };
  const read = (a, b, c) => { $('[data-h1]').textContent = a[0]; $('[data-v1]').textContent = a[1]; $('[data-c1]').textContent = a[2]; $('[data-h2]').textContent = b[0]; $('[data-v2]').textContent = b[1]; $('[data-c2]').textContent = b[2]; $('[data-mat]').textContent = c; $('[data-mat]').style.display = c ? '' : 'none'; };

  const svg = document.createElementNS(NS, 'svg');
  const two = mode === 'reduced', tall = mode === 'decay';
  svg.setAttribute('viewBox', `0 0 420 ${tall ? 470 : two ? 300 : 360}`); svg.setAttribute('role', 'img'); svg.style.width = '100%'; svg.style.height = 'auto';
  $('.wg-stage').appendChild(svg);
  const sph = two ? new Sphere(svg, { cx: 105, cy: 150, R: 82 }) : new Sphere(svg, { cx: 210, cy: tall ? 165 : 180, R: tall ? 118 : 130 });
  const sphB = two ? new Sphere(svg, { cx: 315, cy: 150, R: 82 }) : null;
  const over = el('g', {}, svg);
  const dotAt = (s, v, fill, r = 5) => { const [X, Y] = s.pt(v); el('circle', { cx: X, cy: Y, r, fill, stroke: '#131314', 'stroke-width': 1.5 }, over); };
  const segment = (s, a, b, style) => { const [x1, y1] = s.pt(a), [x2, y2] = s.pt(b); el('line', { x1, y1, x2, y2, ...style }, over); };
  const curve = (s, pts, style) => { el('path', { d: pts.map((v, i) => { const [X, Y] = s.pt(v); return `${i ? 'L' : 'M'}${X.toFixed(1)} ${Y.toFixed(1)}`; }).join(''), fill: 'none', ...style }, over); };

  // initial slider values
  const init = { r: S.r, th: S.th, ph: S.ph, p: S.p, be: S.be, q: S.q, n: S.n, T1: Math.log10(S.T1), T2: Math.log10(S.T2), det: S.det, sig: S.sig, t: 0, th1: S.th1, r1: S.r1, th2: S.th2, r2: S.r2, dp: S.dp };
  if (mode === 'channel') { S.th = 60; S.ph = 20; init.th = 60; init.ph = 20; }
  ui.querySelectorAll('[data-r]').forEach(inp => { inp.value = init[inp.dataset.r]; });
  const tmax = () => (S.start === 'one' ? 3 * S.T1 : 2 * S.T2);

  function render() {
    over.replaceChildren();
    if (mode === 'mixed') {
      const r = vec(S.r, S.th * D, S.ph * D);
      sph.draw({ r });
      set('r', S.r.toFixed(2)); set('th', `${S.th}°`); set('ph', `${S.ph}°`);
      const n = len(r), e = n > 1e-9 ? r.map(x => x / n) : [0, 0, 1];
      const eig = chord(r, e);
      segment(sph, eig.A, eig.B, { stroke: C.acc, 'stroke-width': 1.5, 'stroke-dasharray': '5 4', opacity: 0.8 });
      dotAt(sph, eig.A, C.acc, 4.5); dotAt(sph, eig.B, C.acc, 4.5);
      let other = '';
      if (S.u) {
        const o = chord(r, S.u);
        segment(sph, o.A, o.B, { stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '2 3' });
        dotAt(sph, o.A, C.ink, 4.5); dotAt(sph, o.B, C.ink, 4.5);
        other = `\nwhite: ${fx(o.w, 2)} of one pure state + ${fx(1 - o.w, 2)} of another`;
      }
      $('[data-hd]').textContent = n > 0.995 ? 'pure' : n < 0.005 ? 'maximally mixed' : 'mixed';
      read(['Purity Tr ρ²', fx(purity(r)), '1 for pure states, ½ at the centre'], ['Eigenvalues', `${fx((1 + n) / 2, 2)}, ${fx((1 - n) / 2, 2)}`, '(1 ± |r|)/2'],
        `ρ =\n${rhoText(r).join('\n')}\ngreen: ${fx((1 + n) / 2, 2)} and ${fx((1 - n) / 2, 2)} of the two eigenstates${other}`);
      if (!$('.wg-foot').innerHTML) say('Every point inside the ball is a mixture of pure states on the surface. The green chord is the mixture of the two eigenstates.');
    }
    if (mode === 'reduced') {
      const p = S.p, b = S.be * D, rA = [2 * Math.sqrt(p * (1 - p)) * Math.cos(b / 2), 0, 2 * p - 1];
      const rB = [(1 - p) * Math.sin(b), 0, p + (1 - p) * Math.cos(b)];
      sph.draw({ r: rA }); sphB.draw({ r: rB, ghost: [Math.sin(b), 0, Math.cos(b)] });
      el('text', { x: 105, y: 286, fill: C.mute, 'font-size': 13, 'text-anchor': 'middle' }, over).textContent = 'Qubit A alone';
      el('text', { x: 315, y: 286, fill: C.mute, 'font-size': 13, 'text-anchor': 'middle' }, over).textContent = 'Qubit B alone';
      set('p', p.toFixed(2)); set('be', `${S.be}°`);
      const n = len(rA), l1 = (1 + n) / 2, S1 = H2(l1);
      $('[data-hd]').textContent = S1 < 1e-3 ? 'product state' : S1 > 0.999 ? 'maximally entangled' : 'entangled';
      const chi = `${fx(Math.cos(b / 2), 2)}|0⟩ + ${fx(Math.sin(b / 2), 2)}|1⟩`;
      read(['Schmidt weights', `${fx(l1, 2)}, ${fx(1 - l1, 2)}`, 'eigenvalues of ρ_A, and of ρ_B'], ['Entanglement entropy', `${fx(S1, 3)} bits`, 'S(ρ_A) = S(ρ_B)'],
        `|ψ⟩ = √${fx(p, 2)} |0⟩|0⟩ + √${fx(1 - p, 2)} |1⟩|χ⟩\n|χ⟩ = ${chi}\nρ_A =\n${rhoText(rA).join('\n')}`);
      say(S.be < 3 ? 'B holds the same state in both branches, so it records nothing about A: A is pure, on the surface.'
        : S.be > 177 ? 'B\'s two states are orthogonal: B holds a perfect record of A, and A\'s coherence is gone. Its vector lies on the z axis.'
          : 'The more distinguishable B\'s two states, the more B "knows" about A, and the shorter A\'s Bloch vector. Both vectors always have the same length.');
    }
    if (mode === 'channel') {
      const r = vec(1, S.th * D, S.ph * D), out = applyN(S.ch, S.q, r, S.n), ch = CHANNELS[S.ch];
      sph.draw({ r: out, ghost: r });
      // the image of the sphere: images of the three great circles
      for (const [u, v] of [[[1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1]]]) {
        const pts = [...Array(97).keys()].map(k => { const a = (k / 96) * 2 * Math.PI; return applyN(S.ch, S.q, u.map((x, i) => Math.cos(a) * x + Math.sin(a) * v[i]), S.n); });
        curve(sph, pts, { stroke: C.acc, 'stroke-width': 1.6, opacity: 0.7 });
      }
      const ctr = applyN(S.ch, S.q, [0, 0, 0], S.n);
      dotAt(sph, ctr, C.acc, 3.5);
      ui.querySelectorAll('[data-ch] button').forEach(bt => bt.setAttribute('aria-pressed', bt.dataset.v === S.ch));
      set('q', `${S.ch === 'amp' ? 'γ' : 'p'} = ${S.q.toFixed(2)}`); set('n', S.n); set('th', `${S.th}°`); set('ph', `${S.ph}°`);
      $('[data-hd]').textContent = ch.note;
      read(['Output length', fx(len(out)), 'input is pure, length 1'], ['Unital?', len(ctr) < 1e-6 ? 'yes' : 'no', len(ctr) < 1e-6 ? 'the centre stays put' : 'the centre moves towards |0⟩'],
        `Kraus operators:\n${ch.kraus(S.q).join('\n')}\nΣ K†K = I`);
      say(S.ch === 'amp' ? `The ball shrinks and slides towards |0⟩. Applied ${S.n} time${S.n > 1 ? 's' : ''}, the excited population left is (1 − γ)^${S.n} = ${fx((1 - S.q) ** S.n)} of what it was.`
        : S.ch === 'dep' ? 'Depolarizing shrinks the ball evenly towards the centre. Every direction loses the same fraction.'
          : `The ball is squeezed into an ellipsoid along ${S.ch === 'bit' ? 'y and z: states on the x axis are untouched' : 'x and y: populations survive, coherences shrink'}. At p = 1/2 it becomes a ${S.ch === 'bit' ? 'line segment on the x axis' : 'segment on the z axis'}.`);
    }
    if (mode === 'decay') {
      const T = tmax(), t = S.t * T, te = S.echo ? T / 2 : null, r0 = S.start === 'plus' ? [1, 0, 0] : [0, 0, -1];
      const N = 240, trail = [];
      for (let k = 0; k <= N * S.t; k++) trail.push(ensemble(r0, (k / N) * T, S.det, S.sig, S.T1, S.T2, te));
      const r = ensemble(r0, t, S.det, S.sig, S.T1, S.T2, te);
      sph.draw({ r, trail });
      // chart: <X> and P(1) against time
      const X0 = 40, X1 = 405, Y0 = 318, Y1 = 440, sx = s => X0 + (s / T) * (X1 - X0), sy = v => Y1 - ((v + 1) / 2) * (Y1 - Y0);
      el('line', { x1: X0, y1: sy(0), x2: X1, y2: sy(0), stroke: C.rule }, over);
      el('rect', { x: X0, y: Y0, width: X1 - X0, height: Y1 - Y0, fill: 'none', stroke: C.faint }, over);
      ['1', '0', '−1'].forEach((s, i) => el('text', { x: X0 - 6, y: Y0 + i * (Y1 - Y0) / 2 + 4, fill: C.dim, 'font-size': 11, 'text-anchor': 'end' }, over).textContent = s);
      const full = [...Array(N + 1).keys()].map(k => ensemble(r0, (k / N) * T, S.det, S.sig, S.T1, S.T2, te));
      const line = (f, stroke, upto) => el('path', { d: full.slice(0, upto + 1).map((v, k) => `${k ? 'L' : 'M'}${sx((k / N) * T).toFixed(1)} ${sy(f(v)).toFixed(1)}`).join(''), fill: 'none', stroke, 'stroke-width': 1.6 }, over);
      line(v => v[0], C.faint, N); line(v => -v[2], C.faint, N);
      line(v => v[0], C.acc, Math.round(N * S.t)); line(v => -v[2], C.ink, Math.round(N * S.t));
      const env = [...Array(61).keys()].map(k => (k / 60) * T);
      el('path', { d: env.map((s, k) => `${k ? 'L' : 'M'}${sx(s).toFixed(1)} ${sy(Math.exp(-s / S.T2)).toFixed(1)}`).join(''), fill: 'none', stroke: C.dim, 'stroke-dasharray': '3 3' }, over);
      if (te !== null) el('line', { x1: sx(te), y1: Y0, x2: sx(te), y2: Y1, stroke: C.mute, 'stroke-dasharray': '2 3' }, over);
      el('line', { x1: sx(t), y1: Y0, x2: sx(t), y2: Y1, stroke: C.ink, opacity: 0.5 }, over);
      el('text', { x: X0, y: Y0 - 8, fill: C.acc, 'font-size': 12 }, over).textContent = '⟨X⟩';
      el('text', { x: X0 + 40, y: Y0 - 8, fill: C.ink, 'font-size': 12 }, over).textContent = '−⟨Z⟩';
      el('text', { x: X0 + 90, y: Y0 - 8, fill: C.dim, 'font-size': 12, class: 'minor' }, over).textContent = 'dashed: e^(−t/T2)';
      el('text', { x: X1, y: Y1 + 16, fill: C.dim, 'font-size': 11, 'text-anchor': 'end' }, over).textContent = `${tp(T)} ${unit}`;
      set('T1', `${tp(S.T1)} ${unit}`); set('T2', `${tp(S.T2)} ${unit}`); set('det', `${S.det.toFixed(3)} ${funit}`); set('sig', `${S.sig.toFixed(4)} ${funit}`); set('t', `${tp(t)} ${unit}`);
      ui.querySelectorAll('[data-st] button').forEach(bt => bt.setAttribute('aria-pressed', bt.dataset.v === S.start));
      $('[data-hd]').innerHTML = `T2 ≤ 2T1 = ${tp(2 * S.T1)} <span style="text-transform:none">${unit}</span>`;
      read(['Coherence |r_xy|', fx(Math.hypot(r[0], r[1])), `e^(−t/T2) = ${fx(Math.exp(-t / S.T2))} for one spin`], ['Excited population', fx((1 - r[2]) / 2), 'P(1) = (1 − z)/2'], '');
    }
    if (mode === 'distance') {
      const k = 1 - S.dp, a = vec(S.r1 * k, S.th1 * D, 0), b = vec(S.r2 * k, S.th2 * D, 0);
      sph.draw({ r: a, ghost: b });
      segment(sph, a, b, { stroke: C.acc, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' });
      if (S.dp > 0) { dotAt(sph, vec(S.r1, S.th1 * D, 0), C.dim, 3.5); dotAt(sph, vec(S.r2, S.th2 * D, 0), C.dim, 3.5); }
      ['th1', 'th2'].forEach(x => set(x, `${S[x]}°`)); ['r1', 'r2', 'dp'].forEach(x => set(x, S[x].toFixed(2)));
      const Dt = tdist(a, b), F = fid(a, b);
      $('[data-hd]').textContent = 'states in the x–z plane';
      read(['Trace distance', fx(Dt), `guess right with probability ${fx((1 + Dt) / 2)}`], ['Fidelity', fx(F), 'squared form, 1 for equal states'],
        `1 − √F = ${fx(1 - Math.sqrt(F))}  ≤  D = ${fx(Dt)}  ≤  √(1 − F) = ${fx(Math.sqrt(1 - F))}`);
      say(S.dp > 0 ? `Depolarizing shrinks both vectors by ${fx(k, 2)}, so the trace distance drops by the same factor: no channel can make states easier to tell apart.`
        : 'The trace distance is half the straight-line distance between the two points. White is state 2.');
    }
  }

  ui.querySelectorAll('[data-r]').forEach(inp => inp.addEventListener('input', () => {
    const k = inp.dataset.r, v = Number(inp.value);
    if (k === 'T1' || k === 'T2') {
      S[k] = 10 ** v;
      if (S.T2 > 2 * S.T1) { S.T2 = 2 * S.T1; ui.querySelector('[data-r="T2"]').value = Math.log10(S.T2); say('T2 cannot exceed 2T1: energy relaxation alone destroys coherence at half its rate.'); }
    } else S[k] = v;
    if (mode === 'mixed') say('');
    render();
  }));
  if (mode === 'mixed') $('[data-ens]').addEventListener('click', () => {
    const r = vec(S.r, S.th * D, S.ph * D);
    let u; do { u = [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]; const n = len(u); u = u.map(x => x / n); } while (len(r) > 1e-6 && Math.abs(dot(u, r)) / len(r) > 0.9);
    S.u = u; render();
    say('The white chord is another mixture of two pure states with the same ρ. No measurement can tell the two ensembles apart.');
  });
  ui.querySelectorAll('[data-ch] button').forEach(bt => bt.addEventListener('click', () => { S.ch = bt.dataset.v; render(); }));
  ui.querySelectorAll('[data-st] button').forEach(bt => bt.addEventListener('click', () => { S.start = bt.dataset.v; render(); }));
  if (mode === 'decay') {
    const echo = $('[data-echo]');
    echo.addEventListener('change', () => { S.echo = echo.checked; render(); say(S.echo ? 'A π pulse about x halfway flips the spread-out spins, so the fast ones fall behind and catch up exactly at the end. The spread of detunings is undone; true T2 decay is not.' : ''); });
    const play = $('[data-play]'), tin = ui.querySelector('[data-r="t"]');
    const stop = () => { clearInterval(S.timer); S.timer = 0; play.textContent = 'Play'; };
    play.addEventListener('click', () => {
      if (S.timer) { stop(); return; }
      if (S.t >= 1) S.t = 0;
      play.textContent = 'Pause';
      S.timer = setInterval(() => { S.t = Math.min(1, S.t + 0.006); tin.value = S.t; render(); if (S.t >= 1) stop(); }, 30);
    });
    say('Press Play. Coherence ⟨X⟩ oscillates at the detuning inside an envelope set by T2; the population returns to |0⟩ at a rate set by T1. Add a spread of detunings and the signal dies faster, until the echo brings it back.');
  }
  render();
}

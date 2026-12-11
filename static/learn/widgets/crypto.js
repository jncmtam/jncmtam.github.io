// Five pictures for the cryptography and networks part of the course (data-mode):
//   bb84     – BB84 with an intercept-resend eavesdropper on a fraction f of the photons and a channel that flips
//              bits with probability e. Sifting, the error rate Q = q(1 − e) + (1 − q)e with q = f/4, and the
//              Shor–Preskill key fraction 1 − 2h(Q), positive below about 11%
//   e91      – entanglement-based key: pairs of visibility V give Q = (1 − V)/2 and CHSH value S = 2√2·V. Key per bit
//              trusting the devices, 1 − 2h(Q), against the device-independent bound of Acín et al. (2007),
//              1 − h(Q) − h((1 + √((S/2)² − 1))/2). Pre-programmed devices fake Q = 0 but cannot pass S > 2
//   mosca    – Mosca's inequality: data that must stay secret for x years, a migration that takes y years and a
//              quantum computer that arrives in z years. Exposure when x + y > z
//   sizes    – bytes on the wire for key exchange and signatures: classical schemes against the parameter sets of
//              FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA)
//   repeater – rate against distance in fibre (0.2 dB/km): the repeaterless bound −log2(1 − η) against a toy
//              chain of n segments with ideal memories, η^(1/n) times a swap success p for each of the log2 n levels
//   blind    – universal blind computation: the server sees δ = φ + θ + rπ with θ and r secret and uniform, so δ is
//              uniform whatever φ is. Traps: chance that tampering with c of N positions avoids all T traps
import { el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A', bad: '#FF6B6B' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const fx = (x, d = 3) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace('-', '−');
const sup = n => String(n).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const sci = x => { if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x)) + 1e-9); if (e >= -2 && e <= 3) return x >= 100 ? Math.round(x).toLocaleString('en-US') : x.toPrecision(3); return `${(x / 10 ** e).toFixed(1)}×10${sup(e)}`; };
const pct = (x, d = 1) => `${(100 * x).toFixed(d)}%`;
const M = s => `<span style="text-transform:none">${s}</span>`;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------- BB84 ----------
export const h2 = p => (p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p));
/** expected error rate in the sifted key */
export const qber = (f, e) => { const q = f / 4; return q * (1 - e) + (1 - q) * e; };
/** Shor–Preskill secret fraction per sifted bit */
export const keyFraction = Q => Math.max(0, 1 - 2 * h2(Q));
/** Q at which 1 − 2h(Q) = 0, by bisection */
export const QMAX = (() => { let a = 0.01, b = 0.2; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (1 - 2 * h2(m) > 0) a = m; else b = m; } return a; })();
/** simulate N photons; returns the first rows for display and the totals */
export function bb84(N, f, e, seed) {
  const r = rng(seed), rows = [];
  let sifted = 0, errors = 0, eveKnows = 0;
  for (let i = 0; i < N; i++) {
    const a = r() < 0.5 ? 1 : 0, ab = r() < 0.5 ? 1 : 0;
    let bit = a, basis = ab, eb = -1;
    if (r() < f) { eb = r() < 0.5 ? 1 : 0; if (eb !== ab) bit = r() < 0.5 ? 1 : 0; basis = eb; }
    const bb = r() < 0.5 ? 1 : 0;
    let b = bb === basis ? bit : (r() < 0.5 ? 1 : 0);
    if (r() < e) b ^= 1;
    const keep = bb === ab;
    if (keep) { sifted++; if (b !== a) errors++; if (eb === ab) eveKnows++; }
    if (i < 12) rows.push({ a, ab, eb, bb, b, keep, err: keep && b !== a });
  }
  return { rows, sifted, errors, eveKnows };
}

// ---------- E91 / device-independent ----------
export const chshS = V => 2 * Math.SQRT2 * V;
export const diRate = (Q, S) => (S <= 2 ? 0 : Math.max(0, 1 - h2(Q) - h2((1 + Math.sqrt(Math.max(0, (S / 2) ** 2 - 1))) / 2)));

// ---------- Mosca ----------
export const exposure = (x, y, z) => Math.max(0, x + y - z);

// ---------- key and signature sizes (bytes) ----------
// FIPS 203 Table 3, FIPS 204 Table 2, FIPS 205 Table 2. Classical sizes follow from the definitions.
export const SIZES = {
  kem: [
    ['X25519', 32, 32, true], ['RSA-2048', 256, 256, true],
    ['ML-KEM-512', 800, 768], ['ML-KEM-768', 1184, 1088], ['ML-KEM-1024', 1568, 1568],
  ],
  sig: [
    ['ECDSA P-256', 64, 64, true], ['RSA-2048', 256, 256, true],
    ['ML-DSA-44', 1312, 2420], ['ML-DSA-65', 1952, 3309], ['ML-DSA-87', 2592, 4627],
    ['SLH-DSA-128s', 32, 7856], ['SLH-DSA-128f', 32, 17088], ['SLH-DSA-256f', 64, 49856],
  ],
};

// ---------- repeaters ----------
export const ALPHA = 0.2; // dB per km
export const eta = L => 10 ** (-ALPHA * L / 10);
export const plob = e => -Math.log1p(-e) / Math.LN2;
export const chain = (L, n, p) => eta(L / n) * p ** Math.log2(n);

// ---------- blind computation ----------
/** chance that tampering with c of N positions misses all T traps */
export const escape = (N, T, c) => { let p = 1; for (let i = 0; i < c; i++) p *= Math.max(0, (N - T - i) / (N - i)); return p; };

const slider = (key, label, min, max, step, aria) => `<div class="wg-ctrl"><label><span>${label}</span> <output data-o="${key}"></output></label><input type="range" min="${min}" max="${max}" step="${step}" data-r="${key}" aria-label="${aria}"></div>`;
const seg = (key, label, opts) => `<div class="wg-ctrl"><span class="wg-lab">${label}</span><div class="wg-seg" data-seg="${key}">${opts.map(([v, t]) => `<button type="button" data-v="${v}">${t}</button>`).join('')}</div></div>`;

export default function mount(root) {
  const mode = root.dataset.mode || 'bb84';
  const St = { V: 0.95, src: 'ent', f: 0, e: 0.01, lN: 4, x: 10, y: 5, z: 12, task: 'kem', k: 1, L: 300, n: '4', p: 0.9, phi: 3, hide: 'on', T: 20, c: 3, seed: 1 };
  const TITLES = { bb84: 'BB84 with an eavesdropper', e91: 'Key from a Bell test', mosca: 'Will the secrets outlive the algorithm?', sizes: 'Bytes on the wire', repeater: 'Rate against distance', blind: 'What the server sees' };
  const CTRL = {
    bb84: slider('f', 'Photons Eve intercepts', 0, 1, 0.01, 'Fraction of photons the eavesdropper intercepts and resends')
      + slider('e', 'Channel error rate', 0, 0.1, 0.005, 'Probability that the channel flips a bit')
      + slider('lN', 'Photons sent', 2, 5, 0.1, 'Number of photons, logarithmic')
      + '<div class="wg-row"><button type="button" class="wg-btn primary" data-again>Send again</button></div>',
    e91: slider('V', 'Visibility of the pairs', 0.7, 1, 0.005, 'Visibility of the entangled pairs')
      + seg('src', 'Source', [['ent', 'Entangled pairs'], ['pre', 'Pre-programmed']]),
    mosca: slider('x', `Secrets must last ${M('x')} years`, 0, 30, 1, 'Years the data must stay secret')
      + slider('y', `Migration takes ${M('y')} years`, 0, 20, 1, 'Years needed to replace the cryptography')
      + slider('z', `Quantum computer in ${M('z')} years`, 3, 40, 1, 'Years until a quantum computer can break the public-key cryptography'),
    sizes: seg('task', 'Task', [['kem', 'Key exchange'], ['sig', 'Signatures']])
      + slider('k', 'Copies per handshake', 1, 6, 1, 'How many public keys and ciphertexts or signatures one handshake carries'),
    repeater: slider('L', 'Distance', 10, 1000, 10, 'Distance in kilometres of fibre')
      + seg('n', 'Segments', [['1', '1'], ['2', '2'], ['4', '4'], ['8', '8'], ['16', '16']])
      + slider('p', `Swap success ${M('p')}`, 0.5, 1, 0.01, 'Probability that each entanglement swap succeeds'),
    blind: slider('phi', `Client's angle ${M('φ')}`, 0, 7, 1, 'Measurement angle the client wants, in units of π/4')
      + seg('hide', `Hide with ${M('θ')} and ${M('r')}`, [['on', 'On'], ['off', 'Off']])
      + slider('T', `Traps ${M('T')} of 100`, 0, 50, 1, 'Number of trap qubits among 100 positions')
      + slider('c', `Positions tampered ${M('c')}`, 1, 20, 1, 'Number of positions the server tampers with')
      + '<div class="wg-row"><button type="button" class="wg-btn primary" data-again>Run 1,000 rounds</button></div>',
  };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · ${TITLES[mode]}</span><span data-hd style="text-transform:none"></span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px;display:grid;gap:8px;align-content:start"><div data-html></div></div>
      <div class="wg-side">
        ${CTRL[mode]}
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
  const set = (k, v) => { const o = ui.querySelector(`[data-o="${k}"]`); if (o) o.textContent = v; };
  const read = (a, b, note = '') => { $('[data-h1]').innerHTML = a[0]; $('[data-v1]').textContent = a[1]; $('[data-c1]').textContent = a[2]; $('[data-h2]').innerHTML = b[0]; $('[data-v2]').textContent = b[1]; $('[data-c2]').textContent = b[2]; $('[data-note]').innerHTML = note; };
  const say = m => { $('.wg-foot').textContent = m; };
  ui.querySelectorAll('[data-r]').forEach(inp => { inp.value = St[inp.dataset.r]; });
  const box = $('[data-html]');

  const VH = { e91: 300, bb84: 250, mosca: 300, sizes: 0, repeater: 340, blind: 400 }[mode];
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 420 ${VH || 10}`); svg.setAttribute('role', 'img'); svg.style.width = '100%'; svg.style.height = 'auto';
  if (VH) $('.wg-stage').appendChild(svg);
  const g = el('g', {}, svg);
  const txt = (x, y, s, fill, extra = {}) => { const n = el('text', { x, y, fill, 'font-size': 13, ...extra }, g); n.textContent = s; return n; };
  const line = (x1, y1, x2, y2, style) => el('line', { x1, y1, x2, y2, ...style }, g);
  const poly = (pts, style) => el('path', { d: pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(''), fill: 'none', ...style }, g);
  const dot = (x, y, fill, r = 6) => el('circle', { cx: x, cy: y, r, fill, stroke: '#131314', 'stroke-width': 2 }, g);
  function frame(B, ylab, yticks, xticks, xlab) {
    el('rect', { x: B.x0, y: B.y0, width: B.x1 - B.x0, height: B.y1 - B.y0, fill: 'none', stroke: C.faint }, g);
    yticks.forEach(([y, s]) => { txt(B.x0 - 6, y + 4, s, C.dim, { 'text-anchor': 'end', 'font-size': 11 }); line(B.x0, y, B.x1, y, { stroke: C.faint, 'stroke-dasharray': '2 4' }); });
    xticks.forEach(([x, s, a]) => txt(x, B.y1 + 15, s, C.dim, { 'text-anchor': a || 'middle', 'font-size': 11 }));
    txt(B.x0, B.y0 - 10, ylab, C.mute, { 'font-size': 12 });
    if (xlab) txt((B.x0 + B.x1) / 2, B.y1 + 32, xlab, C.mute, { 'text-anchor': 'middle', 'font-size': 12, class: 'minor' });
  }

  // ----- bb84 -----
  let RUN = null;
  function renderBB84() {
    const N = Math.round(10 ** St.lN), key = `${St.f}|${St.e}|${N}|${St.seed}`;
    if (!RUN || RUN.key !== key) RUN = { key, ...bb84(N, St.f, St.e, St.seed) };
    set('f', pct(St.f, 0)); set('e', pct(St.e, 1)); set('lN', N.toLocaleString('en-US'));
    const B = ['+', '×'], PH = [['→', '↑'], ['↗', '↖']];
    const cell = (s, st = '') => `<span style="text-align:center;${st}">${s}</span>`;
    const row = (lab, cells) => `<span style="color:var(--wg-mute);font:400 11px var(--mono);white-space:nowrap">${lab}</span>${cells.join('')}`;
    const R = RUN.rows;
    box.innerHTML = `<div style="display:grid;grid-template-columns:auto repeat(12,minmax(0,1fr));gap:4px 2px;font:400 13px var(--mono);color:var(--wg-ink);align-items:center">
      ${row('Alice bit', R.map(r => cell(r.a)))}
      ${row('Alice basis', R.map(r => cell(B[r.ab], 'color:var(--wg-mute)')))}
      ${row('Photon', R.map(r => cell(PH[r.ab][r.a])))}
      ${row('Eve', R.map(r => cell(r.eb < 0 ? '·' : B[r.eb], r.eb < 0 ? 'color:var(--wg-dim)' : `color:${C.bad}`)))}
      ${row('Bob basis', R.map(r => cell(B[r.bb], 'color:var(--wg-mute)')))}
      ${row('Bob bit', R.map(r => cell(r.b, r.err ? `color:${C.bad};font-weight:700` : r.keep ? '' : 'color:var(--wg-dim)')))}
      ${row('Kept', R.map(r => cell(r.keep ? '✓' : '', `color:${C.acc}`)))}
    </div>`;
    const Bx = { x0: 56, x1: 405, y0: 30, y1: 200 }, sx = f => Bx.x0 + f * (Bx.x1 - Bx.x0), YM = 0.35, sy = q => Bx.y1 - Math.min(YM, q) / YM * (Bx.y1 - Bx.y0);
    frame(Bx, 'Error rate in the kept bits', [[sy(0), '0'], [sy(0.1), '10%'], [sy(0.2), '20%'], [sy(0.3), '30%']], [[sx(0), '0', 'start'], [sx(0.5), '50%'], [sx(1), '100%', 'end']], 'Share of photons Eve intercepts');
    el('rect', { x: Bx.x0, y: sy(YM), width: Bx.x1 - Bx.x0, height: sy(QMAX) - sy(YM), fill: C.bad, opacity: 0.07 }, g);
    line(Bx.x0, sy(QMAX), Bx.x1, sy(QMAX), { stroke: C.bad, 'stroke-dasharray': '5 4' });
    txt(Bx.x1 - 4, sy(QMAX) - 6, 'no secret key above 11%', C.bad, { 'text-anchor': 'end', 'font-size': 11, class: 'minor' });
    poly([0, 1].map(f => [sx(f), sy(qber(f, St.e))]), { stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' });
    const Q = RUN.sifted ? RUN.errors / RUN.sifted : 0, se = RUN.sifted ? Math.sqrt(Math.max(Q * (1 - Q), 1e-9) / RUN.sifted) : 0;
    line(sx(St.f), sy(Q - 2 * se), sx(St.f), sy(Q + 2 * se), { stroke: C.acc, 'stroke-width': 2 });
    dot(sx(St.f), sy(Q), Q > QMAX ? C.bad : C.acc);
    const r = keyFraction(Q), K = Math.floor(r * RUN.sifted);
    $('[data-hd]').textContent = `first 12 of ${N.toLocaleString('en-US')} photons`;
    read(['Error rate, kept bits', pct(Q), `expected ${pct(qber(St.f, St.e))}; ${RUN.sifted.toLocaleString('en-US')} bits kept`],
      ['Secret key', Q > QMAX ? 'abort' : `${K.toLocaleString('en-US')} bits`, Q > QMAX ? 'too many errors to distil a key' : `1 − 2h(Q) = ${fx(r, 2)} per kept bit`],
      `Bases: ${M('+')} for 0/1 along ${M('z')}, ${M('×')} along ${M('x')}. Bob keeps a bit only when his basis matches Alice's. Eve measures in a random basis and resends what she saw.`);
    say(St.f === 0 ? (St.e === 0 ? 'No eavesdropper and a perfect channel: every kept bit agrees.' : 'Errors come only from the channel. Alice and Bob cannot tell them from an eavesdropper, so they treat all errors as Eve\'s and pay for them in key length.')
      : Q > QMAX ? 'The error rate is above the threshold. Alice and Bob abort: no key is safer than a key Eve may know.'
        : `Eve's wrong guesses of basis disturb about a quarter of the kept bits she touched. The errors reveal her, and privacy amplification removes what she learned.`);
  }

  // ----- e91 -----
  function renderE91() {
    const pre = St.src === 'pre', V = St.V, B = { x0: 56, x1: 405, y0: 34, y1: 250 };
    set('V', fx(V, 3));
    ui.querySelectorAll('[data-seg="src"] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === St.src));
    const sx = v => B.x0 + (v - 0.7) / 0.3 * (B.x1 - B.x0), sy = r => B.y1 - Math.max(0, Math.min(1, r)) * (B.y1 - B.y0);
    frame(B, 'Secret key per kept bit', [[sy(0), '0'], [sy(0.5), '0.5'], [sy(1), '1']], [[sx(0.7), '0.7', 'start'], [sx(0.8), '0.8'], [sx(0.9), '0.9'], [sx(1), '1', 'end']], 'Visibility of the entangled pairs');
    const vs = [...Array(61).keys()].map(i => 0.7 + i * 0.005);
    poly(vs.map(v => [sx(v), sy(keyFraction((1 - v) / 2))]), { stroke: C.ink, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' });
    poly(vs.map(v => [sx(v), sy(diRate((1 - v) / 2, chshS(v)))]), { stroke: C.acc, 'stroke-width': 2.4 });
    line(B.x0 + 10, B.y0 + 28, B.x0 + 30, B.y0 + 28, { stroke: C.ink, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' });
    txt(B.x0 + 36, B.y0 + 32, 'trusted devices', C.ink, { 'font-size': 12 });
    line(B.x0 + 10, B.y0 + 60, B.x0 + 30, B.y0 + 60, { stroke: C.acc, 'stroke-width': 2.4 });
    txt(B.x0 + 36, B.y0 + 64, 'device-independent', C.acc, { 'font-size': 12 });
    const Q = pre ? 0 : (1 - V) / 2, S = pre ? 2 : chshS(V), rT = keyFraction(Q), rD = diRate(Q, S);
    if (pre) { dot(sx(1), sy(rT), C.bad); dot(sx(1), sy(rD), C.bad); txt(B.x0 + 10, B.y0 + 98, 'trusted analysis fooled', C.bad, { 'font-size': 12 }); }
    else { line(sx(V), B.y0, sx(V), B.y1, { stroke: C.dim, 'stroke-dasharray': '3 4' }); dot(sx(V), sy(rT), C.ink, 5); dot(sx(V), sy(rD), rD > 0 ? C.acc : C.bad); }
    $('[data-hd]').textContent = pre ? 'answers fixed in advance' : `Q = ${pct(Q)}`;
    read(['CHSH value', fx(S, 3), pre ? 'no table of answers beats 2' : S > 2 ? 'above 2: no hidden answers' : 'no violation'],
      ['Key, device-independent', fx(rD, 3), `trusting the devices: ${fx(rT, 3)}`],
      `Error rate ${M('Q')} on the key basis; ${M('S')} from the test rounds. Quantum mechanics allows ${M('S')} up to 2√2 ≈ 2.828.`);
    say(pre ? 'Devices that read answers from a hidden table can agree perfectly in the key basis, so an analysis that trusts them sees a perfect key. They cannot push S above 2, and the device-independent test gives zero key.'
      : rD > 0 ? 'The Bell violation bounds what any eavesdropper can know, whatever is inside the boxes. The device-independent key is smaller than the trusted one: it pays for not trusting the hardware.'
        : rT > 0 ? 'The noise is low enough for a key if the devices are trusted, but the violation is too weak to certify one without that trust.'
          : 'Too noisy for any key.');
  }

  // ----- mosca -----
  function renderMosca() {
    const { x, y, z } = St, Xm = 50, B = { x0: 20, x1: 405, y0: 40, y1: 230 };
    set('x', String(x)); set('y', String(y)); set('z', String(z));
    const sx = t => B.x0 + (Math.min(t, Xm) / Xm) * (B.x1 - B.x0);
    [0, 10, 20, 30, 40, 50].forEach(t => { line(sx(t), B.y0 - 6, sx(t), B.y1, { stroke: C.faint, 'stroke-dasharray': '2 4' }); txt(sx(t), B.y1 + 18, t ? `+${t}` : 'now', C.dim, { 'text-anchor': t === 50 ? 'end' : t ? 'middle' : 'start', 'font-size': 11 }); });
    txt((B.x0 + B.x1) / 2, B.y1 + 36, 'Years from now', C.mute, { 'text-anchor': 'middle', 'font-size': 12, class: 'minor' });
    const bar = (i, t0, t1, fill, label) => {
      const yy = B.y0 + 20 + i * 58;
      el('rect', { x: sx(t0), y: yy, width: Math.max(1, sx(t1) - sx(t0)), height: 22, fill, opacity: 0.85 }, g);
      if (t1 > z && t0 < t1) el('rect', { x: sx(Math.max(z, t0)), y: yy, width: Math.max(0, sx(t1) - sx(Math.max(z, t0))), height: 22, fill: C.bad }, g);
      txt(B.x0, yy - 6, label, C.mute, { 'font-size': 12 });
    };
    bar(0, 0, y, C.dim, 'Migration');
    bar(1, 0, x, C.acc, 'Data sent today');
    bar(2, y, y + x, C.acc, 'Data sent at switch-over');
    line(sx(z), B.y0 - 8, sx(z), B.y1, { stroke: C.bad, 'stroke-width': 2 });
    txt(sx(z) > 230 ? sx(z) - 4 : sx(z) + 4, B.y0 - 12, 'quantum computer', C.bad, { 'text-anchor': sx(z) > 230 ? 'end' : 'start', 'font-size': 11 });
    const ex = exposure(x, y, z);
    $('[data-hd]').textContent = `x + y = ${x + y}, z = ${z}`;
    read(['Years exposed', String(ex), ex ? 'x + y − z: secrets still needed after z' : 'every secret expires before z'],
      ['Start migrating by', ex ? `${ex} yr ago` : `+${z - x - y} yr`, ex ? 'already late' : 'latest start that keeps x + y ≤ z'],
      'Data recorded today can be decrypted once a quantum computer exists. It is exposed if it must stay secret past that point.');
    say(ex ? 'Red marks secrets that must stay secret after a quantum computer arrives. Anyone who records the traffic now can read it then: "harvest now, decrypt later".'
      : 'All secrets expire before the quantum computer arrives. Lengthen the shelf life or the migration, or bring z closer, and watch the red appear.');
  }

  // ----- sizes -----
  function renderSizes() {
    const L = SIZES[St.task], k = St.k;
    set('k', String(k));
    ui.querySelectorAll('[data-seg="task"] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === St.task));
    const tot = L.map(([, a, b]) => k * (a + b)), lo = 1.5, hi = 5.8, w = v => Math.max(1, (Math.log10(v) - lo) / (hi - lo) * 100);
    box.innerHTML = `<div style="display:grid;gap:9px;padding:6px 4px">${L.map(([n, a, b, cl], i) => `
      <div>
        <div style="display:flex;justify-content:space-between;gap:8px;font:400 12px var(--mono);color:${cl ? 'var(--wg-mute)' : 'var(--wg-ink)'}"><span>${n}</span><span>${tot[i].toLocaleString('en-US')} B</span></div>
        <div class="wg-trk" style="height:14px;margin-top:3px"><i style="width:${w(tot[i]).toFixed(1)}%;background:${cl ? C.dim : C.acc}"></i></div>
      </div>`).join('')}
      <div style="position:relative;height:14px;font:400 11px var(--mono);color:var(--wg-dim)">${[[2, '100 B'], [3, '1 kB'], [4, '10 kB'], [5, '100 kB']].map(([e, t]) => `<span style="position:absolute;left:${((e - lo) / (hi - lo) * 100).toFixed(1)}%;transform:translateX(-50%);white-space:nowrap">${t}</span>`).join('')}</div>
    </div>`;
    const pq = L.filter(r => !r[3]), cl = L.filter(r => r[3]), smallPQ = Math.min(...pq.map(r => r[1] + r[2])), smallC = Math.min(...cl.map(r => r[1] + r[2]));
    $('[data-hd]').textContent = St.task === 'kem' ? 'public key + ciphertext' : 'public key + signature';
    read(['Smallest post-quantum', `${(k * smallPQ).toLocaleString('en-US')} B`, `${Math.round(smallPQ / smallC)}× the smallest classical`],
      ['Largest shown', `${(k * Math.max(...L.map(r => r[1] + r[2]))).toLocaleString('en-US')} B`, `${k} cop${k > 1 ? 'ies' : 'y'} per handshake`],
      'Sizes from FIPS 203, 204 and 205; the bar scale is logarithmic. Grey: classical schemes that Shor\'s algorithm breaks.');
    say(St.task === 'kem' ? 'Lattice key exchange costs about a kilobyte or two each way, small enough that it is already deployed alongside X25519 in web browsers.'
      : 'Signatures grow most. A certificate chain carries several signatures and keys, and hash-based SLH-DSA, the conservative choice, runs to tens of kilobytes.');
  }

  // ----- repeater -----
  function renderRepeater() {
    const L = St.L, n = Number(St.n), p = St.p, B = { x0: 62, x1: 405, y0: 36, y1: 290 };
    set('L', `${L} km`); set('p', fx(p, 2));
    ui.querySelectorAll('[data-seg="n"] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === St.n));
    const E0 = 1, E1 = -22, sx = d => B.x0 + d / 1000 * (B.x1 - B.x0), sy = r => B.y0 + (E0 - Math.max(E1, Math.min(E0, Math.log10(Math.max(r, 1e-30))))) / (E0 - E1) * (B.y1 - B.y0);
    frame(B, 'Bits per channel use', [0, -5, -10, -15, -20].map(e => [sy(10 ** e), e ? `10${sup(e)}` : '1']), [[sx(0), '0', 'start'], [sx(250), '250'], [sx(500), '500'], [sx(1000), '1,000 km', 'end']], 'Distance in fibre');
    const ds = [...Array(100).keys()].map(i => 10 + i * 10);
    poly(ds.map(d => [sx(d), sy(plob(eta(d)))]), { stroke: C.ink, 'stroke-width': 1.8 });
    if (n > 1) poly(ds.map(d => [sx(d), sy(chain(d, n, p))]), { stroke: C.acc, 'stroke-width': 2.4 });
    txt(B.x1 - 4, sy(plob(eta(1000))) - 8, 'no repeater', C.ink, { 'text-anchor': 'end', 'font-size': 11, class: 'minor' });
    line(sx(L), B.y0, sx(L), B.y1, { stroke: C.dim, 'stroke-dasharray': '3 4' });
    dot(sx(L), sy(plob(eta(L))), C.ink, 5);
    const rc = n > 1 ? chain(L, n, p) : plob(eta(L));
    if (n > 1) dot(sx(L), sy(rc), C.acc);
    const per = r => { if (r * 1e9 >= 1) return null; const s = 1 / (r * 1e9); return s < 1 ? `${sci(s * 1e3)} ms` : s < 3600 ? `${sci(s)} s` : s < 3.15e7 ? `${sci(s / 3600)} h` : `${sci(s / 3.15e7)} years`; };
    $('[data-hd]').textContent = `η = ${sci(eta(L))} over ${L} km`;
    const at = r => (per(r) ? `one bit every ${per(r)} at 1 GHz` : `${sci(r * 1e9)} bits per second at 1 GHz`);
    read(['No repeater', sci(plob(eta(L))), at(plob(eta(L)))],
      [n > 1 ? `${n} segments` : 'Segments', n > 1 ? sci(rc) : '—', n > 1 ? at(rc) : 'choose 2 or more'],
      `Fibre loses 0.2 dB per km, so the transmission is ${M('η')} = 10<sup>−L/50</sup> for ${M('L')} in km. Without repeaters no protocol beats −log₂(1 − ${M('η')}) bits per use. The chain is a toy model: each segment succeeds with probability ${M('η')}<sup>1/${M('n')}</sup> and ideal memories wait for the others.`);
    say(L >= 500 && n === 1 ? 'Direct transmission over this distance is hopeless: the rate falls by a factor of ten every 50 km.'
      : n > 1 && p < 0.75 ? 'Each level of swapping multiplies the rate by the swap success. With poor swaps, extra segments cost more than they gain at short range.'
        : n > 1 ? 'Splitting the line divides the exponent: each segment loses only its share of the light, so the rate falls far more slowly.'
          : 'Add segments to see what a repeater chain could do with ideal quantum memories.');
  }

  // ----- blind -----
  let HIST = null;
  function renderBlind() {
    const phi = St.phi, hide = St.hide === 'on', key = `${phi}|${St.hide}|${St.seed}`;
    if (!HIST || HIST.key !== key) {
      const r = rng(St.seed * 7919 + phi), cnt = new Array(8).fill(0);
      for (let i = 0; i < 1000; i++) { const th = hide ? Math.floor(r() * 8) : 0, rr = hide && r() < 0.5 ? 4 : 0; cnt[(phi + th + rr) % 8]++; }
      HIST = { key, cnt };
    }
    set('phi', `${phi}π/4`); set('T', String(St.T)); set('c', String(St.c));
    ui.querySelectorAll('[data-seg="hide"] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === St.hide));
    const B = { x0: 56, x1: 405, y0: 34, y1: 170 }, bw = (B.x1 - B.x0) / 8, sy = v => B.y1 - Math.min(1, v) * (B.y1 - B.y0);
    frame(B, 'Share of rounds at each δ', [[sy(0), '0'], [sy(0.5), '½'], [sy(1), '1']], [[0, '0'], [2, 'π/2'], [4, 'π'], [6, '3π/2']].map(([k, s]) => [B.x0 + (k + 0.5) * bw, s]), '');
    HIST.cnt.forEach((c, k) => { const v = c / 1000; el('rect', { x: B.x0 + k * bw + 4, y: sy(v), width: bw - 8, height: B.y1 - sy(v), fill: k === phi && !hide ? C.bad : C.acc, opacity: 0.8 }, g); });
    line(B.x0, sy(1 / 8), B.x1, sy(1 / 8), { stroke: C.ink, 'stroke-dasharray': '4 3', opacity: 0.6 });
    const B2 = { x0: 56, x1: 405, y0: 222, y1: 340 }, cx = c => B2.x0 + (c - 1) / 19 * (B2.x1 - B2.x0), cy = v => B2.y1 - v * (B2.y1 - B2.y0);
    frame(B2, 'Tampering goes unnoticed', [[cy(0), '0'], [cy(0.5), '½'], [cy(1), '1']], [[cx(1), '1', 'start'], [cx(10), '10'], [cx(20), '20', 'end']], 'Positions the server tampers with');
    poly([...Array(20).keys()].map(i => [cx(i + 1), cy(escape(100, St.T, i + 1))]), { stroke: C.acc, 'stroke-width': 2 });
    const pe = escape(100, St.T, St.c);
    dot(cx(St.c), cy(pe), C.acc);
    const maxShare = Math.max(...HIST.cnt) / 1000;
    $('[data-hd]').textContent = hide ? 'θ and r hidden' : 'no hiding';
    read([`Most common ${M('δ')}`, pct(maxShare, 0), hide ? 'flat: about 12.5% each, whatever φ is' : 'the server reads φ directly'],
      ['Escapes the traps', pe < 1e-3 ? sci(pe) : fx(pe, 3), `${St.c} tampered, ${St.T} traps among 100`],
      `The client sends qubits rotated by a secret ${M('θ')} and asks for a measurement at ${M('δ')} = ${M('φ')} + ${M('θ')} + ${M('r')}π, with a secret bit ${M('r')}.`);
    say(!hide ? 'Without hiding, every instruction reveals the computation. Switch hiding on.'
      : St.T === 0 ? 'The server learns nothing, but nothing stops it from returning a wrong answer. Add traps it cannot tell from real positions.'
        : 'Change φ: the histogram stays flat, so the server learns nothing about the computation. Traps it cannot recognise catch most tampering.');
  }

  const RENDER = { e91: renderE91, bb84: renderBB84, mosca: renderMosca, sizes: renderSizes, repeater: renderRepeater, blind: renderBlind };
  const render = () => { g.replaceChildren(); RENDER[mode](); };
  ui.querySelectorAll('[data-r]').forEach(inp => inp.addEventListener('input', () => { St[inp.dataset.r] = Number(inp.value); render(); }));
  ui.querySelectorAll('[data-seg] button').forEach(b => b.addEventListener('click', () => { St[b.parentElement.dataset.seg] = b.dataset.v; render(); }));
  const again = $('[data-again]'); if (again) again.addEventListener('click', () => { St.seed++; render(); });
  render();
}

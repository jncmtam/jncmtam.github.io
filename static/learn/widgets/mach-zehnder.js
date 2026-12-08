// Mach–Zehnder interferometer, one photon at a time.
// Path 0 is the upper arm, path 1 the lower arm. Each beam splitter acts as the Hadamard matrix H,
// the glass plate on the lower arm multiplies its amplitude by e^{i phi}. Detector D0 is output 0, D1 output 1.
import { State, gates, phase, cx, cmul, cabs2 } from '../qsim.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
};
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const fmt = p => (Math.abs(p) < 5e-4 ? '0' : p > 0.9995 ? '1' : p.toFixed(2).replace(/^0/, '0'));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// geometry
const P = { src: [70, 80], bs1: [150, 80], ma: [470, 80], mb: [150, 300], bs2: [470, 300], d0: [592, 300], d1: [470, 398] };
const UPPER = [P.bs1, P.ma, P.bs2], LOWER = [P.bs1, P.mb, P.bs2];
const BLOCK = { upper: [470, 190], lower: [150, 190] };

export default function mount(root) {
  const S = { mode: 'both', phi: 0, which: false, counts: [0, 0, 0] };

  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Mach–Zehnder interferometer</span><span>single photons</span></div>
    <div class="wg-body">
      <div class="wg-stage"></div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Paths</span>
          <div class="wg-seg" role="group" aria-label="Paths">
            <button type="button" data-mode="both" aria-pressed="true">Both open</button>
            <button type="button" data-mode="upper" aria-pressed="false">Block upper</button>
            <button type="button" data-mode="lower" aria-pressed="false">Block lower</button>
          </div></div>
        <div class="wg-ctrl"><label for="">Phase on the lower path <output>0°</output></label>
          <input type="range" min="0" max="360" step="1" value="0" aria-label="Phase on the lower path, in degrees"></div>
        <label class="wg-check"><input type="checkbox"> Which-path detector on the upper path</label>
        <div class="wg-read">
          <div class="wg-det" data-d="0"><h4>Detector D0</h4><div class="p"></div><svg viewBox="-10 -62 134 124" aria-hidden="true"></svg><div class="cnt"></div></div>
          <div class="wg-det" data-d="1"><h4>Detector D1</h4><div class="p"></div><svg viewBox="-10 -62 134 124" aria-hidden="true"></svg><div class="cnt"></div></div>
        </div>
        <div class="wg-row">
          <button type="button" class="wg-btn primary" data-send="1">Send one photon</button>
          <button type="button" class="wg-btn" data-send="100">Send 100</button>
          <button type="button" class="wg-btn" data-reset>Reset counts</button>
        </div>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const uid = 'mz' + Math.random().toString(36).slice(2, 7);
  const range = ui.querySelector('input[type=range]');
  range.id = uid; ui.querySelector('.wg-ctrl label').setAttribute('for', uid);
  const out = ui.querySelector('output');
  const foot = ui.querySelector('.wg-foot');

  // ---------- the diagram ----------
  const svg = el('svg', { viewBox: '0 0 640 420', role: 'img' }, ui.querySelector('.wg-stage'));
  const line = (pts, attrs) => el('polyline', { points: pts.map(p => p.join(',')).join(' '), fill: 'none', ...attrs }, svg);
  const label = (x, y, t, attrs = {}) => { const n = el('text', { x, y, fill: '#A5A5A0', 'font-size': 13, 'font-family': 'Inter, Arial, sans-serif', ...attrs }, svg); n.textContent = t; return n; };

  line([P.src, P.bs1], { stroke: '#A6FF2E', 'stroke-width': 3 });
  const armU = line(UPPER, { stroke: '#FAFAF7', 'stroke-opacity': .45, 'stroke-width': 2.5 });
  const armL = line(LOWER, { stroke: '#FAFAF7', 'stroke-opacity': .45, 'stroke-width': 2.5 });
  const out0 = line([P.bs2, [P.d0[0] - 18, P.d0[1]]], { stroke: '#A6FF2E', 'stroke-width': 3 });
  const out1 = line([P.bs2, [P.d1[0], P.d1[1] - 18]], { stroke: '#A6FF2E', 'stroke-width': 3 });

  el('rect', { x: 12, y: 62, width: 58, height: 36, rx: 3, fill: '#2A2A28', stroke: '#7E7E78' }, svg);
  label(41, 85, 'Source', { 'text-anchor': 'middle', fill: '#FAFAF7', 'font-size': 12, class: 'boxed' });
  const splitter = ([x, y], name, dx, dy) => {
    el('line', { x1: x - 16, y1: y - 16, x2: x + 16, y2: y + 16, stroke: '#A6FF2E', 'stroke-width': 5, 'stroke-opacity': .75 }, svg);
    label(x + dx, y + dy, name, { 'font-size': 12, class: 'minor' });
  };
  const mirror = ([x, y], dx, dy) => {
    el('line', { x1: x - 16, y1: y - 16, x2: x + 16, y2: y + 16, stroke: '#FAFAF7', 'stroke-width': 6 }, svg);
    label(x + dx, y + dy, 'mirror', { 'font-size': 12, class: 'minor' });
  };
  splitter(P.bs1, 'beam splitter', -8, -26);
  splitter(P.bs2, 'beam splitter', -118, 34);
  mirror(P.ma, -24, -24);
  mirror(P.mb, -20, 40);
  label(268, 66, 'upper path', { 'text-anchor': 'middle' });
  label(222, 326, 'lower path', { 'text-anchor': 'middle' });

  // phase plate on the lower path
  el('rect', { x: 292, y: 282, width: 18, height: 36, fill: '#A6FF2E', 'fill-opacity': .22, stroke: '#A6FF2E' }, svg);
  const phiTxt = label(301, 352, 'φ = 0°', { 'text-anchor': 'middle', fill: '#FAFAF7' });

  // which-path detector on the upper path
  const wp = el('g', { opacity: 0 }, svg);
  el('circle', { cx: 380, cy: 80, r: 14, fill: 'none', stroke: '#FAFAF7', 'stroke-width': 2 }, wp);
  el('circle', { cx: 380, cy: 80, r: 4, fill: '#FAFAF7' }, wp);
  const wpTxt = el('text', { x: 380, y: 116, fill: '#FAFAF7', 'font-size': 12, 'text-anchor': 'middle', 'font-family': 'Inter, Arial, sans-serif' }, wp);
  wpTxt.textContent = 'which-path';

  // blocks
  const blocks = {};
  for (const [k, [x, y]] of Object.entries(BLOCK)) {
    blocks[k] = el('g', { opacity: 0 }, svg);
    el('rect', { x: x - 20, y: y - 9, width: 40, height: 18, fill: '#7E7E78' }, blocks[k]);
    const t = el('text', { x: x + (k === 'upper' ? 28 : -28), y: y + 5, fill: '#A5A5A0', 'font-size': 12, 'text-anchor': k === 'upper' ? 'start' : 'end', 'font-family': 'Inter, Arial, sans-serif' }, blocks[k]);
    t.textContent = 'blocked';
  }

  // detectors
  const det = [P.d0, P.d1].map(([x, y], i) => {
    const g = el('g', {}, svg);
    const box = el('rect', { x: x - 18, y: y - 18, width: 36, height: 36, rx: 4, fill: '#2A2A28', stroke: '#FAFAF7', 'stroke-width': 1.5 }, g);
    const t = el('text', { x, y: y + 5, class: 'boxed', 'text-anchor': 'middle', fill: '#FAFAF7', 'font-size': 13, 'font-weight': 600, 'font-family': 'Inter, Arial, sans-serif' }, g);
    t.textContent = 'D' + i;
    return box;
  });

  // photon dots for the animation
  const dots = [0, 1].map(() => el('circle', { r: 6, fill: '#A6FF2E', opacity: 0 }, svg));

  // ---------- physics ----------
  function amplitudes() {
    const s = new State(1).apply(gates.H).apply(phase(S.phi * Math.PI / 180));
    const p = [s.amps[0], s.amps[1]];
    if (S.mode === 'upper') p[0] = cx(0);
    if (S.mode === 'lower') p[1] = cx(0);
    // contribution of each path to each detector: H[d][path] * amplitude on that path
    const H = gates.H;
    const contrib = [0, 1].map(d => [0, 1].map(k => cmul(H[d][k], p[k])));
    let prob;
    if (S.which && S.mode === 'both') prob = contrib.map(c => cabs2(c[0]) + cabs2(c[1]));
    else prob = contrib.map(c => cabs2({ re: c[0].re + c[1].re, im: c[0].im + c[1].im }));
    const absorbed = Math.max(0, 1 - prob[0] - prob[1]);
    return { p, contrib, prob, absorbed };
  }

  // ---------- arrows ----------
  const SC = 110;
  function drawArrows(svgEl, c, d) {
    svgEl.innerHTML = '';
    const heads = {};
    for (const [k, color] of Object.entries({ w: '#FAFAF7', g: '#A5A5A0', a: '#A6FF2E' })) {
      const m = el('marker', { id: `${uid}h${d}${k}`, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 5, markerHeight: 5, orient: 'auto' }, svgEl);
      el('path', { d: 'M0 0L10 5L0 10z', fill: color }, m);
      heads[color] = `url(#${uid}h${d}${k})`;
    }
    el('line', { x1: -6, y1: 0, x2: SC + 8, y2: 0, stroke: '#3A3A38' }, svgEl);
    el('line', { x1: SC, y1: -5, x2: SC, y2: 5, stroke: '#7E7E78' }, svgEl);
    const arrow = (x1, y1, x2, y2, color, w, dash) => {
      if (Math.hypot(x2 - x1, y2 - y1) < 1) return;
      el('line', { x1, y1, x2, y2, stroke: color, 'stroke-width': w, 'stroke-dasharray': dash || '', 'marker-end': heads[color] }, svgEl);
    };
    const [a, b] = c.map(z => [z.re * SC, -z.im * SC]);
    if (S.which && S.mode === 'both') {
      arrow(0, 0, a[0], a[1], '#FAFAF7', 2);
      arrow(0, 0, b[0], b[1], '#A5A5A0', 2, '4 3');
    } else {
      arrow(0, 0, a[0], a[1], '#FAFAF7', 2);
      arrow(a[0], a[1], a[0] + b[0], a[1] + b[1], '#A5A5A0', 2, '4 3');
      arrow(0, 0, a[0] + b[0], a[1] + b[1], '#A6FF2E', 3.5);
      if (Math.hypot(a[0] + b[0], a[1] + b[1]) < 1) el('circle', { cx: 0, cy: 0, r: 4, fill: '#A6FF2E' }, svgEl);
    }
  }

  // ---------- render ----------
  function render() {
    const { contrib, prob, absorbed } = amplitudes();
    out.value = `${S.phi}°`; out.textContent = `${S.phi}°`;
    phiTxt.textContent = `φ = ${S.phi}°`;
    wp.setAttribute('opacity', S.which ? 1 : 0);
    blocks.upper.setAttribute('opacity', S.mode === 'upper' ? 1 : 0);
    blocks.lower.setAttribute('opacity', S.mode === 'lower' ? 1 : 0);
    armU.setAttribute('stroke-opacity', S.mode === 'upper' ? .12 : .45);
    armL.setAttribute('stroke-opacity', S.mode === 'lower' ? .12 : .45);
    out0.setAttribute('stroke-opacity', Math.max(.04, prob[0]));
    out1.setAttribute('stroke-opacity', Math.max(.04, prob[1]));
    ui.querySelectorAll('.wg-det').forEach(box => {
      const d = Number(box.dataset.d);
      const pe = box.querySelector('.p');
      pe.textContent = `P = ${fmt(prob[d])}`;
      pe.classList.toggle('zero', prob[d] < 5e-4);
      drawArrows(box.querySelector('svg'), contrib[d], d);
      box.querySelector('.cnt').textContent = `${S.counts[d]} click${S.counts[d] === 1 ? '' : 's'}`;
    });
    const sent = S.counts[0] + S.counts[1] + S.counts[2];
    const absorbedTxt = S.counts[2] ? ` ${S.counts[2]} hit the block.` : '';
    let msg;
    if (S.mode !== 'both') {
      msg = '<b>One path blocked.</b> Each detector can now be reached only one way, so nothing can cancel. Half the photons hit the block and the rest split evenly, a quarter each, whatever the phase.';
    } else if (S.which) {
      msg = '<b>Which-path detector on.</b> Each photon leaves a record of the path it took, so the two ways to a detector are no longer indistinguishable. Their probabilities add instead of their arrows, and the result is 50/50 for any phase.';
    } else if (prob[1] < 5e-4) {
      msg = '<b>D1 is silent.</b> At D1 the arrow from the lower path points exactly against the arrow from the upper path, so they cancel. At D0 they line up, and every photon arrives there.';
    } else if (prob[0] < 5e-4) {
      msg = '<b>D0 is silent.</b> A half-turn of phase flipped the lower arrow. Now the arrows cancel at D0 and every photon reaches D1.';
    } else {
      msg = `<b>P(D0) = cos²(φ/2) = ${fmt(prob[0])}.</b> The phase on one path changes nothing on that path alone. It matters only because the two paths meet again at the second beam splitter.`;
    }
    foot.innerHTML = msg + (sent ? ` <span>Sent: ${sent}.${absorbedTxt}</span>` : '');
    svg.setAttribute('aria-label', `Mach–Zehnder interferometer. ${S.mode === 'both' ? 'Both paths open' : `The ${S.mode} path is blocked`}. Phase ${S.phi} degrees. ${S.which ? 'Which-path detector on. ' : ''}Probability at D0 ${fmt(prob[0])}, at D1 ${fmt(prob[1])}${absorbed > 1e-3 ? `, absorbed ${fmt(absorbed)}` : ''}.`);
  }

  // ---------- photons ----------
  const pick = () => {
    const { prob } = amplitudes();
    const r = Math.random();
    return r < prob[0] ? 0 : r < prob[0] + prob[1] ? 1 : 2;
  };
  const flash = d => {
    det[d].setAttribute('fill', '#A6FF2E');
    setTimeout(() => det[d].setAttribute('fill', '#2A2A28'), 220);
  };
  function along(pts, t) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); total += l; }
    let dist = t * total;
    for (let i = 0; i < seg.length; i++) {
      if (dist <= seg[i]) { const f = dist / seg[i]; return [pts[i][0] + f * (pts[i + 1][0] - pts[i][0]), pts[i][1] + f * (pts[i + 1][1] - pts[i][1])]; }
      dist -= seg[i];
    }
    return pts[pts.length - 1];
  }
  let busy = false;
  function sendOne() {
    if (busy) return;
    const outcome = pick();
    const finish = () => { S.counts[outcome]++; if (outcome < 2) flash(outcome); render(); busy = false; };
    if (reduced) return finish();
    busy = true;
    // Which arm does the dot follow? With a block or a which-path record, one arm; otherwise both, faintly.
    const up = [P.src, P.bs1, P.ma, P.bs2], low = [P.src, P.bs1, P.mb, P.bs2];
    let arms;
    if (S.mode === 'upper') arms = [outcome === 2 ? [P.src, P.bs1, P.ma, BLOCK.upper] : low];
    else if (S.mode === 'lower') arms = [outcome === 2 ? [P.src, P.bs1, BLOCK.lower] : up];
    else if (S.which) arms = [Math.random() < .5 ? up : low];
    else arms = [up, low];
    const tail = outcome === 0 ? [P.bs2, P.d0] : outcome === 1 ? [P.bs2, P.d1] : null;
    const t0 = performance.now(), dur = 650, dur2 = 260;
    dots.forEach((d, i) => d.setAttribute('opacity', i < arms.length ? (arms.length > 1 ? .55 : 1) : 0));
    const step = now => {
      const t = (now - t0) / dur;
      if (t < 1) {
        arms.forEach((a, i) => { const [x, y] = along(a, t); dots[i].setAttribute('cx', x); dots[i].setAttribute('cy', y); });
        return requestAnimationFrame(step);
      }
      if (tail) {
        const u = (now - t0 - dur) / dur2;
        if (u < 1) {
          dots[1].setAttribute('opacity', 0);
          dots[0].setAttribute('opacity', 1);
          const [x, y] = along(tail, u); dots[0].setAttribute('cx', x); dots[0].setAttribute('cy', y);
          return requestAnimationFrame(step);
        }
      }
      dots.forEach(d => d.setAttribute('opacity', 0));
      finish();
    };
    requestAnimationFrame(step);
  }

  // ---------- controls ----------
  ui.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => {
    S.mode = b.dataset.mode;
    ui.querySelectorAll('[data-mode]').forEach(x => x.setAttribute('aria-pressed', x === b));
    S.counts = [0, 0, 0];
    render();
  }));
  range.addEventListener('input', () => { S.phi = Number(range.value); S.counts = [0, 0, 0]; render(); });
  ui.querySelector('.wg-check input').addEventListener('change', e => { S.which = e.target.checked; S.counts = [0, 0, 0]; render(); });
  ui.querySelector('[data-send="1"]').addEventListener('click', sendOne);
  ui.querySelector('[data-send="100"]').addEventListener('click', () => {
    for (let i = 0; i < 100; i++) S.counts[pick()]++;
    if (S.counts[0]) flash(0);
    if (S.counts[1]) flash(1);
    render();
  });
  ui.querySelector('[data-reset]').addEventListener('click', () => { S.counts = [0, 0, 0]; render(); });
  render();
}

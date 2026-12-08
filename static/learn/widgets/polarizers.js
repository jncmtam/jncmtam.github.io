// Three polarising filters: horizontal, an optional middle one at angle theta, vertical.
// Each filter projects the polarisation arrow onto its axis; the fraction passed is cos^2 of the angle between them.
import { el } from './sphere.js';

const C = { acc: '#80B918', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const D = Math.PI / 180;
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const pc = x => (x < 0.0005 ? '0%' : `${(100 * x).toFixed(x < 0.1 ? 1 : 0)}%`);

export default function mount(root) {
  const S = { mid: false, th: 45, counts: null };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Three polarising filters</span><span>projection, photon by photon</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:8px"></div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Middle filter</span>
          <div class="wg-seg" role="group" aria-label="Middle filter">
            <button type="button" data-mid="0" aria-pressed="true">Out</button>
            <button type="button" data-mid="1" aria-pressed="false">In</button>
          </div></div>
        <div class="wg-ctrl"><label>Middle filter angle <output></output></label>
          <input type="range" min="0" max="180" step="1" value="45" aria-label="Angle of the middle filter in degrees"></div>
        <div class="wg-row">
          <button type="button" class="wg-btn" data-set="45">Set 45°</button>
          <button type="button" class="wg-btn primary" data-send>Send 1000 photons</button>
          <button type="button" class="wg-btn" data-reset>Clear</button>
        </div>
        <div class="wg-read">
          <div class="wg-det"><h4>After filter 1</h4><div class="p" data-p="0"></div><div class="cnt" data-c="0"></div></div>
          <div class="wg-det"><h4>At the end</h4><div class="p" data-p="2"></div><div class="cnt" data-c="2"></div></div>
        </div>
        <p class="wg-note" data-mid-read></p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const range = $('input[type=range]');
  const svg = el('svg', { viewBox: '0 0 640 300', role: 'img', 'aria-label': 'Light passing three polarising filters' }, $('.wg-stage'));
  const font = { 'font-family': 'Inter, system-ui, sans-serif' };
  const X = [150, 330, 510], Y = 150, R = 58;

  function stages() {
    // intensity after each element, and the polarisation angle of the light leaving it
    const out = [{ I: 0.5, pol: 0 }];
    let I = 0.5, pol = 0;
    if (S.mid) { I *= Math.cos((S.th - pol) * D) ** 2; pol = S.th; }
    out.push({ I, pol, skip: !S.mid });
    I *= Math.cos((90 - pol) * D) ** 2;
    out.push({ I, pol: 90 });
    return out;
  }

  function line(cx, cy, ang, len, attrs) {
    const dx = Math.cos(ang * D) * len, dy = -Math.sin(ang * D) * len;
    el('line', { x1: cx - dx, y1: cy - dy, x2: cx + dx, y2: cy + dy, ...attrs }, svg);
  }
  function text(x, y, s, attrs = {}) { const t = el('text', { x, y, fill: C.mute, 'font-size': 14, 'text-anchor': 'middle', ...font, ...attrs }, svg); t.textContent = s; }

  function render() {
    svg.innerHTML = '';
    const st = stages();
    range.disabled = !S.mid;
    $('output').textContent = `${S.th}°`;
    // beam segments, brightness by intensity
    const seg = (x1, x2, I) => el('line', { x1, y1: Y, x2, y2: Y, stroke: C.acc, 'stroke-width': 2 + 10 * I, 'stroke-opacity': I > 0.0005 ? 0.25 + 0.75 * Math.sqrt(I) : 0.06 }, svg);
    el('line', { x1: 20, y1: Y, x2: X[0], y2: Y, stroke: C.ink, 'stroke-width': 12, 'stroke-opacity': 0.35 }, svg);
    seg(X[0], S.mid ? X[1] : X[2], st[0].I);
    if (S.mid) seg(X[1], X[2], st[1].I);
    seg(X[2], 625, st[2].I);
    el('rect', { x: 600, y: Y - 26, width: 28, height: 52, rx: 3, fill: '#232322', stroke: '#45453F' }, svg);
    text(614, Y + 46, 'detector', { 'font-size': 12, class: 'minor' });
    text(40, Y - 30, 'lamp', { 'font-size': 12, class: 'minor' });
    text(40, Y + 36, 'unpolarised', { 'font-size': 12, class: 'minor' });

    const filt = (k, ang, inAmp, inPol, outAmp, label, active = true) => {
      const cx = X[k];
      el('circle', { cx, cy: Y, r: R, fill: '#161615', stroke: active ? '#55554F' : C.rule, 'stroke-dasharray': active ? '' : '4 5' }, svg);
      if (!active) { text(cx, Y + 5, 'no filter', { fill: C.dim, 'font-size': 13 }); text(cx, Y + R + 24, label, { fill: C.dim }); return; }
      line(cx, Y, ang, R - 4, { stroke: C.dim, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' });
      // incoming polarisation (grey), or a starburst for unpolarised light
      if (inPol === null) for (let a = 0; a < 180; a += 30) line(cx, Y, a, (R - 10) * 0.75, { stroke: C.mute, 'stroke-width': 1.2, 'stroke-opacity': 0.6 });
      else if (inAmp > 0.001) {
        const L = (R - 8) * inAmp;
        line(cx, Y, inPol, L, { stroke: C.mute, 'stroke-width': 2 });
        // dashed drop from the incoming tip to the filter axis
        const tx = cx + Math.cos(inPol * D) * L, ty = Y - Math.sin(inPol * D) * L;
        const pr = L * Math.cos((inPol - ang) * D);
        const px = cx + Math.cos(ang * D) * pr, py = Y - Math.sin(ang * D) * pr;
        el('line', { x1: tx, y1: ty, x2: px, y2: py, stroke: C.mute, 'stroke-width': 1, 'stroke-dasharray': '2 3' }, svg);
      }
      if (outAmp > 0.001) line(cx, Y, ang, (R - 8) * outAmp, { stroke: C.acc, 'stroke-width': 3.5, 'stroke-linecap': 'round' });
      text(cx, Y + R + 24, label, { fill: C.ink });
      text(cx, Y - R - 12, `axis ${ang}°`, { 'font-size': 12, fill: C.dim });
    };
    const amp = I => Math.sqrt(2 * I); // scale so that light after filter 1 draws at full length
    filt(0, 0, 1, null, amp(st[0].I), 'filter 1');
    filt(1, S.th, amp(st[0].I), 0, amp(st[1].I), 'middle', S.mid);
    filt(2, 90, amp(st[1].I), st[1].pol, amp(st[2].I), 'filter 3');

    // readouts
    $('[data-p="0"]').textContent = pc(st[0].I);
    $('[data-p="2"]').textContent = pc(st[2].I);
    $('[data-p="2"]').classList.toggle('zero', st[2].I < 0.0005);
    $('[data-mid-read]').innerHTML = S.mid
      ? `After the middle filter: <b>${pc(st[1].I)}</b> of the light, polarised at ${S.th}°. Its shadow on the last filter's axis is cos(${90 - S.th}°).`
      : 'Without the middle filter, horizontal light meets a vertical filter: cos²90° = 0.';
    const c = S.counts;
    $('[data-c="0"]').textContent = c ? `${c[0]} of ${c.n} photons` : '';
    $('[data-c="2"]').textContent = c ? `${c[2]} of ${c.n} photons` : '';

    const foot = $('.wg-foot');
    const t = S.th % 180;
    if (!S.mid) foot.innerHTML = 'Crossed filters: <b>nothing</b> reaches the detector. Put the middle filter in and see what changes.';
    else if (t === 0 || t === 90) foot.innerHTML = 'The middle filter is lined up with one of the others, so it changes nothing: the end is dark again.';
    else if (t === 45 || t === 135) foot.innerHTML = 'At 45° each of the last two filters passes half: ½ × ½ × ½ = <b>1/8</b> of the light. No other angle lets more through.';
    else foot.innerHTML = `Through all three: ½ cos²θ sin²θ = ⅛ sin²(2θ) = <b>${pc(st[2].I)}</b>. The middle filter throws part of each arrow away and leaves the rest pointing where it has a shadow on vertical.`;
  }

  ui.querySelectorAll('[data-mid]').forEach(b => b.addEventListener('click', () => {
    S.mid = b.dataset.mid === '1'; S.counts = null;
    ui.querySelectorAll('[data-mid]').forEach(x => x.setAttribute('aria-pressed', x === b)); render();
  }));
  range.addEventListener('input', () => { S.th = Number(range.value); S.counts = null; render(); });
  $('[data-set]').addEventListener('click', () => {
    S.th = 45; range.value = 45; S.mid = true; S.counts = null;
    ui.querySelectorAll('[data-mid]').forEach(x => x.setAttribute('aria-pressed', x.dataset.mid === '1')); render();
  });
  $('[data-send]').addEventListener('click', () => {
    const c = S.counts || { 0: 0, 1: 0, 2: 0, n: 0 };
    const pMid = S.mid ? Math.cos(S.th * D) ** 2 : 1, pol = S.mid ? S.th : 0, pEnd = Math.cos((90 - pol) * D) ** 2;
    for (let k = 0; k < 1000; k++) {
      c.n++;
      if (Math.random() >= 0.5) continue; c[0]++;
      if (Math.random() >= pMid) continue; c[1]++;
      if (Math.random() >= pEnd) continue; c[2]++;
    }
    S.counts = c; render();
  });
  $('[data-reset]').addEventListener('click', () => { S.counts = null; render(); });
  render();
}

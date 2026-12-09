// Physical qubits needed to hold k logical qubits at a given code distance: rotated surface code patches
// (d^2 data qubits and d^2 - 1 check qubits each) against bivariate bicycle codes from IBM's 2024 paper
// (n data qubits and n check qubits per block of kc logical qubits). Memory only: no gates, no factories.
import { el, NS } from './sphere.js';

const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#2C2C2A' };
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

export const BB = { 6: [72, 12, 6], 10: [90, 8, 10], 12: [144, 12, 12], 18: [288, 12, 18] };
export function count(k, d, dataOnly) {
  const [n, kc] = BB[d];
  const surf = k * (dataOnly ? d * d : 2 * d * d - 1), blocks = Math.ceil(k / kc), bb = blocks * (dataOnly ? n : 2 * n);
  return { surf, bb, blocks, n, kc };
}

export default function mount(root) {
  const St = { d: 12, k: 120, data: false };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · The cost of a logical qubit</span><span>memory only</span></div>
    <div class="wg-body">
      <div class="wg-stage"><div data-svg></div></div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Code distance</span>
          <div class="wg-seg" role="group" aria-label="Code distance" data-ds>${Object.keys(BB).map(d => `<button type="button" data-v="${d}">${d}</button>`).join('')}</div></div>
        <div class="wg-ctrl" data-kk><label>Logical qubits to store <output></output></label>
          <input type="range" min="12" max="1200" step="12" value="120" aria-label="Number of logical qubits"></div>
        <label class="wg-check"><input type="checkbox" data-only> Count data qubits only</label>
        <div class="wg-read">
          <div class="wg-det"><h4>Surface code</h4><div class="p" data-s></div><div class="cnt" data-s2></div></div>
          <div class="wg-det"><h4>Bivariate bicycle</h4><div class="p" data-b></div><div class="cnt" data-b2></div></div>
        </div>
        <p class="wg-note" data-note></p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };
  const W = 560, HH = 330;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${HH}`); svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Blocks of physical qubits for the surface code and for a bivariate bicycle code, drawn to scale');
  $('[data-svg]').appendChild(svg);
  const mono = { 'font-family': 'JetBrains Mono, ui-monospace, monospace' };
  const txt = (x, y, s, a = {}) => { const t = el('text', { x, y, fill: C.mute, 'font-size': 13, 'text-anchor': 'start', 'dominant-baseline': 'middle', ...mono, ...a }, svg); t.textContent = s; return t; };

  function draw() {
    svg.replaceChildren();
    const r = count(St.k, St.d, St.data), mx = Math.max(r.surf, r.bb);
    // one dot per physical qubit is too many; draw areas to scale in a fixed frame
    const area = 470 * 108; // px^2 for the larger of the two
    const rows = [['Surface code', r.surf, C.ink, 30], ['Bivariate bicycle', r.bb, C.acc, 180]];
    rows.forEach(([name, v, col, y]) => {
      txt(40, y, name, { fill: col });
      txt(520, y, v.toLocaleString('en-US'), { fill: col, 'text-anchor': 'end' });
      const a = (v / mx) * area, wpx = Math.min(470, Math.max(2, a / 108)), hpx = Math.max(2, a / wpx);
      el('rect', { x: 40, y: y + 16, width: wpx, height: hpx, rx: 3, fill: col, 'fill-opacity': 0.18, stroke: col, 'stroke-width': 1.4 }, svg);
      // the part of the area holding logical information, by count of logical qubits
      const lpx = Math.max(1.5, wpx * Math.min(1, St.k / v));
      el('rect', { x: 40, y: y + 16, width: lpx, height: hpx, fill: col, 'fill-opacity': 0.85 }, svg);
    });
    txt(40, HH - 14, 'area drawn to scale · solid strip: one share per logical qubit stored', { 'font-size': 11, fill: C.dim, class: 'minor' });
  }

  function render() {
    ui.querySelectorAll('[data-ds] button').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.v) === St.d));
    $('[data-kk] output').textContent = St.k.toLocaleString('en-US');
    const r = count(St.k, St.d, St.data), [n, kc, d] = BB[St.d];
    $('[data-s]').textContent = r.surf.toLocaleString('en-US');
    $('[data-s2]').textContent = `${St.k} patches of ${St.data ? St.d * St.d : 2 * St.d * St.d - 1}`;
    $('[data-b]').textContent = r.bb.toLocaleString('en-US');
    $('[data-b2]').textContent = `${r.blocks} block${r.blocks === 1 ? '' : 's'} of [[${n},${kc},${d}]]`;
    $('[data-note]').innerHTML = `Rate of one block: surface code 1/${St.data ? St.d * St.d : 2 * St.d * St.d - 1}, bivariate bicycle ${kc}/${St.data ? n : 2 * n}. Equal distance does not guarantee equal protection under real noise; IBM's simulations compared logical error rates directly.`;
    draw();
    const ratio = r.surf / r.bb;
    say(`At distance ${St.d}, the bivariate bicycle code stores ${St.k} logical qubits with about <b>${ratio.toFixed(1)} times fewer</b> physical qubits.${r.blocks * kc > St.k ? ` The last block has ${r.blocks * kc - St.k} spare logical qubit${r.blocks * kc - St.k === 1 ? '' : 's'}.` : ''} The saving costs longer connections between qubits, a harder decoding problem and more work to act on one logical qubit at a time.`);
  }
  ui.querySelectorAll('[data-ds] button').forEach(b => b.addEventListener('click', () => { St.d = Number(b.dataset.v); render(); }));
  $('[data-kk] input').addEventListener('input', e => { St.k = Number(e.target.value); render(); });
  $('[data-only]').addEventListener('change', e => { St.data = e.target.checked; render(); });
  render();
}

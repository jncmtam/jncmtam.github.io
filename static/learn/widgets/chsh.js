// The CHSH game. A referee sends random bits x to Alice and y to Bob; they answer a and b without talking,
// and win when a XOR b = x AND y. Fixed answer tables win at most 3 rounds in 4. Sharing |Φ+⟩ and measuring
// along well-chosen axes in the x-z plane wins with probability cos²(22.5°) ≈ 0.854.
import { el, NS } from './sphere.js';

const D = Math.PI / 180;
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const fx = (x, d = 3) => x.toFixed(d);
const pct = x => `${(100 * x).toFixed(1)}%`;
const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38' };
const BEST = [0, 90, 45, -45];

export default function mount(root) {
  const S = { mode: 'quantum', ang: [0, 90, 0, 90], tab: [0, 0, 0, 0], counts: null };

  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · The CHSH game</span><span>win when a ⊕ b = x · y</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:10px 12px 14px;display:grid;gap:12px;align-content:start">
        <div data-svg></div>
        <div data-cells style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px"></div>
        <div>
          <span class="wg-lab">Chance of winning a round</span>
          <div class="wg-trk" style="height:26px;margin-top:6px" data-bar><i></i></div>
          <div style="position:relative;height:30px;font:400 12px var(--mono);color:var(--wg-mute)" data-ticks></div>
        </div>
      </div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Strategy</span>
          <div class="wg-seg" role="group" aria-label="Strategy" data-mode>
            <button type="button" data-v="classical">Answer tables</button>
            <button type="button" data-v="quantum">Shared Bell pair</button>
          </div></div>
        <div data-classical>
          <p class="wg-note" style="margin-bottom:10px">Each player fixes an answer for each question in advance. Shared random choices only mix such tables.</p>
          <div style="display:grid;grid-template-columns:auto 1fr;gap:8px 12px;align-items:center" data-tabs></div>
        </div>
        <div data-quantum>
          <p class="wg-note" style="margin-bottom:10px">Each player measures one qubit of |Φ⁺⟩ along an axis that depends on the question, and answers 0 for the near end.</p>
          <div data-sliders style="display:grid;gap:10px"></div>
          <div class="wg-row" style="margin-top:10px"><button type="button" class="wg-btn" data-best>Best angles</button></div>
        </div>
        <div class="wg-row">
          <button type="button" class="wg-btn primary" data-play="1000">Play 1,000 rounds</button>
          <button type="button" class="wg-btn" data-play="1">Play one round</button>
        </div>
        <p class="wg-note" data-res></p>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };

  const NAMES = ['Alice, if x = 0', 'Alice, if x = 1', 'Bob, if y = 0', 'Bob, if y = 1'];
  NAMES.forEach((n, k) => {
    $('[data-tabs]').appendChild(h(`<span class="wg-lab" style="margin:0">${n}</span>`));
    const seg = h(`<div class="wg-seg" role="group" aria-label="${n}, answer"><button type="button" data-a="0" style="min-width:42px;font-family:var(--mono)">0</button><button type="button" data-a="1" style="min-width:42px;font-family:var(--mono)">1</button></div>`);
    seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { S.tab[k] = Number(b.dataset.a); S.counts = null; render(); say(classicalNote()); }));
    $('[data-tabs]').appendChild(seg);
    const sl = h(`<div class="wg-ctrl"><label>${n} <output></output></label><input type="range" min="-180" max="180" step="5" value="${S.ang[k]}" aria-label="${n}: measurement angle in degrees"></div>`);
    sl.querySelector('input').addEventListener('input', e => { S.ang[k] = Number(e.target.value); S.counts = null; render(); say(quantumNote()); });
    $('[data-sliders]').appendChild(sl);
  });
  ui.querySelectorAll('[data-mode] button').forEach(b => b.addEventListener('click', () => {
    S.mode = b.dataset.v; S.counts = null; render();
    say(S.mode === 'quantum' ? quantumNote() : classicalNote());
  }));
  $('[data-best]').addEventListener('click', () => { S.ang = [...BEST]; S.counts = null; render(); say(quantumNote()); });

  // chance of winning for each pair of questions (x, y)
  function cellProbs() {
    const p = [];
    for (const x of [0, 1]) for (const y of [0, 1]) {
      const want = x & y; // 1 means the answers must differ
      if (S.mode === 'classical') p.push(((S.tab[x] ^ S.tab[2 + y]) === want) ? 1 : 0);
      else {
        const same = Math.cos(((S.ang[x] - S.ang[2 + y]) * D) / 2) ** 2;
        p.push(want ? 1 - same : same);
      }
    }
    return p;
  }

  function classicalNote() {
    const won = cellProbs().reduce((s, v) => s + v, 0);
    return won === 4 ? 'All four cells won? Check again.' :
      `This table wins ${won} of the four question pairs, so ${won}/4 of the rounds. No table wins all four: the four conditions add up to a contradiction, as the lesson shows. The best any table can do is 3 in 4.`;
  }
  function quantumNote() {
    const P = cellProbs().reduce((s, v) => s + v, 0) / 4;
    if (Math.abs(P - Math.cos(22.5 * D) ** 2) < 1e-6) return `Best angles: Alice uses 0° and 90°, Bob 45° and −45°. Every pair of axes is 45° apart where they should agree and 135° apart where they should differ, so each cell is won with probability cos²(22.5°) ≈ 0.854. No quantum strategy does better.`;
    return `The chance of winning is ${pct(P)}. Each cell depends only on the angle between one of Alice's axes and one of Bob's. Find angles that beat 75%, or press <i>Best angles</i>.`;
  }

  // ---------- drawing ----------
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 560 250'); svg.setAttribute('role', 'img');
  $('[data-svg]').appendChild(svg);

  function draw() {
    svg.replaceChildren();
    if (S.mode === 'classical') {
      const txt = (x, y, t, fill = C.mute, size = 15) => { el('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'middle', fill, 'font-size': size, 'font-family': 'JetBrains Mono, ui-monospace, monospace' }, svg).textContent = t; };
      txt(280, 24, 'referee: random x and y');
      for (const [cx0, who, ks] of [[150, 'Alice', [0, 1]], [410, 'Bob', [2, 3]]]) {
        el('rect', { x: cx0 - 90, y: 60, width: 180, height: 150, rx: 10, fill: '#1A1A19', stroke: C.rule }, svg);
        txt(cx0, 84, who, C.ink, 17);
        ks.forEach((k, i) => {
          txt(cx0 - 30, 128 + i * 44, `${who === 'Alice' ? 'x' : 'y'} = ${i}  →`);
          el('rect', { x: cx0 + 22, y: 110 + i * 44, width: 36, height: 36, rx: 6, fill: S.tab[k] ? C.ink : '#2A2A28', stroke: C.acc }, svg);
          txt(cx0 + 40, 129 + i * 44, String(S.tab[k]), S.tab[k] ? '#101010' : C.ink, 18);
        });
      }
      txt(280, 236, 'answers fixed in advance', C.dim, 13);
      svg.setAttribute('aria-label', `Answer tables. Alice answers ${S.tab[0]} to x = 0 and ${S.tab[1]} to x = 1; Bob answers ${S.tab[2]} to y = 0 and ${S.tab[3]} to y = 1.`);
      return;
    }
    // the x-z plane of the Bloch sphere, with the four measurement axes
    const cx0 = 280, cy0 = 128, R = 100;
    el('circle', { cx: cx0, cy: cy0, r: R, fill: '#161615', stroke: '#45453F', 'stroke-width': 1.2 }, svg);
    el('line', { x1: cx0 - R, y1: cy0, x2: cx0 + R, y2: cy0, stroke: C.rule, 'stroke-dasharray': '3 4' }, svg);
    el('line', { x1: cx0, y1: cy0 - R, x2: cx0, y2: cy0 + R, stroke: C.rule, 'stroke-dasharray': '3 4' }, svg);
    const lab = (x, y, t) => { el('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'middle', fill: C.dim, 'font-size': 14, 'font-family': 'Inter, system-ui, sans-serif', class: 'minor' }, svg).textContent = t; };
    lab(cx0, cy0 - R - 14, '|0⟩'); lab(cx0, cy0 + R + 14, '|1⟩'); lab(cx0 + R + 20, cy0, '|+⟩'); lab(cx0 - R - 20, cy0, '|−⟩');
    const names = ['A0', 'A1', 'B0', 'B1'];
    S.ang.forEach((a, k) => {
      const t = a * D, ux = Math.sin(t), uz = Math.cos(t);
      const col = k < 2 ? C.acc : C.ink;
      el('line', { x1: cx0 - R * ux, y1: cy0 + R * uz, x2: cx0 + R * ux, y2: cy0 - R * uz, stroke: col, 'stroke-width': 1.2, opacity: 0.35 }, svg);
      el('line', { x1: cx0, y1: cy0, x2: cx0 + R * ux, y2: cy0 - R * uz, stroke: col, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, svg);
      el('circle', { cx: cx0 + R * ux, cy: cy0 - R * uz, r: 4.5, fill: col }, svg);
      el('text', { x: cx0 + (R + 34) * ux, y: cy0 - (R + 26) * uz, 'text-anchor': 'middle', 'dominant-baseline': 'middle', fill: col, 'font-size': 15, 'font-family': 'JetBrains Mono, ui-monospace, monospace' }, svg).textContent = names[k];
    });
    el('text', { x: 18, y: 26, fill: C.acc, 'font-size': 14, 'font-family': 'JetBrains Mono, ui-monospace, monospace', class: 'minor' }, svg).textContent = 'Alice';
    el('text', { x: 18, y: 46, fill: C.ink, 'font-size': 14, 'font-family': 'JetBrains Mono, ui-monospace, monospace', class: 'minor' }, svg).textContent = 'Bob';
    svg.setAttribute('aria-label', `Measurement axes in the x-z plane of the Bloch sphere: Alice ${S.ang[0]} and ${S.ang[1]} degrees, Bob ${S.ang[2]} and ${S.ang[3]} degrees.`);
  }

  function render() {
    ui.querySelectorAll('[data-mode] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.mode));
    $('[data-classical]').style.display = S.mode === 'classical' ? '' : 'none';
    $('[data-quantum]').style.display = S.mode === 'quantum' ? '' : 'none';
    ui.querySelectorAll('[data-tabs] .wg-seg').forEach((seg, k) => seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.a) === S.tab[k])));
    ui.querySelectorAll('[data-sliders] .wg-ctrl').forEach((c, k) => { c.querySelector('input').value = S.ang[k]; c.querySelector('output').textContent = `${S.ang[k]}°`; });
    draw();
    const p = cellProbs(), P = p.reduce((s, v) => s + v, 0) / 4;
    $('[data-cells]').replaceChildren(...[[0, 0], [0, 1], [1, 0], [1, 1]].map(([x, y], i) => {
      const cnt = S.counts ? `<div class="cnt">${S.counts.win[i]} of ${S.counts.n[i]}</div>` : '';
      return h(`<div class="wg-det" style="padding-top:8px"><h4>x=${x} y=${y}</h4><div class="p" style="font-size:20px">${fx(p[i], 2)}</div><div class="cnt">${x & y ? 'must differ' : 'must agree'}</div>${cnt}</div>`);
    }));
    $('[data-bar] i').style.width = `${100 * P}%`;
    $('[data-ticks]').replaceChildren(
      h(`<span style="position:absolute;left:75%;transform:translateX(-50%);top:0;border-left:2px solid var(--wg-ink);height:10px"></span>`),
      h(`<span style="position:absolute;left:75%;transform:translateX(-100%);top:12px;padding-right:4px">tables ≤ 75%</span>`),
      h(`<span style="position:absolute;left:85.36%;transform:translateX(-50%);top:0;border-left:2px dashed var(--acc);height:10px"></span>`),
      h(`<span style="position:absolute;left:85.36%;top:12px;padding-left:4px;color:var(--acc)">85.4%</span>`),
    );
    const res = S.counts
      ? (() => { const n = S.counts.n.reduce((a, b) => a + b, 0), w = S.counts.win.reduce((a, b) => a + b, 0), f = w / n, se = Math.sqrt(f * (1 - f) / n); return `Played ${n} rounds, won ${w}: <b>${pct(f)}</b>${n > 1 ? ` ± ${pct(se)}` : ''}. Expected ${pct(P)}.`; })()
      : `Expected chance of winning: <b>${pct(P)}</b>.`;
    $('[data-res]').innerHTML = res;
  }

  function play(N) {
    const p = cellProbs();
    if (!S.counts || N === 1000) S.counts = { n: [0, 0, 0, 0], win: [0, 0, 0, 0] };
    let last = '';
    for (let r = 0; r < N; r++) {
      const i = Math.floor(Math.random() * 4);
      S.counts.n[i]++;
      const won = Math.random() < p[i];
      if (won) S.counts.win[i]++;
      last = `x = ${i >> 1}, y = ${i & 1}: ${won ? 'won' : 'lost'}`;
    }
    render();
    if (N === 1) say(`One round. ${last}. Keep pressing, or play 1,000 at once.`);
    else say(S.mode === 'quantum' ? quantumNote() : classicalNote());
  }
  ui.querySelectorAll('[data-play]').forEach(b => b.addEventListener('click', () => play(Number(b.dataset.play))));

  render();
  say('The axes start at Alice 0° and 90°, Bob 0° and 90°: a poor choice. Play 1,000 rounds, then press <i>Best angles</i> and play again. Switch to <i>Answer tables</i> and try to beat 75%.');
}

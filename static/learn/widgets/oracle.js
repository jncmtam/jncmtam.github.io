// Oracle problems played two ways. Classically you query a hidden function one input at a time; the quantum
// algorithm makes one query on a superposition and the widget computes its exact output distribution.
// Modes (data-mode): "dj" Deutsch-Jozsa, "bv" Bernstein-Vazirani, "simon" Simon's problem. data-n: 3 or 4 bits.
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const dot = (a, b) => { let x = a & b, p = 0; while (x) { p ^= x & 1; x >>= 1; } return p; };
const bits = (x, n) => x.toString(2).padStart(n, '0');
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Exact output distributions. Deutsch-Jozsa and Bernstein-Vazirani use the phase oracle (-1)^f(x)
// between two layers of Hadamards; Simon measures y after H, query, H, summed over the output register.
export function phaseRun(f, n) {
  const N = 1 << n, P = [];
  for (let y = 0; y < N; y++) {
    let a = 0;
    for (let x = 0; x < N; x++) a += (f[x] ? -1 : 1) * (dot(x, y) ? -1 : 1);
    P.push((a / N) ** 2);
  }
  return P;
}
export function simonRun(f, n) {
  const N = 1 << n, P = new Array(N).fill(0);
  for (const z of new Set(f)) for (let y = 0; y < N; y++) {
    let a = 0;
    for (let x = 0; x < N; x++) if (f[x] === z) a += dot(x, y) ? -1 : 1;
    P[y] += (a / N) ** 2;
  }
  return P;
}
export function simonFn(s, n) { // a random two-to-one function with f(x) = f(x xor s)
  const N = 1 << n, f = new Array(N).fill(-1), labels = shuffle([...Array(N).keys()]);
  let k = 0;
  for (let x = 0; x < N; x++) if (f[x] < 0) { f[x] = f[x ^ s] = labels[k++]; }
  return f;
}
export const candidates = (ys, n) => [...Array((1 << n) - 1)].map((_, i) => i + 1).filter(s => ys.every(y => !dot(y, s)));

export default function mount(root) {
  const mode = root.dataset.mode || 'dj';
  const S = { n: Number(root.dataset.n) || 3, f: [], kind: '', s: 0, seen: new Set(), P: null, ys: [], reveal: false };
  const title = { dj: 'Constant or balanced?', bv: 'Find the hidden string', simon: "Simon's hidden period" }[mode];
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · ${title}</span><span data-hd></span></div>
    <div class="wg-body">
      <div class="wg-stage">
        <span class="wg-lab" style="padding:0 6px">Classical: click inputs to query the hidden function <output data-q></output></span>
        <div data-table style="display:grid;grid-template-columns:repeat(auto-fill,minmax(4.6em,1fr));gap:6px;padding:8px 6px 10px"></div>
        <span class="wg-lab" style="padding:0 6px">Quantum: chance of each measured string</span>
        <div class="wg-bars" data-bars style="padding:8px 6px 4px;gap:6px"></div>
      </div>
      <div class="wg-side">
        <div class="wg-ctrl"><span class="wg-lab">Input bits</span><div class="wg-seg" data-ns>
          <button type="button" data-v="3">3</button><button type="button" data-v="4">4</button></div></div>
        ${mode === 'bv' ? '<div class="wg-ctrl"><span class="wg-lab">Or choose s yourself (click a bit)</span><div class="wg-seg" data-sbits></div></div>' : ''}
        <div class="wg-row">
          <button type="button" class="wg-btn primary" data-run>${mode === 'simon' ? 'Run the quantum circuit once' : 'Run the quantum algorithm (1 query)'}</button>
          <button type="button" class="wg-btn" data-new>New hidden function</button>
          <button type="button" class="wg-btn" data-show>Show the function</button>
        </div>
        <div class="wg-read">
          <div class="wg-det"><h4>Classical queries</h4><div class="p" data-cq>0</div><div class="cnt" data-cq2></div></div>
          <div class="wg-det"><h4>Quantum queries</h4><div class="p" data-qq>0</div><div class="cnt" data-qq2></div></div>
        </div>
        ${mode === 'simon' ? '<div class="wg-det"><h4>Equations y · s = 0 from the runs</h4><div class="wg-state" data-eq style="white-space:normal;font-size:14px"></div><div class="cnt" data-cand></div></div>' : ''}
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const say = m => { $('.wg-foot').innerHTML = m; };

  function fresh(keepS) {
    const N = 1 << S.n;
    S.seen = new Set(); S.P = null; S.ys = []; S.reveal = false; S.runs = 0;
    if (!keepS) S.mine = false;
    if (mode === 'dj') {
      const r = Math.random();
      if (r < 0.3) { S.kind = 'constant'; S.f = new Array(N).fill(r < 0.15 ? 0 : 1); }
      else { S.kind = 'balanced'; const ones = new Set(shuffle([...Array(N).keys()]).slice(0, N / 2)); S.f = [...Array(N).keys()].map(x => (ones.has(x) ? 1 : 0)); }
    } else if (mode === 'bv') {
      if (!keepS) S.s = 1 + Math.floor(Math.random() * (N - 1));
      S.f = [...Array(N).keys()].map(x => dot(S.s, x));
    } else {
      S.s = 1 + Math.floor(Math.random() * (N - 1));
      S.f = simonFn(S.s, S.n);
    }
  }
  const letter = v => 'ABCDEFGHIJKLMNOP'[v];
  function classical() {
    const N = 1 << S.n, k = S.seen.size;
    if (mode === 'dj') {
      const vals = new Set([...S.seen].map(x => S.f[x]));
      if (vals.size === 2) return ['Balanced for certain: both values have appeared.', true];
      if (k > N / 2) return ['Constant for certain: more than half the inputs agree.', true];
      return [k ? `Still undecided: ${N / 2 + 1 - k} more matching answers would prove it constant.` : `A sure answer can take up to ${N / 2 + 1} queries.`, false];
    }
    if (mode === 'bv') {
      const sure = candidatesBV().length === 1;
      return [sure ? `Only one string fits the answers: s = ${bits(candidatesBV()[0], S.n)}.` : `${candidatesBV().length} strings still fit the answers. Querying 100…, 010…, 001… reads s one bit per query.`, sure];
    }
    const seenV = new Map();
    for (const x of S.seen) { if (seenV.has(S.f[x])) return [`Collision: f(${bits(seenV.get(S.f[x]), S.n)}) = f(${bits(x, S.n)}), so s = ${bits(seenV.get(S.f[x]) ^ x, S.n)}.`, true]; seenV.set(S.f[x], x); }
    return [k ? 'No two inputs share a value yet. Without a collision, s is still unknown.' : 'Look for two inputs with the same value: their xor is s.', false];
  }
  function candidatesBV() {
    const N = 1 << S.n;
    return [...Array(N).keys()].filter(s => [...S.seen].every(x => dot(s, x) === S.f[x]));
  }
  function render() {
    const N = 1 << S.n;
    $('[data-hd]').textContent = `${S.n} bits · ${N} inputs`;
    ui.querySelectorAll('[data-ns] button').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.v) === S.n));
    if (mode === 'bv') {
      const box = $('[data-sbits]'); box.replaceChildren();
      for (let i = S.n - 1; i >= 0; i--) {
        const shown = S.mine || S.reveal, bit = (S.s >> i) & 1;
        const b = h(`<button type="button" aria-pressed="${shown && bit ? 'true' : 'false'}" aria-label="Bit ${S.n - i} of s">${shown ? bit : '?'}</button>`);
        b.addEventListener('click', () => {
          if (S.mine) S.s ^= 1 << i;
          if (!S.s) S.s = 1 << i;
          fresh(true); S.mine = true; render();
          say(`You set s = ${bits(S.s, S.n)}. Run the quantum algorithm and compare the output with s.`);
        });
        box.appendChild(b);
      }
    }
    const tb = $('[data-table]'); tb.replaceChildren();
    for (let x = 0; x < N; x++) {
      const shown = S.seen.has(x) || S.reveal;
      const v = mode === 'simon' ? letter(S.f[x]) : S.f[x];
      const b = h(`<button type="button" class="wg-btn" style="padding:6px 4px;font:400 13px var(--mono);${S.seen.has(x) ? 'border-color:var(--acc)' : ''}" aria-label="Query f(${bits(x, S.n)})">${bits(x, S.n)}<br><b style="font-size:15px;color:${shown ? 'var(--wg-ink)' : 'var(--wg-dim)'}">${shown ? v : '?'}</b></button>`);
      b.addEventListener('click', () => { if (S.seen.has(x)) return; S.seen.add(x); render(); say(classical()[0]); });
      tb.appendChild(b);
    }
    $('[data-q]').textContent = '';
    const [msg] = classical();
    $('[data-cq]').textContent = S.seen.size;
    $('[data-cq2]').textContent = msg.split(':')[0];
    $('[data-qq]').textContent = mode === 'simon' ? S.runs : S.P ? 1 : 0;
    $('[data-qq2]').textContent = mode === 'simon' ? `${S.runs} run${S.runs === 1 ? '' : 's'}, one query each` : S.P ? 'one query on all inputs at once' : 'not run yet';
    const bars = $('[data-bars]'); bars.replaceChildren();
    const P = S.P || new Array(N).fill(0);
    for (let y = 0; y < N; y++) bars.appendChild(h(`<div class="wg-bar" style="grid-template-columns:3.2em minmax(0,1fr) 3.4em"><span>${bits(y, S.n)}</span><div class="wg-trk" style="height:14px"><i style="width:${100 * P[y]}%"></i></div><span style="text-align:right">${S.P ? P[y].toFixed(P[y] && P[y] < 0.1 ? 3 : 2) : '·'}</span></div>`));
    if (mode === 'simon') {
      $('[data-eq]').innerHTML = S.ys.length ? S.ys.map(y => `y = ${bits(y, S.n)}`).join('<br>') : '<small>No runs yet</small>';
      const c = candidates(S.ys, S.n);
      $('[data-cand]').textContent = `Non-zero strings still possible for s: ${c.map(s => bits(s, S.n)).join(', ')}`;
    }
  }
  $('[data-run]').addEventListener('click', () => {
    const N = 1 << S.n;
    if (mode === 'simon') {
      S.P = simonRun(S.f, S.n); S.runs++;
      let r = Math.random(), y = 0;
      for (; y < N - 1; y++) { r -= S.P[y]; if (r < 0) break; }
      S.ys.push(y);
      const c = candidates(S.ys, S.n);
      render();
      say(c.length === 1 ? `After ${S.runs} runs only one non-zero string satisfies every equation: <b>s = ${bits(c[0], S.n)}</b>. Each run gave a y with y · s = 0, and the equations pinned s down.`
        : `This run measured y = ${bits(y, S.n)}. Every possible outcome satisfies y · s = 0, which halves the candidates when y is new. ${c.length} candidates remain.`);
      return;
    }
    S.P = phaseRun(S.f, S.n);
    render();
    if (mode === 'dj') say(S.P[0] > 0.999 ? 'The all-zero string came out with certainty, so the function is <b>constant</b>. One query settled it.' : 'The all-zero string has probability 0, so the function is <b>balanced</b>. The amplitudes of the all-zero outcome cancelled exactly.');
    else say(`The measurement gives <b>${bits(S.s, S.n)}</b> with certainty: one query revealed all ${S.n} bits of s.`);
  });
  $('[data-new]').addEventListener('click', () => { fresh(); render(); say('A new hidden function. Query it by hand first, then run the quantum version.'); });
  $('[data-show]').addEventListener('click', () => { S.reveal = !S.reveal; render(); say(S.reveal ? (mode === 'dj' ? `This function is <b>${S.kind}</b>.` : `The hidden string is <b>s = ${bits(S.s, S.n)}</b>.`) : 'Values hidden again.'); });
  ui.querySelectorAll('[data-ns] button').forEach(b => b.addEventListener('click', () => { S.n = Number(b.dataset.v); fresh(); render(); say(`${S.n} input bits, ${1 << S.n} inputs.`); }));
  fresh(); render();
  say(mode === 'dj' ? 'The hidden function is either constant or balanced. Click inputs to query it one at a time, then run the quantum algorithm.'
    : mode === 'bv' ? 'The hidden function is f(x) = s · x mod 2. Find s by querying inputs, then run the quantum algorithm.'
      : 'The hidden function gives the same letter to x and x ⊕ s and different letters otherwise. Find s by querying, or run the quantum circuit a few times.');
}

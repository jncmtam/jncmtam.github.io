// Measuring a qubit many times: the Born rule, statistical error, and why the phase of beta
// only shows up after a beam splitter (the Hadamard H) is placed before the detector.
import { State, gates, cx, cmul, expi, sample } from '../qsim.js';

const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const f2 = x => x.toFixed(2);
const f3 = x => x.toFixed(3);

export default function mount(root) {
  const S = { p: 0.5, phi: 0, basis: 'direct', runs: [] };
  const ui = h(`<div>
    <div class="wg-head"><span><b>Interactive</b> · Measuring a qubit</span><span>Born rule</span></div>
    <div class="wg-body">
      <div class="wg-stage" style="padding:16px 18px 18px;display:grid;gap:16px;align-content:start">
        <div><span class="wg-lab">State</span><div class="wg-state" data-state></div></div>
        <div class="wg-bars" data-bars>
          <div class="wg-bar"><span>0</span><div class="wg-trk"><i></i><em></em></div><span data-n></span></div>
          <div class="wg-bar"><span>1</span><div class="wg-trk"><i></i><em></em></div><span data-n></span></div>
        </div>
        <p class="wg-note">Green bar: fraction of runs so far. White tick: the probability the Born rule predicts.</p>
        <div><span class="wg-lab">Last outcomes</span><div class="wg-strip" data-strip></div></div>
        <p class="wg-note" data-est></p>
      </div>
      <div class="wg-side">
        <div class="wg-ctrl"><label>Weight on 0, |α|² <output data-o="p"></output></label>
          <input type="range" min="0" max="1" step="0.01" value="0.5" data-r="p" aria-label="Probability weight on 0"></div>
        <div class="wg-ctrl"><label>Phase of β <output data-o="phi"></output></label>
          <input type="range" min="0" max="360" step="1" value="0" data-r="phi" aria-label="Phase of beta in degrees"></div>
        <div class="wg-ctrl"><span class="wg-lab">Before the detector</span>
          <div class="wg-seg" role="group" aria-label="Before the detector">
            <button type="button" data-b="direct" aria-pressed="true">Nothing</button>
            <button type="button" data-b="h" aria-pressed="false">A beam splitter</button>
          </div></div>
        <div class="wg-row">
          <button type="button" class="wg-btn primary" data-k="1">Measure once</button>
          <button type="button" class="wg-btn" data-k="10">×10</button>
          <button type="button" class="wg-btn" data-k="100">×100</button>
          <button type="button" class="wg-btn" data-k="1000">×1000</button>
          <button type="button" class="wg-btn" data-reset>Reset</button>
        </div>
      </div>
    </div>
    <p class="wg-foot" aria-live="polite"></p>
  </div>`);
  root.appendChild(ui);
  const $ = s => ui.querySelector(s);
  const foot = $('.wg-foot');

  // Born-rule probabilities for the current state and choice of measurement
  function probs() {
    const alpha = cx(Math.sqrt(S.p));
    const beta = cmul(cx(Math.sqrt(1 - S.p)), expi(S.phi * Math.PI / 180));
    const s = State.from([alpha, beta]);
    if (S.basis === 'h') s.apply(gates.H);
    return s.probs();
  }

  function render(last = 0) {
    const pr = probs();
    const a = Math.sqrt(S.p), b = Math.sqrt(1 - S.p);
    $('[data-o="p"]').textContent = f2(S.p);
    $('[data-o="phi"]').textContent = `${S.phi}°`;
    $('[data-state]').innerHTML = `|ψ⟩ = ${f3(a)} |0⟩ + ${f3(b)}·e<sup>i·${S.phi}°</sup> |1⟩`;
    const n = S.runs.length;
    const zeros = S.runs.filter(x => x === 0).length;
    const counts = [zeros, n - zeros];
    ui.querySelectorAll('.wg-bar').forEach((bar, k) => {
      bar.querySelector('i').style.width = n ? `${(100 * counts[k]) / n}%` : '0%';
      bar.querySelector('em').style.left = `${100 * pr[k]}%`;
      bar.querySelector('[data-n]').textContent = n ? `${counts[k]}` : '–';
    });
    $('[data-strip]').innerHTML = S.runs.slice(-48).map(x => `<span class="${x ? 'one' : ''}">${x}</span>`).join('');
    const pred = `The Born rule predicts P(0) = ${f2(pr[0])}.`;
    if (n) {
      const est = zeros / n;
      const se = Math.sqrt(Math.max(est * (1 - est), 1e-9) / n);
      $('[data-est]').innerHTML = `<b>${n} run${n === 1 ? '' : 's'}.</b> Estimated P(0) = ${f2(est)} ± ${f2(se)} (one standard error). ${pred}`;
    } else $('[data-est]').textContent = pred;

    let msg;
    if (!n) msg = 'Press <b>Measure once</b>. A single measurement returns 0 or 1, never α or β.';
    else if (last === 1 && n < 5) msg = `You got <b>${S.runs[n - 1]}</b>. One outcome tells you almost nothing about the state. Measure more copies.`;
    else if (n < 200) msg = 'The fraction wanders. Its typical error shrinks like 1/√N, so four times as many runs halve it.';
    else if (S.basis === 'direct') msg = 'Now move the <b>phase</b> slider. With nothing before the detector the bars do not care: this measurement cannot see the phase of β. Then switch on the beam splitter.';
    else msg = `With the beam splitter in place, P(0) = ½ + √(p(1−p))·cos φ = ${f2(pr[0])}. The phase is now visible, because the two amplitudes meet and interfere, exactly as in the interferometer.`;
    foot.innerHTML = msg;
  }

  const reset = () => { S.runs = []; render(); };
  ui.querySelectorAll('input[type=range]').forEach(r => r.addEventListener('input', () => { S[r.dataset.r] = Number(r.value); reset(); }));
  ui.querySelectorAll('[data-b]').forEach(btn => btn.addEventListener('click', () => {
    S.basis = btn.dataset.b;
    ui.querySelectorAll('[data-b]').forEach(x => x.setAttribute('aria-pressed', x === btn));
    reset();
  }));
  ui.querySelectorAll('[data-k]').forEach(btn => btn.addEventListener('click', () => {
    const k = Number(btn.dataset.k);
    S.runs.push(...sample(probs(), k));
    if (S.runs.length > 100000) S.runs = S.runs.slice(-100000);
    render(k);
  }));
  $('[data-reset]').addEventListener('click', reset);
  render();
}

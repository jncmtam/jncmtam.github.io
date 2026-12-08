// Checks for static/learn/qsim.js. Run: node tests/qsim.test.mjs
import { State, gates, phase, cx, cabs2, sample, rng, cmul, expi, rx, ry, rz, rot, bloch, fromAngles } from '../static/learn/qsim.js';

let failed = 0, passed = 0;
const near = (a, b, tol = 1e-12) => Math.abs(a - b) <= tol;
function check(name, ok) {
  if (ok) passed++;
  else { failed++; console.error('FAIL', name); }
}
const probsNear = (p, q, tol = 1e-12) => p.length === q.length && p.every((x, i) => near(x, q[i], tol));
const mul2 = (A, B) => [0, 1].map(i => [0, 1].map(j => {
  const a = cmul(A[i][0], B[0][j]), b = cmul(A[i][1], B[1][j]);
  return cx(a.re + b.re, a.im + b.im);
}));
const sameMatrix = (A, B) => A.every((r, i) => r.every((v, j) => near(v.re, B[i][j].re) && near(v.im, B[i][j].im)));

// Single-qubit gates
check('H|0> gives 1/2, 1/2', probsNear(new State(1).apply(gates.H).probs(), [0.5, 0.5]));
check('HH = I', probsNear(new State(1).apply(gates.H).apply(gates.H).probs(), [1, 0]));
check('X|0> = |1>', probsNear(new State(1).apply(gates.X).probs(), [0, 1]));
check('HZH = X', sameMatrix(mul2(mul2(gates.H, gates.Z), gates.H), gates.X));
check('SS = Z', sameMatrix(mul2(gates.S, gates.S), gates.Z));
check('TT = S', sameMatrix(mul2(gates.T, gates.T), gates.S));
for (const [k, U] of Object.entries(gates)) {
  const s = State.from([cx(0.6), cx(0, 0.8)]).apply(U);
  check(`${k} keeps the norm`, near(s.norm2(), 1));
}

// Mach–Zehnder: H, phase on path 1, H gives P(D0) = cos^2(phi/2)
for (const phi of [0, Math.PI / 3, Math.PI / 2, Math.PI, 4.2]) {
  const p = new State(1).apply(gates.H).apply(phase(phi)).apply(gates.H).probs();
  check(`MZ phi=${phi.toFixed(2)}`, near(p[0], Math.cos(phi / 2) ** 2) && near(p[1], Math.sin(phi / 2) ** 2));
}
// One path blocked: a quarter at each detector, half absorbed
{
  const s = new State(1).apply(gates.H).apply(phase(1.1));
  const kept = s.project(0, 0);
  s.apply(gates.H);
  check('MZ blocked path', near(kept, 0.5) && probsNear(s.probs(), [0.25, 0.25]));
}

// Global phase is invisible, relative phase is not (after a beam splitter)
{
  const a = State.from([cx(0.6), cx(0.8)]);
  const b = State.from([cmul(cx(0.6), expi(0.9)), cmul(cx(0.8), expi(0.9))]);
  check('global phase, direct', probsNear(a.probs(), b.probs()));
  check('global phase, after H', probsNear(a.clone().apply(gates.H).probs(), b.clone().apply(gates.H).probs()));
  const plus = State.from([cx(Math.SQRT1_2), cx(Math.SQRT1_2)]);
  const minus = State.from([cx(Math.SQRT1_2), cx(-Math.SQRT1_2)]);
  check('|+> and |-> look the same directly', probsNear(plus.probs(), minus.probs()));
  check('H|+> = |0>', probsNear(plus.apply(gates.H).probs(), [1, 0]));
  check('H|-> = |1>', probsNear(minus.apply(gates.H).probs(), [0, 1]));
}
// Sampler formula: after H, P(0) = 1/2 + sqrt(p(1-p)) cos(phi)
for (const [p, phi] of [[0.5, 0], [0.3, 1], [0.9, 2.5], [0.0, 1.2]]) {
  const s = State.from([cx(Math.sqrt(p)), cmul(cx(Math.sqrt(1 - p)), expi(phi))]).apply(gates.H);
  check(`sampler p=${p} phi=${phi}`, near(s.probs()[0], 0.5 + Math.sqrt(p * (1 - p)) * Math.cos(phi)));
}

// Two qubits: Bell state from H then CNOT
{
  const s = new State(2).apply(gates.H, 0).controlled(gates.X, 0, 1);
  check('Bell state', probsNear(s.probs(), [0.5, 0, 0, 0.5]));
  const r = rng(7);
  let agree = 0;
  for (let i = 0; i < 2000; i++) {
    const t = s.clone();
    const a = t.measure(0, r), b = t.measure(1, r);
    agree += a === b;
  }
  check('Bell outcomes always agree', agree === 2000);
}

// Bloch sphere: rotations, the six cardinal states, and the 720-degree period
{
  const S2 = Math.SQRT1_2;
  const scaled = (A, z) => A.map(r => r.map(v => cmul(v, z)));
  check('rot about x equals rx', sameMatrix(rot([1, 0, 0], 1.3), rx(1.3)));
  check('rot about y equals ry', sameMatrix(rot([0, 1, 0], 1.3), ry(1.3)));
  check('rot about z equals rz', sameMatrix(rot([0, 0, 1], 1.3), rz(1.3)));
  const minusI = [[cx(-1), cx(0)], [cx(0), cx(-1)]];
  for (const n of [[1, 0, 0], [0, 0, 1], [0.48, -0.6, 0.64]]) {
    check(`360 degrees about [${n}] is -I`, sameMatrix(rot(n, 2 * Math.PI), minusI));
    check(`720 degrees about [${n}] is I`, sameMatrix(rot(n, 4 * Math.PI), gates.I));
  }
  check('X = i Rx(180)', sameMatrix(gates.X, scaled(rx(Math.PI), cx(0, 1))));
  check('H = i R(180) about (x+z)/sqrt2', sameMatrix(gates.H, scaled(rot([S2, 0, S2], Math.PI), cx(0, 1))));
  check('S = e^{i pi/4} Rz(90)', sameMatrix(gates.S, scaled(rz(Math.PI / 2), expi(Math.PI / 4))));
  const vecNear = (v, w) => v.every((x, i) => near(x, w[i], 1e-12));
  const cardinal = [[[1, 0], [0, 0, 1]], [[0, 1], [0, 0, -1]], [[S2, S2], [1, 0, 0]], [[S2, -S2], [-1, 0, 0]],
    [[cx(S2), cx(0, S2)], [0, 1, 0]], [[cx(S2), cx(0, -S2)], [0, -1, 0]]];
  for (const [[a, b], v] of cardinal) check(`Bloch vector ${v}`, vecNear(bloch(cx(a.re ?? a, a.im ?? 0), cx(b.re ?? b, b.im ?? 0)), v));
  const [a, b] = fromAngles(1.1, 2.3), r = bloch(a, b);
  check('fromAngles lands at (theta, phi)', vecNear(r, [Math.sin(1.1) * Math.cos(2.3), Math.sin(1.1) * Math.sin(2.3), Math.cos(1.1)]));
  // Spin interferometer: the spin is turned by alpha on one path only. P(D0) = cos^2(alpha/4) for any spin state.
  for (const alpha of [0, Math.PI, 2 * Math.PI, 3 * Math.PI, 4 * Math.PI, 2.2]) {
    for (const [sa, sb] of [[cx(1), cx(0)], [cx(S2), cx(S2)], fromAngles(0.7, 1.9)]) {
      const s = State.from([cmul(sa, cx(1)), cx(0), cmul(sb, cx(1)), cx(0)]); // qubit 0 = path, qubit 1 = spin
      s.apply(gates.H, 0).controlled(rz(alpha), 0, 1).apply(gates.H, 0);
      check(`spin interferometer, alpha ${alpha.toFixed(2)}`, near(s.prob(0, 0), Math.cos(alpha / 4) ** 2, 1e-12));
    }
  }
}

// Measurement collapses, and statistics follow the Born rule
{
  const s = State.from([cx(0.6), cx(0.8)]);
  const v = s.measure(0, () => 0.1);
  check('collapse to 0', v === 0 && probsNear(s.probs(), [1, 0]));
  const r = rng(42), n = 20000;
  const zeros = sample([0.36, 0.64], n, r).filter(x => x === 0).length;
  check('Born rule frequency within 4 sigma', Math.abs(zeros / n - 0.36) < 4 * Math.sqrt(0.36 * 0.64 / n));
}

console.log(`${passed} passed, ${failed} failed`);
if (failed) process.exit(1);

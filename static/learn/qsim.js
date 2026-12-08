// QURA LAB state-vector simulator: exact, small, no dependencies.
// Qubit q is bit q of the basis index (qubit 0 is the least significant bit).
// Every widget in the Learn course computes with this file, and tests/qsim.test.mjs checks it.

export const cx = (re = 0, im = 0) => ({ re, im });
export const cadd = (a, b) => cx(a.re + b.re, a.im + b.im);
export const csub = (a, b) => cx(a.re - b.re, a.im - b.im);
export const cmul = (a, b) => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
export const cscale = (a, s) => cx(a.re * s, a.im * s);
export const conj = a => cx(a.re, -a.im);
export const cabs2 = a => a.re * a.re + a.im * a.im;
export const cabs = a => Math.hypot(a.re, a.im);
export const carg = a => Math.atan2(a.im, a.re);
export const expi = phi => cx(Math.cos(phi), Math.sin(phi));

const R = Math.SQRT1_2;
const m = rows => rows.map(r => r.map(v => (typeof v === 'number' ? cx(v) : v)));

export const gates = {
  I: m([[1, 0], [0, 1]]),
  X: m([[0, 1], [1, 0]]),
  Y: m([[0, cx(0, -1)], [cx(0, 1), 0]]),
  Z: m([[1, 0], [0, -1]]),
  H: m([[R, R], [R, -R]]),
  S: m([[1, 0], [0, cx(0, 1)]]),
  T: m([[1, 0], [0, expi(Math.PI / 4)]]),
};
export const phase = phi => m([[1, 0], [0, expi(phi)]]);
export const rx = t => m([[Math.cos(t / 2), cx(0, -Math.sin(t / 2))], [cx(0, -Math.sin(t / 2)), Math.cos(t / 2)]]);
export const ry = t => m([[Math.cos(t / 2), -Math.sin(t / 2)], [Math.sin(t / 2), Math.cos(t / 2)]]);
export const rz = t => m([[expi(-t / 2), 0], [0, expi(t / 2)]]);

/** Rotation of the Bloch sphere by angle t about the unit axis n = [nx, ny, nz]:
 *  cos(t/2) I - i sin(t/2) (nx X + ny Y + nz Z). rot(n, 2*pi) is -I for every axis. */
export const rot = (n, t) => {
  const [x, y, z] = n, c = Math.cos(t / 2), s = Math.sin(t / 2);
  return [[cx(c, -s * z), cx(-s * y, -s * x)], [cx(s * y, -s * x), cx(c, s * z)]];
};

/** Bloch vector [x, y, z] of the one-qubit state a|0> + b|1> (assumed normalised). */
export const bloch = (a, b) => {
  const ab = cmul(conj(a), b);
  return [2 * ab.re, 2 * ab.im, cabs2(a) - cabs2(b)];
};

/** The state cos(theta/2)|0> + e^{i phi} sin(theta/2)|1>, as [a, b]. */
export const fromAngles = (theta, phi) => [cx(Math.cos(theta / 2)), cscale(expi(phi), Math.sin(theta / 2))];

export class State {
  constructor(n = 1, amps = null) {
    this.n = n;
    this.dim = 1 << n;
    this.amps = amps ? amps.map(a => cx(a.re, a.im)) : Array.from({ length: this.dim }, (_, i) => cx(i === 0 ? 1 : 0));
  }

  static from(amps) {
    const n = Math.log2(amps.length);
    if (!Number.isInteger(n)) throw new Error('length must be a power of two');
    return new State(n, amps.map(a => (typeof a === 'number' ? cx(a) : a)));
  }

  clone() { return new State(this.n, this.amps); }

  /** Apply a 2x2 matrix U to qubit q. */
  apply(U, q = 0) {
    const bit = 1 << q;
    for (let i = 0; i < this.dim; i++) {
      if (i & bit) continue;
      const a = this.amps[i], b = this.amps[i | bit];
      this.amps[i] = cadd(cmul(U[0][0], a), cmul(U[0][1], b));
      this.amps[i | bit] = cadd(cmul(U[1][0], a), cmul(U[1][1], b));
    }
    return this;
  }

  /** Apply U to qubit t when qubit c is 1. */
  controlled(U, c, t) {
    const cb = 1 << c, tb = 1 << t;
    for (let i = 0; i < this.dim; i++) {
      if (!(i & cb) || (i & tb)) continue;
      const a = this.amps[i], b = this.amps[i | tb];
      this.amps[i] = cadd(cmul(U[0][0], a), cmul(U[0][1], b));
      this.amps[i | tb] = cadd(cmul(U[1][0], a), cmul(U[1][1], b));
    }
    return this;
  }

  probs() { return this.amps.map(cabs2); }
  norm2() { return this.probs().reduce((s, p) => s + p, 0); }

  /** Probability that qubit q reads v. */
  prob(q, v) {
    const bit = 1 << q;
    let p = 0;
    for (let i = 0; i < this.dim; i++) if (((i & bit) ? 1 : 0) === v) p += cabs2(this.amps[i]);
    return p;
  }

  /** Keep only the part where qubit q is v, without renormalising. Returns the weight kept. */
  project(q, v) {
    const bit = 1 << q;
    for (let i = 0; i < this.dim; i++) if (((i & bit) ? 1 : 0) !== v) this.amps[i] = cx(0);
    return this.norm2();
  }

  normalize() {
    const s = Math.sqrt(this.norm2());
    if (s > 0) this.amps = this.amps.map(a => cscale(a, 1 / s));
    return this;
  }

  /** Measure qubit q in the computational basis: returns 0 or 1 and collapses the state. */
  measure(q = 0, rand = Math.random) {
    const v = rand() < this.prob(q, 0) ? 0 : 1;
    this.project(q, v);
    this.normalize();
    return v;
  }
}

/** Draw `shots` outcomes from a probability list. Returns the list of outcomes. */
export function sample(probs, shots = 1, rand = Math.random) {
  const out = [];
  for (let s = 0; s < shots; s++) {
    let r = rand(), k = 0;
    while (k < probs.length - 1 && r >= probs[k]) { r -= probs[k]; k++; }
    out.push(k);
  }
  return out;
}

/** Small seeded generator (mulberry32) for repeatable runs and tests. */
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

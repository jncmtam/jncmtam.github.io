// Shared SVG drawing of a Bloch sphere, seen in orthographic projection.
// World axes: x towards |+>, y towards |+i>, z towards |0>. The view turns by `az` about z, then tilts by `el`.
export const NS = 'http://www.w3.org/2000/svg';
export const el = (tag, attrs = {}, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
};
const D = Math.PI / 180;
const C = { acc: '#A6FF2E', ink: '#FAFAF7', mute: '#A5A5A0', dim: '#7E7E78', rule: '#3A3A38', faint: '#4A4A46' };

const LABELS = [
  { v: [0, 0, 1], t: '|0⟩', a: 'z' }, { v: [0, 0, -1], t: '|1⟩' },
  { v: [1, 0, 0], t: '|+⟩', a: 'x' }, { v: [-1, 0, 0], t: '|−⟩' },
  { v: [0, 1, 0], t: '|+i⟩', a: 'y' }, { v: [0, -1, 0], t: '|−i⟩' },
];

export class Sphere {
  constructor(parent, { cx, cy, R, labels = true, axes = true, az = -28, el: elv = 16 }) {
    this.g = el('g', {}, parent);
    Object.assign(this, { cx, cy, R, labels, axes, az, el: elv });
  }

  /** Screen position and depth (d > 0 is in front) of a point on or inside the unit sphere. */
  pt([x, y, z]) {
    const ca = Math.cos(this.az * D), sa = Math.sin(this.az * D), ce = Math.cos(this.el * D), se = Math.sin(this.el * D);
    const xr = x * ca - y * sa, yr = x * sa + y * ca;
    return [this.cx + this.R * yr, this.cy - this.R * (z * ce - xr * se), xr * ce + z * se];
  }

  // great circle through unit vectors u, v, split into front and back runs
  circle(u, v, front, style) {
    let d = '', pen = false;
    for (let k = 0; k <= 120; k++) {
      const t = (k / 120) * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t);
      const [X, Y, dep] = this.pt([c * u[0] + s * v[0], c * u[1] + s * v[1], c * u[2] + s * v[2]]);
      if ((dep >= 0) === front) { d += `${pen ? 'L' : 'M'}${X.toFixed(1)} ${Y.toFixed(1)}`; pen = true; } else pen = false;
    }
    if (d) el('path', { d, fill: 'none', ...style }, this.g);
  }

  line(a, b, style) {
    const [x1, y1] = this.pt(a), [x2, y2] = this.pt(b);
    return el('line', { x1, y1, x2, y2, ...style }, this.g);
  }

  /** Draw the sphere with state vector r. Options: trail (list of vectors), axis (unit vector), ghost (second vector). */
  draw({ r, trail = [], axis = null, ghost = null, arrow = C.acc }) {
    this.g.replaceChildren();
    const { cx, cy, R } = this;
    el('circle', { cx, cy, r: R, fill: '#161615', stroke: '#45453F', 'stroke-width': 1.2 }, this.g);
    const circles = [[[1, 0, 0], [0, 1, 0], 1.3], [[1, 0, 0], [0, 0, 1], 1], [[0, 1, 0], [0, 0, 1], 1]];
    const half = (front) => {
      for (const [u, v, w] of circles)
        this.circle(u, v, front, front
          ? { stroke: w > 1 ? C.dim : C.faint, 'stroke-width': w }
          : { stroke: C.rule, 'stroke-width': 1, 'stroke-dasharray': '3 4' });
      if (this.axes) for (const { v } of LABELS) {
        if ((this.pt(v)[2] >= -1e-9) !== front) continue;
        this.line([0, 0, 0], v, front ? { stroke: '#5C5C57', 'stroke-width': 1 } : { stroke: C.rule, 'stroke-width': 1, 'stroke-dasharray': '3 4' });
      }
    };
    const drawArrow = (v, color, opacity) => {
      const [X, Y] = this.pt(v);
      const n = Math.hypot(...v);
      if (n > 1e-6) el('line', { x1: cx, y1: cy, x2: X, y2: Y, stroke: color, 'stroke-width': this.R > 60 ? 3.2 : 2.4, 'stroke-linecap': 'round', opacity }, this.g);
      el('circle', { cx: X, cy: Y, r: this.R > 60 ? 7 : 4.5, fill: color, opacity }, this.g);
    };

    half(false);
    if (axis) {
      const k = 1.32;
      this.line(axis.map(x => -k * x), axis.map(x => k * x), { stroke: C.acc, 'stroke-width': 1.4, 'stroke-dasharray': '6 5', opacity: 0.8 });
    }
    if (trail.length > 1) {
      const d = trail.map((v, i) => { const [X, Y] = this.pt(v); return `${i ? 'L' : 'M'}${X.toFixed(1)} ${Y.toFixed(1)}`; }).join('');
      el('path', { d, fill: 'none', stroke: C.acc, 'stroke-width': 2, opacity: 0.45, 'stroke-linecap': 'round' }, this.g);
    }
    if (ghost) drawArrow(ghost, C.ink, 0.55);
    const front = this.pt(r)[2] >= 0;
    if (!front) drawArrow(r, arrow, 0.5);
    half(true);
    // drop lines show the height (theta) and the turn around the vertical axis (phi)
    const rho = Math.hypot(r[0], r[1]);
    if (this.labels && rho > 0.06 && Math.abs(r[2]) > 0.02) {
      const foot = [r[0], r[1], 0];
      const st = { stroke: C.dim, 'stroke-width': 1, 'stroke-dasharray': '2 4' };
      this.line(r, foot, st); this.line([0, 0, 0], foot, st);
    }
    if (front) drawArrow(r, arrow, 1);

    if (!this.labels) return;
    for (const { v, t, a } of LABELS) {
      const [X, Y, dep] = this.pt(v.map(x => x * 1.2));
      const fill = dep >= -0.05 ? C.ink : C.dim;
      el('text', { x: X, y: Y, 'text-anchor': 'middle', 'dominant-baseline': 'middle', fill, 'font-size': 19, 'font-family': 'Inter, system-ui, sans-serif' }, this.g).textContent = t;
      if (!a) continue;
      // the axis letter sits just outside its label, away from the centre
      const dx = X - cx, dy = Y - cy, k = 22 / (Math.hypot(dx, dy) || 1);
      el('text', { x: X + dx * k, y: Y + dy * k, 'text-anchor': 'middle', 'dominant-baseline': 'middle', fill: C.dim, 'font-size': 13, 'font-family': 'JetBrains Mono, ui-monospace, monospace', class: 'minor' }, this.g).textContent = a;
    }
  }
}

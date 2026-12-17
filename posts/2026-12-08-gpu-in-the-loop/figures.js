{
  const T = window.qt || ((k, v) => k.replace(/\{(\w+)\}/g, (m, n) => v && n in v ? v[n] : m));
  const s = document.querySelector('#tree svg');
  const route = [1, 0, 1, 1, 0, 0, 1];
  let first = true;
  const draw = () => {
    const W = s.clientWidth, H = s.clientHeight, narrow = W < 520;
    if (!W || !H) return;
    const L = narrow ? 8 : 20, R = narrow ? 70 : 150, T = 30, B = 8;
    const dx = (W - L - R) / 7;
    const X = d => L + d * dx;
    const Y = (d, k) => T + (k + .5) * (H - T - B) / 2 ** d;
    let out = '';
    for (let d = 1; d <= 7; d++) {
      let seg = '';
      for (let k = 0; k < 2 ** d; k++) seg += `M${X(d - 1).toFixed(1)} ${Y(d - 1, k >> 1).toFixed(1)}L${X(d).toFixed(1)} ${Y(d, k).toFixed(1)}`;
      out += `<path class="edge" stroke-width="${(2.2 - d * .22).toFixed(2)}" d="${seg}"/>`;
    }
    for (let d = 0; d < 7; d++) for (let k = 0; k < 2 ** d; k++) out += `<circle class="node" cx="${X(d).toFixed(1)}" cy="${Y(d, k).toFixed(1)}" r="${narrow ? 1.6 : Math.max(1.8, 4 - d * .35).toFixed(2)}"/>`;
    for (let k = 0; k < 128; k++) out += `<circle class="leaf" cx="${X(7).toFixed(1)}" cy="${Y(7, k).toFixed(1)}" r="${narrow ? 1.4 : 2.2}"/>`;
    let k = 0, pts = `${X(0).toFixed(1)},${Y(0, 0).toFixed(1)}`;
    for (let d = 1; d <= 7; d++) { k = k * 2 + route[d - 1]; pts += ` ${X(d).toFixed(1)},${Y(d, k).toFixed(1)}`; }
    out += `<polyline class="route${first ? ' run' : ''}" pathLength="1" points="${pts}"/>`;
    out += `<circle cx="${X(7).toFixed(1)}" cy="${Y(7, k).toFixed(1)}" r="5" fill="var(--acc)"/>`;
    for (let d = 0; d < 7; d++) out += `<text x="${X(d).toFixed(1)}" y="16" text-anchor="${d ? 'middle' : 'start'}">${narrow ? d + 1 : T('Fork {n}', { n: d + 1 })}</text>`;
    const lx = X(7) + (narrow ? 10 : 16), my = H / 2;
    out += `<text x="${lx}" y="${my - 8}" style="font-weight:600;font-size:${narrow ? 15 : 17}px">${T('128 routes')}</text>`;
    out += `<text x="${lx}" y="${my + 14}" style="fill:var(--mute)">${narrow ? T('all seen') : T('all observed')}</text>`;
    s.innerHTML = out;
    first = false;
  };
  const ro = new ResizeObserver(draw);
  ro.observe(s);

  const bars = [[T('Median'), 1.17], [T('95th percentile'), 6.99], [T('99th percentile'), 11.54], [T('Slowest call'), 34.17], [T('One layer on Helios'), 40, 1]];
  document.getElementById('bars').innerHTML = bars.map(([l, v, ref]) =>
    `<div class="bar${ref ? ' ref' : ''}"><span>${l}</span><div class="trk"><i style="width:${(v / 40 * 100).toFixed(2)}%"></i></div><b>${v.toFixed(2)} ms</b></div>`).join('');

  const grp = (n, c) => `<div class="grp" style="--c:${c}">${'<i></i>'.repeat(n)}</div>`;
  document.getElementById('bring').innerHTML = grp(30, 10);
  document.getElementById('surf').innerHTML = Array.from({length: 8}, () => grp(9, 3)).join('');
}

// PhD page: keeps each deadline status current with the reader's date (the page itself is rebuilt
// daily, but a cached copy can be older) and filters routes and openings by region and type.
(function () {
  var list = document.getElementById('phd-list');
  if (!list) return;
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var cycle = list.dataset.cycle || 'this cycle';
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var cards = Array.prototype.slice.call(list.querySelectorAll('.phd-card'));
  var state = { region: '', kind: '', open: false };

  cards.forEach(function (c) {
    var dates = (c.dataset.dates || '').split(',').filter(Boolean).map(function (s) {
      var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]);
    });
    if (c.hasAttribute('data-rolling') || !dates.length) { c._rank = [2, 0]; return; }
    var next = dates.filter(function (d) { return d >= today; })[0];
    var st = c.querySelector('[data-status]');
    if (!next) {
      c.dataset.state = 'closed'; st.textContent = 'Closed for ' + cycle; c._rank = [3, 0]; return;
    }
    var days = Math.round((next - today) / 864e5);
    if (days <= 21) {
      c.dataset.state = 'soon';
      st.textContent = 'Closes ' + (days === 0 ? 'today' : days === 1 ? 'tomorrow' : 'in ' + days + ' days');
    } else {
      c.dataset.state = 'open';
      st.textContent = 'Next deadline ' + next.getDate() + ' ' + MON[next.getMonth()] + ' ' + next.getFullYear();
    }
    c._rank = [1, next.getTime()];
  });
  cards.sort(function (a, b) { return a._rank[0] - b._rank[0] || a._rank[1] - b._rank[1]; })
    .forEach(function (c) { list.appendChild(c); });

  var feed = document.getElementById('phd-feed');
  function apply() {
    var shown = 0;
    cards.forEach(function (c) {
      var ok = (!state.region || c.dataset.region === state.region) && (!state.kind || c.dataset.kind === state.kind) &&
        !(state.open && c.dataset.state === 'closed');
      c.hidden = !ok; if (ok) shown++;
    });
    document.getElementById('phd-none').hidden = shown > 0;
    document.getElementById('phd-count').textContent = shown + (shown === 1 ? ' route' : ' routes') + ' shown.';
    if (feed) {
      var n = 0;
      Array.prototype.forEach.call(feed.children, function (li) {
        var ok = !state.region || li.dataset.region === state.region; li.hidden = !ok; if (ok) n++;
      });
      document.getElementById('phd-feed-none').hidden = n > 0;
    }
  }
  document.getElementById('phd-filters').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-f]'); if (!b) return;
    state[b.dataset.f] = b.dataset.v;
    b.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    apply();
  });
  document.getElementById('phd-open').addEventListener('change', function (e) { state.open = e.target.checked; apply(); });
})();

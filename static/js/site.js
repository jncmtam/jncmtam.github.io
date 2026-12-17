// Light and dark theme. A choice made with the header switch is kept in this browser;
// without one, the site follows the system setting. The saved choice is applied in <head> before paint.
(() => {
  const btn = document.querySelector('[data-theme-toggle]');
  if (!btn) return;
  const root = document.documentElement;
  const sys = matchMedia('(prefers-color-scheme: dark)');
  const current = () => root.dataset.theme || (sys.matches ? 'dark' : 'light');
  const label = () => {
    const next = current() === 'dark' ? 'light' : 'dark';
    const text = next === 'light' ? qt('Switch to light theme') : qt('Switch to dark theme');
    btn.setAttribute('aria-label', text);
    btn.title = text;
  };
  btn.hidden = false;
  label();
  btn.addEventListener('click', () => {
    const next = current() === 'dark' ? 'light' : 'dark';
    const apply = () => {
      root.dataset.theme = next;
      try { localStorage.setItem('qura-theme', next); } catch (e) { /* private browsing: the choice lasts for this page */ }
      label();
    };
    // Where the browser can, the new theme opens as a circle from the switch.
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();
    const r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('theme-vt');
    const t = document.startViewTransition(apply);
    t.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
      { duration: 700, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    t.finished.finally(() => root.classList.remove('theme-vt'));
  });
  sys.addEventListener('change', label);
})();

// Copy-link buttons on posts.
document.querySelectorAll('button[data-copy]').forEach(btn => {
  btn.addEventListener('click', async () => {
    const label = btn.textContent;
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      btn.textContent = qt('Link copied');
    } catch (e) {
      btn.textContent = btn.dataset.copy;
    }
    setTimeout(() => { btn.textContent = label; }, 2200);
  });
});

// Motion: content rising into view, the reading bar, and the light on the home lead.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Blocks below the first screen rise in as they arrive. Anything already on screen is left alone.
  const SEL = ['.prow', '.tcard', '.path', '.part', '.course-facts > div', '.home-grid .sec-h', '.learn-promo', '.topic-list',
    '.prose .box', '.prose figure', '.prose .table-wrap', '.stats', '.timeline', '.quiz', '.refs li',
    '.tag-index li', '.filed', '.share', '.pn', '.complete'].join(',');
  if (!still && 'IntersectionObserver' in window) {
    const picked = [...document.querySelectorAll(SEL)]
      .filter(el => !el.parentElement.closest(SEL) && el.getBoundingClientRect().top > innerHeight * 0.9);
    const io = new IntersectionObserver(entries => {
      entries.filter(e => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        .forEach((e, k) => {
          const el = e.target;
          el.style.transitionDelay = `${Math.min(k, 5) * 70}ms`;
          el.classList.add('in');
          io.unobserve(el);
          setTimeout(() => { el.classList.remove('rv', 'in'); el.style.transitionDelay = ''; }, 1400 + k * 70);
        });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    picked.forEach(el => { el.classList.add('rv'); io.observe(el); });
  }

  // A thin lit bar at the top of the window follows reading progress through a post or lesson.
  const body = document.querySelector('article .prose');
  if (body) {
    const article = body.closest('article');
    const bar = document.createElement('div');
    bar.className = 'readbar';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    let queued = false;
    const update = () => {
      queued = false;
      const r = article.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      bar.style.transform = `scaleX(${p})`;
      bar.classList.toggle('on', p > 0.003);
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    update();
  }

  // On the home lead, points of the background grid light up around a mouse pointer, following it with a little lag.
  const lead = document.querySelector('.lead');
  if (lead && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let x = 0, y = 0, tx = 0, ty = 0, running = false;
    const step = () => {
      const k = still ? 1 : 0.14;
      x += (tx - x) * k; y += (ty - y) * k;
      lead.style.setProperty('--mx', `${x.toFixed(1)}px`);
      lead.style.setProperty('--my', `${y.toFixed(1)}px`);
      running = Math.abs(tx - x) + Math.abs(ty - y) > 0.5;
      if (running) requestAnimationFrame(step);
    };
    lead.addEventListener('pointerenter', e => {
      const r = lead.getBoundingClientRect();
      x = tx = e.clientX - r.left; y = ty = e.clientY - r.top;
      step(); lead.classList.add('lit');
    });
    lead.addEventListener('pointermove', e => {
      const r = lead.getBoundingClientRect();
      tx = e.clientX - r.left; ty = e.clientY - r.top;
      if (!running) { running = true; requestAnimationFrame(step); }
    });
    lead.addEventListener('pointerleave', () => lead.classList.remove('lit'));
  }
})();

// Lesson sections: the outline under the intro becomes a rail at the left on wide screens and a
// section button at the bottom on narrow ones, shown once the outline has scrolled away.
// The section being read is lit; sections already passed keep a dim mark.
(() => {
  const map = document.querySelector('[data-secmap]');
  if (!map) return;
  const items = [...map.querySelectorAll('a[href^="#"]')].map(a => ({
    a, id: decodeURIComponent(a.hash.slice(1)),
    num: a.querySelector('i').textContent, name: a.querySelector('span').textContent,
  })).map(x => ({ ...x, el: document.getElementById(x.id) })).filter(x => x.el);
  if (items.length < 2) return;
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const total = String(items.length).padStart(2, '0');
  const list = cls => `<ol class="${cls}">${items.map(x =>
    `<li><a href="#${esc(x.id)}" title="${esc(x.name)}"><i>${esc(x.num)}</i><span>${esc(x.name)}</span></a></li>`).join('')}</ol>`;

  const rail = document.createElement('nav');
  rail.className = 'secrail';
  rail.setAttribute('aria-label', qt('Sections of this lesson'));
  rail.innerHTML = `<p class="sr-h"><b data-cur>${items[0].num}</b> / ${total}</p>${list('sr-list')}`;

  const pill = document.createElement('nav');
  pill.className = 'secpill';
  pill.setAttribute('aria-label', qt('Sections of this lesson'));
  pill.innerHTML = `<div class="sp-sheet" id="sp-sheet">${list('sp-list')}</div>
    <button type="button" class="sp-btn" aria-expanded="false" aria-controls="sp-sheet">
      <i data-cur>${items[0].num}</i><em>/ ${total}</em><b data-name>${esc(items[0].name)}</b>
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 9l4-4 4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>`;
  document.body.append(rail, pill);

  const btn = pill.querySelector('.sp-btn');
  const sheet = pill.querySelector('.sp-sheet');
  const setOpen = open => {
    pill.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    const on = open && sheet.querySelector('li.is-on');
    if (on) sheet.scrollTop = on.offsetTop - (sheet.clientHeight - on.offsetHeight) / 2;
  };
  btn.addEventListener('click', () => setOpen(!pill.classList.contains('open')));
  sheet.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('click', e => { if (!pill.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });

  // Widgets mount as they come near the screen and grow, which can leave a long
  // smooth scroll short of its section. Once the scroll settles, finish the move.
  // Any scrolling by the reader cancels the correction.
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let gen = 0;
  ['wheel', 'touchstart', 'keydown'].forEach(t => addEventListener(t, () => gen++, { passive: true }));
  const settle = (g, done) => {
    let y = scrollY, still = 0;
    const tick = () => {
      if (g !== gen) return;
      if (Math.abs(scrollY - y) < 1) { if (++still > 8) return done(); } else { still = 0; y = scrollY; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const jump = (el, tries = 0) => {
    const g = tries ? gen : ++gen;
    el.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
    settle(g, () => {
      const gap = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
      const off = el.getBoundingClientRect().top - gap;
      if (Math.abs(off) > 2 && tries < 3) jump(el, tries + 1);
    });
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!a.closest('.secrail,.secpill,[data-secmap]')) return;
    const el = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (!el) return;
    e.preventDefault();
    history.pushState(null, '', a.hash);
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
    jump(el);
  });

  const rows = [...rail.querySelectorAll('li'), ...pill.querySelectorAll('li')];
  const foot = document.querySelector('.lesson-ft');
  let cur = -2, queued = false;
  const update = () => {
    queued = false;
    const line = innerHeight * 0.3;
    let k = -1;
    items.forEach((x, i) => { if (x.el.getBoundingClientRect().top < line) k = i; });
    const show = map.getBoundingClientRect().bottom < 0 && (!foot || foot.getBoundingClientRect().top > innerHeight * 0.55);
    rail.classList.toggle('show', show);
    pill.classList.toggle('show', show);
    if (!show) setOpen(false);
    if (k === cur) return;
    cur = k;
    const n = items.length;
    rows.forEach((li, j) => {
      const i = j % n;
      li.classList.toggle('is-on', i === k);
      li.classList.toggle('is-read', i < k);
    });
    items.forEach((x, i) => x.a.classList.toggle('on', i === k));
    const at = items[Math.max(k, 0)];
    rail.querySelector('[data-cur]').textContent = at.num;
    pill.querySelector('[data-cur]').textContent = at.num;
    pill.querySelector('[data-name]').textContent = at.name;
    // keep the lit entry in view when the rail has to scroll
    const on = rail.querySelector('li.is-on');
    // (set scrollTop by hand: scrollIntoView here would stop a smooth page scroll)
    if (on && rail.scrollHeight > rail.clientHeight) {
      const top = on.offsetTop, bot = top + on.offsetHeight;
      if (top < rail.scrollTop + 32) rail.scrollTop = top - 32;
      else if (bot > rail.scrollTop + rail.clientHeight - 16) rail.scrollTop = bot - rail.clientHeight + 16;
    }
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  update();
})();

// Language switch: keep the reader where they are (query and #section), and remember the choice.
document.querySelectorAll('a[data-lang-to]').forEach(a => {
  a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    try { localStorage.setItem('qura-lang', a.dataset.langTo); } catch (err) { /* private browsing */ }
    e.preventDefault();
    location.href = a.getAttribute('href') + location.search + location.hash;
  });
});

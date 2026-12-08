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
    btn.setAttribute('aria-label', `Switch to ${next} theme`);
    btn.title = `Switch to ${next} theme`;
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
      btn.textContent = 'Link copied';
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

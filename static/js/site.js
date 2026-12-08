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
    root.dataset.theme = next;
    try { localStorage.setItem('qura-theme', next); } catch (e) { /* private browsing: the choice lasts for this page */ }
    label();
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

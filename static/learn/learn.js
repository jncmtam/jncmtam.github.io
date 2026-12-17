// Learn course runtime: maths, widgets, quizzes and progress kept in this browser.
const KEY = 'qura-learn-v1';
const MACROS = {
  '\\ket': '\\left|#1\\right\\rangle',
  '\\bra': '\\left\\langle #1\\right|',
  '\\abs': '\\left|#1\\right|',
};

// ---------- progress ----------
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private mode */ } };
const store = load();
store.done ??= {};
store.quiz ??= {};

// ---------- maths ----------
function renderMath() {
  if (!window.katex) return false;
  document.querySelectorAll('.math:not([data-done])').forEach(el => {
    try {
      window.katex.render(el.textContent, el, {
        displayMode: el.classList.contains('display'), throwOnError: false, output: 'htmlAndMathml', macros: { ...MACROS },
      });
      el.dataset.done = '1';
    } catch (e) { /* leave the TeX visible */ }
  });
  return true;
}
// An inline formula wider than its line, even after KaTeX's own breaks, becomes a box that
// scrolls sideways (.wide in learn.css), so the page itself never scrolls sideways.
const fitMath = () => {
  const all = [...document.querySelectorAll('.math[data-done]:not(.display)')].filter(el => !el.closest('.table-wrap, .wg'));
  all.forEach(el => el.classList.remove('wide'));
  const wide = all.filter(el => {
    if (!el.offsetParent) return false;
    const box = el.parentElement.closest('p, li, dd, dt, legend, label, figcaption, summary, td, div');
    if (!box) return false;
    const r = el.getBoundingClientRect(), b = box.getBoundingClientRect();
    return r.width > b.width + 1 || r.right > b.right + 1;
  });
  wide.forEach(el => el.classList.add('wide'));
};
let fitTimer;
const fitSoon = () => { clearTimeout(fitTimer); fitTimer = setTimeout(fitMath, 120); };
const mathReady = () => { fitMath(); document.fonts?.ready.then(fitMath); };
if (renderMath()) mathReady(); else window.addEventListener('load', () => { renderMath(); mathReady(); });
window.addEventListener('resize', fitSoon);
document.addEventListener('toggle', fitSoon, true);

// ---------- widgets, loaded when they come near the screen ----------
const widgets = [...document.querySelectorAll('.wg[data-widget]')];
const mount = async el => {
  if (el.dataset.mounted) return;
  el.dataset.mounted = '1';
  try {
    const mod = await import(new URL(`./widgets/${el.dataset.widget}.js`, import.meta.url));
    mod.default(el);
    el.classList.add('ready');
  } catch (e) {
    console.error(e);
  }
};
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { io.unobserve(en.target); mount(en.target); }
  }), { rootMargin: '400px 0px' });
  widgets.forEach(el => io.observe(el));
} else widgets.forEach(mount);

// ---------- quizzes ----------
const lessonId = document.querySelector('article.lesson')?.dataset.lesson;
const quizzes = [...document.querySelectorAll('form.quiz')];
const scoreEl = document.querySelector('.q-score');
const results = {};
quizzes.forEach(form => {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const pick = form.querySelector('input:checked');
    if (!pick) return;
    const answer = Number(form.dataset.answer);
    const ok = Number(pick.value) === answer;
    form.querySelectorAll('label').forEach((lab, i) => {
      lab.classList.toggle('right', i === answer);
      lab.classList.toggle('wrong', !ok && lab.contains(pick));
    });
    form.querySelector('.q-res').textContent = ok ? qt('Correct.') : qt('Not quite. The right answer is marked.');
    form.querySelector('.q-why').hidden = false;
    results[form.dataset.q] = ok;
    const answered = Object.keys(results).length;
    const right = Object.values(results).filter(Boolean).length;
    if (scoreEl && answered === quizzes.length) {
      scoreEl.textContent = qt('You got {a} of {b}.', { a: right, b: quizzes.length }) + ' ' + (right === quizzes.length ? qt('Ready for the next lesson.') : qt('Read the explanations, then try the exercises above.'));
    }
    if (lessonId) { store.quiz[lessonId] = { right, answered, total: quizzes.length }; save(store); }
  });
});

// ---------- mark as complete ----------
const doneBtn = document.querySelector('.mark-done');
if (doneBtn) {
  const note = document.querySelector('.done-note');
  const id = doneBtn.dataset.lesson, num = doneBtn.dataset.num;
  const paint = () => {
    const done = Boolean(store.done[id]);
    doneBtn.setAttribute('aria-pressed', done);
    doneBtn.textContent = done ? qt('Lesson {num} completed', { num }) : qt('Mark lesson {num} as complete', { num });
    note.textContent = done ? qt('Saved in this browser. Press again to undo.') : '';
  };
  doneBtn.addEventListener('click', () => {
    if (store.done[id]) delete store.done[id]; else store.done[id] = new Date().toISOString().slice(0, 10);
    save(store);
    paint();
  });
  paint();
}

// ---------- course page ----------
document.querySelectorAll('.lrow[data-lesson]').forEach(row => row.classList.toggle('done', Boolean(store.done[row.dataset.lesson])));
const prog = document.querySelector('.progress-note[data-progress-of]');
if (prog) {
  const live = prog.dataset.progressOf.split(',').filter(Boolean);
  const n = live.filter(id => store.done[id]).length;
  if (n) prog.textContent = qt('You have completed {a} of the {n} published lesson.|||You have completed {a} of the {n} published lessons.', { a: n, n: live.length });
}

// ---------- glossary: filter as the reader types ----------
const glFind = document.querySelector('[data-gloss-find]');
if (glFind) {
  const fold = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const items = [...document.querySelectorAll('.gl-item')].map(el => ({ el, raw: el.dataset.find.toLowerCase().normalize('NFC'), hay: fold(el.dataset.find) }));
  const groups = [...document.querySelectorAll('.gl-group')];
  const letters = [...document.querySelectorAll('.gl-letters a[href^="#g-"]')];
  const count = document.querySelector('.gl-count');
  const none = document.querySelector('.gl-none');
  const run = () => {
    // typed with Vietnamese accents, the accents must match; typed without, they are ignored
    const exact = /[^\x00-\x7f]/.test(glFind.value);
    const words = (exact ? glFind.value.toLowerCase().normalize('NFC') : fold(glFind.value)).split(/\s+/).filter(Boolean);
    let shown = 0;
    items.forEach(({ el, raw, hay }) => { const ok = words.every(w => (exact ? raw : hay).includes(w)); el.hidden = !ok; shown += ok; });
    groups.forEach(g => { g.hidden = !g.querySelector('.gl-item:not([hidden])'); });
    letters.forEach(a => a.classList.toggle('off', document.querySelector(a.getAttribute('href')).hidden));
    count.textContent = words.length ? qt("{a} of {n} terms", { a: shown, n: items.length }) : qt("{n} terms", { n: items.length });
    none.hidden = shown > 0;
  };
  glFind.addEventListener('input', run);
  run();
}

// ---------- printing: open every folded solution first, close them again after ----------
let reopened = [];
window.addEventListener('beforeprint', () => {
  reopened = [...document.querySelectorAll('.prose details:not([open])')];
  reopened.forEach(d => { d.open = true; });
});
window.addEventListener('afterprint', () => { reopened.forEach(d => { d.open = false; }); reopened = []; });
document.querySelectorAll('[data-print]').forEach(b => b.addEventListener('click', () => window.print()));

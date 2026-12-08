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
if (!renderMath()) window.addEventListener('load', renderMath);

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
    form.querySelector('.q-res').textContent = ok ? 'Correct.' : 'Not quite. The right answer is marked.';
    form.querySelector('.q-why').hidden = false;
    results[form.dataset.q] = ok;
    const answered = Object.keys(results).length;
    const right = Object.values(results).filter(Boolean).length;
    if (scoreEl && answered === quizzes.length) {
      scoreEl.textContent = `You got ${right} of ${quizzes.length}.` + (right === quizzes.length ? ' Ready for the next lesson.' : ' Read the explanations, then try the exercises above.');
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
    doneBtn.textContent = done ? `Lesson ${num} completed` : `Mark lesson ${num} as complete`;
    note.textContent = done ? 'Saved in this browser. Press again to undo.' : '';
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
  if (n) prog.textContent = `You have completed ${n} of the ${live.length} published ${live.length === 1 ? 'lesson' : 'lessons'}.`;
}

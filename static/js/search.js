// Client-side search over /search.json, with topic and tag filters kept in the address bar.
{
  const form = document.getElementById('search');
  const q = document.getElementById('q');
  const topic = document.getElementById('topic');
  const chips = [...document.querySelectorAll('#chips button')];
  const out = document.getElementById('results');
  const status = document.getElementById('status');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fold = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const base = form.dataset.index.replace(/search\.json$/, '');
  const slug = s => fold(s).replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-|-$/g, '');
  let posts = [];

  const params = new URLSearchParams(location.search);
  q.value = params.get('q') || '';
  topic.value = params.get('topic') || '';
  const picked = new Set(params.getAll('tag'));
  chips.forEach(c => c.setAttribute('aria-pressed', picked.has(c.dataset.tag)));

  const render = () => {
    const words = fold(q.value).split(/\s+/).filter(Boolean);
    const hits = posts.filter(p => {
      if (topic.value && p.topic !== topic.value) return false;
      for (const t of picked) if (!p.tags.includes(t)) return false;
      const hay = fold([p.title, p.dek, p.topic, p.tags.join(' '), p.text, ...(p.keywords || []), ...(p.sections || []).map(x => x[0])].join(' '));
      return words.every(w => hay.includes(w));
    });
    // items whose title holds every word come first: the lesson or term named, then the ones that mention it
    if (words.length) {
      const named = p => words.every(w => fold(p.title).includes(w));
      hits.sort((a, b) => named(b) - named(a));
    }
    // inside a lesson, the sections and boxes whose titles carry every word
    const secs = p => !words.length ? [] : (p.sections || []).filter(([t]) => words.every(w => fold(t).includes(w))).slice(0, 6);
    out.innerHTML = hits.map(p => `<li class="prow"><time datetime="${esc(p.date)}">${esc(p.dateText)}</time><div>
      <a class="topic" href="${p.kind === 'lesson' ? base + 'learn/' : p.kind === 'term' ? base + 'learn/glossary/' : `${base}topics/${slug(p.topic)}/`}">${esc(p.topic)}</a>
      <h3><a href="${esc(p.url)}">${esc(p.title)}</a></h3>${p.dek ? `<p>${esc(p.dek)}</p>` : ''}
      ${secs(p).length ? `<ul class="hit-secs">${secs(p).map(([t, a]) => `<li><a href="${esc(p.url + a)}">${esc(t)}</a></li>`).join('')}</ul>` : ''}
      <ul class="tags">${p.tags.map(t => `<li><a href="${base}tags/${slug(t)}/">${esc(t)}</a></li>`).join('')}</ul></div></li>`).join('');
    const filtered = words.length || topic.value || picked.size;
    status.textContent = filtered ? qt('{a} of {n} item shown|||{a} of {n} items shown', { a: hits.length, n: posts.length }) : qt('{n} item|||{n} items', { n: posts.length });
    const next = new URLSearchParams();
    if (q.value) next.set('q', q.value);
    if (topic.value) next.set('topic', topic.value);
    picked.forEach(t => next.append('tag', t));
    history.replaceState(null, '', next.toString() ? `?${next}` : location.pathname);
  };

  form.addEventListener('submit', e => { e.preventDefault(); render(); });
  q.addEventListener('input', render);
  topic.addEventListener('change', render);
  chips.forEach(c => c.addEventListener('click', () => {
    picked.has(c.dataset.tag) ? picked.delete(c.dataset.tag) : picked.add(c.dataset.tag);
    c.setAttribute('aria-pressed', picked.has(c.dataset.tag));
    render();
  }));

  status.textContent = qt('Loading the index…');
  fetch(form.dataset.index).then(r => r.json()).then(data => { posts = data; render(); })
    .catch(() => { status.textContent = qt('Search could not load. The archive lists every post and the course page every lesson.'); });
}

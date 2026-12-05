(() => {
  const prefix = 'le-carnet-de-pingo.reading.v1';
  const memory = new Map();
  const keyFor = (unit, id) => `${prefix}:${unit}:${id}`;
  function read(unit, id) {
    const key = keyFor(unit, id);
    if (memory.has(key)) return memory.get(key);
    try { return localStorage.getItem(key) === '1'; } catch { return false; }
  }
  function write(unit, id, marked) {
    const key = keyFor(unit, id);
    memory.set(key, marked);
    try {
      if (marked) localStorage.setItem(key, '1');
      else localStorage.removeItem(key);
    } catch { /* Remain usable for this visit if browser storage is unavailable. */ }
  }
  const cards = [...document.querySelectorAll('.unit-card[data-reading-unit]')].map(card => {
    let ids = [];
    try { ids = JSON.parse(card.dataset.readingIds); } catch {}
    return { card, ids: [...new Set(ids)], label: card.querySelector('h3')?.textContent || '' };
  });
  const lesson = document.querySelector('main[data-reading-unit]');
  const documents = lesson ? [...lesson.querySelectorAll('.book-read-document')] : [];
  function refresh() {
    for (const wrapper of documents) {
      const button = wrapper.querySelector('.reading-mark');
      const marked = read(lesson.dataset.readingUnit, button.dataset.readingId);
      wrapper.classList.toggle('is-read', marked);
      button.setAttribute('aria-pressed', String(marked));
      button.setAttribute('aria-label', marked ? '取消已閱讀標記' : '標記為已閱讀');
    }
    for (const { card, ids, label } of cards) {
      const count = ids.filter(id => read(card.dataset.readingUnit, id)).length;
      card.style.setProperty('--reading-progress', `${ids.length ? count / ids.length * 100 : 0}%`);
      card.dataset.readCount = String(count);
      card.setAttribute('aria-label', `${label}，已閱讀 ${count} / ${ids.length} 篇`);
    }
  }
  for (const wrapper of documents) {
    const button = wrapper.querySelector('.reading-mark');
    button.addEventListener('click', event => {
      event.stopPropagation();
      const unit = lesson.dataset.readingUnit;
      write(unit, button.dataset.readingId, !read(unit, button.dataset.readingId));
      refresh();
    });
  }
  addEventListener('storage', event => {
    if (event.key === null || event.key.startsWith(prefix + ':')) {
      if (event.key === null) memory.clear(); else memory.delete(event.key);
      refresh();
    }
  });
  addEventListener('pageshow', () => { memory.clear(); refresh(); });
  addEventListener('focus', () => { memory.clear(); refresh(); });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { memory.clear(); refresh(); }
  });
  refresh();
})();

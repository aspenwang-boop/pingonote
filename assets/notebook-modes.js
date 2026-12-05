(() => {
  const controls = [...document.querySelectorAll('[data-home-mode]')];
  const notebook = document.getElementById('notebook-panel');
  const textbooks = document.getElementById('textbooks-panel');
  const level = document.getElementById('textbook-level');
  if (!notebook || !textbooks || !level) return;
  let mode = 'notebook';
  function show(next, remember = true) {
    mode = next === 'textbooks' ? 'textbooks' : 'notebook';
    notebook.hidden = mode !== 'notebook';
    textbooks.hidden = mode !== 'textbooks';
    controls.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.homeMode === mode)));
    document.querySelectorAll('[data-book-level]').forEach(panel => panel.hidden = panel.dataset.bookLevel !== level.value);
    if (remember) {
      try { localStorage.setItem('le-carnet-de-pingo.textbook-level.v1', level.value); } catch {}
      const url = new URL(location.href);
      url.searchParams.set('mode', mode);
      if (mode === 'textbooks') { url.searchParams.set('level', level.value); url.hash = 'textbooks-title'; }
      else { url.searchParams.delete('level'); url.hash = ''; }
      try { history.replaceState(null, '', url); } catch {}
    }
  }
  function restore() {
    const query = new URLSearchParams(location.search);
    let savedLevel;
    try { savedLevel = localStorage.getItem('le-carnet-de-pingo.textbook-level.v1'); } catch {}
    const requestedLevel = query.get('level') || savedLevel;
    if ([...level.options].some(option => option.value === requestedLevel)) level.value = requestedLevel;
    const isNotebookLink = ['#resources-title', '#units-title'].includes(location.hash);
    show(isNotebookLink ? 'notebook' : query.get('mode') || (location.hash === '#textbooks-title' ? 'textbooks' : 'notebook'), false);
  }
  controls.forEach(button => button.addEventListener('click', () => show(button.dataset.homeMode)));
  level.addEventListener('change', () => show('textbooks'));
  addEventListener('popstate', restore);
  addEventListener('hashchange', restore);
  restore();
})();

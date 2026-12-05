document.querySelectorAll('.reading').forEach(article => {
  const segments = [...article.querySelectorAll('.reading-focus, .reading-source:not(:has(.reading-focus))')];
  let hovered = null;
  let focused = null;
  let selected = null;
  let highlighted = null;

  function setHighlight(segment, enabled) {
    if (!segment) return;
    const translation = document.getElementById(segment.getAttribute('aria-controls'));
    segment.classList.toggle('is-highlighted', enabled);
    translation.classList.toggle('is-highlighted', enabled);
  }

  function refresh() {
    const next = document.documentElement.dataset.annotationMode ? null : (hovered ?? focused ?? selected);
    if (next === highlighted) return;
    setHighlight(highlighted, false);
    setHighlight(next, true);
    highlighted = next;
  }

  function select(segment) {
    selected?.setAttribute('aria-pressed', 'false');
    selected = selected === segment ? null : segment;
    selected?.setAttribute('aria-pressed', 'true');
    refresh();
  }

  document.addEventListener('notebook:annotation-mode', refresh);

  segments.forEach(segment => {
    segment.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      hovered = segment;
      refresh();
    });

    segment.addEventListener('pointerleave', () => {
      if (hovered !== segment) return;
      hovered = null;
      refresh();
    });

    segment.addEventListener('focus', () => {
      if (!segment.matches(':focus-visible')) return;
      focused = segment;
      refresh();
    });

    segment.addEventListener('blur', () => {
      if (focused !== segment) return;
      focused = null;
      refresh();
    });

    segment.addEventListener('click', () => select(segment));

    segment.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (!event.repeat) select(segment);
      }
      if (event.key === 'Escape' && selected) select(selected);
    });
  });
});

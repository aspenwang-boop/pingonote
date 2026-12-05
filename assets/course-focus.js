(() => {
  const lesson = document.querySelector('[data-focus-unit]');
  if (!lesson) return;

  const storagePrefix = 'le-carnet-de-pingo.focus.v1';
  const storageListeners = new Map();
  const starIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9-6.2-3.3-6.2 3.3L7 14.2l-5-4.9 6.9-1z"/></svg>';

  function readMark(key) {
    try {
      return localStorage.getItem(key) === '1';
    } catch {
      return false;
    }
  }

  function saveMark(key, marked) {
    try {
      if (marked) localStorage.setItem(key, '1');
      else localStorage.removeItem(key);
    } catch {
      // Keep the interaction usable for this visit when storage is unavailable.
    }
  }

  function setupSection(section, type, label) {
    const grid = section.querySelector('.study-grid, .study-stack');
    const cards = [...grid.querySelectorAll(':scope > details.study-card[id]')];
    if (!cards.length) return;

    section.classList.add(`focus-${type}`);
    grid.classList.add('focus-grid');
    const otherCards = [...grid.children].filter(card => !cards.includes(card));
    const heading = section.querySelector('.section-heading');
    const header = document.createElement('div');
    header.className = 'focus-heading';
    heading.before(header);
    header.append(heading);

    const filters = document.createElement('div');
    filters.className = 'focus-filters';
    filters.setAttribute('role', 'group');
    filters.setAttribute('aria-label', `${label}顯示篩選`);
    filters.innerHTML = '<button type="button" aria-pressed="true">All</button><button type="button" aria-pressed="false">Focus</button>';
    header.append(filters);
    const [allButton, focusButton] = filters.querySelectorAll('button');
    if (lesson.dataset.focusFilterLabel) focusButton.textContent = lesson.dataset.focusFilterLabel;

    const empty = document.createElement('p');
    empty.className = 'focus-empty';
    empty.hidden = true;
    empty.setAttribute('role', 'status');
    empty.textContent = '目前沒有標記。';
    grid.after(empty);

    let focusOnly = false;
    const wrappers = cards.map(card => {
      const key = `${storagePrefix}:${lesson.dataset.focusUnit}:${type}:${card.id}`;
      const wrapper = document.createElement('div');
      wrapper.className = 'focus-card';
      card.before(wrapper);
      wrapper.append(card);

      const star = document.createElement('button');
      star.type = 'button';
      star.className = 'focus-star';
      star.setAttribute('aria-controls', card.id);
      star.innerHTML = starIcon;
      wrapper.append(star);

      function update(marked) {
        wrapper.toggleAttribute('data-focus-marked', marked);
        star.setAttribute('aria-pressed', String(marked));
        star.setAttribute('aria-label', marked ? '取消重點標記' : '標記為重點');
      }

      update(readMark(key));

      star.addEventListener('click', event => {
        const marked = !wrapper.hasAttribute('data-focus-marked');
        if (event.detail > 0) wrapper.setAttribute('data-focus-suppressed', '');
        saveMark(key, marked);
        update(marked);
        refreshFilter();
      });

      wrapper.addEventListener('pointerleave', () => {
        wrapper.removeAttribute('data-focus-suppressed');
      });

      storageListeners.set(key, marked => {
        update(marked);
        refreshFilter();
      });
      return wrapper;
    });

    function refreshFilter() {
      for (const wrapper of wrappers) {
        const hide = focusOnly && !wrapper.hasAttribute('data-focus-marked');
        if (hide && wrapper.contains(document.activeElement)) focusButton.focus();
        wrapper.hidden = hide;
      }
      for (const card of otherCards) card.hidden = focusOnly;
      empty.hidden = !focusOnly || wrappers.some(wrapper => !wrapper.hidden);
    }

    function selectFilter(enabled) {
      focusOnly = enabled;
      allButton.setAttribute('aria-pressed', String(!enabled));
      focusButton.setAttribute('aria-pressed', String(enabled));
      refreshFilter();
    }

    allButton.addEventListener('click', () => selectFilter(false));
    focusButton.addEventListener('click', () => selectFilter(true));
  }

  for (const [id, type, label] of [
    ['vocabulaire', 'vocabulary', '單字'],
    ['grammaire', 'grammar', '文法'],
  ]) {
    const section = document.getElementById(id);
    if (section) setupSection(section, type, label);
  }

  window.addEventListener('storage', event => {
    if (event.key) storageListeners.get(event.key)?.(event.newValue === '1');
    else for (const [key, update] of storageListeners) update(readMark(key));
  });
})();

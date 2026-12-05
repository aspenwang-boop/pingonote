(() => {
  const page = document.querySelector('.resource-page');
  const header = page?.querySelector('.resource-mode-header');
  const topics = page?.querySelector('.resource-topics');
  if (!header || !topics) return;

  const choices = [...header.querySelectorAll('[data-resource-choice]')];
  const entries = [...topics.querySelectorAll('button')].map(button => {
    const card = document.getElementById(button.getAttribute('aria-controls'));
    return { button, card, container: card.closest('.focus-card') ?? card };
  });
  if (!entries.length) return;

  const openInExplore = new Set();
  let active = entries.find(({ card }) => '#' + card.id === location.hash);

  function select(entry) {
    active = entry;
    for (const topic of entries) {
      const selected = topic === active;
      topic.button.setAttribute('aria-pressed', String(selected));
      topic.container.toggleAttribute('data-resource-active', selected);
    }
    if (active) active.card.open = true;
  }

  function syncTopics() {
    for (const { button, container } of entries) button.hidden = container.hidden;
    if (page.dataset.resourceMode === 'focus') {
      select(active && !active.container.hidden ? active : entries.find(entry => !entry.container.hidden));
    }
  }

  function setMode(mode) {
    if (page.dataset.resourceMode === mode) return;
    if (page.dataset.resourceMode === 'explore') {
      openInExplore.clear();
      for (const { card } of entries) if (card.open) openInExplore.add(card);
    }
    page.dataset.resourceMode = mode;
    for (const choice of choices) {
      choice.setAttribute('aria-pressed', String(choice.dataset.resourceChoice === mode));
    }
    topics.hidden = mode !== 'focus';
    if (mode === 'explore') {
      for (const { card } of entries) card.open = openInExplore.has(card) || card === active?.card;
    }
    syncTopics();
  }

  for (const choice of choices) {
    choice.addEventListener('click', () => setMode(choice.dataset.resourceChoice));
  }
  for (const entry of entries) {
    entry.button.addEventListener('click', () => select(entry));
  }
  topics.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const available = entries.filter(({ button }) => !button.hidden);
    const index = available.findIndex(({ button }) => button === event.target);
    if (index < 0) return;
    const next = {
      ArrowLeft: Math.max(0, index - 1),
      ArrowRight: Math.min(available.length - 1, index + 1),
      Home: 0,
      End: available.length - 1,
    }[event.key];
    event.preventDefault();
    available[next].button.focus();
    select(available[next]);
  });

  // Match the topic navigation to the existing All / Focus marked-card filter.
  const observer = new MutationObserver(syncTopics);
  for (const { container } of entries) {
    observer.observe(container, { attributes: true, attributeFilter: ['hidden'] });
  }
  window.addEventListener('hashchange', () => {
    const entry = entries.find(({ card }) => '#' + card.id === location.hash);
    if (!entry || entry.container.hidden) return;
    if (page.dataset.resourceMode === 'focus') select(entry);
    else entry.card.open = true;
  });

  header.hidden = false;
  setMode('focus');
})();

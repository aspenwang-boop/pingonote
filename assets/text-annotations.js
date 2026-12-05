(() => {
  const lesson = document.querySelector('main[data-reading-unit]');
  const panel = document.getElementById('textbooks-panel');
  if (!lesson && !panel && !document.querySelector('.unit-card[data-reading-unit]')) return;
  const colors = new Set(['olive', 'gray']);
  const storageKey = lesson ? `le-carnet-de-pingo.annotations.v1:${lesson.dataset.readingUnit}` : null;
  const blocks = new Map();
  lesson?.querySelectorAll('.reading-source, .reading-english [id]:not([data-focus-target])').forEach(block => {
    const id = block.classList.contains('reading-source') ? block.getAttribute('aria-controls') + ':fr' : block.id + ':en';
    blocks.set(id, block);
    block.dataset.annotationBlock = id;
  });
  let groups = [];
  let mode = '';
  let color = 'olive';
  const toolbar = document.createElement('div');
  toolbar.className = 'annotation-tools';
  toolbar.setAttribute('role', 'group');
  toolbar.setAttribute('aria-label', '文章螢光筆');
  toolbar.innerHTML = `<button type="button" class="annotation-tool" data-action="paint" aria-label="畫筆" title="畫筆：框選文字高亮" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 4 6 6M4 20l5-1 12-12a2.1 2.1 0 0 0-3-3L6 16zM4 20h6"/></svg></button><div class="annotation-colors" role="group" aria-label="高亮顏色" hidden><button type="button" data-color="olive" aria-label="橄欖綠" title="橄欖綠" aria-pressed="true"></button><button type="button" data-color="gray" aria-label="淺灰色" title="淺灰色" aria-pressed="false"></button></div><button type="button" class="annotation-tool" data-action="erase" aria-label="橡皮擦" title="橡皮擦：點擊高亮以刪除" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 13 9-9a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3l-8 8H8l-4-4a2 2 0 0 1 0-3zM8 9l8 8M13 20h8"/></svg></button><span class="annotation-status" role="status" aria-live="polite"></span>`;
  document.body.append(toolbar);
  function setMode(next) {
    mode = next;
    if (mode) document.documentElement.dataset.annotationMode = mode;
    else delete document.documentElement.dataset.annotationMode;
    toolbar.querySelectorAll('[data-action]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.action === mode)));
    toolbar.querySelector('.annotation-colors').hidden = mode !== 'paint';
    document.dispatchEvent(new Event('notebook:annotation-mode'));
  }
  toolbar.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', () => setMode(mode === b.dataset.action ? '' : b.dataset.action)));
  toolbar.querySelectorAll('[data-color]').forEach(b => b.addEventListener('click', () => {
    color = b.dataset.color;
    toolbar.querySelectorAll('[data-color]').forEach(choice => choice.setAttribute('aria-pressed', String(choice === b)));
  }));
  function updateVisibility() {
    toolbar.hidden = Boolean(panel?.hidden);
    if (toolbar.hidden) setMode('');
  }
  if (panel) new MutationObserver(updateVisibility).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
  updateVisibility();
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      groups = Array.isArray(saved) ? saved.filter(g => typeof g.id === 'string' && colors.has(g.color) && Array.isArray(g.parts)).map(g => ({ ...g, parts: g.parts.filter(p => {
        const block = blocks.get(p.block);
        return block && Number.isInteger(p.start) && Number.isInteger(p.end) && p.start >= 0 && p.end > p.start && p.end <= block.textContent.length && block.textContent.slice(p.start, p.end) === p.quote;
      }) })).filter(g => g.parts.length) : [];
    } catch { groups = []; }
  }
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(groups)); }
    catch { toolbar.querySelector('.annotation-status').textContent = '此瀏覽器無法儲存，高亮僅保留於本次開啟。'; }
  }
  function render() {
    blocks.forEach((block, id) => {
      block.querySelectorAll('mark[data-user-highlight]').forEach(mark => mark.replaceWith(...mark.childNodes));
      block.normalize();
      const parts = groups.flatMap(g => g.parts.filter(p => p.block === id).map(p => ({ ...p, id: g.id, color: g.color }))).sort((a,b) => a.start-b.start);
      if (!parts.length) return;
      const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
      const nodes = []; while(walker.nextNode()) nodes.push(walker.currentNode);
      let offset = 0;
      for (const node of nodes) {
        const end = offset + node.length;
        const cuts = parts.filter(p => p.start < end && p.end > offset);
        if (cuts.length) {
          const fragment = document.createDocumentFragment(); let cursor = 0;
          for (const p of cuts) {
            const start = Math.max(0, p.start-offset); const stop = Math.min(node.length, p.end-offset);
            if (start < cursor) continue;
            fragment.append(document.createTextNode(node.data.slice(cursor,start)));
            const mark = document.createElement('mark');
            mark.className = `user-highlight highlight-${p.color}`;
            mark.dataset.userHighlight = p.id;
            mark.textContent = node.data.slice(start,stop);
            fragment.append(mark); cursor = stop;
          }
          fragment.append(document.createTextNode(node.data.slice(cursor))); node.replaceWith(fragment);
        }
        offset = end;
      }
    });
  }
  function blockOf(node) { return (node?.nodeType === Node.ELEMENT_NODE ? node : node?.parentElement)?.closest('[data-annotation-block]'); }
  function captureSelection() {
    if (mode !== 'paint' || !lesson) return;
    const selection = getSelection();
    if (!selection || selection.isCollapsed || !selection.rangeCount) return;
    const range = selection.getRangeAt(0);
    const first = blockOf(range.startContainer), last = blockOf(range.endContainer);
    if (!first || !last || first.closest('.book-document') !== last.closest('.book-document')) return;
    const parts = [];
    blocks.forEach((block, id) => {
      if (!range.intersectsNode(block)) return;
      let start=0,end=block.textContent.length;
      if (block.contains(range.startContainer)) { const r=document.createRange();r.selectNodeContents(block);r.setEnd(range.startContainer,range.startOffset);start=r.toString().length; }
      if (block.contains(range.endContainer)) { const r=document.createRange();r.selectNodeContents(block);r.setEnd(range.endContainer,range.endOffset);end=r.toString().length; }
      if (end>start && block.textContent.slice(start,end).trim()) parts.push({ block:id,start,end,quote:block.textContent.slice(start,end) });
    });
    if (!parts.length) return;
    // New ink replaces only the overlapping portions of older highlights.
    groups = groups.map(g => ({ ...g, parts:g.parts.flatMap(p => {
      let remaining=[p];
      for (const fresh of parts.filter(n => n.block===p.block)) remaining=remaining.flatMap(old => {
        if (fresh.end<=old.start || fresh.start>=old.end) return [old];
        const text=blocks.get(old.block).textContent, pieces=[];
        if (fresh.start>old.start) pieces.push({...old,end:fresh.start,quote:text.slice(old.start,fresh.start)});
        if (fresh.end<old.end) pieces.push({...old,start:fresh.end,quote:text.slice(fresh.end,old.end)});
        return pieces;
      });
      return remaining;
    }) })).filter(g => g.parts.length);
    groups.push({id:globalThis.crypto?.randomUUID?.() || `mark-${Date.now()}-${Math.random().toString(36).slice(2)}`,color,parts});
    selection.removeAllRanges(); save(); render();
  }
  document.addEventListener('pointerup', event => { if (!toolbar.contains(event.target)) setTimeout(captureSelection,0); });
  document.addEventListener('keyup', event => { if (event.key === 'Shift') captureSelection(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') setMode(''); }, true);
  lesson?.addEventListener('click', event => {
    if (!mode || !event.target.closest('.reading-pair')) return;
    event.stopPropagation();
    if (mode==='erase') {
      const mark=event.target.closest('mark[data-user-highlight]');
      if (mark) { groups=groups.filter(g => g.id!==mark.dataset.userHighlight);save();render(); }
    }
  },true);
  lesson?.addEventListener('keydown',event => {
    if (mode && event.target.closest('.reading-source, .reading-focus') && ['Enter',' '].includes(event.key)) event.stopPropagation();
  },true);
  if (storageKey) {
    load();render();
    addEventListener('storage',event => { if (event.key===storageKey || event.key===null) {load();render();} });
  }
})();

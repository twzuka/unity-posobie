(() => {
  // Both explicit lesson links and automatically matched words use the live cards.
  const references = new Map();
  const related = new Map();
  for (const group of ['words', 'keys', 'fix']) {
    for (const entry of document.querySelectorAll('#' + group + ' .ref-list li')) {
      const paragraphs = [...entry.querySelectorAll('p')];
      const description = paragraphs.map((p, i) => {
        p.id = entry.id + '-definition' + (i ? '-' + i : '');
        return p.id;
      }).join(' ');
      references.set(entry.id, {group, paragraphs, description});
      if (group === 'words' && !entry.hasAttribute('data-related')) continue;
      const step = entry.querySelector('.lesson-jump').hash.slice(1);
      if (!related.has(step)) related.set(step, {words:[], keys:[], fix:[]});
      related.get(step)[group].push(entry);
    }
  }

  function referenceLink(entry, link = document.createElement('a')) {
    const {group, description} = references.get(entry.id);
    link.classList.add('ref-hint', group === 'words' ? 'glossary-term' : group + '-hint');
    link.draggable = false;
    link.href = '#' + entry.id;
    link.setAttribute('aria-describedby', description);
    return link;
  }
  // Single keys and error codes depend on context (Shift in Terrain vs. Rect Transform).
  for (const link of document.querySelectorAll('.u1 a[href^="#keys-part-"], .u1 a[href^="#fix-part-"]')) {
    referenceLink(document.getElementById(link.hash.slice(1)), link);
  }
  document.addEventListener('answerchange', event => {
    const {hint, match} = event.detail;
    const text = event.target.textContent;
    const index = text.indexOf(match);
    if (index < 0 || !references.has(hint)) return;
    const link = referenceLink(document.getElementById(hint));
    link.textContent = match;
    event.target.replaceChildren(text.slice(0,index), link, text.slice(index + match.length));
  });

  // Aliases live on the dictionary entries. Keep the case of C# names:
  // GameObject is a type and gameObject is a property.
  const entries = new Map();
  const normalize = value => value.replace(/[А-ЯЁё]/g, c => c.toLowerCase().replace('ё', 'е'))
    .replace(/[‑‐]/g, '-').replace(/\u00a0/g, ' ');
  for (const card of document.querySelectorAll('#words [data-terms]')) {
    for (const name of card.dataset.terms.split(';')) entries.set(normalize(name), card);
  }
  if (!entries.size) return;

  // Test longer names first, e.g. Terrain Layer before Terrain.
  const names = [...entries.keys()].sort((a,b) => b.length - a.length)
    .map(name => name.replace(/[.*+?^$()|[\]\\]/g, '\\$&'));
  const pattern = new RegExp('(?<![\\p{L}\\p{N}_])(?:' + names.join('|') + ')(?![\\p{L}\\p{N}_])', 'gu');
  const skip = 'a,button,summary,label,input,select,textarea,nav,form,svg,figure,kbd,[role="status"],.workshop,.experiment,.u1-sim,.u1-builder,.u1-file-controls,.u1-bar,.manual,.u1-checklist';
  const prepared = new WeakSet();
  const card = id => document.getElementById('words-part-' + id);

  function meaning(name, step, before, after) {
    const entry = entries.get(name);
    const script = !step.closest('.studio');
    // Context matters for labels shared by several Unity tools.
    switch (name) {
      case 'Project':
        return after.startsWith(' Settings') ? null : entry;
      case 'Health':
        return step.closest('#ch21') ? card(61) : entry;
      case 'Emission':
        return ['smoke','flame','camp'].includes(step.id) ? card(166) : entry;
      case 'Pivot':
        return step.id === 'anchors' ? card(227) : entry;
      case 'Alpha':
      case 'Blending Mode':
        return step.closest('#ch17') ? card(170) : card(111);
      case 'Apply':
        return step.closest('#ch5') ? entry : null;
      case 'Size':
        return step.id === 'normal' ? entry : null;
      case 'конус':
      case 'конуса':
        return step.closest('#ch15') ? card(156) : entry;
      case 'кадр':
      case 'кадра':
      case 'кадров':
      case 'кадры':
        return script ? entry : null;
      case 'класс':
      case 'классу':
        return !script || /мой $|показа $/.test(before) ? null : entry;
      case 'материалах':
        return /^ (задания|для пламени|предложен)/.test(after) ? null : entry;
      case 'материалов':
        return before.endsWith('сторонних ') ? null : entry;
      case 'поворот':
        return /^ (тропы|мышью)/.test(after) ? null : entry;
      case 'сравнения':
        return step.id === 'branches' ? entry : null;
    }
    switch (entry.id) {
      case 'words-part-1': return step.closest('#ch25') ? entry : null;
      case 'words-part-4':
        return name === 'null' || ['mesh','layers','speed','portal','methods','meeting','cast','null','enemy-check','damage','hud','parts','split-refs','web','thermo','verify-hud'].includes(step.id) ? entry : null;
      case 'words-part-7': return script ? entry : null;
      case 'words-part-16': return ['fields','classes','scene-link'].includes(step.id) ? card(59) : entry;
      case 'words-part-27': return name.startsWith('сбор') && !script && !['ch12','playtest'].includes(step.id) ? null : entry;
      case 'words-part-29': return script ? card(207) : step.closest('#ch14') ? entry : null;
      case 'words-part-61': return script && !['u1-git','u1-hello','anchors'].includes(step.id) ? entry : null;
      case 'words-part-76': return before.endsWith('создать ') && after.startsWith('»') ? null : entry;
      case 'words-part-99': return step.closest('#ch5') ? entry : null;
      case 'words-part-128': return name.startsWith('архив') && !['ch12','playtest','web'].includes(step.id) ? null : entry;
      case 'words-part-130': return name.startsWith('границ') && !step.closest('#ch13') ? null : entry;
      case 'words-part-146': return step.closest('#ch14') ? entry : null;
      case 'words-part-153': return step.id === 'engine' ? null : entry;
      case 'words-part-167': return step.closest('#ch17') ? entry : null;
      case 'words-part-179': return script && !['review','u1-git'].includes(step.id) ? entry : null;
      case 'words-part-194': return script ? entry : null;
      case 'words-part-198': return script ? entry : null;
      case 'words-part-216': return script ? entry : null;
      case 'words-part-221': return step.id === 'lift' || step.id === 'verify-if' || step.id === 'verify-split' ? entry : null;
      case 'words-part-245': return script ? entry : null;
      default: return entry;
    }
  }

  // Highlighted code can split a single name (Time.deltaTime) across spans.
  // Work backwards so earlier offsets and the text used by Copy remain unchanged.
  function annotate(nodes, step) {
    const source = normalize(nodes.map(n => n.data).join(''));
    const matches = [...source.matchAll(pattern)];
    if (!matches.length) return;
    let node = nodes.length - 1;
    let start = source.length - nodes[node].length;
    function locate(offset) {
      while (offset < start) start -= nodes[--node].length;
      return [nodes[node], offset - start];
    }
    for (const match of matches.reverse()) {
      const name = match[0], at = match.index;
      const entry = meaning(name, step, source.slice(Math.max(0,at-24),at), source.slice(at+name.length,at+name.length+24));
      if (!entry) continue;
      const range = document.createRange();
      const end = locate(at + name.length);
      const begin = locate(at);
      if (begin[0].parentElement.closest('.u1-string,.u1-comment')) continue;
      range.setStart(...begin);
      range.setEnd(...end);
      const link = referenceLink(entry);
      link.append(range.extractContents());
      range.insertNode(link);
    }
  }
  function decorate(root, step) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const runs = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.data.trim() || n.parentElement.closest(skip + ',pre')) continue;
      runs.push(n);
    }
    for (const n of runs) annotate([n], step);
    for (const code of root.querySelectorAll('pre code')) {
      const parts = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (parts.nextNode()) nodes.push(parts.currentNode);
      if (nodes.length) annotate(nodes, step);
    }
  }

  // Use the reference's link back to the practical step. Don't list an inline hint twice.
  function addRelated(step) {
    const groups = related.get(step.id);
    if (!groups) return;
    const pager = step.querySelector('.u1-pager');
    const labels = {words:'Ещё в словаре', keys:'Горячие клавиши', fix:'Разбор ошибки'};
    for (const [group, cards] of Object.entries(groups)) {
      const missing = cards.filter(entry => !step.querySelector('a[href="#' + entry.id + '"]'));
      if (!missing.length) continue;
      const fold = group === 'fix' && missing.length > 1;
      const row = document.createElement(fold ? 'details' : 'div');
      row.className = 'ref-related ' + group + '-related';
      const title = document.createElement(fold ? 'summary' : 'span');
      title.textContent = fold ? 'Если что-то не работает (' + missing.length + ')' : labels[group];
      row.append(title);
      for (const entry of missing) {
        const link = referenceLink(entry);
        link.textContent = entry.querySelector('h4').textContent;
        row.append(link);
      }
      pager.before(row);
    }
  }
  for (const lesson of document.querySelectorAll('section.u1')) {
    lesson.addEventListener('topicshow', () => {
      const step = lesson.querySelector('article.u1-visible');
      if (!step || prepared.has(step)) return;
      const intro = lesson.querySelector('.u1-title > p');
      if (intro && !prepared.has(intro)) {
        decorate(intro, lesson.querySelector('article'));
        prepared.add(intro);
      }
      decorate(step, step);
      addRelated(step);
      prepared.add(step);
    });
  }
  document.addEventListener('linechange', event => {
    const step = event.target.closest('article');
    if (prepared.has(step)) decorate(event.target, step);
  });

  const popup = document.createElement('div');
  popup.className = 'term-popup';
  popup.hidden = true;
  popup.setAttribute('role','tooltip');
  document.body.append(popup);
  let active = null, openTimer, closeTimer;
  function hide() {
    clearTimeout(openTimer);
    clearTimeout(closeTimer);
    active?.classList.remove('term-active');
    active = null;
    popup.hidden = true;
  }

  function show(link, y) {
    hide();
    if (!link.getClientRects().length) return;
    const entry = document.getElementById(link.hash.slice(1));
    const heading = document.createElement('strong');
    heading.textContent = entry.querySelector('h4').textContent;
    const {group, paragraphs} = references.get(entry.id);
    popup.replaceChildren(heading);
    for (const paragraph of paragraphs) {
      const copy = paragraph.cloneNode(true);
      copy.removeAttribute('id');
      popup.append(copy);
    }
    popup.dataset.section = group;
    popup.dataset.group = entry.closest('.ref-block').dataset.group;
    active = link;
    link.classList.add('term-active');
    popup.hidden = false;

    // Use the line under the pointer when the term wraps.
    const rects = [...link.getClientRects()];
    const rect = rects.find(r => y >= r.top && y <= r.bottom) || rects[0];
    const edge = 10, gap = 8;
    const below = innerHeight - rect.bottom - edge - gap;
    const above = rect.top - edge - gap;
    popup.style.maxHeight = Math.max(above,below) + 'px';
    const {width,height} = popup.getBoundingClientRect();
    // The reader reserves a scrollbar gutter even on short pages.
    const right = document.body.clientWidth - edge - width;
    const x = Math.max(edge, Math.min(rect.left + rect.width/2 - width/2, right));
    popup.style.left = x + 'px';
    popup.style.top = (above >= height || above > below ? rect.top - height - gap : rect.bottom + gap) + 'px';
  }
  function leave() {
    clearTimeout(openTimer);
    clearTimeout(closeTimer);
    closeTimer = setTimeout(hide, 140);
  }
  document.addEventListener('pointerover', event => {
    if (event.pointerType === 'touch') return;
    const link = event.target.closest('.ref-hint');
    if (!link || link.contains(event.relatedTarget)) return;
    hide();
    const y = event.clientY;
    openTimer = setTimeout(() => {
      if (link.matches(':hover')) show(link,y);
    }, 150);
  });
  document.addEventListener('pointerout', event => {
    const link = event.target.closest('.ref-hint');
    if (link && !link.contains(event.relatedTarget)) leave();
  });
  popup.addEventListener('pointerenter', () => clearTimeout(closeTimer));
  popup.addEventListener('pointerleave', leave);
  document.addEventListener('focusin', event => {
    const link = event.target.closest('.ref-hint');
    if (link && link.matches(':focus-visible')) {
      hide();
      openTimer = setTimeout(() => {
        if (document.activeElement === link) show(link);
      }, 80);
    }
    else hide();
  });
  document.addEventListener('focusout', hide);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') hide();
  });
  document.addEventListener('pointerdown', event => {
    if (!popup.contains(event.target)) hide();
  });
  document.addEventListener('scroll', event => {
    if (active && event.target !== popup) hide();
  }, true);
  window.addEventListener('blur', hide);
  window.addEventListener('hashchange', hide);
  window.addEventListener('resize', hide);
})();

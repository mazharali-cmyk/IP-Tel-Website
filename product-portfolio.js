(() => {
  'use strict';

  const tablist = document.querySelector('.portfolio-tabs');
  const tabs = tablist ? Array.from(tablist.querySelectorAll('[role="tab"]')) : [];
  function selectTab(next, moveFocus = false) {
    tabs.forEach((tab, i) => {
      const active = i === next;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      if (panel) panel.hidden = !active;
    });
    if (moveFocus) tabs[next].focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(index));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      selectTab(next, true);
    });
  });

  const search = document.getElementById('catalog-search');
  if (!search) return;
  const buttons = Array.from(document.querySelectorAll('[data-catalog-filter]'));
  const cards = Array.from(document.querySelectorAll('[data-catalog-category]'));
  const summary = document.getElementById('catalog-results');
  const empty = document.querySelector('.catalog-empty');
  const clear = document.getElementById('catalog-clear');
  let category = 'all';
  function update() {
    const query = search.value.trim().toLowerCase();
    const terms = query.split(/\s+/).filter(Boolean);
    let count = 0;
    for (const card of cards) {
      const matchesCategory = category === 'all' || card.dataset.catalogCategory === category;
      const text = card.textContent.toLowerCase();
      card.hidden = !matchesCategory || !terms.every(term => text.includes(term));
      if (!card.hidden) count += 1;
    }
    buttons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.catalogFilter === category)));
    empty.hidden = count > 0;
    summary.textContent = count === cards.length ? 'Showing all ' + count + ' categories' : 'Showing ' + count + ' of ' + cards.length + ' categories';
  }
  buttons.forEach(btn => btn.addEventListener('click', () => { category = btn.dataset.catalogFilter; update(); }));
  search.addEventListener('input', update);
  clear.addEventListener('click', () => { category = 'all'; search.value = ''; update(); search.focus(); });
  update();
})();

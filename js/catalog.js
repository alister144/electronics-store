/* Каталог: фільтр за категоріями, пошук, сортування, «лише в наявності». */
(function () {
  'use strict';
  function init() {
    const K = window.Kremnii;
    const grid = document.getElementById('catalog-grid');
    const chipsBox = document.getElementById('filter-chips');
    const search = document.getElementById('search');
    const sort = document.getElementById('sort');
    const inStock = document.getElementById('in-stock');
    const countEl = document.getElementById('result-count');
    const empty = document.getElementById('empty-state');
    if (!grid) return;

    const params = new URLSearchParams(location.search);
    const state = {
      cat: K.CATS.some(c => c.id === params.get('cat')) ? params.get('cat') : 'all',
      q: params.get('q') || '',
      sort: ['rec', 'price-asc', 'price-desc', 'name'].includes(params.get('sort')) ? params.get('sort') : 'rec',
      stock: params.get('stock') === '1'
    };
    search.value = state.q;
    sort.value = state.sort;
    inStock.checked = state.stock;

    // Кнопки-фільтри з кількістю моделей
    const chip = (id, name, n) => `<button class="chip" type="button" data-cat="${id}" aria-pressed="${state.cat === id}">${K.esc(name)} <span class="count">${n}</span></button>`;
    chipsBox.innerHTML = chip('all', 'Усі', K.PRODUCTS.length) +
      K.CATS.map(c => chip(c.id, c.name, K.PRODUCTS.filter(p => p.cat === c.id).length)).join('');

    let first = true;
    function render() {
      const q = state.q.trim().toLowerCase();
      let list = K.PRODUCTS.filter(p =>
        (state.cat === 'all' || p.cat === state.cat) &&
        (!state.stock || p.stock !== 'order') &&
        (!q || (p.name + ' ' + p.brand + ' ' + p.short).toLowerCase().includes(q)));

      const sorters = {
        rec: (a, b) => a.rank - b.rank || a.price - b.price,
        'price-asc': (a, b) => a.price - b.price,
        'price-desc': (a, b) => b.price - a.price,
        name: (a, b) => a.name.localeCompare(b.name, 'uk')
      };
      list = list.slice().sort(sorters[state.sort]);

      let html = list.map(K.productCard).join('');
      if (!first) html = html.replace(/ data-reveal/g, '');
      grid.innerHTML = html;
      grid.hidden = !list.length;
      empty.hidden = !!list.length;
      countEl.textContent = `Знайдено ${list.length} ${K.plural(list.length, 'модель', 'моделі', 'моделей')}`;
      chipsBox.querySelectorAll('.chip').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat)));
      if (first) { K.observe(grid); first = false; }

      // Стан фільтрів зберігається в адресі, щоб посиланням можна було поділитися
      const p = new URLSearchParams();
      if (state.cat !== 'all') p.set('cat', state.cat);
      if (state.q) p.set('q', state.q);
      if (state.sort !== 'rec') p.set('sort', state.sort);
      if (state.stock) p.set('stock', '1');
      const qs = p.toString();
      history.replaceState(null, '', qs ? `?${qs}` : location.pathname);

      const catName = state.cat === 'all' ? 'Каталог техніки' : K.catById(state.cat).name;
      document.title = `${catName} — Кремній`;
    }

    chipsBox.addEventListener('click', e => {
      const b = e.target.closest('.chip');
      if (!b) return;
      state.cat = b.dataset.cat;
      render();
    });
    let t;
    search.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { state.q = search.value; render(); }, 150); });
    sort.addEventListener('change', () => { state.sort = sort.value; render(); });
    inStock.addEventListener('change', () => { state.stock = inStock.checked; render(); });
    document.getElementById('reset-filters').addEventListener('click', () => {
      Object.assign(state, { cat: 'all', q: '', sort: 'rec', stock: false });
      search.value = ''; sort.value = 'rec'; inStock.checked = false;
      render();
      chipsBox.querySelector('.chip').focus();
    });

    render();
    const active = chipsBox.querySelector('[aria-pressed="true"]');
    if (active && active.dataset.cat !== 'all') active.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

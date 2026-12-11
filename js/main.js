/* Спільна логіка всіх сторінок: меню, демонстраційний кошик, анімації, графік роботи. */
(function () {
  'use strict';

  const PRODUCTS = window.KREMNII_PRODUCTS || [];
  const CATS = window.KREMNII_CATEGORIES || [];
  const FREE_SHIP = 2000;
  const STORAGE_KEY = 'kremnii-cart-v1';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const icons = {
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    bag: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22h40l-3 32a4 4 0 0 1-4 4H19a4 4 0 0 1-4-4z"/><path d="M23 26v-8a9 9 0 0 1 18 0v8"/></svg>'
  };

  /* ---------- Допоміжні функції ---------- */
  const fmt = n => Math.round(n).toLocaleString('uk-UA').replace(/\s/g, ' ') + ' ₴';
  const byId = id => PRODUCTS.find(p => p.id === id);
  const catById = id => CATS.find(c => c.id === id);
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const stockLabel = { in: 'В наявності', low: 'Залишилось мало', order: 'Під замовлення, 3–5 днів' };
  const stockShort = { in: 'В наявності', low: 'Залишилось мало', order: 'Під замовлення' };
  const plural = (n, one, few, many) => {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  };

  const discount = p => p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;

  // Знижка — конкретна й обмежена в часі, тому вона головна позначка; «Наш вибір» і «Новинка» тихіші
  function badges(p, omit) {
    let html = '';
    if (p.oldPrice) html += `<span class="badge badge-sale">−${discount(p)}%</span>`;
    if (p.badge === 'pick' && omit !== 'pick') html += '<span class="badge badge-pick">Наш вибір</span>';
    if (p.badge === 'new' && omit !== 'new') html += '<span class="badge badge-new">Новинка</span>';
    return html;
  }

  function productCard(p, i, omit) {
    const url = `product.html?id=${encodeURIComponent(p.id)}`;
    return `<li data-reveal style="--i:${i % 4}">
      <article class="card" data-id="${p.id}">
        <a class="card-media" href="${url}" tabindex="-1" aria-hidden="true">
          ${badges(p, omit)}${window.deviceArt(p.art, p.colors[0].hex)}
        </a>
        <div class="card-body">
          <div class="card-meta"><span class="stock stock-${p.stock}">${stockShort[p.stock]}</span></div>
          <h3 class="card-title"><a href="${url}">${esc(p.name)}</a></h3>
          <p class="card-short">${esc(p.short)}</p>
          <ul class="chips" aria-label="Ключові характеристики">${p.keys.map(k => `<li>${esc(k)}</li>`).join('')}</ul>
          <div class="card-foot">
            <p class="price" style="margin:0">${p.oldPrice ? `<span class="price-old"><span class="visually-hidden">Стара ціна: </span>${fmt(p.oldPrice)}</span>` : ''}${fmt(p.price)}</p>
            <button class="btn btn-dark btn-sm add-btn" type="button" data-add="${p.id}" aria-label="Додати ${esc(p.name)} до кошика">${icons.cart}<span>До кошика</span></button>
          </div>
        </div>
      </article>
    </li>`;
  }

  /* ---------- Кошик (лише демонстрація, дані зберігаються в браузері) ---------- */
  function loadCart() {
    try {
      // Дані з localStorage вважаємо ненадійними: інші сайти на тому ж домені github.io мають до них доступ
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw.slice(0, 50).map(it => {
        const p = it && typeof it.id === 'string' ? byId(it.id) : null;
        if (!p) return null;
        const c = Number.isInteger(it.c) && it.c >= 0 && it.c < p.colors.length ? it.c : 0;
        const q = Number.isInteger(it.q) ? Math.min(Math.max(it.q, 1), 9) : 1;
        return { id: p.id, c, q };
      }).filter(Boolean);
    } catch (e) { return []; }
  }
  let cart = loadCart();
  function saveCart() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) { /* приватний режим */ }
    renderCart();
  }
  function addToCart(id, colorIdx = 0, qty = 1) {
    const p = byId(id);
    if (!p) return;
    const c = Math.min(Math.max(0, colorIdx), p.colors.length - 1);
    const line = cart.find(it => it.id === id && it.c === c);
    if (line) line.q = Math.min(line.q + qty, 9);
    else cart.push({ id, c, q: Math.min(qty, 9) });
    saveCart();
    bumpBadge();
    showToast(`${p.name} (${p.colors[c].name.toLowerCase()}) додано до кошика`);
  }
  const cartCount = () => cart.reduce((s, it) => s + it.q, 0);
  const cartTotal = () => cart.reduce((s, it) => s + byId(it.id).price * it.q, 0);

  function bumpBadge() {
    document.querySelectorAll('.cart-count').forEach(el => {
      el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
    });
  }

  function buildDrawer() {
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <div class="drawer-backdrop" data-close-cart></div>
      <aside class="drawer" id="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title" tabindex="-1">
        <div class="drawer-head">
          <h2 id="cart-title">Кошик</h2>
          <button class="icon-btn" type="button" data-close-cart aria-label="Закрити кошик">${icons.close}</button>
        </div>
        <div class="drawer-body" id="cart-body"></div>
        <div class="drawer-foot" id="cart-foot"></div>
      </aside>
      <div class="toast" role="status" aria-live="polite"><span class="toast-text"></span><button type="button" data-open-cart>Відкрити кошик</button></div>`;
    document.body.append(...wrap.children);
  }

  function renderCart() {
    const count = cartCount();
    document.querySelectorAll('.cart-count').forEach(el => { el.textContent = count; });
    document.querySelectorAll('.cart-btn').forEach(btn => {
      btn.setAttribute('aria-label', `Кошик: ${count} ${plural(count, 'товар', 'товари', 'товарів')}`);
    });
    const body = document.getElementById('cart-body');
    const foot = document.getElementById('cart-foot');
    if (!body) return;

    if (!cart.length) {
      body.innerHTML = `<div class="drawer-empty">${icons.bag}<h3>Кошик порожній</h3><p>Додайте товари з каталогу.</p><a class="btn btn-primary" href="catalog.html">Перейти до каталогу</a></div>`;
      foot.hidden = true;
      return;
    }
    foot.hidden = false;
    body.innerHTML = `<ul class="cart-items">${cart.map((it, idx) => {
      const p = byId(it.id);
      const cat = catById(p.cat);
      const url = `product.html?id=${encodeURIComponent(p.id)}`;
      return `<li class="cart-item">
        <a class="cart-thumb" href="${url}" tabindex="-1" aria-hidden="true">${window.deviceArt(p.art, p.colors[it.c].hex)}</a>
        <div>
          <h3><a href="${url}">${esc(p.name)}</a></h3>
          <div class="variant">Колір: ${esc(p.colors[it.c].name.toLowerCase())}, ${fmt(p.price)} за шт.</div>
          <div class="cart-row">
            <div class="stepper" role="group" aria-label="Кількість ${esc(p.name)}">
              <button type="button" data-qty="${idx}" data-delta="-1" aria-label="Зменшити кількість">−</button>
              <span class="qty" aria-live="polite">${it.q}</span>
              <button type="button" data-qty="${idx}" data-delta="1" aria-label="Збільшити кількість">+</button>
            </div>
            <span class="price">${fmt(p.price * it.q)}</span>
          </div>
          <button class="text-btn" type="button" data-remove="${idx}">Видалити</button>
        </div>
      </li>`;
    }).join('')}</ul>`;

    const total = cartTotal();
    const left = Math.max(0, FREE_SHIP - total);
    foot.innerHTML = `
      <p class="free-ship">${left > 0 ? `До безкоштовної доставки залишилось <b>${fmt(left)}</b>` : '<b>Доставка безкоштовна</b> для цього кошика'}</p>
      <div class="ship-bar" aria-hidden="true"><i style="width:${Math.min(100, total / FREE_SHIP * 100)}%"></i></div>
      <div class="total-row"><span>Разом, ${count} ${plural(count, 'товар', 'товари', 'товарів')}</span><span class="price">${fmt(total)}</span></div>
      <div class="note">${icons.info}<span>Оформлення замовлень вимкнено.</span></div>
      <div class="drawer-actions">
        <button class="btn btn-ghost btn-sm" type="button" data-clear-cart>Очистити кошик</button>
        <button class="btn btn-dark btn-sm" type="button" data-close-cart>Продовжити покупки</button>
      </div>`;
  }

  let lastFocus = null;
  function openCart() {
    const drawer = document.getElementById('cart-drawer');
    lastFocus = document.activeElement;
    drawer.classList.add('is-open');
    document.querySelector('.drawer-backdrop').classList.add('is-open');
    document.body.style.overflow = 'hidden';
    hideToast();
    setTimeout(() => drawer.querySelector('.icon-btn').focus(), 50);
  }
  function closeCart() {
    const drawer = document.getElementById('cart-drawer');
    if (!drawer.classList.contains('is-open')) return;
    drawer.classList.remove('is-open');
    document.querySelector('.drawer-backdrop').classList.remove('is-open');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  let toastTimer;
  function showToast(text) {
    const t = document.querySelector('.toast');
    t.querySelector('.toast-text').textContent = text;
    t.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 3800);
  }
  function hideToast() {
    const t = document.querySelector('.toast');
    if (t) t.classList.remove('is-visible');
  }

  /* ---------- Анімації появи ---------- */
  let io = null;
  function observe(root = document) {
    const items = root.querySelectorAll('[data-reveal]:not(.is-visible)');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(el => el.classList.add('is-visible'));
      return;
    }
    if (!io) {
      io = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    }
    items.forEach(el => io.observe(el));
  }

  /* ---------- Графік роботи (за київським часом) ---------- */
  const HOURS = { 1: [10, 20], 2: [10, 20], 3: [10, 20], 4: [10, 20], 5: [10, 20], 6: [10, 18], 0: [11, 17] };
  function kyivNow() {
    try {
      const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Kyiv', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      const get = t => parts.find(p => p.type === t).value;
      const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
      return { day, h: +get('hour') + +get('minute') / 60 };
    } catch (e) {
      const d = new Date();
      return { day: d.getDay(), h: d.getHours() + d.getMinutes() / 60 };
    }
  }
  function kyivDate() {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Kyiv', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
      const get = t => +parts.find(p => p.type === t).value;
      return { y: get('year'), m: get('month'), d: get('day') };
    } catch (e) {
      const d = new Date();
      return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() };
    }
  }
  function renderOpenStatus() {
    const { day, h } = kyivNow();
    const [o, c] = HOURS[day];
    const open = h >= o && h < c;
    document.querySelectorAll('[data-open-status]').forEach(el => {
      el.classList.toggle('is-open', open);
      el.classList.toggle('is-closed', !open);
      el.textContent = open ? `Відчинено до ${c}:00` : (h < o ? `Зачинено, відкриємось о ${o}:00` : 'Зачинено до завтра');
    });
    // Тижневий графік на сторінці контактів: сьогоднішній день і позначка поточного часу
    document.querySelectorAll('.week li[data-day]').forEach(li => {
      const today = +li.dataset.day === day;
      li.classList.toggle('is-today', today);
      li.querySelectorAll('.now, .today-label').forEach(el => el.remove());
      if (!today) { li.removeAttribute('aria-current'); return; }
      li.setAttribute('aria-current', 'date');
      li.querySelector('.wd').insertAdjacentHTML('afterend', '<span class="visually-hidden today-label">, сьогодні</span>');
      if (h >= 8 && h <= 22) {
        const mark = document.createElement('i');
        mark.className = 'now';
        mark.style.setProperty('--t', h.toFixed(2));
        mark.title = 'Зараз';
        li.querySelector('.track').append(mark);
      }
    });
  }

  /* ---------- Ініціалізація ---------- */
  function init() {
    buildDrawer();
    renderCart();
    renderOpenStatus();
    setInterval(renderOpenStatus, 60000);

    // Мобільне меню
    const toggle = document.querySelector('.nav-toggle');
    const nav = document.getElementById('site-nav');
    if (toggle && nav) {
      toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!open));
        toggle.setAttribute('aria-label', open ? 'Відкрити меню' : 'Закрити меню');
        nav.classList.toggle('is-open', !open);
      });
    }

    // Тінь шапки під час прокручування
    const header = document.querySelector('.site-header');
    const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // Делегування кліків
    document.addEventListener('click', e => {
      const t = e.target.closest('[data-add],[data-open-cart],[data-close-cart],[data-qty],[data-remove],[data-clear-cart]');
      if (!t) return;
      if (t.hasAttribute('data-add')) {
        const colorIdx = t.dataset.color != null ? +t.dataset.color : 0;
        const qty = t.dataset.amount != null ? +t.dataset.amount : 1;
        addToCart(t.dataset.add, colorIdx, qty);
      } else if (t.hasAttribute('data-open-cart')) {
        openCart();
      } else if (t.hasAttribute('data-close-cart')) {
        closeCart();
      } else if (t.hasAttribute('data-qty')) {
        const line = cart[+t.dataset.qty];
        if (!line) return;
        line.q += +t.dataset.delta;
        if (line.q <= 0) cart.splice(+t.dataset.qty, 1);
        line.q = Math.min(line.q, 9);
        saveCart();
        const again = document.querySelector(`[data-qty="${t.dataset.qty}"][data-delta="${t.dataset.delta}"]`);
        if (again) again.focus();
      } else if (t.hasAttribute('data-remove')) {
        cart.splice(+t.dataset.remove, 1);
        saveCart();
        document.querySelector('#cart-drawer .icon-btn').focus();
      } else if (t.hasAttribute('data-clear-cart')) {
        cart = [];
        saveCart();
        document.querySelector('#cart-drawer .icon-btn').focus();
      }
    });

    document.addEventListener('keydown', e => {
      const drawer = document.getElementById('cart-drawer');
      if (!drawer || !drawer.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeCart();
      if (e.key === 'Tab') {
        const f = drawer.querySelectorAll('a[href],button:not([disabled])');
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // Синхронізація кошика між вкладками
    window.addEventListener('storage', e => { if (e.key === STORAGE_KEY) { cart = loadCart(); renderCart(); } });

    // Картки «Наш вибір» і знижок на головній
    document.querySelectorAll('[data-products]').forEach(list => {
      const ids = list.dataset.products === 'sale'
        ? PRODUCTS.filter(p => p.oldPrice && !(window.KREMNII_FEATURED || []).includes(p.id)).sort((a, b) => discount(b) - discount(a)).map(p => p.id)
        : list.dataset.products.split(',');
      const omit = list.dataset.omitBadge;
      const html = ids.map(byId).filter(Boolean).map((p, i) => productCard(p, i, omit)).join('');
      list.insertAdjacentHTML('beforeend', html);
    });

    // Найбільша знижка зараз — з даних, а не вписана вручну
    const maxOff = Math.max(0, ...PRODUCTS.map(discount));
    document.querySelectorAll('[data-max-discount]').forEach(el => {
      if (maxOff) el.textContent = `−${maxOff}%`;
    });

    // Скільки днів лишилося до кінця знижок (за київською датою)
    document.querySelectorAll('[data-deal-end]').forEach(t => {
      const out = t.parentElement.querySelector('[data-days-left]');
      const [y, m, d] = t.getAttribute('datetime').split('-').map(Number);
      const k = kyivDate();
      const left = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(k.y, k.m - 1, k.d)) / 864e5);
      if (!out || left < 0) return;
      out.textContent = left === 0 ? 'останній день' : `ще ${left} ${plural(left, 'день', 'дні', 'днів')}`;
      out.hidden = false;
    });

    // Плитки категорій з ілюстраціями та кількістю
    document.querySelectorAll('[data-cat-tile]').forEach(tile => {
      const cat = catById(tile.dataset.catTile);
      if (!cat) return;
      const n = PRODUCTS.filter(p => p.cat === cat.id).length;
      tile.insertAdjacentHTML('afterbegin', window.deviceArt(cat.art, '#3A3C40'));
      const small = tile.querySelector('small');
      if (small) small.textContent = `${n} ${plural(n, 'модель', 'моделі', 'моделей')}`;
    });

    observe();
  }

  /* ---------- Переходи між сторінками: ілюстрація картки «перетікає» на сторінку товару ---------- */
  const productIdFrom = url => {
    try {
      const u = new URL(url, location.href);
      return /product\.html$/.test(u.pathname) ? u.searchParams.get('id') : null;
    } catch (e) { return null; }
  };
  const cardMedia = id => id ? document.querySelector(`.card[data-id="${CSS.escape(id)}"] .card-media`) : null;
  const clearArtNames = () => document.querySelectorAll('[data-vt-art]').forEach(el => {
    el.style.viewTransitionName = ''; el.removeAttribute('data-vt-art');
  });
  window.addEventListener('pageswap', e => {
    if (!e.viewTransition || !e.activation || !e.activation.entry) return;
    const media = cardMedia(productIdFrom(e.activation.entry.url));
    if (!media) return; // зі сторінки товару до списку ілюстрація галереї зберігає імʼя для зворотного переходу
    clearArtNames();
    media.style.viewTransitionName = 'product-art';
    media.setAttribute('data-vt-art', '');
  });
  window.addEventListener('pagereveal', e => {
    // повернення зі сторінки товару до списку: картка приймає ілюстрацію назад
    if (!e.viewTransition || document.querySelector('.gallery')) return;
    const from = window.navigation && navigation.activation && navigation.activation.from;
    const media = from ? cardMedia(productIdFrom(from.url)) : null;
    if (!media) return;
    media.style.viewTransitionName = 'product-art';
    media.setAttribute('data-vt-art', '');
    e.viewTransition.finished.finally(clearArtNames);
  });

  window.Kremnii = { fmt, byId, catById, esc, productCard, badges, stockLabel, plural, observe, addToCart, icons, PRODUCTS, CATS };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

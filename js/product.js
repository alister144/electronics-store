/* Сторінка товару: product.html?id=... */
(function () {
  'use strict';
  function init() {
    const K = window.Kremnii;
    const root = document.getElementById('product-root');
    const id = new URLSearchParams(location.search).get('id');
    const p = K.byId(id);

    if (!p) {
      root.innerHTML = `<div class="not-found">
        <h1>Товар не знайдено</h1>
        <p class="lead" style="margin:1rem auto 2rem">Можливо, модель зняли з продажу або посилання містить помилку.</p>
        <a class="btn btn-primary" href="catalog.html">Перейти до каталогу</a>
      </div>`;
      document.title = 'Товар не знайдено — Кремній';
      return;
    }

    const cat = K.catById(p.cat);
    const idx = K.PRODUCTS.indexOf(p) + 1;
    const warranty = ['phones', 'laptops', 'tablets', 'gaming'].includes(p.cat) ? 24 : 12;
    const freeShip = p.price >= 2000;
    document.title = `${p.name} — купити в магазині «Кремній»`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', `${p.name}: ${p.short} Ціна ${K.fmt(p.price).replace(/ /g, ' ')}.`);

    const icon = path => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;

    // Схожі: спершу з тієї ж категорії, далі за рейтингом
    const related = K.PRODUCTS.filter(x => x.id !== p.id && x.cat === p.cat)
      .concat(K.PRODUCTS.filter(x => x.cat !== p.cat).sort((a, b) => a.rank - b.rank))
      .slice(0, 4);

    root.innerHTML = `
      <nav class="breadcrumbs" aria-label="Навігаційний ланцюжок"><ol>
        <li><a href="index.html">Головна</a></li>
        <li><a href="catalog.html">Каталог</a></li>
        <li><a href="catalog.html?cat=${cat.id}">${K.esc(cat.name)}</a></li>
        <li><span aria-current="page">${K.esc(p.name)}</span></li>
      </ol></nav>

      <div class="product-layout">
        <div class="gallery" style="--tint:${cat.tint}">
          ${K.badges(p)}
          <div id="pd-art">${window.deviceArt(p.art, p.colors[0].hex, `${p.name}, колір ${p.colors[0].name.toLowerCase()}`)}</div>
        </div>

        <div class="pd-info">
          <div class="pd-meta"><span>${K.esc(p.brand)}</span><span class="stock stock-${p.stock}">${K.stockLabel[p.stock]}</span><span class="mono">Код: KR-${String(idx).padStart(4, '0')}</span></div>
          <h1>${K.esc(p.name)}</h1>
          <p class="pd-short">${K.esc(p.short)}</p>

          <div class="pd-price">
            <span class="price">${K.fmt(p.price)}</span>
            ${p.oldPrice ? `<span class="price-old"><span class="visually-hidden">Стара ціна: </span>${K.fmt(p.oldPrice)}</span><span class="save-tag">Економія ${K.fmt(p.oldPrice - p.price)}</span>` : ''}
          </div>

          <fieldset class="pd-block swatches-wrap" style="border:0;padding:0;margin-inline:0">
            <legend class="pd-label">Колір: <span id="color-name">${K.esc(p.colors[0].name.toLowerCase())}</span></legend>
            <div class="swatches">
              ${p.colors.map((c, i) => `<label class="swatch" title="${K.esc(c.name)}"><input type="radio" name="color" value="${i}" ${i === 0 ? 'checked' : ''} aria-label="${K.esc(c.name)}"><span style="--c:${c.hex}"></span></label>`).join('')}
            </div>
          </fieldset>

          <div class="pd-block buy-row">
            <div class="stepper" role="group" aria-label="Кількість">
              <button type="button" id="qty-minus" aria-label="Зменшити кількість">−</button>
              <output class="qty" id="qty" aria-live="polite">1</output>
              <button type="button" id="qty-plus" aria-label="Збільшити кількість">+</button>
            </div>
            <button class="btn btn-primary" type="button" id="add-main" data-add="${p.id}" data-color="0" data-amount="1">${K.icons.cart}<span>Додати до кошика</span></button>
          </div>

          <ul class="perks">
            <li>${icon('<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>')}<div><b>${freeShip ? 'Безкоштовна доставка' : 'Доставка від 90 ₴'}</b><br><span>По Києву сьогодні, по Україні за 1–2 дні</span></div></li>
            <li>${icon('<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/><path d="m9 12 2 2 4-4"/>')}<div><b>Гарантія ${warranty} місяців</b><br><span>Обслуговування в нашому сервісному центрі</span></div></li>
            <li>${icon('<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>')}<div><b>14 днів на повернення</b><br><span>Якщо модель не підійде, повернемо гроші</span></div></li>
          </ul>
        </div>
      </div>

      <section class="section pd-details" aria-label="Опис і характеристики">
        <div class="pd-desc" data-reveal>
          <h2>Опис</h2>
          <p>${K.esc(p.desc)}</p>
          <h3 style="margin-top:1.75rem">У комплекті</h3>
          <ul class="box-list">${p.box.map(b => `<li>${K.esc(b)}</li>`).join('')}</ul>
        </div>
        <div data-reveal style="--i:1">
          <h2>Характеристики</h2>
          <table class="spec-table">
            <caption class="visually-hidden">Характеристики ${K.esc(p.name)}</caption>
            <tbody>${p.specs.map(([k, v]) => `<tr><th scope="row">${K.esc(k)}</th><td>${K.esc(v)}</td></tr>`).join('')}</tbody>
          </table>
        </div>
      </section>

      <section class="section" style="padding-top:0" aria-labelledby="related-title">
        <div class="section-head">
          <h2 id="related-title">Схожі товари</h2>
          <a class="link" href="catalog.html?cat=${cat.id}">Усі ${K.esc(cat.name.toLowerCase())}</a>
        </div>
        <ul class="product-grid cols-4">${related.map(K.productCard).join('')}</ul>
      </section>`;

    // Вибір кольору перемальовує ілюстрацію
    const addBtn = document.getElementById('add-main');
    root.querySelectorAll('input[name="color"]').forEach(input => {
      input.addEventListener('change', () => {
        const i = +input.value;
        const c = p.colors[i];
        document.getElementById('pd-art').innerHTML = window.deviceArt(p.art, c.hex, `${p.name}, колір ${c.name.toLowerCase()}`);
        document.getElementById('color-name').textContent = c.name.toLowerCase();
        addBtn.dataset.color = String(i);
      });
    });

    // Кількість
    const qtyEl = document.getElementById('qty');
    const setQty = n => {
      const q = Math.max(1, Math.min(9, n));
      qtyEl.textContent = q;
      addBtn.dataset.amount = String(q);
    };
    document.getElementById('qty-minus').addEventListener('click', () => setQty(+qtyEl.textContent - 1));
    document.getElementById('qty-plus').addEventListener('click', () => setQty(+qtyEl.textContent + 1));

    K.observe(root);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

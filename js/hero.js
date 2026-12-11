/* Вітрина на головній: кілька моделей з виносками характеристик.
   Наведення (або дотик) на виноску збільшує відповідну частину ілюстрації. */
(function () {
  const fig = document.querySelector('[data-showcase]');
  if (!fig || !window.Kremnii || !window.deviceArt) return;
  const K = window.Kremnii;

  // Точки задано в координатах ілюстрації 320×240; виноски: зліва вгорі, справа вгорі, справа внизу, зліва внизу
  const SLIDES = [
    { id: 'kvant-s7', tab: 'Смартфон', group: 'screen', points: [
      ['Екран', '6,3″ AMOLED, 120 Гц', 106, 112], ['Камера', '50 + 12 Мп', 208, 56],
      ['Батарея', '4600 мА·год, 45 Вт', 236, 170], ['Корпус', 'IP68, 178 г', 88, 172]] },
    // Основа ноутбука внизу праворуч, тому нижню праву виноску опущено нижче (low)
    { id: 'lumo-book-14', tab: 'Ноутбук', group: 'screen', low: true, points: [
      ['Вага', '1,24 кг', 66, 40], ['Екран', '14″ OLED, 90 Гц', 226, 64],
      ['Порти', '2× USB-C, USB-A, HDMI', 270, 199], ['Памʼять', '16 ГБ / SSD 512 ГБ', 60, 190]] },
    { id: 'sonor-h9', tab: 'Навушники', group: 'wear', points: [
      ['Вага', '254 г', 118, 74], ['Драйвер', '40 мм', 212, 150],
      ['Автономність', 'до 50 год', 254, 160], ['Шумозаглушення', 'активне, 3 режими', 66, 176]] },
    { id: 'pulsar-watch-4', tab: 'Годинник', group: 'wear', points: [
      ['Екран', '1,43″ AMOLED', 138, 96], ['Автономність', 'до 14 днів', 214, 111],
      ['Захист', '5 ATM', 198, 166], ['Датчики', 'пульс, SpO2, GPS', 122, 166]] }
  ].filter(s => K.byId(s.id));
  if (SLIDES.length < 2) return;

  // Координати сцени 500×400: ілюстрація займає 72% ширини з відступами 14% і 15%
  const toStage = (x, y) => [70 + x * 1.125, 60 + y * 1.125];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const stage = fig.querySelector('[data-stage]');
  const foot = fig.querySelector('[data-foot]');
  let current = 0;
  let auto = !reduce.matches;

  function stageHtml(s) {
    const p = K.byId(s.id);
    const lines = s.points.map(([, , x, y], i) => {
      const [px, py] = toStage(x, y);
      return `<path style="--i:${i}" data-px="${px.toFixed(1)}" data-py="${py.toFixed(1)}"/><circle style="--i:${i}" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5"/>`;
    }).join('');
    const callouts = s.points.map(([dt, dd, x, y], i) =>
      `<dl class="callout callout-${i + 1}" style="--i:${i}" data-ox="${(x / 3.2).toFixed(1)}%" data-oy="${(y / 2.4).toFixed(1)}%"><dt>${K.esc(dt)}</dt><dd>${K.esc(dd).replace(/(\d) (?=[^\d\s+/])/g, '$1\u00A0')}</dd></dl>`).join('');
    const label = `Ілюстрація: ${p.name}`;
    return `<div class="passport-view">${window.deviceArt(p.art, p.colors[0].hex, label)}</div>
      <svg class="passport-lines" viewBox="0 0 500 400" aria-hidden="true">${lines}</svg>${callouts}`;
  }
  // Виноска під прямим кутом: від середини підпису вертикально, потім горизонтально до точки.
  // Початок рахуємо за фактичним розміром підпису, тож лінія завжди виходить з нього.
  function drawLines() {
    const w = stage.offsetWidth;
    if (!w) return;
    const k = 500 / w;
    stage.querySelectorAll('.passport-lines path').forEach((path, i) => {
      const c = stage.querySelector(`.callout-${i + 1}`);
      if (!c) return;
      const ax = (c.offsetLeft + c.offsetWidth / 2) * k;
      const ay = (i < 2 ? c.offsetTop + c.offsetHeight : c.offsetTop) * k;
      path.setAttribute('d', `M${ax.toFixed(1)} ${ay.toFixed(1)} V${path.dataset.py} H${path.dataset.px}`);
    });
  }
  if ('ResizeObserver' in window) new ResizeObserver(drawLines).observe(stage);

  function footHtml(s) {
    const p = K.byId(s.id);
    const old = p.oldPrice ? `<s class="pf-old"><span class="visually-hidden">Стара ціна: </span>${K.fmt(p.oldPrice)}</s>` : '';
    return `<span class="pf-name">${K.esc(p.name)}</span>
      <span class="pf-price">${old}${K.fmt(p.price)}</span>
      <a class="btn btn-dark btn-sm" href="product.html?id=${encodeURIComponent(p.id)}">Детальніше</a>`;
  }

  // Перемикач моделей (шаблон «вкладки») і кнопка паузи
  const bar = document.createElement('div');
  bar.className = 'showcase-bar';
  bar.innerHTML = `<div class="showcase-tabs" role="tablist" aria-label="Моделі на вітрині">${SLIDES.map((s, i) =>
    `<button type="button" role="tab" id="sc-tab-${i}" aria-controls="sc-panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span>${s.tab}</span></button>`).join('')}</div>
    <button type="button" class="showcase-pause" aria-label="Зупинити показ моделей"${auto ? '' : ' hidden'}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-pause" d="M8 5v14M16 5v14"/><path class="i-play" d="M8 5l11 7-11 7z"/></svg>
    </button>`;
  fig.insertBefore(bar, fig.firstChild);
  const panel = fig.querySelector('[data-panel]');
  panel.id = 'sc-panel';
  panel.setAttribute('role', 'tabpanel');
  const tabs = [...bar.querySelectorAll('[role="tab"]')];
  const pauseBtn = bar.querySelector('.showcase-pause');

  function show(i, focusTab) {
    current = (i + SLIDES.length) % SLIDES.length;
    const s = SLIDES[current];
    stage.classList.remove('is-zoom');
    stage.classList.toggle('is-low', !!s.low);
    stage.innerHTML = stageHtml(s);
    drawLines();
    foot.innerHTML = footHtml(s);
    fig.dataset.group = s.group;
    panel.setAttribute('aria-labelledby', `sc-tab-${current}`);
    tabs.forEach((t, k) => {
      const on = k === current;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      t.classList.toggle('is-running', on && auto);
    });
    // На вузькому екрані вкладки прокручуються: тримаємо активну в полі зору
    const list = tabs[current].parentElement;
    if (list.scrollWidth > list.clientWidth) {
      list.scrollTo({ left: tabs[current].offsetLeft - 8, behavior: reduce.matches ? 'auto' : 'smooth' });
    }
    if (focusTab) tabs[current].focus({ preventScroll: true });
  }

  // Автопоказ: наступна модель, коли заповнюється смужка активної вкладки (CSS-анімація, яку можна призупинити)
  function stopAuto() {
    auto = false;
    tabs.forEach(t => t.classList.remove('is-running'));
    pauseBtn.hidden = true;
    panel.setAttribute('aria-live', 'polite');
  }
  bar.addEventListener('animationend', e => {
    if (!auto || !e.target.closest('.is-running')) return;
    show(current + 1);
  });
  const setPaused = on => fig.classList.toggle('is-paused', on);
  fig.addEventListener('pointerenter', () => setPaused(true));
  fig.addEventListener('pointerleave', () => setPaused(fig.contains(document.activeElement)));
  fig.addEventListener('focusin', () => setPaused(true));
  fig.addEventListener('focusout', e => { if (!fig.contains(e.relatedTarget)) setPaused(false); });
  document.addEventListener('visibilitychange', () => fig.classList.toggle('is-hidden', document.hidden));

  pauseBtn.addEventListener('click', () => { stopAuto(); tabs[current].focus(); });
  tabs.forEach((t, i) => t.addEventListener('click', () => { stopAuto(); show(i); }));
  bar.querySelector('[role="tablist"]').addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); stopAuto(); show(e.key === 'Home' ? 0 : SLIDES.length - 1, true); }
    else if (d) { e.preventDefault(); stopAuto(); show(current + d, true); }
  });

  // Наближення: наведення на виноску, на дотикових екранах — дотик
  function zoom(c) {
    stage.querySelectorAll('.callout').forEach(x => x.classList.toggle('is-active', x === c));
    const art = stage.querySelector('.device-art');
    if (c && art) {
      art.style.transformOrigin = `${c.dataset.ox} ${c.dataset.oy}`;
      stage.classList.add('is-zoom');
    } else stage.classList.remove('is-zoom');
  }
  stage.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const c = e.target.closest('.callout');
    if (c) zoom(c);
  });
  stage.addEventListener('pointerout', e => {
    if (e.pointerType !== 'mouse') return;
    const c = e.target.closest('.callout');
    if (c && !c.contains(e.relatedTarget)) zoom(null);
  });
  stage.addEventListener('click', e => {
    const c = e.target.closest('.callout');
    zoom(c && !c.classList.contains('is-active') ? c : null);
  });

  fig.classList.add('is-enhanced');
  show(0);
})();

/* Сторінка «Сервіс»: калькулятор обміну та підсвічування розділу в бічному меню. */
(function () {
  'use strict';
  function init() {
    const K = window.Kremnii;

    // Орієнтовна оцінка: базова сума × коефіцієнт віку × коефіцієнт стану, діапазон ±10%
    const BASE = { phone: 9000, laptop: 14000, tablet: 6500, watch: 3000, audio: 1500, console: 8000 };
    const AGE = [0.75, 0.55, 0.35, 0.18];
    const COND = [1, 0.85, 0.55];
    const round100 = n => Math.round(n / 100) * 100;
    const type = document.getElementById('tc-type');
    const age = document.getElementById('tc-age');
    const cond = document.getElementById('tc-cond');
    const out = document.getElementById('tc-sum');
    function calc() {
      const v = BASE[type.value] * AGE[+age.value] * COND[+cond.value];
      const lo = K.fmt(round100(v * 0.9)).replace(' ₴', '');
      out.textContent = `${lo}–${K.fmt(round100(v * 1.1))}`;
    }
    const form = document.getElementById('trade-calc');
    if (form) form.addEventListener('submit', e => e.preventDefault());
    if (type && age && cond && out) {
      [type, age, cond].forEach(el => el.addEventListener('change', calc));
      calc();
    }

    // Активний пункт бічної навігації
    const links = [...document.querySelectorAll('.side-nav a')];
    if ('IntersectionObserver' in window && links.length) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (!e.isIntersecting) return;
          links.forEach(a => {
            const on = a.getAttribute('href') === '#' + e.target.id;
            a.classList.toggle('is-active', on);
            if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
          });
        });
      }, { rootMargin: '-30% 0px -60% 0px' });
      links.forEach(a => { const s = document.querySelector(a.getAttribute('href')); if (s) io.observe(s); });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

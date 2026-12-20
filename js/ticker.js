// Маю роботу — біжучий рядок вакансій під головним блоком.
// Поки з демо-набору (js/vacancies-demo.js); коли з'явиться API — свіжі вакансії звідти.
// Рух вимикається кнопкою «Пауза» (запам'ятовується), наведенням чи фокусом, і сам — при «зменшити рух».
(function () {
  const box = document.getElementById('ticker');
  const list = document.getElementById('tickerList');
  const pause = document.getElementById('tickerPause');
  const all = window.MR_DEMO_VACANCIES;
  if (!box || !list || !Array.isArray(all) || !all.length) return;

  const tr = (s) => (window.I18N ? I18N.t(s) : s);
  const money = (n) => Number(n).toLocaleString('uk-UA').replace(/\s/g, '\u00a0');
  const items = all.slice(0, 14);

  function fill(ul, hidden) {
    items.forEach((v) => {
      const li = document.createElement('li');
      li.className = 'ticker__item';
      if (hidden) li.setAttribute('aria-hidden', 'true');
      const t = document.createElement('span');
      t.textContent = v.title;
      const c = document.createElement('span');
      c.className = 'ticker__city';
      c.textContent = v.city;
      const p = document.createElement('b');
      p.textContent = tr('від') + '\u00a0' + money(v.from) + '\u00a0₴';
      li.append(t, c, p);
      ul.append(li);
    });
  }
  // Два однакові набори поспіль: коли перший доїхав до кінця, другий стоїть на його місці — шву не видно
  fill(list, false);
  fill(list, true);
  // Швидкість стала (≈ 40 px/с), хоч скільки вакансій
  requestAnimationFrame(() => {
    list.style.setProperty('--dur', Math.round(list.scrollWidth / 2 / 40) + 's');
  });

  function setPaused(on) {
    box.classList.toggle('is-paused', on);
    pause.setAttribute('aria-pressed', String(on));
    const label = on ? 'Запустити рядок' : 'Зупинити рядок';
    pause.title = tr(label);
    pause.querySelector('.visually-hidden').textContent = tr(label);
    MR.store.set('mr-ticker-paused', on || null);
  }
  setPaused(!!MR.store.get('mr-ticker-paused', null));
  pause.addEventListener('click', () => setPaused(!box.classList.contains('is-paused')));
  box.hidden = false;
})();

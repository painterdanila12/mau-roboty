// Маю роботу — сторінка «Топ» (top.html): три вкладки — Вакансії, Фахівці, Роботодавці.
// Правила (обіцянка людям, опис — MAU-ROBOTY.md → «Топ вакансій і фахівців»):
//   1) профіль перевірено ПОВНІСТЮ; 2) оплату вказано; 3) рахуємо ГАРАНТОВАНУ оплату («від», а не «до»).
//   Роботодавці: середня гарантована оплата їхніх відкритих вакансій за фільтром; за рівності — більше вакансій вище.
//   Реклама й платні «гарячі» оголошення сюди не потрапляють.
// ПРОТОТИП: дані — демонстраційні, нижче в DEMO. Коли з'явиться сервер — замінити на запит до API
// (відбір і сортування робити на сервері тими самими правилами: eligible(), score(), companies()).
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const TOP_N = 10;
  const HOURS_PER_MONTH = 168; // повний день: 21 робочий день × 8 год — щоб порівнювати погодинну оплату з місячною

  // Які перевірки потрібні: вакансію публікує роботодавець, анкету — шукач
  const CHECKS = {
    vacancy:   [['email', 'пошта'], ['phone', 'телефон'], ['id', 'контактна особа (Дія / BankID)'], ['company', 'компанія (ЄДРПОУ)']],
    candidate: [['email', 'пошта'], ['phone', 'телефон'], ['id', 'особа (Дія / BankID)']]
  };
  const ALL = { email: 1, phone: 1, id: 1, company: 1 };
  const part = { email: 1, phone: 1 };

  /* ---------- Демо-дані ---------- */
  const V = (title, company, city, cat, type, min, max, sched, checks, links) =>
    ({ title, company, city, cat, pay: { type, min, max }, sched, checks, links: links || {} });
  const C = (name, title, city, cat, type, min, exp, checks, links) =>
    ({ name, title, city, cat, pay: { type, min }, exp, checks, links: links || {} });

  const HORA = { instagram: 'khmilna.hora', linkedin: 'company/khmilna-hora', email: 'robota@khmilna-hora.example.com' };
  const ROZLYV = { instagram: 'rozlyv.shop' };
  const DVIR = { instagram: 'staryi.dvir', linkedin: 'company/staryi-dvir' };
  const PINTA = { linkedin: 'company/pinta-distribution' };

  const VACANCIES = [
    // Пивний сектор
    V('Головний пивовар', 'Пивоварня «Хмільна гора»', 'Львів', 'beer', 'month', 75000, 90000, 'Повний день', ALL, HORA),
    V('Пивовар', 'Пивоварня «Хмільна гора»', 'Львів', 'beer', 'month', 42000, 50000, 'Позмінно', ALL, HORA),
    V('Технолог пивоварного виробництва', 'Пивоварня «Хмільна гора»', 'Львів', 'beer', 'month', 48000, null, 'Повний день', ALL, HORA),
    V('Оператор лінії розливу', 'Пивоварня «Хмільна гора»', 'Львів', 'beer', 'hour', 190, 230, 'Позмінно', ALL, HORA),
    V('Продавець пива', 'Мережа «Розлив»', 'Київ', 'beer', 'month', 24000, 30000, 'Позмінно', ALL, ROZLYV),
    V('Продавець пива', 'Мережа «Розлив»', 'Одеса', 'beer', 'month', 22000, 27000, 'Позмінно', ALL, ROZLYV),
    V('Керівник мережі пивних магазинів', 'Мережа «Розлив»', 'Київ', 'beer', 'month', 65000, 80000, 'Повний день', ALL, ROZLYV),
    V('Бухгалтер', 'Мережа «Розлив»', 'Київ', 'beer', 'month', 35000, 40000, 'Повний день', ALL, ROZLYV),
    V('Бір-сомельє', 'Броварня «Старий двір»', 'Харків', 'beer', 'month', 38000, null, 'Позмінно', ALL, DVIR),
    V('Бармен', 'Броварня «Старий двір»', 'Харків', 'beer', 'hour', 170, 220, 'Позмінно', ALL, DVIR),
    V('Адміністратор пивного бару', 'Броварня «Старий двір»', 'Харків', 'beer', 'month', 36000, 42000, 'Позмінно', ALL, DVIR),
    V('Менеджер з продажу пива', 'Дистрибуція «Пінта»', 'Дніпро', 'beer', 'month', 40000, 60000, 'Повний день', ALL, PINTA),
    V('Торговий представник', 'Дистрибуція «Пінта»', 'Дніпро', 'beer', 'month', 30000, 38000, 'Роз\'їзний', ALL, PINTA),
    V('Водій-експедитор', 'Дистрибуція «Пінта»', 'Дніпро', 'beer', 'month', 32000, 36000, 'Повний день', ALL, PINTA),
    V('Головний бухгалтер', 'Дистрибуція «Пінта»', 'Дніпро', 'beer', 'month', 55000, null, 'Повний день', ALL, PINTA),
    V('Менеджер з продажу пива', 'Пивний дім «Бочка»', 'Київ', 'beer', 'month', 90000, null, 'Повний день', part),            // не перевірено повністю
    V('Продавець пива', 'Кіоск «Свіже пиво»', 'Львів', 'beer', 'month', 0, null, 'Позмінно', ALL),                            // оплату не вказано

    // Інші напрямки
    V('Senior Backend-розробник (Go)', 'Брайтлайн', 'remote', 'office', 'month', 180000, 230000, 'Повний день', ALL, { linkedin: 'company/brightline', github: 'brightline', email: 'jobs@brightline.example.com' }),
    V('QA-інженер', 'Брайтлайн', 'remote', 'office', 'month', 70000, 90000, 'Повний день', ALL, { linkedin: 'company/brightline', github: 'brightline' }),
    V('Головний бухгалтер', 'Агро-Захід', 'Львів', 'office', 'month', 85000, 95000, 'Повний день', ALL, { linkedin: 'company/agro-zakhid' }),
    V('Product-дизайнер', 'Кавун Лабс', 'Київ', 'office', 'month', 120000, null, 'Гібрид', ALL, { linkedin: 'company/kavun', instagram: 'kavun.labs' }),
    V('Електрик 5 розряду', 'Енергобуд', 'Київ', 'build', 'hour', 420, 500, 'Вахта 15/15', ALL, { instagram: 'energobud' }),
    V('Зварювальник (TIG)', 'Метал Профі', 'Дніпро', 'build', 'hour', 380, null, 'Повний день', ALL),
    V('Водій категорії CE (міжнародні рейси)', 'Трансвей', 'Львів', 'drive', 'month', 95000, 120000, 'Рейси по ЄС', ALL, { email: 'hr@transway.example.com' }),
    V('Водій таксі', 'Сіті Кар', 'Одеса', 'drive', 'hour', 250, 350, 'Гнучкий', ALL),
    V('Шеф-кухар', 'Ресторан «Пагорб»', 'Київ', 'food', 'month', 75000, 90000, 'Позмінно', ALL, { instagram: 'pagorb.rest' }),
    V('Бариста', 'Зерно', 'Львів', 'food', 'hour', 160, 200, 'Неповний день', ALL, { instagram: 'zerno.coffee' }),
    V('Медична сестра в приватну клініку', 'Клініка «Добро»', 'Харків', 'care', 'month', 38000, 45000, 'Позмінно', ALL),
    V('Лікар-стоматолог', 'Дентал Плюс', 'Київ', 'care', 'month', 110000, null, 'Повний день', ALL, { instagram: 'dentalplus.kyiv', linkedin: 'company/dentalplus' }),
    V('Доглядальниця (проживання)', 'Турбота', 'Дніпро', 'care', 'month', 32000, null, 'Проживання', ALL),
    V('Продавець-консультант (техніка)', 'Гаджет Хаб', 'Харків', 'trade', 'month', 30000, 42000, 'Позмінно', ALL),
    V('Керівник магазину', 'Свіжа Лавка', 'Одеса', 'trade', 'month', 52000, 60000, 'Повний день', ALL, { linkedin: 'company/svizha-lavka' }),
    V('Мерчендайзер', 'Ритейл Сервіс', 'Київ', 'trade', 'hour', 150, null, 'Неповний день', ALL),
    V('Менеджер з продажу', 'Вигідно Тут', 'Київ', 'trade', 'month', 200000, null, 'Повний день', part),
    V('Оператор чату', 'Онлайн Плюс', 'remote', 'office', 'hour', 900, null, 'Гнучкий', part),
    V('Будівельник-універсал', 'Буд-Майстер', 'Львів', 'build', 'month', 60000, 80000, 'Повний день', { email: 1, phone: 1, id: 1 }), // без ЄДРПОУ
    V('Логіст', 'Карго Лінк', 'Одеса', 'drive', 'month', 0, null, 'Повний день', ALL)
  ];

  const CANDIDATES = [
    C('Остап Г.', 'Головний пивовар', 'Львів', 'beer', 'month', 80000, 12, ALL, { instagram: 'ostap.brews', linkedin: 'in/ostap-h' }),
    C('Оксана Ж.', 'Бір-сомельє', 'Київ', 'beer', 'month', 40000, 5, ALL, { instagram: 'oksana.beer' }),
    C('Роман Ч.', 'Менеджер з продажу пива', 'Дніпро', 'beer', 'month', 45000, 7, ALL, { linkedin: 'in/roman-ch' }),
    C('Галина П.', 'Бухгалтер', 'Київ', 'beer', 'month', 38000, 15, ALL),
    C('Віктор Н.', 'Продавець пива', 'Одеса', 'beer', 'hour', 150, 3, ALL),
    C('Андрій М.', 'Tech Lead, Python', 'remote', 'office', 'month', 200000, 11, ALL, { linkedin: 'in/andrii-m', github: 'andrii-m' }),
    C('Олена К.', 'Фінансовий директор', 'Київ', 'office', 'month', 150000, 14, ALL, { linkedin: 'in/olena-k', email: 'olena.k@example.com' }),
    C('Марта Л.', 'UX/UI-дизайнерка', 'Львів', 'office', 'hour', 600, 6, ALL, { instagram: 'marta.designs', linkedin: 'in/marta-l' }),
    C('Тарас Б.', 'Frontend-розробник (React)', 'remote', 'office', 'month', 110000, 5, ALL, { github: 'taras-b' }),
    C('Ігор П.', 'Електромонтажник', 'Дніпро', 'build', 'hour', 400, 9, ALL),
    C('Сергій Д.', 'Водій CE', 'Львів', 'drive', 'month', 90000, 12, ALL),
    C('Ірина С.', 'Кондитерка', 'Одеса', 'food', 'month', 45000, 7, ALL, { instagram: 'iryna.bakes' }),
    C('Наталія Г.', 'Лікарка-педіатриня', 'Харків', 'care', 'month', 70000, 10, ALL),
    C('Василь Т.', 'Плиточник', 'Київ', 'build', 'hour', 350, 15, ALL, { instagram: 'vasyl.tile' }),
    C('Юлія Р.', 'Адміністраторка салону', 'Київ', 'trade', 'month', 35000, 4, ALL),
    C('Максим Ф.', 'Data Scientist', 'remote', 'office', 'month', 250000, 4, part, { github: 'max-f' }),
    C('Катерина В.', 'Продавчиня', 'Одеса', 'trade', 'month', 0, 2, ALL)
  ];

  /* ---------- Правила ---------- */
  const kindOf = (tab) => tab === 'employer' ? 'candidate' : 'vacancy';
  const fully = (item, kind) => CHECKS[kind].every(([k]) => item.checks[k]);
  const eligible = (item, kind) => fully(item, kind) && item.pay.min > 0;
  const monthly = (pay) => pay.type === 'hour' ? pay.min * HOURS_PER_MONTH : pay.min;
  // «Будь-яка» оплата — усе в місячному еквіваленті; «За годину» / «За місяць» — лише своє, як є
  const score = (item, mode) => mode === 'all' ? monthly(item.pay) : item.pay.min;

  // Роботодавці: групуємо придатні вакансії за компанією, рахуємо середню гарантовану оплату
  function companies(vacs, mode) {
    const by = new Map();
    vacs.forEach((v) => {
      if (!by.has(v.company)) by.set(v.company, []);
      by.get(v.company).push(v);
    });
    return [...by.entries()].map(([name, list]) => {
      const sum = list.reduce((s, v) => s + score(v, mode), 0);
      return {
        name, list, links: list[0].links, cat: list[0].cat,
        cities: [...new Set(list.map((v) => v.city))],
        avg: Math.round(sum / list.length / 100) * 100,
        best: Math.max(...list.map((v) => score(v, mode))),
        unit: mode === 'hour' ? 'hour' : 'month'
      };
    }).sort((a, b) => b.avg - a.avg || b.list.length - a.list.length);
  }

  /* ---------- Стан і фільтр ---------- */
  const TABS = ['seeker', 'employer', 'companies'];
  const form = $('#filter');
  const seg = $('.segmented');
  const tabs = seg.querySelectorAll('.segmented__item');
  const params = new URLSearchParams(location.search);
  const savedRole = MR.store.get('mr-role', 'seeker') === 'employer' ? 'employer' : 'seeker';
  const state = {
    tab: TABS.includes(params.get('role')) ? params.get('role') : savedRole,
    q: params.get('q') || '', city: params.get('city') || '', cat: params.get('cat') || '',
    pay: ['month', 'hour'].includes(params.get('pay')) ? params.get('pay') : 'all',
    co: params.get('co') || ''
  };
  form.elements.q.value = state.q;
  form.elements.city.value = state.city;
  form.elements.cat.value = state.cat;
  form.elements.pay.value = state.pay;

  const TEXT = {
    seeker: {
      title: 'Топ вакансій', lead: 'Найвища оплата — лише від повністю перевірених роботодавців.',
      q: 'Професія або посада', noun: ['вакансія', 'вакансії', 'вакансій']
    },
    employer: {
      title: 'Топ фахівців', lead: 'Найдосвідченіші кандидати з повністю перевіреним профілем.',
      q: 'Кого шукаєте', noun: ['фахівець', 'фахівці', 'фахівців']
    },
    companies: {
      title: 'Найкращі роботодавці', lead: 'Перевірені компанії, які платять найбільше. Місце не купується.',
      q: 'Професія або посада', noun: ['роботодавець', 'роботодавці', 'роботодавців']
    }
  };

  // Переклади: js/i18n-top.js. Склеєні рядки — лише через T('… {n} …', { n }), інакше словник їх не впізнає.
  const T = (s, vars) => MR.t(s, vars);
  const EN = () => MR.locale() === 'en-GB';
  const plural = (n, forms) => {
    const [one, few, many] = forms.map((f) => T(f));
    if (EN()) return n === 1 ? one : many;
    const a = n % 10, b = n % 100;
    return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
  };
  const money = (n) => n.toLocaleString(MR.locale()).replace(/[\u00a0\u202f,]/g, '\u202f');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cityName = (c) => c === 'remote' ? 'Віддалено' : c;

  /* ---------- Соцмережі: лише відомі адреси, без довільних посилань ---------- */
  const SOCIAL = [
    ['linkedin', 'LinkedIn', (v) => 'https://www.linkedin.com/' + v.replace(/^\/+/, '')],
    ['github', 'GitHub', (v) => 'https://github.com/' + v],
    ['instagram', 'Instagram', (v) => 'https://www.instagram.com/' + v],
    ['email', 'Пошта', (v) => 'mailto:' + v]
  ];
  const SAFE = /^[\w.@\-/]+$/;
  function socialHtml(links) {
    const items = SOCIAL.filter(([k]) => links[k] && SAFE.test(links[k]))
      .map(([k, label, url]) => '<a class="soc soc--' + k + '" href="' + esc(url(links[k])) + '"' +
        (k === 'email' ? '' : ' target="_blank" rel="noopener noreferrer"') + '>' + label + '</a>');
    return items.length ? '<div class="socs" aria-label="Профілі в мережі">' + items.join('') + '</div>' : '';
  }

  /* ---------- Відмалювання ---------- */
  const list = $('#list'), empty = $('#empty'), count = $('#count');
  const VERIFIED = '<span class="verified" title="Перевірено повністю"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.4 1.8 3-.1.9 2.8 2.4 1.8-.9 2.9.9 2.8-2.4 1.8-.9 2.8-3-.1L12 21.5l-2.4-1.8-3 .1-.9-2.8-2.4-1.8.9-2.8-.9-2.9 2.4-1.8.9-2.8 3 .1z"/><path d="M8.5 12.2l2.3 2.3 4.7-4.8"/></svg><span>Перевірено</span></span>';
  const rank = (i) => '<span class="rank" aria-label="' + esc(T('Місце {n}', { n: i + 1 })) + '">' + (i + 1) + '</span>';

  function payHtml(pay) {
    const unit = T(pay.type === 'hour' ? '₴/год' : '₴/міс');
    const main = pay.max ? money(pay.min) + '–' + money(pay.max) + ' ' + unit : T('від {n}', { n: money(pay.min) + ' ' + unit });
    const hint = pay.type === 'hour' ? T('≈ {n} ₴/міс при повному дні', { n: money(pay.min * HOURS_PER_MONTH) }) : '';
    return '<p class="pay"><strong>' + main + '</strong>' + (hint ? '<small>' + hint + '</small>' : '') + '</p>';
  }

  function itemHtml(it, i, tab) {
    const vac = tab === 'seeker';
    const meta = [cityName(it.city), vac ? it.sched : T('Досвід {n}', { n: it.exp + ' ' + plural(it.exp, ['рік', 'роки', 'років']) })];
    return '<li class="top-item card">' + rank(i) +
      '<div class="top-item__body">' +
        '<h3>' + esc(it.title) + '</h3>' +
        '<p class="who">' + esc(vac ? it.company : it.name) + ' ' + VERIFIED + '</p>' +
        '<p class="meta">' + meta.map((m) => '<span>' + esc(m) + '</span>').join(' · ') + '</p>' +
        socialHtml(it.links) +
      '</div>' +
      '<div class="top-item__side">' + payHtml(it.pay) +
        '<a class="btn btn--primary" href="#">' + (vac ? 'Відгукнутися' : 'Запросити') + '</a>' +
      '</div></li>';
  }

  function companyHtml(c, i) {
    const unit = T(c.unit === 'hour' ? '₴/год' : '₴/міс');
    const n = c.list.length;
    const jobs = c.list.slice(0, 3).map((v) => T(v.title)).join(', ') + (n > 3 ? ' ' + T('і ще {n}', { n: n - 3 }) : '');
    return '<li class="top-item card">' + rank(i) +
      '<div class="top-item__body">' +
        '<h3>' + esc(c.name) + '</h3>' +
        '<p class="who">' + VERIFIED + '</p>' +
        '<p class="meta">' + esc(c.cities.map((x) => T(cityName(x))).join(', ')) + ' · ' + n + ' ' + plural(n, ['відкрита вакансія', 'відкриті вакансії', 'відкритих вакансій']) + '</p>' +
        '<p class="co-jobs" data-no-i18n>' + esc(jobs) + '</p>' +
        socialHtml(c.links) +
      '</div>' +
      '<div class="top-item__side">' +
        '<p class="pay"><strong>' + T('від {n}', { n: money(c.avg) + ' ' + unit }) + '</strong><small>' +
          (n > 1 ? T('у середньому · найвища {n}', { n: money(c.best) + ' ' + unit }) : T('у середньому')) + '</small></p>' +
        '<button class="btn btn--primary" type="button" data-co="' + esc(c.name) + '">' + (n > 1 ? 'Усі вакансії' : 'Вакансія') + '</button>' +
      '</div></li>';
  }

  function render() {
    const t = TEXT[state.tab];
    const kind = kindOf(state.tab);
    seg.dataset.active = state.tab;
    tabs.forEach((b) => {
      const on = b.dataset.role === state.tab;
      b.classList.toggle('is-active', on); b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
    });
    $('[data-title]').textContent = t.title;
    $('[data-lead]').textContent = t.lead;
    $('[data-q-label]').textContent = t.q;
    document.title = T(t.title) + ' — ' + T('Маю роботу');
    MR_PROF.attach(form.elements.q, state.cat === 'beer' ? 'beer' : '');

    // Фільтр компанії діє лише на вкладці «Вакансії»
    const co = state.tab === 'seeker' ? state.co : '';
    $('#coBar').hidden = !co;
    if (co) $('[data-co-name]').textContent = co;

    const q = MR_PROF.canonical(state.q).toLowerCase(); // «Пивовар» на ru/en → українська назва зі списку
    const matched = (kind === 'candidate' ? CANDIDATES : VACANCIES).filter((it) =>
      (!q || (it.title + '\n' + T(it.title)).toLowerCase().includes(q)) &&
      (!state.city || it.city === state.city) &&
      (!state.cat || it.cat === state.cat) &&
      (state.pay === 'all' || it.pay.type === state.pay) &&
      (!co || it.company === co));
    const ok = matched.filter((it) => eligible(it, kind)).sort((a, b) => score(b, state.pay) - score(a, state.pay));
    const skipped = matched.length - ok.length;

    let shown;
    if (state.tab === 'companies') {
      const all = companies(ok, state.pay);
      const skippedCo = new Set(matched.filter((it) => !eligible(it, kind)).map((it) => it.company)
        .filter((n) => !all.some((c) => c.name === n))).size;
      shown = all.slice(0, TOP_N);
      list.innerHTML = shown.map(companyHtml).join('');
      count.textContent = shown.length
        ? T('Найкращі {n} за вашим фільтром.', { n: shown.length + ' ' + plural(shown.length, t.noun) }) +
          (skippedCo ? ' ' + T('Ще {n} не показуємо: компанію перевірено не повністю або оплату не вказано.', { n: skippedCo }) : '')
        : '';
    } else {
      shown = ok.slice(0, co ? ok.length : TOP_N);
      list.innerHTML = shown.map((it, i) => itemHtml(it, i, state.tab)).join('');
      count.textContent = shown.length
        ? T(co ? 'Усі {n} за вашим фільтром.' : 'Найкращі {n} за вашим фільтром.', { n: shown.length + ' ' + plural(shown.length, t.noun) }) +
          (skipped ? ' ' + T('Ще {n} не показуємо: профіль перевірено не повністю або оплату не вказано.', { n: skipped }) : '')
        : '';
    }
    empty.hidden = shown.length > 0;

    const v = { checks: CHECKS[kind].map(([, l]) => T(l)).join(', '), h: HOURS_PER_MONTH };
    const rules = state.tab === 'companies' ? [
      T('Лише повністю перевірені компанії: {checks}.', v),
      T('Рахуємо середню гарантовану оплату («від», а не «до») їхніх відкритих вакансій за вашим фільтром.'),
      T('Погодинну оплату переводимо в місяць як {h} год (повний день). Якщо оплата рівна, вище та компанія, у якої більше вакансій.', v),
      T('Місце в топі не можна купити.')
    ] : [
      T(kind === 'vacancy' ? 'Лише повністю перевірені роботодавці: {checks}.' : 'Лише повністю перевірені кандидати: {checks}.', v),
      T('Лише з указаною оплатою. Рахуємо гарантовану суму — «від», а не «до».'),
      T('Погодинну оплату порівнюємо з місячною як {h} год на місяць (повний день). Або оберіть «За годину» — тоді порівнюємо лише погодинну.', v),
      T('Місце в топі не можна купити.')
    ];
    $('[data-rules]').innerHTML = rules.map((s) => '<li>' + esc(s) + '</li>').join('');

    const p = new URLSearchParams();
    p.set('role', state.tab);
    ['q', 'city', 'cat'].forEach((k) => { if (state[k]) p.set(k, state[k]); });
    if (state.pay !== 'all') p.set('pay', state.pay);
    if (co) p.set('co', co);
    history.replaceState(null, '', '?' + p.toString());
  }

  /* ---------- Події ---------- */
  function setTab(tab) {
    state.tab = tab;
    if (tab !== 'companies') MR.store.set('mr-role', tab); // роль запам'ятовуємо разом із головною
    render();
  }
  tabs.forEach((b) => b.addEventListener('click', () => setTab(b.dataset.role)));
  seg.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const i = TABS.indexOf(state.tab) + (e.key === 'ArrowRight' ? 1 : -1);
    setTab(TABS[(i + TABS.length) % TABS.length]);
    seg.querySelector('[data-role="' + state.tab + '"]').focus();
  });
  let timer;
  form.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      state.q = form.elements.q.value; state.city = form.elements.city.value;
      state.cat = form.elements.cat.value; state.pay = form.elements.pay.value;
      render();
    }, 150);
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  list.addEventListener('click', (e) => {
    const b = e.target.closest('[data-co]');
    if (!b) return;
    state.co = b.dataset.co;
    setTab('seeker');
    window.scrollTo({ top: $('.top-body').offsetTop - 80, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  $('#coClear').addEventListener('click', () => { state.co = ''; render(); });
  $('#reset').addEventListener('click', () => {
    form.reset();
    Object.assign(state, { q: '', city: '', cat: '', pay: 'all', co: '' });
    render();
    form.elements.q.focus();
  });

  render();
})();

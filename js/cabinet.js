// Маю роботу — особистий кабінет (шукач і роботодавець, тип береться з <body data-cabinet>).
// Автозбереження без кнопки «Зберегти», фото/логотип, резюме (CV), списки: рекомендації / вакансії, шкала готовності.
// ПРОТОТИП: усе в localStorage. Файл резюме зберігається лише як назва й розмір — сам файл піде на сервер пізніше.
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const type = document.body.dataset.cabinet;            // 'seeker' | 'employer'
  const isEmp = type === 'employer';

  /* ---------- Доступ ---------- */
  const acc = MR.account.get();
  if (!acc) { location.replace('login.html'); return; }
  if (acc.type !== type) { location.replace(MR.account.cabinetUrl(acc)); return; }

  const KEY = 'mr-profile-' + type;
  const form = $('#profile');
  let data = MR.store.get(KEY, null);

  // Перший вхід: підставляємо те, що людина вже ввела при реєстрації
  if (!data) {
    data = isEmp
      ? { company: acc.company, contact: acc.name, email: acc.email, vacancies: [] }
      : { fullName: acc.name, email: acc.email, schedule: [], refs: [] };
  }
  data[isEmp ? 'vacancies' : 'refs'] = data[isEmp ? 'vacancies' : 'refs'] || [];

  if (new URLSearchParams(location.search).get('new') === '1') {
    $('[data-welcome]').hidden = false;
    history.replaceState(null, '', location.pathname);
  }

  /* ---------- Збереження ---------- */
  const state = $('[data-save-state]');
  let timer;
  function save(now) {
    clearTimeout(timer);
    state.textContent = 'Зберігаю…';
    state.classList.remove('is-ok', 'is-bad');
    timer = setTimeout(() => {
      const ok = MR.store.set(KEY, data);
      state.textContent = ok ? 'Збережено' : 'Не вдалося зберегти — спробуйте менше фото';
      state.classList.add(ok ? 'is-ok' : 'is-bad');
      refresh();
    }, now ? 0 : 400);
  }

  /* ---------- Поля форми ---------- */
  const named = $$('[name]', form);
  named.forEach((el) => {
    const v = data[el.name];
    if (el.type === 'checkbox') el.checked = Array.isArray(v) && v.includes(el.value);
    else if (v != null) el.value = el.hasAttribute('data-professions') ? MR.t(v) : v; // показ — мовою інтерфейсу
  });

  form.addEventListener('input', onField);
  form.addEventListener('change', onField);
  function onField(e) {
    const el = e.target;
    if (!el.name) return; // поля рекомендацій/вакансій зберігаються окремо
    if (el.type === 'checkbox') data[el.name] = $$('[name="' + el.name + '"]:checked', form).map((c) => c.value);
    else data[el.name] = el.hasAttribute('data-professions') ? canon(el.value) : el.value.trim();
    save();
  }

  // Професії зберігаємо українською назвою зі списку (js/professions.js), свій текст — як є
  const canon = (v) => (window.MR_PROF && MR_PROF.canonical) ? MR_PROF.canonical(v.trim()) : v.trim();

  // Гроші: лише цифри, на виході з поля — «15 000»
  const fmtMoney = (v) => { const d = String(v).replace(/\D/g, ''); return d ? Number(d).toLocaleString('uk-UA') : ''; };
  $$('[data-money]').forEach((el) => {
    el.addEventListener('input', () => { el.value = el.value.replace(/[^\d\s\u00a0]/g, ''); });
    el.addEventListener('blur', () => {
      el.value = fmtMoney(el.value);
      if (el.name) { data[el.name] = el.value; save(); }
    });
  });

  // Лічильники символів
  $$('[data-count]').forEach((el) => {
    const out = $('[data-count-for="' + el.id + '"]');
    const upd = () => { out.textContent = el.value.length; };
    el.addEventListener('input', upd); upd();
  });

  /* ---------- Фото / логотип ---------- */
  const photoInput = $('[data-photo-input]');
  const photoErr = $('[data-photo-error]');
  const photoRemove = $('[data-photo-remove]');

  function renderPhoto() {
    const nameSrc = isEmp ? (data.company || acc.company) : (data.fullName || acc.name);
    const initials = (nameSrc || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
    $$('[data-photo-view]').forEach((box) => {
      box.style.backgroundImage = data.photo ? 'url(' + data.photo + ')' : '';
      box.classList.toggle('has-photo', !!data.photo);
      $('[data-initials]', box).textContent = data.photo ? '' : initials;
    });
    $('[data-photo-label]').textContent = data.photo ? (isEmp ? 'Змінити логотип' : 'Змінити фото') : (isEmp ? 'Додати логотип' : 'Додати фото');
    photoRemove.hidden = !data.photo;
    $$('[data-me-name]').forEach((n) => { n.textContent = nameSrc || ''; });
  }

  // Зменшуємо до 512 px, щоб фото швидко вантажилось і влазило в сховище
  function shrink(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const max = 512, k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); // прозорий логотип — на білому
        ctx.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(img.src);
        resolve(c.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  photoInput.addEventListener('change', async () => {
    const f = photoInput.files[0];
    photoInput.value = '';
    if (!f) return;
    photoErr.hidden = true;
    if (!f.type.startsWith('image/')) { photoErr.textContent = 'Це не зображення. Оберіть фото у форматі JPG або PNG.'; photoErr.hidden = false; return; }
    if (f.size > 15 * 1024 * 1024) { photoErr.textContent = 'Файл завеликий — до 15 МБ.'; photoErr.hidden = false; return; }
    try {
      data.photo = await shrink(f);
      renderPhoto(); save(true);
    } catch (e) {
      photoErr.textContent = 'Не вдалося відкрити це зображення. Спробуйте інше.'; photoErr.hidden = false;
    }
  });
  photoRemove.addEventListener('click', () => { delete data.photo; renderPhoto(); save(true); });
  form.addEventListener('input', (e) => { if (e.target.name === 'fullName' || e.target.name === 'company') renderPhoto(); });

  /* ---------- Резюме (лише в кабінеті шукача) ---------- */
  const cvInput = $('[data-cv-input]');
  if (cvInput) {
    const drop = $('[data-drop]'), card = $('[data-cv-file]'), err = $('[data-cv-error]');
    const okExt = /\.(pdf|docx?)$/i;

    function renderCv() {
      card.hidden = !data.cv; drop.hidden = !!data.cv;
      if (!data.cv) return;
      $('[data-cv-name]').textContent = data.cv.name;
      $('[data-cv-meta]').textContent = MR.t('{size} · додано {date}', { size: MR.formatSize(data.cv.size), date: new Date(data.cv.added).toLocaleDateString(MR.locale()) });
    }
    function take(f) {
      err.hidden = true;
      if (!f) return;
      if (!okExt.test(f.name)) { err.textContent = 'Підходять лише PDF або Word (.doc, .docx).'; err.hidden = false; return; }
      if (f.size > 5 * 1024 * 1024) { err.textContent = 'Файл більший за 5 МБ. Збережіть його як PDF — він стане меншим.'; err.hidden = false; return; }
      data.cv = { name: f.name, size: f.size, added: new Date().toISOString() };
      renderCv(); save(true);
    }
    cvInput.addEventListener('change', () => { take(cvInput.files[0]); cvInput.value = ''; });
    ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('is-over'); }));
    drop.addEventListener('drop', (e) => take(e.dataTransfer.files[0]));
    $('[data-cv-remove]').addEventListener('click', () => {
      if (!confirm(MR.t('Видалити резюме «{name}»?', { name: data.cv.name }))) return;
      delete data.cv; renderCv(); save(true);
    });
    renderCv();
  }

  /* ---------- Списки: рекомендації / вакансії ---------- */
  const listBox = $('[data-list]');
  const listKey = listBox.dataset.list;                 // 'refs' | 'vacancies'
  const max = Number(listBox.dataset.max);
  const addForm = $('[data-add-form]', listBox), openBtn = $('[data-add-open]', listBox);
  const fields = $$('[data-f]', addForm);

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const btn = (text, cls, fn) => { const b = el('button', 'btn btn--ghost ' + (cls || ''), text); b.type = 'button'; b.addEventListener('click', fn); return b; };

  const renderers = {
    refs(r, i) {
      const li = el('li', 'item card-inset');
      const body = el('div', 'item__body');
      body.append(el('strong', 'item__title', r.name));
      if (r.role) body.append(el('span', 'item__meta', r.role));
      body.append(el('p', 'item__quote', '«' + r.text + '»'));
      if (r.contact) body.append(el('span', 'item__meta', r.contact));
      li.append(body, el('div', 'item__actions'));
      li.lastChild.append(btn('Видалити', 'btn--danger', () => remove(i, MR.t('Видалити рекомендацію від {name}?', { name: r.name }))));
      return li;
    },
    vacancies(v, i) {
      const li = el('li', 'item card-inset' + (v.closed ? ' is-closed' : ''));
      const body = el('div', 'item__body');
      const top = el('div', 'item__top');
      top.append(el('strong', 'item__title', v.title), el('span', 'badge' + (v.closed ? ' badge--off' : ''), v.closed ? 'Закрита' : 'Активна'));
      body.append(top);
      body.append(el('span', 'item__salary', v.to ? MR.t('{a} – {b} грн', { a: v.from, b: v.to }) : MR.t('від {n} грн', { n: v.from })));
      body.append(el('span', 'item__meta', [v.city, v.schedule && MR.t(v.schedule)].filter(Boolean).join(' · ')));
      if (v.text) body.append(el('p', 'item__text', v.text));
      li.append(body, el('div', 'item__actions'));
      li.lastChild.append(
        btn(v.closed ? 'Відкрити знову' : 'Закрити набір', '', () => { v.closed = !v.closed; renderList(); save(true); }),
        btn('Видалити', 'btn--danger', () => remove(i, MR.t('Видалити вакансію «{name}»?', { name: v.title })))
      );
      return li;
    }
  };
  const valid = {
    refs: (o) => o.name && o.text,
    vacancies: (o) => o.title && o.from
  };

  function remove(i, question) {
    if (!confirm(question)) return;
    data[listKey].splice(i, 1); renderList(); save(true);
  }
  function renderList() {
    const ul = $('[data-items]', listBox);
    const arr = data[listKey];
    ul.replaceChildren(...arr.map(renderers[listKey]));
    // нові вакансії — зверху
    $('[data-empty]', listBox).hidden = arr.length > 0 || !addForm.hidden;
    openBtn.hidden = !addForm.hidden || arr.length >= max;
  }
  function toggleAdd(open) {
    addForm.hidden = !open;
    $('[data-add-error]', addForm).hidden = true;
    if (!open) fields.forEach((f) => { if (f.tagName === 'SELECT') f.selectedIndex = 0; else f.value = ''; f.dispatchEvent(new Event('input')); });
    renderList();
    (open ? fields[0] : openBtn).focus();
  }
  openBtn.addEventListener('click', () => toggleAdd(true));
  $('[data-add-cancel]', addForm).addEventListener('click', () => toggleAdd(false));
  $('[data-add-save]', addForm).addEventListener('click', () => {
    const o = {};
    fields.forEach((f) => {
      o[f.dataset.f] = f.dataset.money !== undefined ? fmtMoney(f.value)
        : f.hasAttribute('data-professions') ? canon(f.value) : f.value.trim();
    });
    if (!valid[listKey](o)) { $('[data-add-error]', addForm).hidden = false; return; }
    o.added = new Date().toISOString();
    if (listKey === 'vacancies') data[listKey].unshift(o); else data[listKey].push(o);
    toggleAdd(false); save(true);
  });

  /* ---------- Готовність анкети ---------- */
  const checks = isEmp ? [
    [() => data.photo, 'Додайте логотип — так компанію впізнають.', 's-company'],
    [() => data.company, 'Вкажіть назву компанії.', 's-company'],
    [() => data.industry, 'Оберіть сферу роботи компанії.', 's-company'],
    [() => data.city, 'Вкажіть місто.', 's-company'],
    [() => data.about && data.about.length >= 40, 'Розкажіть кількома реченнями про компанію.', 's-company'],
    [() => data.contact, 'Вкажіть контактну особу.', 's-contacts'],
    [() => data.phone, 'Додайте телефон для кандидатів.', 's-contacts'],
    [() => data.vacancies.some((v) => !v.closed), 'Додайте першу вакансію.', 's-vacancies']
  ] : [
    [() => data.photo, 'Додайте фото — з ним відповідають частіше.', 's-contacts'],
    [() => data.fullName, "Вкажіть ім'я та прізвище.", 's-contacts'],
    [() => data.phone, 'Додайте телефон, щоб роботодавець міг подзвонити.', 's-contacts'],
    [() => data.city, 'Вкажіть місто.', 's-contacts'],
    [() => data.position, 'Напишіть, ким хочете працювати.', 's-work'],
    [() => data.salary, 'Вкажіть бажану зарплату.', 's-work'],
    [() => data.schedule && data.schedule.length, 'Оберіть зручний графік.', 's-work'],
    [() => data.about && data.about.length >= 40, 'Напишіть кілька речень про себе.', 's-work'],
    [() => data.cv, 'Прикріпіть резюме, якщо воно у вас є.', 's-cv'],
    [() => data.refs.length, 'Додайте хоча б одну рекомендацію.', 's-refs']
  ];
  function refresh() {
    const done = checks.filter((c) => c[0]()).length;
    const pct = Math.round(done / checks.length * 100);
    $('[data-progress-num]').textContent = pct;
    const bar = $('[data-progress-bar]');
    bar.setAttribute('aria-valuenow', pct);
    bar.firstElementChild.style.width = pct + '%';
    bar.classList.toggle('is-full', pct === 100);
    const next = checks.find((c) => !c[0]());
    const hint = $('[data-progress-hint]');
    hint.replaceChildren();
    if (next) {
      hint.append(MR.t('Далі:') + ' ' + MR.t(next[1]) + ' ');
      const a = el('a', null, MR.t('Перейти')); a.href = '#' + next[2]; hint.append(a);
    } else {
      hint.textContent = isEmp ? 'Усе заповнено. Кандидати бачать повну картину.' : 'Усе заповнено. Ви готові відгукуватися в один дотик.';
    }
  }

  /* ---------- Меню розділів: підсвітка поточного ---------- */
  const navLinks = $$('.cab__nav a');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  navLinks.forEach((a) => { const s = $(a.getAttribute('href')); if (s) io.observe(s); });

  $$('[data-logout]').forEach((b) => b.addEventListener('click', () => MR.account.logout()));

  renderPhoto();
  renderList();
  refresh();
  MR.store.set(KEY, data);
})();

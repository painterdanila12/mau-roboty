// Маю роботу — «Профілі в мережі» в кабінеті: LinkedIn, GitHub, Instagram, показ пошти. Усе за бажанням.
// Додає блок у кінець секції #s-contacts. Поля БЕЗ атрибута name — cabinet.js їх не зберігає;
// зберігаємо самі в 'mr-social-<seeker|employer>' у вигляді «чистих» адрес: in/імʼя, company/назва, логін.
// ПРОТОТИП: пізніше — кнопки «Підтвердити через LinkedIn / GitHub» (OAuth) і позначка ✓ біля посилання.
(function () {
  const sec = document.getElementById('s-contacts');
  if (!sec) return;
  const type = document.body.dataset.cabinet === 'employer' ? 'employer' : 'seeker';
  const KEY = 'mr-social-' + type;
  const data = MR.store.get(KEY, {}) || {};

  // Приймаємо і повне посилання, і просто логін / @логін. Повертаємо нормалізоване значення або null.
  const RULES = {
    linkedin: (v) => {
      const m = v.match(/^(?:https?:\/\/)?(?:[\w-]+\.)?linkedin\.com\/(in|company)\/([\w\-%.]+)\/?(?:[?#].*)?$/i);
      return m ? m[1].toLowerCase() + '/' + m[2] : null;
    },
    github: (v) => {
      const m = v.match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9-]{1,39})\/?(?:[?#].*)?$/i) || v.match(/^@?([A-Za-z0-9-]{1,39})$/);
      return m ? m[1] : null;
    },
    instagram: (v) => {
      const m = v.match(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\/([\w.]{1,30})\/?(?:[?#].*)?$/i) || v.match(/^@?([\w.]{1,30})$/);
      return m ? m[1] : null;
    }
  };
  const emp = type === 'employer';
  const FIELDS = [
    ['linkedin', 'LinkedIn', emp ? 'linkedin.com/company/назва' : 'linkedin.com/in/ваше-імʼя',
      emp ? 'Сторінка компанії — кандидати довіряють більше.' : 'Роботодавці часто дивляться LinkedIn першим.',
      'Вставте посилання на профіль LinkedIn: linkedin.com/in/… або linkedin.com/company/…'],
    ['github', 'GitHub', emp ? 'github.com/організація' : 'github.com/логін',
      emp ? 'Для IT-компаній: відкритий код показує, з чим працюватиме людина.' : 'Для IT: ваш код скаже більше за резюме.',
      'Вставте посилання github.com/логін або просто логін.'],
    ['instagram', 'Instagram', '@логін',
      emp ? 'Покажіть атмосферу: команду, офіс, заклад.' : 'Зручно для творчих професій: кухар, майстер, дизайнер.',
      'Вставте @логін або посилання instagram.com/логін.']
  ];

  const box = document.createElement('div');
  box.className = 'social-block';
  box.style.marginTop = 'var(--s5)'; // стилі кабінету не чіпаємо — два відступи прямо тут
  box.innerHTML =
    '<h3 class="social-block__title" style="font-size:1.25rem;font-weight:700;margin-bottom:var(--s3)">Профілі в мережі</h3>' +
    '<div class="form-grid form-grid--2">' +
    FIELDS.map(([k, label, ph, hint, err]) =>
      '<div class="field">' +
        '<label for="soc-' + k + '">' + label + ' <small>(за бажанням)</small></label>' +
        '<input id="soc-' + k + '" data-social="' + k + '" type="text" inputmode="url" autocomplete="off" spellcheck="false" placeholder="' + ph + '">' +
        '<p class="field__hint">' + hint + '</p>' +
        '<p class="field__error" hidden>' + err + '</p>' +
      '</div>').join('') +
    '<div class="field">' +
      '<label class="chip"><input id="soc-showEmail" type="checkbox"><span>Показувати пошту в ' + (emp ? 'вакансіях' : 'анкеті') + '</span></label>' +
      '<p class="field__hint">Інакше пишуть лише через сайт. Пошта — з поля вище.</p>' +
    '</div>' +
    '</div>';
  sec.appendChild(box);

  const save = () => MR.store.set(KEY, data);
  box.querySelectorAll('[data-social]').forEach((input) => {
    const k = input.dataset.social;
    const field = input.closest('.field');
    const err = field.querySelector('.field__error');
    if (data[k]) input.value = k === 'linkedin' ? 'linkedin.com/' + data[k] : k === 'github' ? 'github.com/' + data[k] : '@' + data[k];
    const check = (final) => {
      const v = input.value.trim();
      const norm = v ? RULES[k](v) : '';
      const bad = norm === null;
      if (bad && !final && !field.classList.contains('has-error')) return; // поки людина друкує — не сваримося
      field.classList.toggle('has-error', bad);
      input.setAttribute('aria-invalid', String(bad));
      err.hidden = !bad;
      if (bad) return;
      if (norm) data[k] = norm; else delete data[k];
      save();
      if (final && norm) input.value = k === 'linkedin' ? 'linkedin.com/' + norm : k === 'github' ? 'github.com/' + norm : '@' + norm;
    };
    input.addEventListener('input', () => check(false));
    input.addEventListener('blur', () => check(true));
  });
  const show = box.querySelector('#soc-showEmail');
  show.checked = !!data.showEmail;
  show.addEventListener('change', () => { data.showEmail = show.checked; save(); });
})();

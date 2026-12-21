// Маю роботу — спільне для всіх сторінок: сховище, «Більший текст», стан входу в шапці.
// ПРОТОТИП: дані живуть у localStorage браузера. Коли з'явиться сервер — замінити MR.store/MR.account на запити до API.
window.MR = (function () {
  const store = {
    get(k, fallback) {
      try { const v = localStorage.getItem(k); return v === null ? fallback : JSON.parse(v); }
      catch (e) { return fallback; }
    },
    set(k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); return true; }
      catch (e) { return false; } // переповнене сховище (великі фото)
    },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  // mr-account — зареєстрований акаунт (без пароля!), mr-session — чи увійшли зараз
  const account = {
    get: () => store.get('mr-session', false) ? store.get('mr-account', null) : null,
    find: (email) => {
      const a = store.get('mr-account', null);
      return a && a.email.toLowerCase() === String(email).trim().toLowerCase() ? a : null;
    },
    set: (a) => store.set('mr-account', a),
    login() { store.set('mr-session', true); },
    logout() { store.set('mr-session', false); location.href = 'index.html'; },
    cabinetUrl: (a) => (a && a.type === 'employer') ? 'cabinet-employer.html' : 'cabinet-seeker.html'
  };

  /* Більший текст */
  const root = document.documentElement;
  function applySize(large) {
    root.classList.toggle('is-large', large);
    const b = document.getElementById('textSize');
    if (b) { b.setAttribute('aria-pressed', String(large)); b.title = large ? 'Звичайний текст' : 'Більший текст'; }
  }
  applySize(store.get('mr-large', false) === true);
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#textSize')) return;
    const large = !root.classList.contains('is-large');
    applySize(large);
    store.set('mr-large', large);
  });

  /* Шапка: «Увійти» → «Мій кабінет», якщо вже є акаунт */
  const loginLink = document.querySelector('[data-login-link]');
  const acc = account.get();
  if (loginLink && acc) {
    loginLink.textContent = 'Мій кабінет';
    loginLink.href = account.cabinetUrl(acc);
  }

  /* Дрібниці */
  // Переклад: js/i18n.js (якщо підключено), інакше — рядок як є
  function t(s, vars) {
    if (window.I18N) return I18N.t(s, vars);
    let out = s;
    if (vars) Object.keys(vars).forEach((k) => { out = out.split('{' + k + '}').join(vars[k]); });
    return out;
  }
  const locale = () => (window.I18N ? I18N.locale : 'uk-UA');

  function formatSize(bytes) {
    if (bytes < 1024 * 1024) return t('{n} КБ', { n: Math.max(1, Math.round(bytes / 1024)) });
    const mb = (bytes / 1024 / 1024).toFixed(1);
    return t('{n} МБ', { n: locale() === 'en-GB' ? mb : mb.replace('.', ',') });
  }

  return { store, account, formatSize, t, locale };
})();

// Поточний рік у підвалі: © <span data-year>2026</span> — у HTML лишається запасна цифра на випадок, якщо JS не завантажиться.
// Рік винесено в окремий тег, щоб переклад (js/i18n.js шукає точний рядок) не залежав від року.
document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

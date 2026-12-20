// Маю роботу — реєстрація (вибір типу акаунта) і вхід.
// ПРОТОТИП: пароль нікуди не зберігається і не перевіряється. Справжня перевірка — на сервері.
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

  // Показати / сховати пароль
  document.querySelectorAll('[data-reveal]').forEach((b) => {
    b.addEventListener('click', () => {
      const i = document.getElementById(b.dataset.reveal);
      const show = i.type === 'password';
      i.type = show ? 'text' : 'password';
      b.textContent = show ? 'Сховати' : 'Показати';
      b.setAttribute('aria-label', show ? 'Сховати пароль' : 'Показати пароль');
    });
  });

  // Помилка під полем: показується після виходу з поля або спроби відправити
  function check(input, ok) {
    const field = input.closest('.field');
    const err = field.querySelector('.field__error');
    field.classList.toggle('has-error', !ok);
    input.setAttribute('aria-invalid', String(!ok));
    if (err) err.hidden = ok;
    return ok;
  }
  function liveCheck(input, rule) {
    input.addEventListener('blur', () => { if (input.value) check(input, rule(input.value)); });
    input.addEventListener('input', () => { if (input.closest('.has-error')) check(input, rule(input.value)); });
  }

  /* ---------- Реєстрація ---------- */
  const reg = $('#regForm');
  if (reg) {
    const step1 = $('#step1'), step2 = $('#step2'), label = $('#stepLabel');
    const rules = {
      company: (v) => v.trim().length > 1,
      name: (v) => v.trim().length > 1,
      email: emailOk,
      password: (v) => v.length >= 8
    };
    Object.keys(rules).forEach((k) => liveCheck(reg.elements[k], rules[k]));

    // Тип можна передати з головної: register.html?type=employer
    const pre = new URLSearchParams(location.search).get('type');
    if (pre === 'seeker' || pre === 'employer') reg.elements.type.value = pre;

    function show(n) {
      step1.hidden = n !== 1; step2.hidden = n !== 2;
      label.textContent = MR.t('Крок {n} з 2', { n });
      const first = (n === 1 ? step1 : step2).querySelector('input:not([type=hidden]):not([hidden])');
      const target = n === 2 ? ($('#companyField').hidden ? $('#name') : $('#company')) : first;
      if (target) target.focus();
    }

    $('#toStep2').addEventListener('click', () => {
      const type = reg.elements.type.value;
      $('#typeError').hidden = !!type;
      if (!type) return;
      const emp = type === 'employer';
      $('#companyField').hidden = !emp;
      $('#step2Title').textContent = emp ? 'Про компанію' : 'Кілька слів про вас';
      $('#nameLabel').textContent = emp ? "Ваше ім'я (контактна особа)" : "Ім'я та прізвище";
      show(2);
    });
    reg.querySelectorAll('input[name=type]').forEach((r) => r.addEventListener('change', () => { $('#typeError').hidden = true; }));
    $('#back').addEventListener('click', () => show(1));

    reg.addEventListener('submit', (e) => {
      e.preventDefault();
      const type = reg.elements.type.value;
      const keys = type === 'employer' ? ['company', 'name', 'email', 'password'] : ['name', 'email', 'password'];
      const bad = keys.filter((k) => !check(reg.elements[k], rules[k](reg.elements[k].value)));
      if (bad.length) { reg.elements[bad[0]].focus(); return; }

      const acc = {
        type,
        name: reg.elements.name.value.trim(),
        email: reg.elements.email.value.trim(),
        company: type === 'employer' ? reg.elements.company.value.trim() : '',
        created: new Date().toISOString()
      };
      MR.account.set(acc);
      MR.account.login();
      location.href = MR.account.cabinetUrl(acc) + '?new=1';
    });
  }

  /* ---------- Вхід ---------- */
  const login = $('#loginForm');
  if (login) {
    liveCheck(login.elements.email, emailOk);
    login.addEventListener('submit', (e) => {
      e.preventDefault();
      const okE = check(login.elements.email, emailOk(login.elements.email.value));
      const okP = check(login.elements.password, login.elements.password.value.length > 0);
      if (!okE || !okP) return;
      const acc = MR.account.find(login.elements.email.value);
      const err = $('#loginError');
      if (!acc) {
        err.innerHTML = 'Кабінет з такою поштою не знайдено. <a href="register.html">Створити новий?</a>';
        err.hidden = false;
        return;
      }
      MR.account.login();
      location.href = MR.account.cabinetUrl(acc);
    });
  }
})();

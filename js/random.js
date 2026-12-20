// Маю роботу — рандомайзер вакансій («Випадкові вакансії» на головній).
//
// ЧЕСНІСТЬ (це обіцянка людям, не змінювати без запису в MAU-ROBOTY.md):
//  1. Підходить кожна відкрита вакансія, де верхня межа оплати ≥ зарплати, яку вказала людина.
//  2. З усіх, що підходять, обираємо SHOW штук рівноймовірно: частковий тасувальник Фішера–Єйтса.
//  3. Випадкові числа — crypto.getRandomValues з відкиданням «хвоста» (rejection sampling),
//     тож немає перекосу від залишку ділення, як у Math.random() * n.
//  4. Жодних ваг: ні платного підняття, ні «пріоритетних» компаній, ні історії людини.
(function () {
  const SHOW = 6;
  const btnOpen = document.getElementById('randomOpen');
  const panel = document.getElementById('random');
  if (!btnOpen || !panel) return;

  const form = document.getElementById('randomForm');
  const salaryInput = document.getElementById('rSalary');
  const list = document.getElementById('randomList');
  const info = document.getElementById('randomInfo');
  const again = document.getElementById('randomAgain');

  /* Рівноймовірне ціле в [0, n) без перекосу */
  function randomInt(n) {
    const MAX = 0x100000000;                 // 2^32
    const limit = MAX - (MAX % n);           // усе, що вище, відкидаємо
    const buf = new Uint32Array(1);
    let x;
    do { crypto.getRandomValues(buf); x = buf[0]; } while (x >= limit);
    return x % n;
  }

  /* k випадкових різних елементів, кожна k-вибірка рівноймовірна */
  function pick(arr, k) {
    const a = arr.slice();
    const n = Math.min(k, a.length);
    for (let i = 0; i < n; i++) {
      const j = i + randomInt(a.length - i);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a.slice(0, n);
  }

  /* Усі вакансії: демо + відкриті з кабінету роботодавця в цьому браузері (прототип) */
  function allVacancies() {
    const demo = window.MR_DEMO_VACANCIES || [];
    const emp = MR.store.get('mr-profile-employer', null);
    const own = emp && Array.isArray(emp.vacancies)
      ? emp.vacancies.filter((v) => !v.closed && v.title && v.from)
          .map((v) => ({ ...v, company: emp.company || '', from: Number(v.from), to: Number(v.to) || 0 }))
      : [];
    return own.concat(demo);
  }

  const money = (n) => Number(n).toLocaleString('uk-UA');
  const salaryText = (v) => (v.to ? money(v.from) + ' – ' + money(v.to) : 'від ' + money(v.from)) + ' грн';

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function roll() {
    const want = parseInt(salaryInput.value.replace(/\D/g, ''), 10) || 0;
    MR.store.set('mr-random-salary', want || null);
    const fits = allVacancies().filter((v) => Math.max(v.from, v.to || 0) >= want);
    const shown = pick(fits, SHOW);

    list.replaceChildren(...shown.map((v) => {
      const li = el('li', 'rcard card');
      li.append(
        el('strong', 'rcard__title', v.title),
        el('span', 'rcard__salary', salaryText(v)),
        el('span', 'rcard__meta', [v.company, v.city, v.schedule].filter(Boolean).join(' · '))
      );
      return li;
    }));

    if (!fits.length) {
      info.textContent = 'Поки немає вакансій від ' + money(want) + ' грн. Спробуйте трохи меншу суму.';
    } else {
      info.textContent = (want ? 'Підходять ' : 'Усього ') + fits.length + ' ' + plural(fits.length) +
        (want ? ' від ' + money(want) + ' грн' : '') +
        '. Показуємо ' + shown.length + ' навмання — кожна мала однаковий шанс.';
    }
    again.hidden = fits.length <= SHOW;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      list.classList.remove('is-rolling'); void list.offsetWidth; list.classList.add('is-rolling');
    }
  }

  function plural(n) {
    const d = n % 10, h = n % 100;
    if (d === 1 && h !== 11) return 'вакансія';
    if (d >= 2 && d <= 4 && (h < 12 || h > 14)) return 'вакансії';
    return 'вакансій';
  }

  btnOpen.addEventListener('click', () => {
    const open = panel.hidden;
    panel.hidden = !open;
    btnOpen.setAttribute('aria-expanded', String(open));
    if (open) {
      const saved = MR.store.get('mr-random-salary', null);
      if (saved && !salaryInput.value) salaryInput.value = saved;
      roll();
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => salaryInput.focus({ preventScroll: true }), 300);
    }
  });
  form.addEventListener('submit', (e) => { e.preventDefault(); roll(); });
  again.addEventListener('click', roll);

  // Шукач — бачить кнопку; роботодавцю вакансії навмання ні до чого
  window.MR_onRole = (r) => {
    btnOpen.hidden = r !== 'seeker';
    if (r !== 'seeker') { panel.hidden = true; btnOpen.setAttribute('aria-expanded', 'false'); }
  };
})();

// Маю роботу — головна сторінка: перемикач ролі, пошук. Розмір тексту — у common.js.
(function () {
  const store = {
    get: (k) => MR.store.get(k, null),
    set: (k, v) => MR.store.set(k, v)
  };

  /* --- Перемикач ролі: Шукаю роботу / Шукаю працівника --- */
  const seg = document.querySelector('.segmented');
  const tabs = seg.querySelectorAll('.segmented__item');
  const q = document.getElementById('q');
  const hero = document.querySelector('.hero');
  let role = store.get('mr-role') === 'employer' ? 'employer' : 'seeker';

  function render(r, animate) {
    role = r;
    seg.dataset.active = r;
    if (hero) hero.classList.toggle('is-employer', r === 'employer');
    tabs.forEach((t) => {
      const on = t.dataset.role === r;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    const swap = () => {
      document.querySelectorAll('[data-text-seeker]').forEach((el) => {
        el.innerHTML = el.dataset['text' + (r === 'seeker' ? 'Seeker' : 'Employer')];
      });
      q.placeholder = q.dataset[r === 'seeker' ? 'phSeeker' : 'phEmployer'];
      document.body.classList.remove('is-swapping');
    };
    if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.body.classList.add('is-swapping');
      setTimeout(swap, 160);
    } else {
      swap();
    }
    store.set('mr-role', r);
    if (window.MR_onRole) window.MR_onRole(r);
  }
  render(role, false);

  // Пальчик-підказка: зникає через 5 с або після першого натискання на перемикач
  const hint = seg.querySelector('.seg-hint');
  function hideHint() {
    if (!hint || hint.classList.contains('is-gone')) return;
    hint.classList.add('is-gone');
    setTimeout(() => hint.remove(), 400);
  }
  setTimeout(hideHint, 5000);
  seg.addEventListener('click', hideHint);
  seg.addEventListener('keydown', hideHint);

  tabs.forEach((t) => t.addEventListener('click', () => render(t.dataset.role, true)));
  // Стрілки ←/→ між вкладками, як у системних перемикачах
  seg.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const next = role === 'seeker' ? 'employer' : 'seeker';
    render(next, true);
    seg.querySelector('[data-role="' + next + '"]').focus();
  });

  document.getElementById('ctaSwitch').addEventListener('click', () => {
    render(role === 'seeker' ? 'employer' : 'seeker', true);
    document.getElementById('search').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => q.focus({ preventScroll: true }), 400);
  });

  /* --- «Як усе влаштовано всередині»: одна картка за раз, перемикач під заголовком.
         Спершу показує картку поточної ролі, але сам роль сайту не змінює --- */
  (function () {
    const dseg = document.getElementById('duoSeg');
    if (!dseg) return;
    const dtabs = dseg.querySelectorAll('.segmented__item');
    let cur = 'seeker';
    function show(k) {
      cur = k;
      dseg.dataset.active = k;
      dtabs.forEach((t) => {
        const on = t.dataset.duo === k;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      document.querySelectorAll('[data-duo-photo]').forEach((f) => { f.hidden = f.dataset.duoPhoto !== k; });
    }
    show(role);
    dtabs.forEach((t) => t.addEventListener('click', () => show(t.dataset.duo)));
    dseg.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const next = cur === 'seeker' ? 'employer' : 'seeker';
      show(next);
      dseg.querySelector('[data-duo="' + next + '"]').focus();
    });
  })();

  /* --- Пошук (сторінки результатів поки немає) --- */
  const toast = document.getElementById('toast');
  /* --- Пошук лишається вгорі: доїхав до шапки — прикріплюється під нею --- */
  (function () {
    const slot = document.getElementById('searchSlot');
    const form = document.getElementById('searchForm');
    const header = document.querySelector('.header');
    if (!slot || !form) return;
    let docked = false;
    function place() {
      const r = slot.getBoundingClientRect();
      form.style.left = r.left + 'px';
      form.style.width = r.width + 'px';
    }
    function check() {
      const top = header ? header.getBoundingClientRect().bottom : 0;
      document.documentElement.style.setProperty('--dock-top', top + 'px');
      const should = slot.getBoundingClientRect().top < top + 8;
      if (should === docked) { if (docked) place(); return; }
      docked = should;
      if (docked) {
        slot.style.height = slot.offsetHeight + 'px';   // місце не схлопується — сторінка не стрибає
        form.classList.add('is-docked');
        place();
      } else {
        form.classList.remove('is-docked');
        form.style.left = form.style.width = slot.style.height = '';
      }
    }
    let ticking = false;
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; check(); }); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', () => { if (docked) { form.classList.remove('is-docked'); slot.style.height = ''; docked = false; } check(); });
    check();
  })();

  document.getElementById('searchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!q.value.trim()) {
      toast.textContent = role === 'seeker'
        ? 'Напишіть, ким хочете працювати — наприклад, «водій».'
        : 'Напишіть, кого шукаєте — наприклад, «продавець».';
      q.focus();
      return;
    }
    toast.textContent = 'Сторінка результатів — наступний крок проєкту.';
  });

  /* --- Банер «Залишайся з нами»: віяло розкривається, коли доходить до екрана --- */
  // Пальчик на кнопці банера: стоїть, доки кнопку не натиснуть; при кожному заході з'являється знову
  const promoHint = document.getElementById('promoHint');
  const promoBtn = document.getElementById('promoBtn');
  if (promoHint && promoBtn) promoBtn.addEventListener('click', () => promoHint.remove());

  const promo = document.querySelector('.promo');
  if (promo && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    promo.classList.add('promo--wait');
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        promo.classList.add('is-in');
        io.disconnect();
      }
    }, { threshold: 0.35 });
    io.observe(promo);
  }
})();

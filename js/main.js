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
  let role = store.get('mr-role') === 'employer' ? 'employer' : 'seeker';

  function render(r, animate) {
    role = r;
    seg.dataset.active = r;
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

  /* --- Пошук (сторінки результатів поки немає) --- */
  const toast = document.getElementById('toast');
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
})();

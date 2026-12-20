// Маю роботу — підстановка пошуку з адреси: ?q=Кухар&city=Львів&f=remote
// Так працюють SEO-посилання внизу головної («Робота у Львові», «Водій»…) і SearchAction у JSON-LD.
(function () {
  const form = document.getElementById('searchForm');
  if (!form) return;

  function fill(scroll) {
    const p = new URLSearchParams(location.search);
    if (![...p.keys()].length) return;
    ['q', 'city'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = (p.get(id) || '').slice(0, 80);
    });
    const f = p.getAll('f');
    form.querySelectorAll('input[name="f"]').forEach((b) => { b.checked = f.includes(b.value); });
    if (scroll) {
      document.getElementById('search').scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      });
    }
  }
  fill(false);

  // Посилання на цій самій сторінці: оновити поля без перезавантаження
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="?"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    history.pushState(null, '', a.getAttribute('href'));
    fill(true);
  });
  addEventListener('popstate', () => fill(false));
})();

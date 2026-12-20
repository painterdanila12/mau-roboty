// Маю роботу — тема (світла / темна).
// Підключати в <head> ДО style.css: так тема ставиться до першого кадру, без «спалаху».
// За замовчуванням — як у системі. Кнопка #themeToggle у шапці запам'ятовує вибір.
(function () {
  const root = document.documentElement;
  const KEY = 'mr-theme';
  const mq = matchMedia('(prefers-color-scheme: dark)');

  function saved() {
    try { const v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : null; }
    catch (e) { return null; }
  }
  const current = () => saved() || (mq.matches ? 'dark' : 'light');

  function apply(theme) {
    const s = saved();
    if (s) root.dataset.theme = s; else delete root.dataset.theme;
    const b = document.getElementById('themeToggle');
    if (b) {
      const dark = theme === 'dark';
      b.setAttribute('aria-pressed', String(dark));
      b.title = dark ? 'Світла тема' : 'Темна тема';
    }
  }
  apply(current());

  document.addEventListener('DOMContentLoaded', () => apply(current()));
  mq.addEventListener('change', () => apply(current()));

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#themeToggle')) return;
    const next = current() === 'dark' ? 'light' : 'dark';
    // Якщо новий вибір збігається з системою — не запам'ятовуємо, далі знову «як у системі»
    try {
      if (next === (mq.matches ? 'dark' : 'light')) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, next);
    } catch (err) {}
    root.classList.add('is-theming');
    apply(next);
    setTimeout(() => root.classList.remove('is-theming'), 400);
  });
})();

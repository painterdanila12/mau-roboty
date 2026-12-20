// Маю роботу — слово, що змінюється в заголовку головної («Робота для вас. / поруч. / до душі.»).
// Слова — в атрибуті data-rot елемента .rot, через «|». main.js підміняє заголовок при зміні ролі,
// тому елемент шукаємо заново на кожному кроці. При «зменшити рух» і у фоновій вкладці — стоїть.
(function () {
  const STEP = 2800;     // мс між словами
  const OUT = 260;       // мс на зникнення старого слова
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const tr = (w) => (window.I18N ? I18N.t(w) : w);

  let i = 0;
  let paused = false;
  const title = document.querySelector('.hero__title');
  if (!title) return;
  // Пауза, коли людина навела мишу чи читає заголовок — щоб не «тікав» з-під очей
  title.addEventListener('pointerenter', () => { paused = true; });
  title.addEventListener('pointerleave', () => { paused = false; });

  setInterval(() => {
    if (paused || document.hidden) return;
    const el = title.querySelector('.rot');
    if (!el || !el.dataset.rot) return;
    const words = el.dataset.rot.split('|');
    // Після зміни ролі починаємо з першого слова нового набору
    const cur = words.findIndex((w) => tr(w) === el.textContent.trim());
    i = ((cur < 0 ? 0 : cur) + 1) % words.length;

    el.classList.add('is-out');
    setTimeout(() => {
      el.textContent = tr(words[i]);
      el.classList.remove('is-out');
      el.classList.add('is-in');
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('is-in')));
    }, OUT);
  }, STEP);
})();

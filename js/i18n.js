// Маю роботу — мови інтерфейсу: українська (основна), русский, English.
// Як працює: сторінки пишуться українською; цей скрипт перекладає текст і атрибути за словником,
// а також усе, що з'являється пізніше (MutationObserver). Ключ словника — точний український рядок.
// Підключати в <head> ПЕРЕД іншими скриптами. Свої рядки інші файли додають так:
//   I18N.add({ 'Український рядок': ['Русская строка', 'English string'] });
// Рядки зі змінними: I18N.t('Крок {n} з 2', { n: 1 }).
(function () {
  const LANGS = ['uk', 'ru', 'en'];
  const NAMES = { uk: 'Українська', ru: 'Русский', en: 'English' };
  const SHORT = { uk: 'UA', ru: 'RU', en: 'EN' };
  const LOCALE = { uk: 'uk-UA', ru: 'ru-RU', en: 'en-GB' };

  function detect() {
    const q = new URLSearchParams(location.search).get('lang');
    if (LANGS.includes(q)) { try { localStorage.setItem('mr-lang', q); } catch (e) {} return q; }
    let saved = null;
    try { saved = localStorage.getItem('mr-lang'); } catch (e) {}
    if (LANGS.includes(saved)) return saved;
    for (const l of (navigator.languages || [navigator.language || ''])) {
      const c = String(l).slice(0, 2).toLowerCase();
      if (c === 'uk') return 'uk';
      if (c === 'ru' || c === 'be') return 'ru';
      if (c === 'en') return 'en';
    }
    return 'uk';
  }
  const lang = detect();
  const idx = lang === 'ru' ? 0 : 1;
  document.documentElement.lang = lang;

  // Щоб не блимав український текст перед перекладом
  if (lang !== 'uk') {
    const st = document.createElement('style');
    st.textContent = 'html.i18n-wait body{opacity:0}';
    document.head.appendChild(st);
    document.documentElement.classList.add('i18n-wait');
    setTimeout(() => document.documentElement.classList.remove('i18n-wait'), 1500); // запобіжник
  }

  const norm = (s) => String(s).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  const dict = {};
  function add(entries) {
    Object.keys(entries).forEach((k) => { dict[norm(k)] = entries[k]; });
    if (ready && lang !== 'uk') walk(document.body);
  }
  function lookup(s) {
    if (lang === 'uk') return null;
    const e = dict[norm(s)];
    return e && e[idx] != null ? e[idx] : null;
  }
  function t(s, vars) {
    let out = lookup(s) || s;
    if (vars) Object.keys(vars).forEach((k) => { out = out.split('{' + k + '}').join(vars[k]); });
    return out;
  }

  /* ---------- Переклад сторінки ---------- */
  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt', 'content',
    'data-text-seeker', 'data-text-employer', 'data-ph-seeker', 'data-ph-employer', 'data-rot'];
  const SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, CODE: 1 };
  let ready = false;

  function textNode(n) {
    const v = n.nodeValue;
    if (!v || !/[А-Яа-яІіЇїЄєҐґ]/.test(v)) return;
    const tr = lookup(v);
    if (tr == null || tr === v) return;
    const lead = v.match(/^\s*/)[0], trail = v.match(/\s*$/)[0];
    n.nodeValue = lead + tr + trail;
  }
  function element(el) {
    if (SKIP[el.tagName] || el.hasAttribute('data-no-i18n')) return false;
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (v == null || !/[А-Яа-яІіЇїЄєҐґ]/.test(v)) continue;
      if (a === 'content' && el.tagName !== 'META') continue;
      const tr = lookup(v);
      if (tr != null && tr !== v) el.setAttribute(a, tr);
    }
    // Варіанти в <datalist> (міста): переклад лише підказки, не того, що вже збережено
    if (el.tagName === 'OPTION' && el.parentNode && el.parentNode.tagName === 'DATALIST') {
      const tr = lookup(el.value); if (tr != null) el.value = tr;
    }
    return true;
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { textNode(root); return; }
    if (root.nodeType !== 1 || !element(root)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.nodeType === 1 && (SKIP[n.tagName] || n.hasAttribute('data-no-i18n'))) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    let n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) textNode(n); else element(n); }
  }

  function start() {
    ready = true;
    mountSwitcher();
    if (lang !== 'uk') {
      document.title = t(document.title);
      walk(document.body);
      new MutationObserver((muts) => {
        for (const m of muts) {
          if (m.type === 'characterData') textNode(m.target);
          else if (m.type === 'attributes') element(m.target);
          else m.addedNodes.forEach(walk);
        }
      }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    }
    document.documentElement.classList.remove('i18n-wait');
  }

  /* ---------- Перемикач мови в шапці ---------- */
  function setLang(l) {
    try { localStorage.setItem('mr-lang', l); } catch (e) {}
    const u = new URL(location.href); u.searchParams.delete('lang');
    location.replace(u.toString());
  }
  function mountSwitcher() {
    const bar = document.querySelector('.header__actions');
    if (!bar || bar.querySelector('.lang')) return;
    const box = document.createElement('div');
    box.className = 'lang';
    box.setAttribute('data-no-i18n', '');
    box.innerHTML =
      '<button class="btn btn--ghost lang__btn" type="button" aria-haspopup="true" aria-expanded="false" title="Мова · Язык · Language">' +
        '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9s1.3-6.3 3.8-9z"/></svg>' +
        '<span>' + SHORT[lang] + '</span><span class="visually-hidden"> — ' + NAMES[lang] + '. Мова · Язык · Language</span>' +
      '</button>' +
      '<div class="lang__menu card" role="menu" hidden>' +
        LANGS.map((l) => '<button type="button" role="menuitemradio" aria-checked="' + (l === lang) + '" lang="' + l + '" data-lang="' + l + '">' +
          '<span>' + NAMES[l] + '</span><small>' + SHORT[l] + '</small></button>').join('') +
      '</div>';
    bar.insertBefore(box, bar.querySelector('#themeToggle, #textSize') || bar.firstChild);

    const btn = box.querySelector('.lang__btn'), menu = box.querySelector('.lang__menu');
    const open = (on) => {
      menu.hidden = !on; btn.setAttribute('aria-expanded', String(on));
      if (on) (menu.querySelector('[aria-checked="true"]') || menu.firstChild).focus();
    };
    btn.addEventListener('click', () => open(menu.hidden));
    menu.addEventListener('click', (e) => {
      const b = e.target.closest('[data-lang]'); if (!b) return;
      if (b.dataset.lang === lang) open(false); else setLang(b.dataset.lang);
    });
    menu.addEventListener('keydown', (e) => {
      const items = Array.from(menu.querySelectorAll('[data-lang]'));
      const i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); items[(i + items.length - 1) % items.length].focus(); }
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { open(false); btn.focus(); } });
    document.addEventListener('click', (e) => { if (!box.contains(e.target)) open(false); });
  }

  // Стилі перемикача — лише змінні теми зі style.css
  const css = document.createElement('style');
  css.textContent =
    '.lang{position:relative}' +
    '.lang__btn{gap:6px;padding:0 12px;min-width:48px;font-weight:600}' +
    '.lang__btn svg{flex:none}' +
    '.lang__menu{position:absolute;right:0;top:calc(100% + 8px);z-index:50;min-width:200px;padding:6px;display:grid;gap:2px;box-shadow:var(--shadow-lg,var(--shadow))}' +
    '.lang__menu[hidden]{display:none}' +
    '.lang__menu button{display:flex;justify-content:space-between;align-items:center;gap:16px;min-height:48px;padding:0 14px;border:0;border-radius:12px;background:none;color:var(--text);font:inherit;font-size:1rem;text-align:left;cursor:pointer}' +
    '.lang__menu button:hover{background:var(--bg-tint)}' +
    '.lang__menu button[aria-checked="true"]{color:var(--accent);font-weight:600;background:var(--accent-soft)}' +
    '.lang__menu small{color:var(--text-2);font-size:.8125rem;font-weight:600}' +
    '@media (max-width:400px){.lang__btn svg{display:none}.lang__btn{padding:0 10px}}';
  document.head.appendChild(css);

  window.I18N = { lang, langs: LANGS, locale: LOCALE[lang], t, add, set: setLang };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

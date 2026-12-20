// Маю роботу — три картки-приклади поруч із заголовком на головній.
// Поки беремо з демо-набору (js/vacancies-demo.js); коли з'явиться API — брати свіжі вакансії звідти.
(function () {
  const list = document.getElementById('heroVacancies');
  const all = window.MR_DEMO_VACANCIES;
  if (!list || !Array.isArray(all) || !all.length) {
    const box = list && list.closest('.hero__preview');
    if (box) box.hidden = true;
    return;
  }

  // По одній із різних напрямків, щоб приклади були різноманітні
  const picks = [];
  const seen = new Set();
  for (const v of all.slice().sort(() => Math.random() - .5)) {
    if (seen.has(v.cat)) continue;
    seen.add(v.cat);
    picks.push(v);
    if (picks.length === 3) break;
  }

  const money = (n) => n.toLocaleString('uk-UA').replace(/\s/g, '\u00a0');
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  list.innerHTML = picks.map((v) => {
    const pay = v.to && v.to !== v.from ? money(v.from) + '–' + money(v.to) : 'від ' + money(v.from);
    return '<li class="vcard" data-cat="' + esc(v.cat || '') + '">' +
      '<h3>' + esc(v.title) + '</h3>' +
      '<span class="vcard__pay">' + pay + '&nbsp;₴</span>' +
      '<p class="vcard__meta">' + esc(v.company) + ' · ' + esc(v.city) + ' · ' + esc(v.schedule) + '</p>' +
    '</li>';
  }).join('');
})();

// Маю роботу — готовий список професій і посад для поля «Професія або посада» (підказки під час введення).
// Почали з пивного сектору; інші сектори додавати сюди ж тим самим форматом.
// Підключення: <script src="js/professions.js"></script> і атрибут data-professions на полі введення.
//   data-professions          — усі професії
//   data-professions="beer"   — лише одного сектору
// Можна перемикати сектор із коду: MR_PROF.attach(input, 'beer').
// Назви — так, як їх шукають люди. Те саме значення пишемо в назву вакансії, тож фільтр збігається точно.
window.MR_PROF = (function () {
  const SECTORS = [
    {
      id: 'beer', name: 'Пивний сектор',
      groups: [
        ['Продаж і обслуговування', [
          'Продавець пива', 'Продавець-консультант пивного магазину', 'Касир', 'Бармен', 'Бір-сомельє',
          'Офіціант', 'Адміністратор пивного бару', 'Керівник пивного магазину', 'Керівник мережі пивних магазинів', 'Мерчендайзер'
        ]],
        ['Збут і маркетинг', [
          'Менеджер з продажу пива', 'Менеджер з роботи з HoReCa', 'Торговий представник', 'Супервайзер торгових представників',
          'Менеджер із закупівель', 'Бренд-менеджер', 'Маркетолог', 'SMM-менеджер'
        ]],
        ['Виробництво', [
          'Пивовар', 'Помічник пивовара', 'Головний пивовар', 'Технолог пивоварного виробництва', 'Оператор варильного цеху',
          'Оператор лінії розливу', 'Лаборант-мікробіолог', 'Інженер-механік обладнання', 'Слюсар-ремонтник', 'Електрик',
          'Прибиральник виробництва'
        ]],
        ['Склад і доставка', [
          'Комірник', 'Вантажник', 'Оператор навантажувача', 'Водій-експедитор', 'Логіст'
        ]],
        ['Офіс', [
          'Бухгалтер', 'Головний бухгалтер', 'Економіст', 'HR-менеджер', 'Юрист з ліцензування', 'Офіс-менеджер', 'Директор'
        ]]
      ]
    }
  ];

  const list = (sector) => {
    const set = new Set();
    SECTORS.filter((s) => !sector || s.id === sector)
      .forEach((s) => s.groups.forEach(([, items]) => items.forEach((i) => set.add(i))));
    return [...set].sort((a, b) => a.localeCompare(b, 'uk'));
  };

  // Підказки на ru/en перекладає i18n.js, тож у поле потрапляє перекладена назва.
  // canonical() повертає її українською, як вона записана тут: зберігати й порівнювати варто саме її.
  function canonical(value) {
    const v = String(value || '').trim().toLowerCase();
    if (!v) return '';
    const hit = list('').find((p) => p.toLowerCase() === v || (window.MR && MR.t(p).toLowerCase() === v));
    return hit || String(value).trim();
  }

  let n = 0;
  function attach(input, sector) {
    let dl = input.list;
    if (!dl) {
      dl = document.createElement('datalist');
      dl.id = 'mr-prof-' + (++n);
      input.after(dl);
      input.setAttribute('list', dl.id);
    }
    dl.replaceChildren(...list(sector || '').map((v) => { const o = document.createElement('option'); o.value = v; return o; }));
  }

  document.querySelectorAll('input[data-professions]').forEach((i) => attach(i, i.dataset.professions));

  return { SECTORS, list, attach, canonical };
})();

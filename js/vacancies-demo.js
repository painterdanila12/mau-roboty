// Маю роботу — ДЕМО-вакансії для прототипу (сервера й бази ще немає).
// Вигадані, щоб було на чому показати пошук і рандомайзер. Коли з'явиться API — файл видалити.
// Поля як у кабінеті роботодавця: title, company, city, schedule, from, to (грн/міс), cat.
window.MR_DEMO_VACANCIES = [
  { title: 'Продавець-консультант', company: 'Магазин «Добрий кошик»', city: 'Київ', schedule: 'Змінний', from: 18000, to: 22000, cat: 'trade' },
  { title: 'Касир', company: 'Супермаркет «Щодня»', city: 'Львів', schedule: 'Змінний', from: 16000, to: 19000, cat: 'trade' },
  { title: 'Мерчендайзер', company: 'Дистриб’ютор «Полиця»', city: 'Дніпро', schedule: 'Неповний день', from: 12000, to: 15000, cat: 'trade' },
  { title: 'Адміністратор магазину', company: 'Мережа «Взуттєвий двір»', city: 'Одеса', schedule: 'Повний день', from: 24000, to: 28000, cat: 'trade' },
  { title: 'Менеджер з продажу', company: 'Інтернет-магазин «Затишок»', city: 'Будь-де, віддалено', schedule: 'Віддалено', from: 20000, to: 40000, cat: 'trade' },
  { title: 'Комірник', company: 'Склад «Логіка»', city: 'Харків', schedule: 'Повний день', from: 19000, to: 21000, cat: 'trade' },

  { title: 'Муляр', company: 'Бригада «Цегла»', city: 'Київ', schedule: 'Повний день', from: 35000, to: 45000, cat: 'build' },
  { title: 'Електрик', company: 'ТОВ «Світлий дім»', city: 'Львів', schedule: 'Повний день', from: 30000, to: 38000, cat: 'build' },
  { title: 'Різноробочий', company: 'Будмайданчик «Новосілля»', city: 'Дніпро', schedule: 'Повний день', from: 18000, to: 22000, cat: 'build' },
  { title: 'Плиточник', company: 'Ремонт «Рівно»', city: 'Одеса', schedule: 'Повний день', from: 32000, to: 50000, cat: 'build' },
  { title: 'Зварювальник', company: 'Завод «Метал-Схід»', city: 'Харків', schedule: 'Змінний', from: 34000, to: 42000, cat: 'build' },
  { title: 'Виконроб', company: 'Девелопер «Квартал»', city: 'Київ', schedule: 'Повний день', from: 55000, to: 70000, cat: 'build' },

  { title: 'Водій категорії C', company: 'Перевезення «Шлях»', city: 'Харків', schedule: 'Змінний', from: 30000, to: 36000, cat: 'drive' },
  { title: 'Кур’єр на авто компанії', company: 'Доставка «Швидко»', city: 'Київ', schedule: 'Неповний день', from: 15000, to: 25000, cat: 'drive' },
  { title: 'Водій автобуса', company: 'Міськтранс', city: 'Львів', schedule: 'Змінний', from: 26000, to: 29000, cat: 'drive' },
  { title: 'Логіст', company: 'Експедиція «Маршрут»', city: 'Будь-де, віддалено', schedule: 'Віддалено', from: 28000, to: 35000, cat: 'drive' },
  { title: 'Водій-далекобійник', company: 'ТОВ «Кордон»', city: 'Одеса', schedule: 'Змінний', from: 60000, to: 80000, cat: 'drive' },
  { title: 'Автомеханік', company: 'СТО «Ключ»', city: 'Дніпро', schedule: 'Повний день', from: 25000, to: 40000, cat: 'drive' },

  { title: 'Кухар', company: 'Ресторан «Печа»', city: 'Київ', schedule: 'Змінний', from: 25000, to: 30000, cat: 'food' },
  { title: 'Бариста', company: 'Кав’ярня «Зерно»', city: 'Львів', schedule: 'Змінний', from: 14000, to: 18000, cat: 'food' },
  { title: 'Офіціант', company: 'Кафе «Липа»', city: 'Одеса', schedule: 'Неповний день', from: 10000, to: 16000, cat: 'food' },
  { title: 'Пекар', company: 'Пекарня «Скоринка»', city: 'Харків', schedule: 'Змінний', from: 20000, to: 24000, cat: 'food' },
  { title: 'Посудомийник', company: 'Їдальня «Смачно»', city: 'Дніпро', schedule: 'Змінний', from: 13000, to: 15000, cat: 'food' },
  { title: 'Шеф-кухар', company: 'Ресторан «Борщ і вино»', city: 'Київ', schedule: 'Повний день', from: 50000, to: 65000, cat: 'food' },

  { title: 'Бухгалтер', company: 'ТОВ «Баланс»', city: 'Київ', schedule: 'Повний день', from: 30000, to: 38000, cat: 'office' },
  { title: 'Адміністратор офісу', company: 'Агенція «Рамка»', city: 'Львів', schedule: 'Повний день', from: 18000, to: 22000, cat: 'office' },
  { title: 'Оператор кол-центру', company: 'Сервіс «Лінія»', city: 'Будь-де, віддалено', schedule: 'Віддалено', from: 16000, to: 20000, cat: 'office' },
  { title: 'Розробник фронтенду', company: 'Студія «Піксель»', city: 'Будь-де, віддалено', schedule: 'Віддалено', from: 70000, to: 110000, cat: 'office' },
  { title: 'Тестувальник ПЗ', company: 'Компанія «Баг-нет»', city: 'Харків', schedule: 'Повний день', from: 35000, to: 55000, cat: 'office' },
  { title: 'Дизайнер', company: 'Видавництво «Аркуш»', city: 'Одеса', schedule: 'Неповний день', from: 20000, to: 30000, cat: 'office' },
  { title: 'Системний адміністратор', company: 'Мережа клінік «Здоров’я»', city: 'Дніпро', schedule: 'Повний день', from: 38000, to: 48000, cat: 'office' },

  { title: 'Медична сестра', company: 'Клініка «Турбота»', city: 'Київ', schedule: 'Змінний', from: 22000, to: 28000, cat: 'care' },
  { title: 'Доглядальниця', company: 'Пансіонат «Тиха гавань»', city: 'Львів', schedule: 'Змінний', from: 17000, to: 21000, cat: 'care' },
  { title: 'Фармацевт', company: 'Аптека «Ромашка»', city: 'Харків', schedule: 'Змінний', from: 24000, to: 30000, cat: 'care' },
  { title: 'Лікар-терапевт', company: 'Медцентр «Пульс»', city: 'Одеса', schedule: 'Повний день', from: 45000, to: 60000, cat: 'care' },
  { title: 'Масажист', company: 'Реабцентр «Рух»', city: 'Дніпро', schedule: 'Неповний день', from: 15000, to: 26000, cat: 'care' },
  { title: 'Няня', company: 'Агенція «Малюк»', city: 'Київ', schedule: 'Неповний день', from: 14000, to: 20000, cat: 'care' }
];

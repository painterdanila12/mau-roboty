# Маю роботу

Простий сервіс пошуку роботи й працівників: зрозумілий фільтр, великий текст, нічого зайвого. Ним зручно користуватися людям будь-якого віку.

**Безкоштовно для всіх, назавжди. Відкритий код.**

Сайт: [mauroboty.com](https://mauroboty.com)

## Обіцянки

- **Безкоштовно.** Шукачам і роботодавцям, без «преміуму» і без платних підняттів.
- **Чесна видача.** Місце у видачі не купується. Рандомайзер «Випадкові вакансії» вибирає рівноймовірно, правила описано в [MAU-ROBOTY.md](MAU-ROBOTY.md#рандомайзер-вакансій) і в коді [js/random.js](js/random.js).
- **Відкритий код.** Будь-хто може перевірити, як працює сайт, і запропонувати покращення.

## Стан

Ранній прототип. Поки це чисті HTML, CSS і JS без сервера. Дані зберігаються в браузері (`localStorage`), вакансії демонстраційні й вигадані. План і рішення ведуться в [MAU-ROBOTY.md](MAU-ROBOTY.md).

## Запустити в себе

Потрібен лише браузер:

```sh
git clone <адреса репозиторію>
cd mau-roboty
python3 -m http.server 8000
# відкрийте http://localhost:8000
```

Можна просто відкрити `index.html`, але через локальний сервер усе поводиться так, як на сайті.

## Як долучитися

Дивіться [CONTRIBUTING.md](CONTRIBUTING.md). Про вразливості пишіть приватно, за правилами з [SECURITY.md](SECURITY.md). Ми дотримуємося [Кодексу поведінки](CODE_OF_CONDUCT.md).

## Ліцензія

[GNU Affero General Public License v3.0 або пізніша](LICENSE) (`AGPL-3.0-or-later`).

Код можна вільно використовувати, змінювати й поширювати. Якщо ви запускаєте змінену версію як сайт, ви зобов'язані дати її користувачам вихідний код під тією ж ліцензією. Так сервіс і всі його копії лишаються відкритими.

Усі файли репозиторію поширюються під цією ліцензією, якщо у файлі не сказано інше.

---

## In English

**Mau Roboty** ("I have a job") is a free, open-source job board for Ukraine. It aims to be simple and accessible to people of any age. There are no paid placements, and the random vacancy picker is uniformly fair. Licensed under **AGPL-3.0-or-later**. The interface is in Ukrainian. Issues and pull requests in English are welcome.

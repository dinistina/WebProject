# Narxoz SportHub

Narxoz SportHub — новый сайт спортивного портала университета Narxoz (редизайн sport.narxoz.kz). Студенты смотрят секции, расписание и новости, а через форму на главной записываются на пробное занятие. Секции и заявки хранятся в базе PostgreSQL, сайт работает на сервере Node.js + Express. Администратор на странице `admin.html` видит заявки, добавляет и удаляет секции.

Технологии: HTML, CSS, JavaScript (без фреймворков), Node.js, Express, PostgreSQL.

## 1. Команда и кто что делал

| Участник | Что сделал |
|---|---|
| Денис Ошеров | Главная страница (index.html, css/main.css, js/main.js): карточки секций с сервера, поиск, фильтр, сортировка, форма записи с отправкой на сервер |
| _имя_ | Секции (sections.html) |
| _имя_ | Расписание (schedule.html, js/schedule.js) |
| Бақытұлы Талғат | Новости (news.html, css/news.css, js/news.js, js/news-data.js) — загрузка новостей из JSON через Fetch API, создание карточек, поиск, фильтрация по категориям, сортировка по дате и просмотрам, тень при наведении и модальное окно с подробностями |
| Тимур Карленов | Профиль (profile.html, css/profile.css, js/profile.js): смена фото с проверкой файла, редактирование телефона с проверкой номера, подсчёт посещаемости, «Мои записи» загружаются с сервера (`fetch("/api/requests")`, заявки по почте студента); общие стили и common.js |
| Вся команда | Сервер (server.js), база данных (database/), админ-панель (admin.html, js/admin.js) — делали вместе, каждый добавлял свою часть |

## 2. Исправления (Fixes)

| Замечание (что было не так) | Что мы изменили | Файл(ы) |
|---|---|---|
| Шапка не менялась вместе с темой | Добавили переменные `--header-bg`, `--header-text` для тёмной темы | css/style.css |
| Белые карточки терялись на белом фоне | Фон страницы `#F2F4F7`, у карточек рамка и тень `--card-shadow` | css/style.css |
| Функции работали не на всех страницах | Бургер, тема и кнопка «Наверх» перенесены в общий js/common.js и подключены на каждой странице | js/common.js, все *.html |
| Красная ошибка в консоли на странице расписания (`scrollTopBtn` объявлен дважды) | Удалили копию кнопки «Наверх» из schedule.js | js/schedule.js |
| Данные не брались ни с сервера, ни из JSON | Карточки — с сервера из базы (`fetch("/api/sports")`), расписание и новости — из JSON-файлов через `fetch` + `async/await` | js/main.js, js/schedule.js, js/news.js |

## 3. Как запустить на новом компьютере

1. Установите **Node.js** (18 или новее) и **PostgreSQL**.
2. Скачайте проект:
   ```
   git clone <ссылка на репозиторий>
   cd narxoz-sporthub
   ```
3. Установите пакеты:
   ```
   npm install
   ```
4. Создайте базу и таблицы (пароль спросит PostgreSQL):
   ```
   psql -U postgres -c "CREATE DATABASE narxoz_sporthub;"
   psql -U postgres -d narxoz_sporthub -f database/schema.sql
   psql -U postgres -d narxoz_sporthub -f database/seed.sql
   ```
   То же самое можно сделать в pgAdmin: создать базу `narxoz_sporthub`, открыть Query Tool и выполнить оба файла.
5. Скопируйте `.env.example` в `.env` и впишите свой пароль от PostgreSQL в `DB_PASSWORD`.
6. Запустите сервер:
   ```
   npm start
   ```
7. Откройте http://localhost:3000. Админ-панель: http://localhost:3000/admin.html

## 4. API

| Метод | Адрес | Что делает | Ответ |
|---|---|---|---|
| GET | `/api/sports` | все секции (карточки на главной) | 200 + массив |
| POST | `/api/sports` | добавляет секцию (админка) | 201 / 400 |
| DELETE | `/api/sports/:id` | удаляет секцию (админка) | 204 / 404 |
| POST | `/api/requests` | сохраняет заявку с формы на главной | 201 / 400 |
| GET | `/api/requests` | все заявки (админка) | 200 + массив |

Сервер проверяет данные ещё раз: неправильное поле → `400` и `{ "error": "..." }`. Ошибки базы пишутся в терминал через `console.error`, посетитель получает `500` и короткое сообщение. Во всех запросах с данными посетителя используются плейсхолдеры `$1, $2…`.

## 5. Таблицы базы данных

**sports** — секции (карточки)

| Поле | Тип | Правила |
|---|---|---|
| id | SERIAL | PRIMARY KEY |
| name | VARCHAR(100) | NOT NULL |
| category | VARCHAR(30) | NOT NULL, CHECK: water / combat / fitness / mind |
| description | TEXT | NOT NULL |
| place | VARCHAR(100) | NOT NULL |
| days | VARCHAR(50) | NOT NULL |
| time | VARCHAR(20) | NOT NULL |
| free | INTEGER | NOT NULL, CHECK (free >= 0) |

**requests** — заявки посетителей

| Поле | Тип | Правила |
|---|---|---|
| id | SERIAL | PRIMARY KEY |
| name | VARCHAR(100) | NOT NULL, CHECK (длина ≥ 2) |
| email | VARCHAR(100) | NOT NULL |
| sport | VARCHAR(100) | NOT NULL |
| date | DATE | NOT NULL |
| message | TEXT | — |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() |

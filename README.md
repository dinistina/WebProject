# Narxoz SportHub

Narxoz SportHub — новый сайт спортивного портала университета Narxoz (редизайн sport.narxoz.kz). Студенты смотрят секции, расписание и новости, а через форму на главной записываются на пробное занятие. Секции и заявки хранятся в базе PostgreSQL, сайт работает на сервере Node.js + Express. Администратор на странице `admin.html` видит заявки, добавляет и удаляет секции и выставляет посещаемость студентов (её видно в профиле).

Технологии: HTML, CSS, JavaScript (без фреймворков), Node.js, Express, PostgreSQL.

## 1. Команда и кто что делал

| Участник | Что сделал |
|---|---|
| Денис Ошеров | Главная страница (index.html, css/main.css, js/main.js): карточки секций с сервера, поиск, фильтр, сортировка, форма записи с отправкой на сервер |
| Альмурат Молдабеков(Неактивен) | Секции (sections.html) |
| Амир Раис | Расписание (schedule.html, css/schedule.css, js/schedule.js, data/schedule.json): таблицы на будни и выходные с загрузкой из JSON, табы переключения с `aria-pressed`, автоматическая подсветка текущего дня недели с учётом `colspan`, живой поиск по секциям и залам, безопасный рендер через `createElement`/`textContent`, кнопка «Наверх», тёмная тема и синхронизация хедеров |
| Бақытұлы Талғат | Новости (news.html, css/news.css, js/news.js, js/news-data.js) — загрузка из PostgreSQL через API, счётчики просмотров и реакций, создание карточек, поиск, фильтрация по категориям, сортировка по дате и просмотрам, тень при наведении и модальное окно с подробностями |
| Тимур Карленов | Профиль (profile.html, css/profile.css, js/profile.js), таблица `students` и маршруты `/api/students/...` в server.js: все данные профиля, фото, телефон и посещаемость хранятся в базе; «Мои записи» загружаются с сервера; сообщение «Нет соединения с сервером»; блок «Посещаемость студентов» в админке (`GET /api/students`, `PUT /api/students/:id/attendance`); общие стили и common.js |
| Вся команда | Сервер (server.js), база данных (database/), админ-панель (admin.html, js/admin.js) — делали вместе, каждый добавлял свою часть |

## 2. Исправления (Fixes)

| Замечание (что было не так) | Что мы изменили | Файл(ы) |
|---|---|---|
| Шапка не менялась вместе с темой | Добавили переменные `--header-bg`, `--header-text` для тёмной темы | css/style.css |
| Белые карточки терялись на белом фоне | Фон страницы `#F2F4F7`, у карточек рамка и тень `--card-shadow` | css/style.css |
| Функции работали не на всех страницах | Бургер, тема и кнопка «Наверх» перенесены в общий js/common.js и подключены на каждой странице | js/common.js, все *.html |
| Красная ошибка в консоли на странице расписания (`scrollTopBtn` объявлен дважды) | Удалили копию кнопки «Наверх» из schedule.js | js/schedule.js |
| Данные не брались ни с сервера, ни из JSON | Карточки — с сервера из базы (`fetch("/api/sports")`), новости — из PostgreSQL, расписание — из JSON через `fetch` + `async/await` | js/main.js, js/schedule.js, js/news.js |
| Незакрытые теги `<div>` и `<section>` в разметке расписания | Закрыли теги и выровняли структуру страницы | schedule.html |
| Использование `innerHTML` при рендере таблицы расписания (риск XSS) | Переписали генерацию таблиц на `document.createElement` и `textContent` | js/schedule.js |
| Дублирование стилей кнопки «Наверх» в стилях расписания | Удалили копию `.scroll-top-btn` из `schedule.css`, оставив общую в `style.css` | css/schedule.css |
| Отсутствие состояния доступности у кнопок-табов | Добавили и синхронизировали атрибут `aria-pressed` при переключении вкладок | schedule.html, js/schedule.js |
| В расписании не было части секций и различались названия | Добавили аквааэробику и мини-футбол в будни (12:00 – 13:30), выровняли названия секций на выходных | data/schedule.json |
| Расписание было статичным без навигации по дню и поиска | Добавили автоподсветку текущего дня недели (с автопереключением вкладки и учётом `colspan`) и живой поиск по секциям и залам | schedule.html, css/schedule.css, js/schedule.js |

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
   psql -U postgres -d narxoz_sporthub -f database/news.sql
   ```
   То же самое можно сделать в pgAdmin: создать базу `narxoz_sporthub`, открыть Query Tool и выполнить три файла по порядку.

   **Для существующей базы выполните только `database/news.sql`.** Повторный запуск сохраняет счётчики. Скрипт `schema.sql` пересоздаёт таблицы секций и заявок.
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
| GET | `/api/requests` | все заявки (админка, «Мои записи» в профиле) | 200 + массив |
| GET | `/api/students/:id` | данные студента для профиля | 200 / 404 |
| PUT | `/api/students/:id/phone` | меняет телефон (проверка `+7XXXXXXXXXX`) | 200 / 400 / 404 |
| PUT | `/api/students/:id/photo` | меняет фото (картинка до 1 МБ) | 200 / 400 / 404 |
| GET | `/api/students` | список студентов (админка, посещаемость) | 200 + массив |
| PUT | `/api/students/:id/attendance` | выставляет посещаемость, JSON `{"visited":10,"total":30}`; посещений не больше, чем занятий | 200 / 400 / 404 |
| GET | `/api/news` | карточки по дате | 200 + массив |
| GET | `/api/news/:id` | новость с подробным текстом | 200 / 400 / 404 |
| POST | `/api/news/:id/views` | увеличить число просмотров | 200 + views / 400 / 404 |
| POST | `/api/news/:id/reactions` | добавить реакцию, JSON `{"reaction":"likes"}`, также доступны `fire` и `cool` | 200 + счётчики / 400 / 404 |

Для проверки откройте [Новости](http://localhost:3000/news.html) через запущенный сервер. Каждое открытие полной новости добавляет просмотр, каждое нажатие на реакцию добавляет один голос. При недоступности списка из API страница показывает резервную копию только для чтения.

Сервер проверяет данные ещё раз: неправильное поле → `400` и `{ "error": "..." }`. Ошибки базы пишутся в терминал через `console.error`, посетитель получает `500` и короткое сообщение. Во всех запросах с данными посетителя используются плейсхолдеры `$1, $2…`.

## 5. Таблицы базы данных

**news** — публикации, подробный текст, дата, место и время события, счётчики views, likes, fire и cool. Структура и 10 начальных записей находятся в [database/news.sql](database/news.sql).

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

**students** — студенты (страница профиля)

| Поле | Тип | Правила |
|---|---|---|
| id | SERIAL | PRIMARY KEY |
| full_name | VARCHAR(100) | NOT NULL |
| email | VARCHAR(100) | NOT NULL, UNIQUE |
| student_id | VARCHAR(20) | NOT NULL |
| faculty | VARCHAR(100) | NOT NULL |
| specialty | VARCHAR(100) | NOT NULL |
| course | INTEGER | NOT NULL, CHECK (1–4) |
| group_name | VARCHAR(20) | NOT NULL |
| phone | VARCHAR(12) | — |
| photo | TEXT | — (картинка в виде data URL) |
| visited | INTEGER | NOT NULL, CHECK (>= 0) |
| total | INTEGER | NOT NULL, CHECK (>= 0) |
| pass_active | BOOLEAN | NOT NULL, DEFAULT TRUE |

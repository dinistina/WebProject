// news.js — страница «Новости».
// Функция 1 (R3): карточки строятся из массива newsItems (news-data.js),
//                 есть фильтр по категориям, поиск и сообщение «ничего не найдено».
// Функция 2:      сортировка карточек по дате и по просмотрам, в обе стороны.
//
// Принцип из лекции: меняем данные и состояние, потом заново рисуем страницу
// (state → render), а не правим карточки на странице вручную.

// ---------- элементы страницы ----------
const articleList = document.querySelector("#all-news");
const categoryList = document.querySelector(".category-list");
const searchInput = document.querySelector("#news-search");
const sortSelect = document.querySelector("#news-sort");
const countText = document.querySelector("#news-count");
const emptyMessage = document.querySelector("#news-empty");
const newsDialog = document.querySelector("#news-dialog");

// ---------- состояние страницы ----------
let currentCategory = "all"; // выбранная категория
let searchText = "";         // то, что ввёл посетитель
let sortMode = "date-desc";  // выбранная сортировка

// ---------- оформление по категориям ----------
// Класс полосы и тега берётся из CSS (news.css), JS только подставляет его.
const categoryStyle = {
  news:    { label: "Новости",      lineClass: "",           tagClass: "" },
  events:  { label: "Мероприятия",  lineClass: "blue-line",  tagClass: "event-tag" },
  results: { label: "Результаты",   lineClass: "green-line", tagClass: "result-tag" },
  honor:   { label: "Доска почёта", lineClass: "gold-line",  tagClass: "honor-tag" },
};

const monthNames = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря",
];

// ---------- маленькие помощники ----------

// Создаёт элемент, добавляет класс и текст (текст — только через textContent).
function createElementWith(tag, className, text) {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

// "2026-10-13" → "13 октября"
function formatDate(isoDate) {
  const parts = isoDate.split("-");
  const day = Number(parts[2]);
  const month = Number(parts[1]) - 1;
  return `${day} ${monthNames[month]}`;
}

// "2026-10-13" → 20261013, чтобы даты можно было сравнивать как числа
function dateValue(item) {
  return Number(item.date.split("-").join(""));
}

// 1 просмотр, 2 просмотра, 5 просмотров
function viewsText(count) {
  const lastTwo = count % 100;
  const last = count % 10;
  let word = "просмотров";
  if (lastTwo < 11 || lastTwo > 14) {
    if (last === 1) {
      word = "просмотр";
    } else if (last >= 2 && last <= 4) {
      word = "просмотра";
    }
  }
  return `◉ ${count} ${word}`;
}

// Строка реакций: "♥ 14  🔥 6  😎 4" (нулевые не показываем)
function reactionsText(item) {
  const parts = [];
  if (item.likes > 0) {
    parts.push(`♥ ${item.likes}`);
  }
  if (item.fire > 0) {
    parts.push(`🔥 ${item.fire}`);
  }
  if (item.cool > 0) {
    parts.push(`😎 ${item.cool}`);
  }
  return parts.join("  ");
}

// ---------- создание одной карточки ----------

// Строит <article class="news-card"> для одного объекта из массива.
function createNewsCard(item) {
  const style = categoryStyle[item.category];

  const card = createElementWith("article", "news-card");
  card.dataset.id = item.id;

  // цветная полоса сверху
  const lineClass = ("card-top-line " + style.lineClass).trim();
  card.append(createElementWith("div", lineClass));

  // строка: тег категории + дата
  const info = createElementWith("p", "card-info");
  const tagClass = ("card-tag " + style.tagClass).trim();
  const time = createElementWith("time", "", formatDate(item.date));
  time.setAttribute("datetime", item.date);
  info.append(createElementWith("span", tagClass, style.label), time);
  card.append(info);

  // заголовок и текст
  const heading = document.createElement("h3");
  const openButton = createElementWith("button", "news-open", item.title);
  openButton.type = "button";
  openButton.setAttribute("aria-haspopup", "dialog");
  openButton.addEventListener("click", () => showNews(item));
  heading.append(openButton);
  card.append(heading);
  card.append(createElementWith("p", "", item.text));

  // дата и место — только у мероприятий
  if (item.when) {
    const details = createElementWith("p", "event-details");
    details.append(item.when, document.createElement("br"), item.place);
    card.append(details);
  }

  // нижняя строка: просмотры + (ссылка или реакции)
  const footer = createElementWith("footer", "article-footer");
  footer.append(createElementWith("span", "", viewsText(item.views)));
  if (item.link) {
    const link = createElementWith("a", "", "Участвовать →");
    link.href = item.link;
    footer.append(link);
  } else {
    footer.append(createElementWith("span", "", reactionsText(item)));
  }
  card.append(footer);

  return card;
}

// Одно окно для всех новостей. При каждом открытии заменяем содержимое.
function showNews(item) {
  const style = categoryStyle[item.category];
  const tag = createElementWith("span", "card-tag " + style.tagClass, style.label);
  const time = createElementWith("time", "", formatDate(item.date) + " " + item.date.slice(0, 4));
  time.dateTime = item.date;
  newsDialog.querySelector(".card-info").replaceChildren(tag, time);
  newsDialog.querySelector("#news-title").textContent = item.title;

  const body = newsDialog.querySelector(".news-body");
  body.replaceChildren(createElementWith("p", "", item.text));
  if (item.details) {
    body.append(createElementWith("p", "", item.details));
  }
  if (item.when) {
    body.append(createElementWith("p", "news-venue", item.when + " · " + item.place));
  }
  if (item.link) {
    const link = createElementWith("a", "main-link", "Участвовать →");
    link.href = item.link;
    body.append(link);
  }
  newsDialog.showModal();
  newsDialog.scrollTop = 0;
}

newsDialog.addEventListener("click", (event) => {
  if (event.target === newsDialog) {
    newsDialog.close();
  }
});

// ---------- фильтр, поиск, сортировка ----------

// Оставляет новости выбранной категории, в которых есть искомый текст.
function filterItems(items) {
  const query = searchText.trim().toLowerCase();
  return items.filter((item) => {
    const matchesCategory =
      currentCategory === "all" || item.category === currentCategory;
    const haystack = `${item.title} ${item.text}`.toLowerCase();
    const matchesSearch = query === "" || haystack.includes(query);
    return matchesCategory && matchesSearch;
  });
}

// Функция 2: сортирует КОПИЮ массива (оригинал не трогаем).
function sortItems(items, mode) {
  const sorted = [...items];
  if (mode === "date-desc") {
    sorted.sort((a, b) => dateValue(b) - dateValue(a));
  } else if (mode === "date-asc") {
    sorted.sort((a, b) => dateValue(a) - dateValue(b));
  } else if (mode === "views-desc") {
    sorted.sort((a, b) => b.views - a.views);
  } else if (mode === "views-asc") {
    sorted.sort((a, b) => a.views - b.views);
  }
  return sorted;
}

// ---------- отрисовка ----------

// Показывает или прячет сообщение «ничего не найдено».
// Текст запроса вставляем через textContent, чтобы чужой код не выполнился.
function updateEmptyMessage(isEmpty) {
  emptyMessage.hidden = !isEmpty;
  if (!isEmpty) {
    return;
  }
  const query = searchText.trim();
  if (query !== "") {
    emptyMessage.textContent = `По запросу «${query}» ничего не найдено. Измените запрос или выберите другую категорию.`;
  } else {
    emptyMessage.textContent = "В этой категории пока нет новостей.";
  }
}

// Подсвечивает выбранную кнопку категории.
function updateCategoryButtons() {
  const buttons = categoryList.querySelectorAll(".category");
  buttons.forEach((button) => {
    const isActive = button.dataset.category === currentCategory;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

// Главная функция: собирает список по состоянию и рисует карточки заново.
function renderNews() {
  const visible = sortItems(filterItems(newsItems), sortMode);

  articleList.textContent = "";
  visible.forEach((item) => {
    articleList.append(createNewsCard(item));
  });

  countText.textContent = `Показано новостей: ${visible.length} из ${newsItems.length}`;
  updateEmptyMessage(visible.length === 0);
  updateCategoryButtons();
}

// ---------- события ----------

// Клик по кнопке категории (один обработчик на весь ряд — делегирование).
categoryList.addEventListener("click", (event) => {
  const button = event.target.closest(".category");
  if (!button) {
    return;
  }
  currentCategory = button.dataset.category;
  renderNews();
});

// Поиск обновляется на каждую набранную букву.
searchInput.addEventListener("input", () => {
  searchText = searchInput.value;
  renderNews();
});

// Выбор сортировки.
sortSelect.addEventListener("change", () => {
  sortMode = sortSelect.value;
  renderNews();
});

// ---------- загрузка новостей (async/await) ----------
// Новости загружаются асинхронно из JSON-файла data/news.json.
// Если файл не загрузился — остаётся массив newsItems из news-data.js.
async function loadNews() {
  countText.textContent = "Загрузка новостей…";
  try {
    const response = await fetch("data/news.json");
    if (!response.ok) {
      throw new Error(`файл не найден (${response.status})`);
    }
    newsItems = await response.json();
  } catch (err) {
    console.warn("Используем встроенные новости:", err.message);
  }
  renderNews();
}

// Первая отрисовка при загрузке страницы.
loadNews();

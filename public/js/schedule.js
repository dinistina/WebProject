// schedule.js — страница «Расписание».
// Фича 1: Табы для переключения расписания между буднями и выходными.
// Фича 2: Кнопка «Наверх», которая появляется при прокрутке страницы вниз.

// ---------- ФИЧА 1: Табы (Будние дни / Выходные) ----------
const tabButtons = document.querySelectorAll(".filter-btn");
const weekdaysTable = document.querySelector("#tab-weekdays");
const weekendTable = document.querySelector("#tab-weekend");

// Переключает активную кнопку и нужную таблицу
function switchScheduleTab(selectedTab) {
  tabButtons.forEach((button) => {
    const isActive = button.dataset.tab === selectedTab;
    button.classList.toggle("filter-btn--active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  if (selectedTab === "weekdays") {
    weekdaysTable.classList.remove("is-hidden");
    weekendTable.classList.add("is-hidden");
  } else {
    weekdaysTable.classList.add("is-hidden");
    weekendTable.classList.remove("is-hidden");
  }
}

// Вешаем обработчик клика на каждую кнопку таба
tabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const targetTab = button.dataset.tab;
    switchScheduleTab(targetTab);
  });
});

// ---------- ФИЧА 2: Кнопка «Наверх» ----------
// Теперь общая для всех страниц: см. js/common.js (кнопка #scroll-top-btn из этого HTML используется там).

// ---------- ФИЧА 3: Таблицы расписания из JSON-файла ----------
// Данные лежат в data/schedule.json, страница берёт их через fetch.
const weekdaysBody = document.querySelector("#weekdays-body");
const weekendBody = document.querySelector("#weekend-body");

// Показывает одну строку статуса (загрузка или ошибка) без innerHTML
function renderStatusRow(tbody, message, colspan) {
  tbody.textContent = "";
  const tr = document.createElement("tr");
  const td = document.createElement("td");
  td.colSpan = colspan;
  td.textContent = message;
  tr.appendChild(td);
  tbody.appendChild(tr);
}

// Строит строки таблицы из массива через createElement и textContent
function renderRows(tbody, rows) {
  tbody.textContent = "";
  rows.forEach((row) => {
    const tr = document.createElement("tr");

    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = row.time;
    tr.appendChild(th);

    row.lessons.forEach((lesson) => {
      const td = document.createElement("td");
      if (lesson.colspan) {
        td.colSpan = lesson.colspan;
      }

      const nameEl = document.createElement("strong");
      nameEl.className = "sport-name";
      nameEl.textContent = lesson.name;

      const placeEl = document.createElement("span");
      placeEl.className = "sport-place";
      placeEl.textContent = lesson.place;

      td.appendChild(nameEl);
      td.appendChild(placeEl);
      tr.appendChild(td);
    });

    tbody.appendChild(tr);
  });
}

// Асинхронно загружает расписание из JSON-файла
async function loadSchedule() {
  if (!weekdaysBody || !weekendBody) return;

  renderStatusRow(weekdaysBody, "Загрузка расписания…", 6);
  renderStatusRow(weekendBody, "Загрузка расписания…", 3);

  try {
    const response = await fetch("data/schedule.json");
    if (!response.ok) {
      throw new Error("Ошибка " + response.status);
    }
    const schedule = await response.json();
    renderRows(weekdaysBody, schedule.weekdays);
    renderRows(weekendBody, schedule.weekend);
    highlightTodayColumn(); // <-- подсветка строго ВНУТРИ try, после рендера таблиц
  } catch (error) {
    renderStatusRow(weekdaysBody, `Не удалось загрузить расписание (${error.message}).`, 6);
    renderStatusRow(weekendBody, `Не удалось загрузить расписание (${error.message}).`, 3);
  }
}

// ---------- ФИЧА 4: Подсветка текущего дня недели ----------
function highlightTodayColumn() {
  const day = new Date().getDay(); // 0 = Вс, 1 = Пн, ..., 6 = Сб

  let tableId;
  let colIndex; // индекс колонки (0 — это колонка «Время»)

  if (day >= 1 && day <= 5) {
    tableId = "#tab-weekdays";
    colIndex = day; // Пн = 1, Вт = 2, ..., Пт = 5
    switchScheduleTab("weekdays");
  } else {
    tableId = "#tab-weekend";
    colIndex = day === 6 ? 1 : 2; // Сб = 1, Вс = 2
    switchScheduleTab("weekend");
  }

  const table = document.querySelector(`${tableId} .schedule-table`);
  if (!table) return;

  // Подсвечиваем заголовок дня в <thead>
  const headerCells = table.querySelectorAll("thead th");
  if (headerCells[colIndex]) {
    headerCells[colIndex].classList.add("is-today");
  }

  // Подсвечиваем ячейки в <tbody> с учётом colspan
  const bodyRows = table.querySelectorAll("tbody tr");
  bodyRows.forEach((tr) => {
    let currentCol = 0;
    Array.from(tr.children).forEach((cell) => {
      const span = cell.colSpan || 1;
      if (colIndex >= currentCol && colIndex < currentCol + span) {
        cell.classList.add("is-today");
      }
      currentCol += span;
    });
  });
}

// ---------- ФИЧА 5: Живой поиск по расписанию ----------
const searchInput = document.querySelector("#schedule-search");

function filterSchedule() {
  if (!searchInput) return;
  const query = searchInput.value.trim().toLowerCase();
  const cells = document.querySelectorAll(".schedule-table tbody td");

  cells.forEach((td) => {
    // Если поле пустое — сбрасываем все классы
    if (query === "") {
      td.classList.remove("is-match", "is-dimmed");
      return;
    }

    const text = td.textContent.toLowerCase();
    const isMatch = text.includes(query);
    td.classList.toggle("is-match", isMatch);
    td.classList.toggle("is-dimmed", !isMatch);
  });
}

if (searchInput) {
  searchInput.addEventListener("input", filterSchedule);
}

// Запускаем загрузку расписания
loadSchedule();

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
  } catch (error) {
    renderStatusRow(weekdaysBody, `Не удалось загрузить расписание (${error.message}).`, 6);
    renderStatusRow(weekendBody, `Не удалось загрузить расписание (${error.message}).`, 3);
  }
}

loadSchedule();

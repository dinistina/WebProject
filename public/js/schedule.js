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

// Строит строки таблицы из массива
function renderRows(tbody, rows) {
  tbody.innerHTML = "";
  rows.forEach((row) => {
    let html = `<th scope="row">${row.time}</th>`;
    row.lessons.forEach((lesson) => {
      const span = lesson.colspan ? ` colspan="${lesson.colspan}"` : "";
      html += `<td${span}>
        <strong class="sport-name">${lesson.name}</strong>
        <span class="sport-place">${lesson.place}</span>
      </td>`;
    });
    const tr = document.createElement("tr");
    tr.innerHTML = html;
    tbody.appendChild(tr);
  });
}

// Асинхронно загружает расписание из JSON-файла
async function loadSchedule() {
  weekdaysBody.innerHTML = `<tr><td colspan="6">Загрузка расписания…</td></tr>`;
  try {
    const response = await fetch("data/schedule.json");
    if (!response.ok) {
      throw new Error("Ошибка " + response.status);
    }
    const schedule = await response.json();
    renderRows(weekdaysBody, schedule.weekdays);
    renderRows(weekendBody, schedule.weekend);
  } catch (error) {
    weekdaysBody.innerHTML = `<tr><td colspan="6">Не удалось загрузить расписание (${error.message}).</td></tr>`;
  }
}

loadSchedule();

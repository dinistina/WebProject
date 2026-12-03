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
const scrollTopBtn = document.querySelector("#scroll-top-btn");

// Показывает кнопку, если пользователь прокрутил страницу больше чем на 250px
function toggleScrollButton() {
  if (window.scrollY > 250) {
    scrollTopBtn.classList.add("is-visible");
  } else {
    scrollTopBtn.classList.remove("is-visible");
  }
}

// Плавно прокручивает страницу в самый верх
function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}

window.addEventListener("scroll", toggleScrollButton);
scrollTopBtn.addEventListener("click", scrollToTop);
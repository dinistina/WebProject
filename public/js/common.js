// common.js — загружается на ВСЕХ страницах: бургер-меню и тёмная тема

// ===== R1. Бургер: закрыть меню после клика по ссылке или по Esc =====
const burger = document.querySelector("#burger");          // скрытый чекбокс бургера
const navLinks = document.querySelectorAll(".nav a");

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    burger.checked = false;                                 // снять галочку → CSS прячет меню
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    burger.checked = false;
  }
});

// ===== R2. Тёмная / светлая тема, запоминается в localStorage =====
const themeButtons = document.querySelectorAll(".theme-btn");

function applyTheme(isDark) {
  document.body.classList.toggle("dark", isDark);
  themeButtons.forEach((btn) => {
    btn.textContent = isDark ? "☀️" : "🌙";
  });
}

// при загрузке страницы: включить тему, которую выбрали раньше
applyTheme(localStorage.getItem("theme") === "dark");

themeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const isDark = !document.body.classList.contains("dark");
    applyTheme(isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
  });
});

// ===== Общая фича: Кнопка «Наверх» на всех страницах =====
let scrollTopBtn = document.querySelector("#scroll-top-btn, .to-top");

// Если кнопки вообще нет в HTML — создаём её
if (!scrollTopBtn) {
  scrollTopBtn = document.createElement("button");
  scrollTopBtn.type = "button";
  scrollTopBtn.id = "scroll-top-btn";
  scrollTopBtn.className = "scroll-top-btn";
  scrollTopBtn.setAttribute("aria-label", "Вернуться наверх");
  scrollTopBtn.textContent = "↑";
  document.body.appendChild(scrollTopBtn);
} else {
  // Приводим к единому стилю из style.css
  scrollTopBtn.className = "scroll-top-btn";
}

function toggleScrollButton() {
  scrollTopBtn.classList.toggle("is-visible", window.scrollY > 250);
}

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}

window.addEventListener("scroll", toggleScrollButton);
scrollTopBtn.addEventListener("click", scrollToTop);
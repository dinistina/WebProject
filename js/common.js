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

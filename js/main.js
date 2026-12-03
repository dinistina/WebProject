// main.js — функции главной страницы (index.html)

// ================================================================
// 1. ЗАГРУЗКА ДАННЫХ: fetch + async/await + обработка ошибок
//    Секции грузятся из data/sports.json. Пока ждём — «Загрузка…».
//    Если сервер ответил ошибкой или нет сети — сообщение, кнопка
//    «Попробовать снова» и запасные данные из js/data.js.
// ================================================================
const DATA_URL = "data/sports.json";

const cardsBox = document.querySelector("#cards");
const statusText = document.querySelector("#status");
const loadError = document.querySelector("#load-error");
const loadErrorText = document.querySelector("#load-error-text");
const retryButton = document.querySelector("#retry");

// понятный текст ошибки: TypeError у fetch значит «нет связи», иначе — наш текст
function errorText(err) {
  return err instanceof TypeError ? "нет соединения с сервером" : err.message;
}

let sports = [];

function showStatus(text) {
  statusText.textContent = text;
  statusText.hidden = text === "";
}

async function loadSports() {
  showStatus("Загрузка секций…");
  loadError.hidden = true;
  cardsBox.innerHTML = "";

  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) {                           // 404, 500 … — fetch сам не считает это ошибкой
      throw new Error(`сервер ответил ${response.status}`);
    }
    const data = await response.json();           // если внутри не JSON — тоже ошибка
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error("в файле нет секций");
    }
    sports = data;
    showStatus("");
  } catch (err) {
    // сюда попадаем при любой ошибке: нет сети, 404, сломанный JSON
    console.warn("Не удалось загрузить секции:", err.message);
    sports = localSports;                         // запасной вариант из data.js
    showStatus("");
    loadErrorText.textContent = `Не удалось загрузить актуальные данные (${errorText(err)}). Показаны сохранённые.`;
    loadError.hidden = false;
  }

  fillSportSelect();
  renderCards();
}

retryButton.addEventListener("click", loadSports);

// ================================================================
// 2. ИЗБРАННОЕ: звёздочка на карточке, счётчик, localStorage + JSON
//    JSON.parse может упасть, если в хранилище мусор — ловим try/catch.
// ================================================================
const favCount = document.querySelector("#fav-count");

function loadFavourites() {
  try {
    const saved = JSON.parse(localStorage.getItem("favourites"));
    return Array.isArray(saved) ? saved : [];
  } catch (err) {
    localStorage.removeItem("favourites");        // испорченные данные — удалить
    return [];
  }
}

let favourites = loadFavourites();                // массив id: [1, 4]

function saveFavourites() {
  localStorage.setItem("favourites", JSON.stringify(favourites));
  favCount.textContent = favourites.length;
}

function toggleFavourite(id) {
  if (favourites.includes(id)) {
    favourites = favourites.filter((f) => f !== id);
  } else {
    favourites.push(id);
  }
  saveFavourites();
  renderCards();
}

favCount.textContent = favourites.length;

// ================================================================
// 3. КАРТОЧКИ ИЗ ДАННЫХ + поиск + фильтр + сортировка
// ================================================================
const searchInput = document.querySelector("#search");
const filterButtons = document.querySelectorAll(".filter-btn");
const sortSelect = document.querySelector("#sort");
const emptyMessage = document.querySelector("#empty");

let currentCategory = "all";
const banners = ["", "card-banner--dark", "card-banner--grey"];

function createCard(sport, index) {
  const card = document.createElement("article");
  card.className = "card";
  card.dataset.id = sport.id;

  const link = document.createElement("button");
  link.type = "button";
  link.className = "card-link";

  const banner = document.createElement("div");
  banner.className = "card-banner " + banners[index % 3];

  const star = document.createElement("span");
  star.className = "fav-btn";
  star.textContent = favourites.includes(sport.id) ? "★" : "☆";
  star.title = "В избранное";
  banner.append(star);

  const body = document.createElement("div");
  body.className = "card-body";

  const text = document.createElement("div");
  text.className = "card-text";

  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = sport.name;

  const desc = document.createElement("p");
  desc.className = "card-desc";
  desc.textContent = sport.desc;

  const place = document.createElement("p");
  place.className = "card-place";
  place.textContent = sport.free > 0 ? `${sport.place} · мест: ${sport.free}` : `${sport.place} · мест нет`;

  const arrow = document.createElement("span");
  arrow.className = "card-arrow";
  arrow.textContent = "›";

  text.append(title, desc, place);
  body.append(text, arrow);
  link.append(banner, body);
  card.append(link);
  return card;
}

function sortSports(list) {
  const copy = [...list];                         // сортируем копию, оригинал не трогаем
  if (sortSelect.value === "name-asc") copy.sort((a, b) => a.name.localeCompare(b.name));
  if (sortSelect.value === "name-desc") copy.sort((a, b) => b.name.localeCompare(a.name));
  if (sortSelect.value === "free-desc") copy.sort((a, b) => b.free - a.free);
  return copy;
}

function renderCards() {
  const query = searchInput.value.trim().toLowerCase();

  const found = sports.filter((sport) => {
    const okCategory = currentCategory === "all" || sport.category === currentCategory;
    return okCategory && matchesSearch(sport, query);
  });

  cardsBox.innerHTML = "";
  sortSports(found).forEach((sport, i) => cardsBox.append(createCard(sport, i)));
  emptyMessage.hidden = found.length > 0 || sports.length === 0;
  if (query !== "" && found.length === 0) {
    emptyMessage.textContent = `По запросу «${searchInput.value.trim()}» ничего не найдено.`;
  } else {
    emptyMessage.textContent = "Ничего не найдено. Попробуйте другое слово.";
  }
  foundText.textContent = sports.length > 0 ? `Найдено: ${found.length} из ${sports.length}` : "";
  searchClear.hidden = searchInput.value === "";
}

// ===== ПОИСК: по названию, описанию, залу и дням; × и Esc очищают =====
const searchClear = document.querySelector("#search-clear");
const foundText = document.querySelector("#found");

function matchesSearch(sport, query) {
  if (query === "") return true;
  const text = `${sport.name} ${sport.desc} ${sport.place} ${sport.days}`.toLowerCase();
  // каждое слово запроса должно встретиться: «grand пн» найдёт Плавание
  const words = query.split(" ").filter((w) => w !== "");
  return words.every((word) => text.includes(word));
}

function clearSearch() {
  searchInput.value = "";
  renderCards();
  searchInput.focus();
}

searchInput.addEventListener("input", renderCards);
searchClear.addEventListener("click", clearSearch);
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Escape") clearSearch();
});
sortSelect.addEventListener("change", renderCards);

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentCategory = btn.dataset.category;
    renderCards();
  });
});

// ================================================================
// 4. ОКНО С ПОДРОБНОСТЯМИ: делегирование, закрытие ×, фоном и Esc
// ================================================================
const modal = document.querySelector("#modal");
const modalTitle = document.querySelector("#modal-title");
const modalDesc = document.querySelector("#modal-desc");
const modalInfo = document.querySelector("#modal-info");

function openModal(sport) {
  modalTitle.textContent = sport.name;
  modalDesc.textContent = sport.desc;
  modalInfo.innerHTML = "";
  [`Где: ${sport.place}`, `Когда: ${sport.days}, ${sport.time}`, `Свободных мест: ${sport.free}`].forEach((line) => {
    const li = document.createElement("li");
    li.textContent = line;
    modalInfo.append(li);
  });
  sportSelect.value = sport.name;
  modal.hidden = false;
}

function closeModal() {
  modal.hidden = true;
}

// один слушатель на все карточки: звёздочка → избранное, остальное → окно
cardsBox.addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (!card) return;
  const id = Number(card.dataset.id);

  if (e.target.matches(".fav-btn")) {
    toggleFavourite(id);
    return;
  }

  const sport = sports.find((s) => s.id === id);
  if (!sport) {                                    // на всякий случай: карточка без данных
    console.warn("Секция не найдена, id:", id);
    return;
  }
  openModal(sport);
});

document.querySelector("#modal-close").addEventListener("click", closeModal);
document.querySelector("#modal-signup").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

// ================================================================
// 5. ТАЙМЕР до начала сезона (обновляется каждую секунду)
// ================================================================
const countdown = document.querySelector("#countdown");
const seasonStart = new Date("2027-01-12T09:00:00");
let timerId = null;

function updateCountdown() {
  const diff = seasonStart - new Date();
  if (diff <= 0) {
    countdown.textContent = "Сезон начался!";
    clearInterval(timerId);                       // остановить таймер, он больше не нужен
    return;
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor(diff / (1000 * 60 * 60)) % 24;
  const minutes = Math.floor(diff / (1000 * 60)) % 60;
  const seconds = Math.floor(diff / 1000) % 60;
  countdown.textContent = `${days} д ${hours} ч ${minutes} мин ${seconds} с`;
}

updateCountdown();
timerId = setInterval(updateCountdown, 1000);

// ================================================================
// 6. ФОРМА ЗАПИСИ: проверка полей + отправка fetch POST с ошибками
// ================================================================
const SEND_URL = "https://jsonplaceholder.typicode.com/posts";   // учебный сервер

const form = document.querySelector("#trial-form");
const nameInput = document.querySelector("#t-name");
const emailInput = document.querySelector("#t-email");
const sportSelect = document.querySelector("#t-sport");
const dateInput = document.querySelector("#t-date");
const message = document.querySelector("#t-message");
const counter = document.querySelector("#t-counter");
const success = document.querySelector("#t-success");
const sendError = document.querySelector("#t-send-error");
const submitButton = document.querySelector("#t-submit");

function fillSportSelect() {
  sportSelect.querySelectorAll("option:not([value=''])").forEach((o) => o.remove());
  sports.forEach((sport) => {
    const option = document.createElement("option");
    option.value = sport.name;
    option.textContent = sport.name;
    sportSelect.append(option);
  });
}

const today = new Date().toISOString().slice(0, 10);   // "ГГГГ-ММ-ДД"
dateInput.min = today;

function messageFor(field) {
  const v = field.validity;
  if (v.valueMissing) {
    if (field === sportSelect) return "Выберите секцию.";
    if (field === dateInput) return "Выберите дату.";
    return "Заполните это поле.";
  }
  if (v.typeMismatch) return "Введите email, например name@mail.kz.";
  if (v.tooShort) return `Минимум ${field.minLength} символа.`;
  if (v.rangeUnderflow) return "Выберите дату не раньше сегодняшней.";
  if (v.badInput) return "Дата введена неправильно.";
  if (v.customError) return field.validationMessage;
  return "";
}

function showError(field, text) {
  document.querySelector(`#${field.id}-error`).textContent = text;
  field.classList.toggle("invalid", text !== "");
}

function checkCustomRules() {
  // одни пробелы считаются пустым полем
  if (nameInput.value !== "" && nameInput.value.trim() === "") {
    nameInput.setCustomValidity("Имя не может состоять из пробелов.");
  } else {
    nameInput.setCustomValidity("");
  }

  // выбранной секции нет свободных мест
  const chosen = sports.find((s) => s.name === sportSelect.value);
  if (chosen && chosen.free === 0) {
    sportSelect.setCustomValidity(`В секции «${chosen.name}» сейчас нет мест.`);
  } else {
    sportSelect.setCustomValidity("");
  }
}

const fields = [nameInput, emailInput, sportSelect, dateInput];

function checkField(field) {
  checkCustomRules();
  showError(field, messageFor(field));
}

fields.forEach((field) => {
  field.addEventListener("blur", () => checkField(field));
  field.addEventListener("input", () => {
    if (field.classList.contains("invalid")) checkField(field);
  });
});
sportSelect.addEventListener("change", () => checkField(sportSelect));

message.addEventListener("input", () => {
  const n = message.value.length;
  counter.textContent = `${n} / 200`;
  counter.classList.toggle("warn", n > 180);
});

async function sendForm(data) {
  const response = await fetch(SEND_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  if (!response.ok) {
    throw new Error(`сервер ответил ${response.status}`);
  }
  return response.json();
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();                             // не перезагружать страницу
  success.hidden = true;
  sendError.hidden = true;

  checkCustomRules();
  fields.forEach((field) => showError(field, messageFor(field)));

  if (!form.checkValidity()) {
    form.querySelector(".invalid").focus();
    return;
  }

  const data = Object.fromEntries(new FormData(form));
  data.name = data.name.trim();

  submitButton.disabled = true;                   // защита от двойного нажатия
  submitButton.textContent = "Отправка…";

  try {
    await sendForm(data);
    success.textContent = `${data.name}, вы записаны на «${data.sport}» ${data.date}. Письмо придёт на ${data.email}.`;
    success.hidden = false;
    form.reset();
    counter.textContent = "0 / 200";
  } catch (err) {
    // нет интернета или сервер вернул ошибку — данные в форме НЕ стираем
    sendError.textContent = `Не удалось отправить заявку (${errorText(err)}). Проверьте интернет и попробуйте ещё раз.`;
    sendError.hidden = false;
  } finally {
    // выполняется всегда: и после успеха, и после ошибки
    submitButton.disabled = false;
    submitButton.textContent = "Записаться";
  }
});

// ================================================================
// 7. КНОПКА «НАВЕРХ»: появляется после прокрутки
// ================================================================
const toTop = document.createElement("button");
toTop.type = "button";
toTop.className = "to-top";
toTop.textContent = "↑";
toTop.setAttribute("aria-label", "Наверх");
document.body.append(toTop);

window.addEventListener("scroll", () => {
  toTop.classList.toggle("visible", window.scrollY > 600);
});

toTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// запуск
loadSports();

// Страница профиля: все данные берутся с сервера (база PostgreSQL)
const STUDENT_ID = 1;
const API_URL = `/api/students/${STUDENT_ID}`;

const serverError = document.querySelector("#server-error");

// понятный текст ошибки: TypeError у fetch значит «нет связи с сервером»
function errorText(error) {
  if (error instanceof TypeError) {
    return "Нет соединения с сервером. Проверьте, что сервер запущен.";
  }
  return error.message;
}

// показывает ошибку вверху страницы
function showServerError(text) {
  serverError.textContent = text;
  serverError.classList.remove("hidden");
}

// отправляет PUT-запрос с JSON и возвращает ответ сервера
async function sendPut(url, data) {
  const response = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error);
  }
  return result;
}


// ---------- Фото ----------
const avatar = document.querySelector("#avatar");
const photoInput = document.querySelector("#photo");
const photoError = document.querySelector("#photo-error");

// показывает фото в аватаре
function showPhoto(photo) {
  avatar.style.backgroundImage = `url(${photo})`;
  avatar.textContent = "";
}

// отправляет фото на сервер
async function savePhoto(photo) {
  try {
    const result = await sendPut(`${API_URL}/photo`, { photo: photo });
    showPhoto(result.photo);
  } catch (error) {
    photoError.textContent = errorText(error);
  }
}

// проверяет выбранный файл и читает его
function changePhoto() {
  const file = photoInput.files[0];
  photoError.textContent = "";

  if (!file) {
    return;
  }

  if (!file.type.startsWith("image/")) {
    photoError.textContent = "Выберите файл с картинкой.";
    return;
  }

  if (file.size > 1024 * 1024) {
    photoError.textContent = "Фото должно быть меньше 1 МБ.";
    return;
  }

  const reader = new FileReader();
  reader.addEventListener("load", () => {
    savePhoto(reader.result);
  });
  reader.readAsDataURL(file);
}

photoInput.addEventListener("change", changePhoto);


// ---------- Телефон ----------
const phoneLink = document.querySelector("#phone-link");
const phoneEdit = document.querySelector("#phone-edit");
const phoneForm = document.querySelector("#phone-form");
const phoneInput = document.querySelector("#phone-input");
const phoneError = document.querySelector("#phone-error");
const phoneCancel = document.querySelector("#phone-cancel");

// делает номер вида +7 (701) 123-45-67
function formatPhone(phone) {
  return `${phone.slice(0, 2)} (${phone.slice(2, 5)}) ${phone.slice(5, 8)}-${phone.slice(8, 10)}-${phone.slice(10)}`;
}

// показывает номер на странице
function showPhone(phone) {
  if (!phone) {
    phoneLink.textContent = "не указан";
    phoneLink.removeAttribute("href");
    return;
  }
  phoneLink.textContent = formatPhone(phone);
  phoneLink.href = `tel:${phone}`;
}

function openPhoneForm() {
  phoneForm.classList.remove("hidden");
  phoneInput.value = "";
  phoneError.textContent = "";
  phoneInput.focus();
}

function closePhoneForm() {
  phoneForm.classList.add("hidden");
}

// проверяет номер в браузере и отправляет на сервер
async function savePhone(e) {
  e.preventDefault();
  const phone = phoneInput.value.replaceAll(" ", "");

  if (phone === "") {
    phoneError.textContent = "Введите номер телефона.";
    return;
  }

  if (!/^\+7\d{10}$/.test(phone)) {
    phoneError.textContent = "Введите номер как +7 701 123 45 67.";
    return;
  }

  try {
    const result = await sendPut(`${API_URL}/phone`, { phone: phone });
    showPhone(result.phone);
    closePhoneForm();
  } catch (error) {
    phoneError.textContent = errorText(error);
  }
}

phoneEdit.addEventListener("click", openPhoneForm);
phoneCancel.addEventListener("click", closePhoneForm);
phoneForm.addEventListener("submit", savePhone);


// ---------- Посещаемость ----------
const attPercent = document.querySelector("#att-percent");
const attBar = document.querySelector("#att-bar");
const attInfo = document.querySelector("#att-info");
const attMessage = document.querySelector("#att-message");

// считает и показывает посещаемость из данных сервера
function showAttendance(visited, total) {
  attInfo.textContent = `Посещено ${visited} из ${total} занятий`;

  if (total === 0) {
    attPercent.textContent = "0%";
    attMessage.textContent = "Занятий пока не было.";
    return;
  }

  const percent = Math.round((visited / total) * 100);
  const isGood = percent > 50;

  attPercent.textContent = `${percent}%`;
  attBar.value = percent;
  attMessage.textContent = isGood ? "Посещаемость в норме." : "Посещаемость ниже нормы.";
  attMessage.classList.toggle("good", isGood);
  attMessage.classList.toggle("bad", !isGood);
}


// ---------- Мои записи ----------
const bookingList = document.querySelector("#booking-list");
const bookingMessage = document.querySelector("#booking-message");
const bookingCount = document.querySelector("#booking-count");
const activeCount = document.querySelector("#active-count");

// создаёт одну запись в списке (только textContent, без innerHTML)
function createBooking(request) {
  const item = document.createElement("li");
  item.className = "booking";

  const time = document.createElement("p");
  time.className = "booking-time";
  const [year, month, day] = request.date.split("-");
  const date = document.createElement("strong");
  date.textContent = `${day}.${month}`;
  time.append(date, year);

  const text = document.createElement("div");
  text.className = "booking-text";
  const title = document.createElement("h3");
  title.className = "booking-title";
  title.textContent = request.sport;
  const note = document.createElement("p");
  note.className = "booking-place";
  note.textContent = request.message || "Пробное занятие";
  text.append(title, note);

  const status = document.createElement("span");
  status.className = "booking-status";
  status.textContent = "Заявка отправлена";

  item.append(time, text, status);
  return item;
}

// загружает с сервера заявки и оставляет только заявки этого студента
async function loadBookings(email) {
  try {
    const response = await fetch("/api/requests");
    if (!response.ok) {
      throw new Error("Не удалось загрузить записи.");
    }

    const requests = await response.json();
    const myRequests = requests.filter((request) => request.email.toLowerCase() === email.toLowerCase());

    bookingCount.textContent = myRequests.length;
    activeCount.textContent = myRequests.length;

    if (myRequests.length === 0) {
      bookingMessage.textContent = "У вас пока нет записей. Запишитесь через форму на главной.";
      return;
    }

    bookingMessage.textContent = "";
    myRequests.forEach((request) => {
      bookingList.append(createBooking(request));
    });
  } catch (error) {
    bookingMessage.textContent = errorText(error);
  }
}


// ---------- Загрузка профиля ----------
async function loadProfile() {
  try {
    const response = await fetch(API_URL);
    const student = await response.json();
    if (!response.ok) {
      throw new Error(student.error);
    }

    document.querySelector("#full-name").textContent = student.full_name;
    document.querySelector("#course").textContent = `${student.course} курс · ${student.specialty}`;
    const emailLink = document.querySelector("#email-link");
    emailLink.textContent = student.email;
    emailLink.href = `mailto:${student.email}`;

    document.querySelector("#student-id").textContent = student.student_id;
    document.querySelector("#faculty").textContent = student.faculty;
    document.querySelector("#specialty").textContent = student.specialty;
    document.querySelector("#group").textContent = `${student.course} курс, ${student.group_name}`;

    const pass = document.querySelector("#pass");
    pass.textContent = student.pass_active ? "Активен" : "Не активен";
    pass.classList.toggle("info-ok", student.pass_active);

    document.querySelector("#visited-count").textContent = student.visited;

    if (student.photo) {
      showPhoto(student.photo);
    } else {
      avatar.textContent = student.full_name.split(" ").slice(0, 2).map((word) => word[0]).join("");
    }

    showPhone(student.phone);
    showAttendance(student.visited, student.total);
    loadBookings(student.email);
  } catch (error) {
    console.error(error);
    document.querySelector("#full-name").textContent = "Профиль не загружен";
    bookingMessage.textContent = "";
    showServerError(errorText(error));
  }
}

loadProfile();

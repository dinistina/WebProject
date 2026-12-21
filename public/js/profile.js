const avatar = document.querySelector("#avatar");
const photoInput = document.querySelector("#photo");
const photoError = document.querySelector("#photo-error");

// показывает фото в аватаре
function showPhoto(photo) {
  avatar.style.backgroundImage = `url(${photo})`;
  avatar.textContent = "";
}

// меняет фото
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
    showPhoto(reader.result);
    localStorage.setItem("photo", reader.result);
  });
  reader.readAsDataURL(file);
}

photoInput.addEventListener("change", changePhoto);

const savedPhoto = localStorage.getItem("photo");
if (savedPhoto) {
  showPhoto(savedPhoto);
}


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
  phoneLink.textContent = formatPhone(phone);
  phoneLink.href = `tel:${phone}`;
}

// открывает форму
function openPhoneForm() {
  phoneForm.classList.remove("hidden");
  phoneInput.value = "";
  phoneError.textContent = "";
  phoneInput.focus();
}

// закрывает форму
function closePhoneForm() {
  phoneForm.classList.add("hidden");
}

// проверяет и сохраняет номер
function savePhone(e) {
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

  showPhone(phone);
  localStorage.setItem("phone", phone);
  closePhoneForm();
}

phoneEdit.addEventListener("click", openPhoneForm);
phoneCancel.addEventListener("click", closePhoneForm);
phoneForm.addEventListener("submit", savePhone);

const savedPhone = localStorage.getItem("phone");
if (savedPhone) {
  showPhone(savedPhone);
}


const visitedInput = document.querySelector("#visited");
const totalInput = document.querySelector("#total");
const attPercent = document.querySelector("#att-percent");
const attBar = document.querySelector("#att-bar");
const attMessage = document.querySelector("#att-message");

// показывает процент и сообщение
function showAttendance(percent, text, isGood) {
  attPercent.textContent = `${percent}%`;
  attBar.value = percent;
  attMessage.textContent = text;
  attMessage.classList.toggle("good", isGood);
  attMessage.classList.toggle("bad", !isGood);
}

// считает посещаемость
function calcAttendance() {
  const visited = Number(visitedInput.value);
  const total = Number(totalInput.value);

  if (total <= 0) {
    showAttendance(0, "Введите количество занятий.", false);
    return;
  }

  if (visited < 0 || visited > total) {
    showAttendance(0, "Посещений не может быть больше, чем занятий.", false);
    return;
  }

  const percent = Math.round((visited / total) * 100);

  if (percent > 50) {
    showAttendance(percent, "Посещаемость в норме.", true);
  } else {
    showAttendance(percent, "Посещаемость ниже нормы.", false);
  }
}

visitedInput.addEventListener("input", calcAttendance);
totalInput.addEventListener("input", calcAttendance);

calcAttendance();


// Мои записи: берём заявки с сервера (из базы) и показываем только мои
const MY_EMAIL = "timur.karlenov@narxoz.kz";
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

// загружает мои записи с сервера
async function loadBookings() {
  bookingMessage.textContent = "Загрузка…";

  try {
    const response = await fetch("/api/requests");
    if (!response.ok) {
      throw new Error("Server error " + response.status);
    }

    const requests = await response.json();
    const myRequests = requests.filter((request) => request.email.toLowerCase() === MY_EMAIL);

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
    console.error(error);
    bookingMessage.textContent = "Не удалось загрузить записи. Проверьте, что сервер запущен.";
  }
}

loadBookings();

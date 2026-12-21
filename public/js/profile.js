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

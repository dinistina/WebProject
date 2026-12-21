// admin.js — админ-панель: заявки, добавление и удаление секций.
// Всё через fetch + async/await. Данные посетителей выводим только через
// textContent (не innerHTML), чтобы чужой текст не стал HTML-кодом.

const requestsBody = document.querySelector("#requests-body");
const requestsStatus = document.querySelector("#requests-status");
const reloadButton = document.querySelector("#reload-requests");
const addForm = document.querySelector("#add-form");
const addMessage = document.querySelector("#add-message");
const addSubmit = document.querySelector("#add-submit");
const sportsList = document.querySelector("#sports-list");
const sportsStatus = document.querySelector("#sports-status");

// общий текст ошибки: TypeError у fetch значит «нет связи с сервером»
function errorText(err) {
  return err instanceof TypeError ? "нет соединения с сервером" : err.message;
}

function setStatus(element, text, isError) {
  element.textContent = text;
  element.hidden = text === "";
  element.classList.toggle("error", isError === true);
}

// ---------- Блок 1: заявки ----------
async function loadRequests() {
  setStatus(requestsStatus, "Загрузка…");
  requestsBody.replaceChildren();
  try {
    const response = await fetch("/api/requests");
    if (!response.ok) {
      throw new Error(`сервер ответил ${response.status}`);
    }
    const requests = await response.json();
    if (requests.length === 0) {
      setStatus(requestsStatus, "Заявок пока нет.");
      return;
    }
    setStatus(requestsStatus, "");
    requests.forEach((item) => {
      const tr = document.createElement("tr");
      const values = [item.id, item.name, item.email, item.sport, item.date, item.message, item.created_at];
      values.forEach((value) => {
        const td = document.createElement("td");
        td.textContent = value;
        tr.append(td);
      });
      requestsBody.append(tr);
    });
  } catch (err) {
    setStatus(requestsStatus, `Не удалось загрузить заявки (${errorText(err)}).`, true);
  }
}

reloadButton.addEventListener("click", loadRequests);

// ---------- Блок 3: список секций с кнопкой «Удалить» ----------
async function loadSports() {
  setStatus(sportsStatus, "Загрузка…");
  sportsList.replaceChildren();
  try {
    const response = await fetch("/api/sports");
    if (!response.ok) {
      throw new Error(`сервер ответил ${response.status}`);
    }
    const sports = await response.json();
    setStatus(sportsStatus, sports.length === 0 ? "Секций нет." : "");
    sports.forEach((sport) => {
      const li = document.createElement("li");
      const text = document.createElement("span");
      text.textContent = `${sport.name} — ${sport.place}, ${sport.days} ${sport.time}`;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "delete-btn";
      button.textContent = "Удалить";
      button.dataset.id = sport.id;
      button.dataset.name = sport.name;
      li.append(text, button);
      sportsList.append(li);
    });
  } catch (err) {
    setStatus(sportsStatus, `Не удалось загрузить секции (${errorText(err)}).`, true);
  }
}

// одно событие на весь список (делегирование)
sportsList.addEventListener("click", async (e) => {
  const button = e.target.closest(".delete-btn");
  if (!button) return;
  if (!confirm(`Удалить секцию «${button.dataset.name}»?`)) return;

  button.disabled = true;
  try {
    const response = await fetch(`/api/sports/${button.dataset.id}`, { method: "DELETE" });
    if (response.status === 404) {
      throw new Error("секция уже удалена");
    }
    if (!response.ok) {
      throw new Error(`сервер ответил ${response.status}`);
    }
    button.closest("li").remove();
  } catch (err) {
    button.disabled = false;
    setStatus(sportsStatus, `Не удалось удалить (${errorText(err)}).`, true);
  }
});

// ---------- Блок 2: добавить секцию ----------
function showAddMessage(text, isError) {
  addMessage.textContent = text;
  addMessage.hidden = false;
  addMessage.className = isError ? "admin-message error" : "admin-message ok";
}

addForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  // проверка в браузере
  addForm.querySelectorAll("input, select").forEach((field) => {
    field.classList.toggle("invalid", !field.checkValidity());
  });
  if (!addForm.checkValidity()) {
    showAddMessage("Заполните все поля правильно.", true);
    return;
  }

  const data = Object.fromEntries(new FormData(addForm));
  data.free = Number(data.free);

  addSubmit.disabled = true;
  try {
    const response = await fetch("/api/sports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || `сервер ответил ${response.status}`);
    }
    showAddMessage(`Секция «${result.name}» добавлена — она уже на главной странице.`, false);
    addForm.reset();
    loadSports();
  } catch (err) {
    showAddMessage(`Ошибка: ${errorText(err)}`, true);
  } finally {
    addSubmit.disabled = false;
  }
});

// ---------- Блок 4: посещаемость студентов ----------
const studentsBody = document.querySelector("#students-body");
const studentsStatus = document.querySelector("#students-status");

// процент посещаемости
function percentText(visited, total) {
  return total === 0 ? "—" : `${Math.round((visited / total) * 100)}%`;
}

// поле для числа (посещено или всего)
function createNumberInput(name, value, label) {
  const input = document.createElement("input");
  input.type = "number";
  input.min = "0";
  input.step = "1";
  input.name = name;
  input.value = value;
  input.className = "att-edit";
  input.setAttribute("aria-label", label);
  return input;
}

// одна строка таблицы: студент, поля и кнопка «Сохранить»
function createStudentRow(student) {
  const tr = document.createElement("tr");
  tr.dataset.id = student.id;

  const name = document.createElement("td");
  name.textContent = student.full_name;
  const group = document.createElement("td");
  group.textContent = student.group_name;

  const visitedCell = document.createElement("td");
  visitedCell.append(createNumberInput("visited", student.visited, `Посещено: ${student.full_name}`));
  const totalCell = document.createElement("td");
  totalCell.append(createNumberInput("total", student.total, `Всего: ${student.full_name}`));

  const percent = document.createElement("td");
  percent.className = "att-percent";
  percent.textContent = percentText(student.visited, student.total);

  const buttonCell = document.createElement("td");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "button save-att";
  button.textContent = "Сохранить";
  buttonCell.append(button);

  tr.append(name, group, visitedCell, totalCell, percent, buttonCell);
  return tr;
}

async function loadStudents() {
  setStatus(studentsStatus, "Загрузка…");
  studentsBody.replaceChildren();
  try {
    const response = await fetch("/api/students");
    if (!response.ok) {
      throw new Error(`сервер ответил ${response.status}`);
    }
    const students = await response.json();
    setStatus(studentsStatus, students.length === 0 ? "Студентов нет." : "");
    students.forEach((student) => {
      studentsBody.append(createStudentRow(student));
    });
  } catch (err) {
    setStatus(studentsStatus, `Не удалось загрузить студентов (${errorText(err)}).`, true);
  }
}

// одно событие на всю таблицу (делегирование)
studentsBody.addEventListener("click", async (e) => {
  const button = e.target.closest(".save-att");
  if (!button) return;

  const row = button.closest("tr");
  const visited = Number(row.querySelector("[name='visited']").value);
  const total = Number(row.querySelector("[name='total']").value);

  // проверка в браузере
  if (!Number.isInteger(visited) || !Number.isInteger(total) || visited < 0 || total < 0) {
    setStatus(studentsStatus, "Введите целые числа 0 или больше.", true);
    return;
  }
  if (visited > total) {
    setStatus(studentsStatus, "Посещений не может быть больше, чем занятий.", true);
    return;
  }

  button.disabled = true;
  try {
    const response = await fetch(`/api/students/${row.dataset.id}/attendance`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visited: visited, total: total })
    });
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || `сервер ответил ${response.status}`);
    }
    row.querySelector(".att-percent").textContent = percentText(result.visited, result.total);
    setStatus(studentsStatus, "Посещаемость сохранена.");
  } catch (err) {
    setStatus(studentsStatus, `Не удалось сохранить (${errorText(err)}).`, true);
  } finally {
    button.disabled = false;
  }
});

loadRequests();
loadSports();
loadStudents();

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

loadRequests();
loadSports();

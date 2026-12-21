// server.js — сервер Narxoz SportHub (Express + PostgreSQL, как в Lab 13 и Lab 14)
// Раздаёт сайт из папки public/ и отвечает JSON по адресам /api/...
// Запуск: npm install → создать .env → npm start → http://localhost:3000

require("dotenv").config();                    // читает пароль и настройки из .env
const express = require("express");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 3000;

// подключение к базе: все настройки берутся из .env, пароля в коде нет
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

app.use(express.json({ limit: "2mb" }));       // чтобы работал req.body (2mb — для фото профиля)
app.use(express.static("public"));             // сайт

const CATEGORIES = ["water", "combat", "fitness", "mind"];

// ---------- 1. GET /api/sports — все секции ----------
app.get("/api/sports", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, category, description AS "desc", place, days, time, free
       FROM sports ORDER BY id`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load sports" });
  }
});

// ---------- 2. POST /api/sports — добавить секцию (админка) ----------
app.post("/api/sports", async (req, res) => {
  const { name, category, desc, place, days, time, free } = req.body || {};

  if (!name || name.trim().length < 2) {
    return res.status(400).json({ error: "Name is required (min 2 characters)" });
  }
  if (!CATEGORIES.includes(category)) {
    return res.status(400).json({ error: "Category must be water, combat, fitness or mind" });
  }
  if (!desc || !place || !days || !time) {
    return res.status(400).json({ error: "Description, place, days and time are required" });
  }
  const freeNumber = Number(free);
  if (!Number.isInteger(freeNumber) || freeNumber < 0) {
    return res.status(400).json({ error: "Free places must be a whole number 0 or more" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO sports (name, category, description, place, days, time, free)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, name, category, description AS "desc", place, days, time, free`,
      [name.trim(), category, desc, place, days, time, freeNumber]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not save sport" });
  }
});

// ---------- 3. DELETE /api/sports/:id — удалить секцию (админка) ----------
app.delete("/api/sports/:id", async (req, res) => {
  try {
    const result = await pool.query("DELETE FROM sports WHERE id = $1", [Number(req.params.id)]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Sport not found" });
    }
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not delete sport" });
  }
});

// ---------- 4. POST /api/requests — заявка с формы на главной ----------
app.post("/api/requests", async (req, res) => {
  const { name, email, sport, date, message } = req.body || {};

  if (!name || name.trim().length < 2) {
    return res.status(400).json({ error: "Name is required (min 2 characters)" });
  }
  if (!email || !email.includes("@")) {
    return res.status(400).json({ error: "Email is not valid" });
  }
  if (!sport) {
    return res.status(400).json({ error: "Sport is required" });
  }
  const today = new Date().toISOString().slice(0, 10);
  if (!date || date < today) {
    return res.status(400).json({ error: "Date must be today or later" });
  }

  try {
    const found = await pool.query("SELECT free FROM sports WHERE name = $1", [sport]);
    if (found.rows.length === 0) {
      return res.status(400).json({ error: "This sport does not exist" });
    }
    if (found.rows[0].free === 0) {
      return res.status(400).json({ error: "No free places in this sport" });
    }

    const result = await pool.query(
      `INSERT INTO requests (name, email, sport, date, message)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, sport, to_char(date, 'YYYY-MM-DD') AS date, message`,
      [name.trim(), email, sport, date, message || ""]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not save request" });
  }
});

// ---------- 5. GET /api/requests — все заявки (админка) ----------
app.get("/api/requests", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, sport, to_char(date, 'YYYY-MM-DD') AS date, message,
              to_char(created_at, 'YYYY-MM-DD HH24:MI') AS created_at
       FROM requests ORDER BY id DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load requests" });
  }
});

// ---------- 6. GET /api/students/:id — данные профиля ----------
app.get("/api/students/:id", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM students WHERE id = $1", [Number(req.params.id)]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Student not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load profile" });
  }
});

// ---------- 7. PUT /api/students/:id/phone — сменить телефон ----------
app.put("/api/students/:id/phone", async (req, res) => {
  const phone = String((req.body || {}).phone || "").replaceAll(" ", "");

  if (!/^\+7\d{10}$/.test(phone)) {
    return res.status(400).json({ error: "Phone must look like +7 701 123 45 67" });
  }

  try {
    const result = await pool.query(
      "UPDATE students SET phone = $1 WHERE id = $2 RETURNING phone",
      [phone, Number(req.params.id)]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Student not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not save phone" });
  }
});

// ---------- 8. PUT /api/students/:id/photo — сменить фото ----------
app.put("/api/students/:id/photo", async (req, res) => {
  const photo = (req.body || {}).photo;

  if (typeof photo !== "string" || !photo.startsWith("data:image/")) {
    return res.status(400).json({ error: "Photo must be an image" });
  }
  if (photo.length > 1.5 * 1024 * 1024) {
    return res.status(400).json({ error: "Photo must be smaller than 1 MB" });
  }

  try {
    const result = await pool.query(
      "UPDATE students SET photo = $1 WHERE id = $2 RETURNING photo",
      [photo, Number(req.params.id)]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Student not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not save photo" });
  }
});

// ---------- 9. GET /api/students — все студенты (админка, посещаемость) ----------
app.get("/api/students", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, full_name, group_name, visited, total FROM students ORDER BY id"
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load students" });
  }
});

// ---------- 10. PUT /api/students/:id/attendance — выставить посещаемость (админка) ----------
app.put("/api/students/:id/attendance", async (req, res) => {
  const visited = Number((req.body || {}).visited);
  const total = Number((req.body || {}).total);

  if (!Number.isInteger(visited) || !Number.isInteger(total) || visited < 0 || total < 0) {
    return res.status(400).json({ error: "Visited and total must be whole numbers 0 or more" });
  }
  if (visited > total) {
    return res.status(400).json({ error: "Visited cannot be more than total" });
  }

  try {
    const result = await pool.query(
      "UPDATE students SET visited = $1, total = $2 WHERE id = $3 RETURNING id, visited, total",
      [visited, total, Number(req.params.id)]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Student not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not save attendance" });
  }
});

// Новости. Дата приходит в том же формате, что и в резервном JSON.
const newsFields = `id, title, category, text, to_char(date, 'YYYY-MM-DD') AS date,
                    views, likes, fire, cool, event_time AS "when", place, link`;

app.get("/api/news", async (req, res) => {
  const result = await pool.query(`SELECT ${newsFields} FROM news ORDER BY date DESC, id`);
  res.json(result.rows);
});

app.param("newsId", (req, res, next, value) => {
  if (!/^[1-9][0-9]*$/.test(value) || Number(value) > 2147483647) {
    return res.status(400).json({ error: "Некорректный ID новости" });
  }
  next();
});

async function sendNewsRow(res, sql, params) {
  const result = await pool.query(sql, params);
  if (!result.rowCount) {
    return res.status(404).json({ error: "Новость не найдена" });
  }
  res.json(result.rows[0]);
}

app.get("/api/news/:newsId", (req, res) => {
  return sendNewsRow(res, `SELECT ${newsFields}, details FROM news WHERE id = $1`,
    [req.params.newsId]);
});

app.post("/api/news/:newsId/views", (req, res) => {
  return sendNewsRow(res, "UPDATE news SET views = views + 1 WHERE id = $1 RETURNING views",
    [req.params.newsId]);
});

app.post("/api/news/:newsId/reactions", (req, res) => {
  const reaction = req.body?.reaction;
  if (!["likes", "fire", "cool"].includes(reaction)) {
    return res.status(400).json({ error: "Выберите likes, fire или cool" });
  }
  // Имя колонки берётся только из проверенного списка.
  return sendNewsRow(res,
    `UPDATE news SET ${reaction} = ${reaction} + 1 WHERE id = $1 RETURNING likes, fire, cool`,
    [req.params.newsId]);
});

// Express 5 передаёт сюда ошибки асинхронных обработчиков.
app.use("/api/news", (err, req, res, next) => {
  if (err.status === 400) {
    return res.status(400).json({ error: "Некорректный JSON" });
  }
  console.error(err);
  res.status(500).json({ error: "Не удалось выполнить запрос к базе новостей" });
});

app.listen(PORT, () => {
  console.log(`Server: http://localhost:${PORT}`);
});

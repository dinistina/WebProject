-- schema.sql — создаёт таблицы базы narxoz_sporthub (PostgreSQL)
-- Запуск: psql -U postgres -d narxoz_sporthub -f database/schema.sql

DROP TABLE IF EXISTS requests;
DROP TABLE IF EXISTS sports;

-- секции (карточки на главной)
CREATE TABLE sports (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  category    VARCHAR(30)  NOT NULL CHECK (category IN ('water', 'combat', 'fitness', 'mind')),
  description TEXT         NOT NULL,
  place       VARCHAR(100) NOT NULL,
  days        VARCHAR(50)  NOT NULL,
  time        VARCHAR(20)  NOT NULL,
  free        INTEGER      NOT NULL CHECK (free >= 0)
);

-- заявки на пробное занятие (форма на главной)
CREATE TABLE requests (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(100) NOT NULL CHECK (length(name) >= 2),
  email      VARCHAR(100) NOT NULL,
  sport      VARCHAR(100) NOT NULL,
  date       DATE         NOT NULL,
  message    TEXT,
  created_at TIMESTAMP    NOT NULL DEFAULT NOW()
);

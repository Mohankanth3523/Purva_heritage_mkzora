-- Purva Heritage CRM: initial schema (Cloudflare D1 / SQLite).
-- Timestamps are ISO-8601 UTC strings.

CREATE TABLE users (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  name             TEXT    NOT NULL,
  email            TEXT    NOT NULL UNIQUE COLLATE NOCASE,
  phone            TEXT,
  role             TEXT    NOT NULL CHECK (role IN ('owner', 'admin', 'employee')),
  password_hash    TEXT    NOT NULL,
  active           INTEGER NOT NULL DEFAULT 1,
  receives_leads   INTEGER NOT NULL DEFAULT 1,   -- in the round-robin for new website leads
  last_assigned_at TEXT,
  last_login_at    TEXT,
  created_at       TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at       TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE sessions (
  token_hash  TEXT    PRIMARY KEY,                -- SHA-256 of the cookie value; the raw token is never stored
  user_id     INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  expires_at  TEXT    NOT NULL,
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ip          TEXT,
  user_agent  TEXT
);
CREATE INDEX sessions_user ON sessions (user_id);

CREATE TABLE leads (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  name               TEXT    NOT NULL,
  phone              TEXT    NOT NULL,            -- normalised, e.g. +919876543210
  email              TEXT,
  interest           TEXT,
  budget             TEXT,
  preferred_time     TEXT,
  message            TEXT,
  source             TEXT    NOT NULL DEFAULT 'website',
  utm_source         TEXT,
  utm_medium         TEXT,
  utm_campaign       TEXT,
  landing_page       TEXT,
  referrer           TEXT,
  status             TEXT    NOT NULL DEFAULT 'new',
  assigned_to        INTEGER REFERENCES users (id) ON DELETE SET NULL,
  next_follow_up_at  TEXT,
  lost_reason        TEXT,
  consent_at         TEXT,                        -- when the visitor agreed to be contacted (website form)
  created_by         INTEGER REFERENCES users (id) ON DELETE SET NULL,
  created_at         TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at         TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  last_activity_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX leads_status      ON leads (status);
CREATE INDEX leads_assigned    ON leads (assigned_to, status);
CREATE INDEX leads_created     ON leads (created_at);
CREATE INDEX leads_phone       ON leads (phone);
CREATE INDEX leads_follow_up   ON leads (next_follow_up_at);

CREATE TABLE activities (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  lead_id     INTEGER NOT NULL REFERENCES leads (id) ON DELETE CASCADE,
  user_id     INTEGER REFERENCES users (id) ON DELETE SET NULL,
  type        TEXT    NOT NULL,
  body        TEXT,
  meta        TEXT,                               -- JSON
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX activities_lead ON activities (lead_id, created_at);

CREATE TABLE rate_limits (
  key       TEXT    PRIMARY KEY,
  count     INTEGER NOT NULL,
  reset_at  INTEGER NOT NULL                      -- unix seconds
);

CREATE TABLE settings (
  key    TEXT PRIMARY KEY,
  value  TEXT NOT NULL
);
INSERT INTO settings (key, value) VALUES ('auto_assign', '1');

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user','agent','tech','admin')),
  phone TEXT,
  avatar_url TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS pcs (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  details TEXT,
  added_at TEXT NOT NULL DEFAULT (datetime('now')),
  assigned_user_id TEXT NOT NULL,
  FOREIGN KEY (assigned_user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS demands (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('new','assigned','in_progress','completed','approved','fixed')) DEFAULT 'new',
  assigned_tech_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_tech_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_demands_user ON demands(user_id);
CREATE INDEX IF NOT EXISTS idx_demands_assigned ON demands(assigned_tech_id);

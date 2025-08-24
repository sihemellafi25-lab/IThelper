-- Insert base accounts (passwords will be set via backend seed logic if needed)
-- For simplicity, we insert minimal records; backend will upsert with hashed passwords.
INSERT OR IGNORE INTO users (id, name, email, password_hash, role, phone)
VALUES
  ('admin-1', 'Administrator', 'admin@bolt.local', 'TO_BE_HASHED', 'admin', '+1-555-0000'),
  ('agent-1', 'Agent Sarah', 'sarah@bolt.local', 'TO_BE_HASHED', 'agent', '+1-555-0001'),
  ('agent-2', 'Agent Ahmed', 'ahmed@bolt.local', 'TO_BE_HASHED', 'agent', '+1-555-0002'),
  ('tech-morad', 'Morad', 'morad@bolt.local', 'TO_BE_HASHED', 'tech', NULL),
  ('tech-soussi', 'Soussi', 'soussi@bolt.local', 'TO_BE_HASHED', 'tech', NULL),
  ('tech-hamdi', 'Hamdi', 'hamdi@bolt.local', 'TO_BE_HASHED', 'tech', NULL);

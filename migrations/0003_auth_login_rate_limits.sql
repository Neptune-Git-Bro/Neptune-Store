CREATE TABLE IF NOT EXISTS auth_login_attempts (
  id TEXT PRIMARY KEY,
  email_key TEXT NOT NULL,
  ip_key TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_auth_login_email_time ON auth_login_attempts(email_key,created_at);
CREATE INDEX IF NOT EXISTS idx_auth_login_ip_time ON auth_login_attempts(ip_key,created_at);
INSERT OR IGNORE INTO schema_migrations(version) VALUES ('0003_auth_login_rate_limits');

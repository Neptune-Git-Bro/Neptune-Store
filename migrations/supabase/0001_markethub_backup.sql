-- Isolated backup storage for MarketHub. This migration is applied to the
-- existing Neptune Reads Supabase project without changing its public tables.
CREATE SCHEMA IF NOT EXISTS markethub_backup;
REVOKE ALL ON SCHEMA markethub_backup FROM PUBLIC, anon, authenticated;
GRANT USAGE, CREATE ON SCHEMA markethub_backup TO service_role;

CREATE TABLE IF NOT EXISTS markethub_backup.backup_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_database text NOT NULL DEFAULT 'Cloudflare D1 markethub-db',
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  status text NOT NULL CHECK (status IN ('running','completed','failed')),
  d1_bookmark text,
  table_counts jsonb NOT NULL DEFAULT '{}'::jsonb,
  checksum text,
  error_message text
);

CREATE TABLE IF NOT EXISTS markethub_backup.snapshots (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  backup_run_id uuid NOT NULL REFERENCES markethub_backup.backup_runs(id) ON DELETE CASCADE,
  table_name text NOT NULL,
  row_key text NOT NULL,
  payload jsonb NOT NULL,
  captured_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (backup_run_id, table_name, row_key)
);

CREATE INDEX IF NOT EXISTS idx_markethub_backup_snapshots_run
  ON markethub_backup.snapshots(backup_run_id);

ALTER TABLE markethub_backup.backup_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE markethub_backup.snapshots ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA markethub_backup FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA markethub_backup TO service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA markethub_backup TO service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA markethub_backup
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO service_role;

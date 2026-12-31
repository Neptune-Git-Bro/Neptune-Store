CREATE OR REPLACE FUNCTION public.markethub_write_backup(
  p_token text,
  p_run_id uuid,
  p_rows jsonb,
  p_counts jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF p_run_id IS NULL OR jsonb_typeof(p_rows) <> 'array' OR jsonb_array_length(p_rows) > 10000 THEN
    RAISE EXCEPTION 'Invalid backup payload';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM vault.decrypted_secrets
    WHERE name = 'markethub_backup_token'
      AND decrypted_secret = p_token
  ) THEN
    RAISE EXCEPTION 'Unauthorized backup request';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM jsonb_to_recordset(p_rows) AS item(table_name text, row_key text, payload jsonb)
    WHERE item.table_name NOT IN (
      'sellers','customers','products','carts','cart_items',
      'customer_addresses','orders','order_items','payment_attempts','schema_migrations'
    ) OR item.row_key IS NULL OR item.row_key = ''
  ) THEN
    RAISE EXCEPTION 'Backup payload contains an invalid table or row key';
  END IF;

  INSERT INTO markethub_backup.backup_runs
    (id, source_database, started_at, completed_at, status, table_counts)
  VALUES
    (p_run_id, 'Cloudflare D1 markethub-db', now(), now(), 'completed', COALESCE(p_counts, '{}'::jsonb));

  INSERT INTO markethub_backup.snapshots
    (backup_run_id, table_name, row_key, payload)
  SELECT p_run_id, item.table_name, item.row_key, item.payload
  FROM jsonb_to_recordset(p_rows) AS item(table_name text, row_key text, payload jsonb);
END;
$function$;

REVOKE ALL ON FUNCTION public.markethub_write_backup(text, uuid, jsonb, jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.markethub_write_backup(text, uuid, jsonb, jsonb) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.markethub_write_backup(text, uuid, jsonb, jsonb) TO service_role;

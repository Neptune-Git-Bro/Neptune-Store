# MarketHub database backup

The primary marketplace database is Cloudflare D1. The `markethub-backup` Worker reads the ten MarketHub tables and sends a complete snapshot to the private `markethub_backup` schema in the Neptune Reads Supabase project.

- Schedule: daily at 02:00 UTC (03:00 in Nigeria).
- Authentication: a random token stored in Cloudflare Worker Secrets and Supabase Vault. It is never committed to this repository.
- Supabase writes: the `markethub-d1-backup` Edge Function validates the token through the restricted `markethub_write_backup` database function.
- The backup schema is private. The Edge Function is the only public ingress and it does not expose snapshot reads.
- D1 remains the live source of truth. Supabase is a recovery snapshot destination, not an application database.

The Worker source is in `workers/markethub-backup/index.ts`. Its deployed configuration is managed in Cloudflare. Do not commit credentials or change the backup token without rotating both Cloudflare and Supabase Vault.

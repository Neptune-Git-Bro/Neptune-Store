type BackupEnv = {
  DB: {
    prepare(query: string): {
      all<T extends Record<string, unknown>>(): Promise<{ results: T[] }>;
    };
  };
  SUPABASE_BACKUP_URL: string;
  BACKUP_TOKEN: string;
};

type ScheduledContext = {
  waitUntil(promise: Promise<unknown>): void;
};

const TABLE_KEYS: Record<string, string[]> = {
  sellers: ["id"],
  customers: ["id"],
  products: ["id"],
  carts: ["id"],
  cart_items: ["cart_id", "product_id"],
  customer_addresses: ["id"],
  orders: ["id"],
  order_items: ["id"],
  payment_attempts: ["id"],
  schema_migrations: ["version"]
};

async function runBackup(env: BackupEnv) {
  const rows: Array<{
    table_name: string;
    row_key: string;
    payload: Record<string, unknown>;
  }> = [];
  const counts: Record<string, number> = {};

  for (const [tableName, keyFields] of Object.entries(TABLE_KEYS)) {
    const result = await env.DB.prepare("SELECT * FROM " + tableName)
      .all<Record<string, unknown>>();
    const tableRows = result.results ?? [];
    counts[tableName] = tableRows.length;

    for (const row of tableRows) {
      const rowKey = keyFields.map((field) => String(row[field])).join(":");
      rows.push({ table_name: tableName, row_key: rowKey, payload: row });
    }
  }

  const runId = crypto.randomUUID();
  const response = await fetch(env.SUPABASE_BACKUP_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-backup-token": env.BACKUP_TOKEN
    },
    body: JSON.stringify({ runId, counts, rows })
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Supabase backup returned ${response.status}: ${detail.slice(0, 300)}`);
  }

  return { ...(await response.json()), tableCounts: counts };
}

export default {
  async fetch(request: Request, env: BackupEnv): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return Response.json({ worker: "markethub-backup", status: "ready" });
    }

    if (request.method === "POST" && url.pathname === "/run") {
      if (request.headers.get("Authorization") !== `Bearer ${env.BACKUP_TOKEN}`) {
        return new Response("Unauthorized", { status: 401 });
      }

      try {
        return Response.json(await runBackup(env));
      } catch (error) {
        console.error("MarketHub backup failed", error);
        return Response.json({ error: "Backup failed" }, { status: 502 });
      }
    }

    return new Response("Not found", { status: 404 });
  },

  scheduled(_controller: { cron: string }, env: BackupEnv, ctx: ScheduledContext): void {
    ctx.waitUntil(
      runBackup(env).catch((error) => {
        console.error("Scheduled MarketHub backup failed", error);
        throw error;
      })
    );
  }
};

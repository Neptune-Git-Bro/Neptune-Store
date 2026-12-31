/* global Deno */
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-backup-token",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405, headers: corsHeaders });
  }

  const backupToken = request.headers.get("x-backup-token");
  if (!backupToken || backupToken.length < 48) {
    return Response.json({ error: "Unauthorized" }, { status: 401, headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return Response.json({ error: "Backup service is not configured" }, { status: 500, headers: corsHeaders });
  }

  let payload: {
    runId?: string;
    counts?: Record<string, number>;
    rows?: Array<{ table_name: string; row_key: string; payload: Record<string, unknown> }>;
  };

  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON payload" }, { status: 400, headers: corsHeaders });
  }

  if (
    !payload.runId ||
    !Array.isArray(payload.rows) ||
    payload.rows.length > 10000 ||
    !payload.counts ||
    typeof payload.counts !== "object"
  ) {
    return Response.json({ error: "Invalid backup data" }, { status: 400, headers: corsHeaders });
  }

  const response = await fetch(`${supabaseUrl}/rest/v1/rpc/markethub_write_backup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": serviceRoleKey,
      "Authorization": `Bearer ${serviceRoleKey}`
    },
    body: JSON.stringify({
      p_token: backupToken,
      p_run_id: payload.runId,
      p_rows: payload.rows,
      p_counts: payload.counts
    })
  });

  if (!response.ok) {
    const detail = await response.text();
    console.error("Supabase backup RPC failed", response.status, detail.slice(0, 500));
    return Response.json({ error: "Backup could not be stored" }, { status: 502, headers: corsHeaders });
  }

  return Response.json(
    { ok: true, runId: payload.runId, rowsSaved: payload.rows.length },
    { headers: corsHeaders }
  );
});

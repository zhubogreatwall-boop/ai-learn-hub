import { NextResponse } from "next/server";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const PSQL = "D:\\Program Files\\PostgreSQL\\18\\bin\\psql.exe";

async function psql(sql: string): Promise<string> {
  const { stdout } = await execFileAsync(
    PSQL,
    ["-U", "postgres", "-h", "127.0.0.1", "-d", "aihub", "-t", "-A", "-F", "\t", "-c", sql],
    {
      env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD || "", PGCLIENTENCODING: "UTF8" },
      timeout: 20000,
      maxBuffer: 10 * 1024 * 1024,
      encoding: "utf8",
    }
  );
  return stdout;
}

type Row = {
  id: string;
  idea: string;
  status: string;
  kind: string;
  output: string;
  domain: string;
  source: string;
  priority: string;
  next: string;
  stage: string;
  sprint: string;
};

function parseRows(out: string): Row[] {
  const rows: Row[] = [];
  for (const line of out.split("\n")) {
    if (!line.trim()) continue;
    const p = line.split("\t");
    if (p.length < 11) continue;
    rows.push({
      id: p[0],
      idea: p[1],
      status: p[2],
      kind: p[3],
      output: p[4],
      domain: p[5],
      source: p[6],
      priority: p[7],
      next: p[8],
      stage: p[9],
      sprint: p[10],
    });
  }
  return rows;
}

export async function GET() {
  try {
    const out = await psql(
      `SELECT idea_id,
              replace(replace(idea, chr(10),' '), chr(9),' '),
              status, coalesce(kind,''), coalesce(output,''), coalesce(domain,''),
              coalesce(source,''), coalesce(priority,''),
              replace(replace(coalesce(next_action,''), chr(10),' '), chr(9),' '),
              stage, coalesce(sprint,'')
       FROM ideas
       ORDER BY created_at DESC`
    );
    return NextResponse.json({ ok: true, rows: parseRows(out) });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, stage } = body as { id?: string; stage?: string };
    const allowed = ["backlog", "this_week", "doing", "done", "archive"];
    if (!id || !stage || !allowed.includes(stage)) {
      return NextResponse.json({ ok: false, error: "id/stage 不合法" }, { status: 400 });
    }
    const safeId = id.replace(/'/g, "''");
    const extra =
      stage === "this_week"
        ? `, picked_at = COALESCE(picked_at, NOW())`
        : stage === "backlog"
        ? `, picked_at = NULL, sprint = NULL`
        : "";
    const out = await psql(
      `UPDATE ideas SET stage = '${stage}', updated_at = NOW()${extra} WHERE idea_id = '${safeId}' RETURNING idea_id, stage;`
    );
    return NextResponse.json({ ok: true, updated: out.trim() });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}

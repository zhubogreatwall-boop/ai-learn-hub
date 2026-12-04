import { NextResponse } from "next/server";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const PSQL = "D:\\Program Files\\PostgreSQL\\18\\bin\\psql.exe";

// 读一条灵感的完整信息（供 Studio 显示素材面板）
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const id = String(url.searchParams.get("id") || "").replace(/[^A-Za-z0-9_\-]/g, "");
    if (!id) return NextResponse.json({ ok: false, error: "缺少 id" }, { status: 400 });

    const sql = `SELECT idea_id,
                        idea,
                        coalesce(status,''), coalesce(priority,''), coalesce(domain,''), coalesce(kind,''),
                        coalesce(next_action,''), coalesce(doc_url,''), coalesce(doc_title,''), coalesce(stage,'')
                 FROM ideas WHERE idea_id = '${id}' LIMIT 1`;

    const { stdout } = await execFileAsync(PSQL, [
      "-U", "postgres", "-h", "127.0.0.1", "-d", "aihub", "-t", "-A", "-F", "\t", "-c", sql,
    ], {
      env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD || "", PGCLIENTENCODING: "UTF8" },
      maxBuffer: 10 * 1024 * 1024,
    });

    const line = String(stdout || "").split("\n").find((l) => l.trim());
    if (!line) return NextResponse.json({ ok: true, data: null });

    const p = line.split("\t");
    return NextResponse.json({
      ok: true,
      data: {
        ideaId: p[0] || "",
        idea: p[1] || "",
        status: p[2] || "",
        priority: p[3] || "",
        domain: p[4] || "",
        kind: p[5] || "",
        nextAction: p[6] || "",
        docUrl: p[7] || "",
        docTitle: p[8] || "",
        stage: p[9] || "",
      },
    });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: String(e?.message || e) }, { status: 500 });
  }
}

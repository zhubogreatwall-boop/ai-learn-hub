import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const PSQL = "D:\\Program Files\\PostgreSQL\\18\\bin\\psql.exe";

export const dynamic = "force-dynamic";

export default async function LearnLogPage() {
  let rows: string[][] = [];
  try {
    const { stdout } = await execFileAsync(PSQL, [
      "-U", "postgres", "-h", "127.0.0.1", "-d", "aihub", "-t", "-A", "-F", "\u0001", "-c",
      `SELECT coalesce(log_date,''), coalesce(title,''), coalesce(body,''), coalesce(creator_name,''),
              coalesce(source_url,''), coalesce(lesson,''), coalesce(tags,'')
       FROM learn_log ORDER BY id DESC`,
    ], {
      env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD || "", PGCLIENTENCODING: "UTF8" },
      maxBuffer: 10 * 1024 * 1024,
    });
    rows = String(stdout || "").split("\n").filter((l) => l.trim()).map((l) => l.split("\u0001"));
  } catch {}

  return (
    <div>
      <div className="page-overline">自媒体学习</div>
      <h1 className="page-title">📔 我的学习日志</h1>
      <p className="page-desc">
        每次学完记一条：学了谁、学到什么、我怎么用。日积月累就是《自媒体学习攻略》。
      </p>

      {rows.length === 0 && (
        <div className="card" style={{ padding: "20px 22px", opacity: 0.7 }}>
          <p className="card-summary" style={{ margin: 0 }}>
            还没有记录。学完一条视频后告诉斗篷「记一条日志：学了XX，学到XX」，我就写进来。
          </p>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 8 }}>
        {rows.map((r, i) => (
          <article key={i} className="card">
            <div className="card-meta" style={{ marginBottom: 6 }}>
              <span className="tag tag-accent">{r[0] || "未标日期"}</span>
              {r[3] && <span className="tag tag-gray">{r[3]}</span>}
            </div>
            <h3 className="card-title" style={{ margin: 0, fontSize: 16 }}>{r[1]}</h3>
            {r[2] && <p className="card-summary" style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>{r[2]}</p>}
            {r[5] && (
              <div style={{ marginTop: 10, padding: "10px 12px", background: "rgba(120,180,255,.08)", borderRadius: 8 }}>
                <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 4 }}>💡 我学到的</div>
                <div style={{ fontSize: 14 }}>{r[5]}</div>
              </div>
            )}
            {r[6] && (
              <div className="card-meta" style={{ marginTop: 8, flexWrap: "wrap", gap: 4 }}>
                {r[6].split(",").filter(Boolean).map((t) => (
                  <span key={t} className="tag tag-gray" style={{ fontSize: 11 }}>#{t.trim()}</span>
                ))}
              </div>
            )}
            {r[4] && (
              <div style={{ marginTop: 8 }}>
                <a href={r[4]} target="_blank" rel="noreferrer" className="tag tag-gray" style={{ textDecoration: "none" }}>
                  ▶ 原视频
                </a>
              </div>
            )}
          </article>
        ))}
      </div>

      <p className="page-desc" style={{ marginTop: 24, opacity: 0.6 }}>
        共 {rows.length} 条 · <a href="/creators" style={{ color: "inherit" }}>← 博主库</a>
      </p>
    </div>
  );
}

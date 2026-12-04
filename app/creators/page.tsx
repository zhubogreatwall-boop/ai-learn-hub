import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const PSQL = "D:\\Program Files\\PostgreSQL\\18\\bin\\psql.exe";

export const dynamic = "force-dynamic";

export default async function CreatorsPage() {
  let rows: { id: string; name: string; platform: string; url: string; tags: string; notes: string; category: string }[] = [];
  try {
    const sql = `SELECT id, name, coalesce(platform,''), coalesce(url,''), coalesce(learn_tags,''), coalesce(notes,''), coalesce(category,'')
                 FROM creators ORDER BY category, id`;
    const { stdout } = await execFileAsync(PSQL, [
      "-U", "postgres", "-h", "127.0.0.1", "-d", "aihub", "-t", "-A", "-F", "\u0001", "-c", sql,
    ], {
      env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD || "", PGCLIENTENCODING: "UTF8" },
      maxBuffer: 10 * 1024 * 1024,
    });
    for (const line of String(stdout || "").split("\n")) {
      if (!line.trim()) continue;
      const p = line.split("\u0001");
      rows.push({ id: p[0] || "", name: p[1] || "", platform: p[2] || "", url: p[3] || "", tags: p[4] || "", notes: p[5] || "", category: p[6] || "" });
    }
  } catch {}

  const cats: Record<string, typeof rows> = {};
  for (const r of rows) {
    const c = r.category || "未分类";
    (cats[c] = cats[c] || []).push(r);
  }

  return (
    <div>
      <div className="page-overline">自媒体学习</div>
      <h1 className="page-title">🎯 自媒体学习</h1>
      <p className="page-desc">
        对标博主收藏：学什么、怎么学、我现在的对照。不是收藏夹，是「心理表征库」。
      </p>

      {Object.keys(cats).length === 0 && <p className="page-desc">暂无数据</p>}

      {Object.entries(cats).map(([cat, list]) => (
        <section key={cat} style={{ marginBottom: 28 }}>
          <h2 className="page-overline" style={{ marginBottom: 10 }}>{cat}</h2>
          <div className="space-y-3">
            {list.map((r) => (
              <article key={r.name} className="card">
                <h3 className="card-title" style={{ margin: 0 }}>
                  <a href={"/creators/" + r.id} style={{ color: "inherit", textDecoration: "none" }}>{r.name} →</a>
                  {r.platform && (
                    <span className="tag tag-gray" style={{ marginLeft: 8 }}>{r.platform}</span>
                  )}
                </h3>
                {r.tags && (
                  <div className="card-meta" style={{ marginTop: 6, flexWrap: "wrap", gap: 6 }}>
                    {r.tags.split(",").filter(Boolean).map((t) => (
                      <span key={t} className="tag tag-accent">学：{t.trim()}</span>
                    ))}
                  </div>
                )}
                {r.notes && (
                  <p className="card-summary" style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>{r.notes}</p>
                )}
                {r.url && (
                  <div style={{ marginTop: 8 }}>
                    <a href={r.url} target="_blank" rel="noreferrer" className="tag tag-gray" style={{ textDecoration: "none" }}>
                      🔗 打开主页
                    </a>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      ))}

      <p className="page-desc" style={{ marginTop: 24, opacity: 0.6 }}>
        共 {rows.length} 位 · 记录在 PG aihub.creators
      </p>
    </div>
  );
}

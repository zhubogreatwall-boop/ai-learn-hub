import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { notFound } from "next/navigation";

const execFileAsync = promisify(execFile);
const PSQL = "D:\\Program Files\\PostgreSQL\\18\\bin\\psql.exe";

export const dynamic = "force-dynamic";

async function query(sql: string) {
  const { stdout } = await execFileAsync(PSQL, [
    "-U", "postgres", "-h", "127.0.0.1", "-d", "aihub", "-t", "-A", "-F", "\u0001", "-c", sql,
  ], {
    env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD || "", PGCLIENTENCODING: "UTF8" },
    maxBuffer: 10 * 1024 * 1024,
  });
  return String(stdout || "").split("\n").filter((l) => l.trim()).map((l) => l.split("\u0001"));
}

export default async function CreatorDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cid = parseInt(id, 10);
  if (Number.isNaN(cid)) notFound();

  let creator: string[] | null = null;
  let works: string[][] = [];
  try {
    const c = await query(
      `SELECT name, coalesce(platform,''), coalesce(url,''), coalesce(learn_tags,''), coalesce(notes,''), coalesce(category,'')
       FROM creators WHERE id = ${cid}`
    );
    creator = c[0] || null;
    works = await query(
      `SELECT coalesce(title,''), coalesce(url,''), coalesce(platform,''), coalesce(learn_tags,''), coalesce(notes,''), coalesce(published_at,'')
       FROM works WHERE creator_id = ${cid} ORDER BY id DESC`
    );
  } catch {}

  if (!creator) notFound();

  return (
    <div>
      <div className="page-overline">自媒体学习 / {creator[5] || ""}</div>
      <h1 className="page-title">{creator[0]}</h1>
      {creator[1] && <p className="page-desc">平台：{creator[1]}</p>}

      {creator[3] && (
        <div className="card" style={{ marginBottom: 16, padding: "14px 16px" }}>
          <div className="card-meta" style={{ flexWrap: "wrap", gap: 6 }}>
            {creator[3].split(",").filter(Boolean).map((t) => (
              <span key={t} className="tag tag-accent">学：{t.trim()}</span>
            ))}
          </div>
          {creator[4] && (
            <p className="card-summary" style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>{creator[4]}</p>
          )}
          {creator[2] && (
            <div style={{ marginTop: 8 }}>
              <a href={creator[2]} target="_blank" rel="noreferrer" className="tag tag-gray" style={{ textDecoration: "none" }}>
                🔗 打开主页
              </a>
            </div>
          )}
        </div>
      )}

      <div className="page-overline" style={{ marginBottom: 10 }}>作品收藏（{works.length}）</div>

      {works.length === 0 && <p className="page-desc">还没有作品</p>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
        {works.map((w) => (
          <article key={w[0]} className="card" style={{ display: "flex", flexDirection: "column" }}>
            <h3 className="card-title" style={{ margin: 0, fontSize: 15 }}>{w[0]}</h3>
            {w[2] && (
              <div className="card-meta" style={{ marginTop: 4 }}>
                <span className="tag tag-gray">{w[2]}</span>
                {w[5] && <span>{w[5]}</span>}
              </div>
            )}
            {w[3] && (
              <div className="card-meta" style={{ marginTop: 6, flexWrap: "wrap", gap: 4 }}>
                {w[3].split(",").filter(Boolean).map((t) => (
                  <span key={t} className="tag tag-accent" style={{ fontSize: 11 }}>{t.trim()}</span>
                ))}
              </div>
            )}
            {w[4] && (
              <p className="card-summary" style={{ marginTop: 8, flexGrow: 1, fontSize: 13 }}>{w[4]}</p>
            )}
            {w[1] && (
              <div style={{ marginTop: 10 }}>
                <a href={w[1]} target="_blank" rel="noreferrer" className="tag tag-gray" style={{ textDecoration: "none" }}>
                  ▶ 打开原视频
                </a>
              </div>
            )}
          </article>
        ))}
      </div>

      <p className="page-desc" style={{ marginTop: 24, opacity: 0.6 }}>
        <a href="/creators" style={{ color: "inherit" }}>← 返回全部博主</a>
      </p>
    </div>
  );
}

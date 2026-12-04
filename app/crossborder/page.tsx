import { execFile } from "node:child_process";
import { promisify } from "node:util";
import Link from "next/link";

const execFileAsync = promisify(execFile);
const PSQL = "D:\\Program Files\\PostgreSQL\\18\\bin\\psql.exe";

export const dynamic = "force-dynamic";

type Ref = { id: string; title: string; author: string; platform: string; url: string; tags: string; summary: string; docPath: string; episode: string };

async function loadRefs(): Promise<Ref[]> {
  const rows: Ref[] = [];
  try {
    const sql = `SELECT id, coalesce(title,''), coalesce(author,''), coalesce(platform,''), coalesce(url,''),
                        coalesce(tags,''), coalesce(summary,''), coalesce(doc_path,''), coalesce(episode::text,'')
                 FROM cb_refs ORDER BY author, coalesce(episode, 999), id`;
    const { stdout } = await execFileAsync(
      PSQL,
      ["-U", "postgres", "-h", "127.0.0.1", "-d", "aihub", "-t", "-A", "-F", "\u0001", "-c", sql],
      {
        env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD || "", PGCLIENTENCODING: "UTF8" },
        maxBuffer: 10 * 1024 * 1024,
      },
    );
    for (const line of String(stdout || "").split("\n")) {
      if (!line.trim()) continue;
      const p = line.split("\u0001");
      rows.push({
        id: p[0] || "", title: p[1] || "", author: p[2] || "", platform: p[3] || "",
        url: p[4] || "", tags: p[5] || "", summary: p[6] || "", docPath: p[7] || "",
        episode: p[8] || "",
      });
    }
  } catch {}
  return rows;
}

export default async function CrossBorderPage() {
  const rows = await loadRefs();

  const groups: Record<string, Ref[]> = {};
  for (const r of rows) {
    const k = r.author || "未标注";
    (groups[k] = groups[k] || []).push(r);
  }

  return (
    <div>
      <div className="page-overline">Cross-border Learning</div>
      <h1 className="page-title">🛒 跨境电商学习</h1>
      <p className="page-desc">
        做跨境的人讲的干货，一条一张卡片：<strong>点卡片看原视频链接 + 整理稿全文</strong>。
        目前收录独立站、TikTok 平台店两条主线，按作者分组。
      </p>

      <div className="mb-4 flex items-center gap-2 flex-wrap text-[12px] text-[var(--text-muted)]">
        <span className="tag tag-accent">共 {rows.length} 条</span>
        <span className="tag tag-gray">{Object.keys(groups).length} 个作者</span>
        <span className="tag tag-green">有整理稿 {rows.filter((r) => r.docPath).length} 条</span>
      </div>

      {Object.entries(groups).map(([author, list]) => (
        <div key={author} className="mb-7">
          <h2 className="section-title mb-2">👤 {author} <span className="text-[11px] text-[var(--text-faint)]">（{list.length} 条）</span></h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 12 }}>
            {list.map((r) => (
              <Link
                key={r.id}
                href={`/crossborder/${r.id}`}
                className="card"
                style={{ textDecoration: "none", display: "block", padding: 14 }}
              >
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
                  {r.episode ? <span className="tag tag-accent" style={{ fontSize: 11 }}>第 {r.episode} 集</span> : null}
                  <span className="tag tag-blue" style={{ fontSize: 11 }}>{r.platform || "抖音"}</span>
                  {r.tags.split(/[,，]/).filter(Boolean).slice(0, 4).map((t) => (
                    <span key={t} className="tag tag-gray" style={{ fontSize: 11 }}>{t.trim()}</span>
                  ))}
                  {r.docPath ? (
                    <span className="tag tag-green" style={{ fontSize: 11 }}>📄 有整理稿</span>
                  ) : (
                    <span className="tag tag-gray" style={{ fontSize: 11 }}>整理中</span>
                  )}
                </div>

                <h3 style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.55, margin: 0, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  {r.title}
                </h3>

                <p className="text-[11.5px] text-[var(--text-muted)]" style={{ marginTop: 8, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  {r.summary}
                </p>

                <div className="text-[11px] text-[var(--text-faint)]" style={{ marginTop: 8 }}>🔗 原视频 {r.url}</div>
              </Link>
            ))}
          </div>
        </div>
      ))}

      {rows.length === 0 && (
        <div className="card">还没有收录。把链接发我，我整理后加进来。</div>
      )}
    </div>
  );
}

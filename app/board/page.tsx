import { execFile } from "node:child_process";
import { promisify } from "node:util";
import Link from "next/link";
import { clientSets } from "../data/projects";
import { updateStage } from "./actions";

const execFileAsync = promisify(execFile);
const PSQL = "D:\\Program Files\\PostgreSQL\\18\\bin\\psql.exe";

export const dynamic = "force-dynamic";

type Row = {
  id: string;
  idea: string;
  priority: string;
  domain: string;
  output: string;
  stage: string;
  docUrl: string;
  docTitle: string;
};

const COLUMNS: { key: string; label: string; hint: string }[] = [
  { key: "inspiration", label: "💡 灵感", hint: "所有想法，等挑选" },
  { key: "writing", label: "✍️ 写稿中", hint: "选中了，正在写文案/脚本" },
  { key: "shooting", label: "🎬 拍摄", hint: "脚本定了，拍素材" },
  { key: "editing", label: "✂️ 剪辑", hint: "素材拍完，后期制作" },
  { key: "published", label: "🚀 已发布", hint: "上线了" },
];

const PRIORITY_STYLE: Record<string, string> = {
  高: "tag-accent",
  中: "tag-blue",
  低: "tag-gray",
};

async function loadRows(): Promise<Row[]> {
  const { stdout } = await execFileAsync(
    PSQL,
    [
      "-U", "postgres", "-h", "127.0.0.1", "-d", "aihub",
      "-t", "-A", "-F", "\t", "-c",
      `SELECT idea_id,
              replace(replace(idea, chr(10),' '), chr(9),' '),
              coalesce(priority,''), coalesce(domain,''), coalesce(output,''), stage,
              coalesce(doc_url,''), coalesce(doc_title,'')
       FROM ideas ORDER BY created_at DESC`,
    ],
    {
      env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD || "", PGCLIENTENCODING: "UTF8" },
      timeout: 20000,
      maxBuffer: 10 * 1024 * 1024,
      encoding: "utf8",
    }
  );
  const rows: Row[] = [];
  for (const line of stdout.split("\n")) {
    if (!line.trim()) continue;
    const p = line.split("\t");
    if (p.length < 8) continue;
    rows.push({
      id: p[0], idea: p[1], priority: p[2], domain: p[3], output: p[4], stage: p[5],
      docUrl: p[6], docTitle: p[7],
    });
  }
  return rows;
}

export default async function BoardPage() {
  let rows: Row[] = [];
  let error = "";
  try {
    rows = await loadRows();
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }

  const grouped: Record<string, Row[]> = {};
  for (const c of COLUMNS) grouped[c.key] = [];
  for (const r of rows) {
    const k = grouped[r.stage] ? r.stage : "inspiration";
    grouped[k].push(r);
  }

  return (
    <div>
      <div className="page-overline">灵感看板</div>
      <h1 className="page-title">🗂️ 灵感看板</h1>
      <p className="page-desc">
        敏捷式管理：从「灵感池」挑到「本周」，做完进「完成」。点卡片上的按钮改状态（改完自动刷新）。
      </p>

      {/* 项目集分栏：客户项目与内容灵感分开 */}
      <div className="mb-5 rounded-xl border border-sky-700 bg-sky-950/30 p-4">
        <div className="flex items-baseline justify-between gap-2 flex-wrap">
          <h2 className="text-[15px] font-semibold text-sky-200">
            🧩 项目集（客户交付 · 与内容灵感分开）
          </h2>
          <Link href="/projects" className="text-[12.5px] text-sky-300">
            查看全部项目集 →
          </Link>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {clientSets.map((c) => (
            <Link
              key={c.id}
              href={`/projects/${c.id}`}
              className="block rounded-lg border border-slate-700 bg-slate-900/40 px-3 py-2 hover:border-sky-500 no-underline"
            >
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[13.5px] font-semibold text-slate-100">
                  {c.client}
                </span>
                <span className={`tag ${c.status === "进行中" ? "tag-green" : "tag-gray"}`}>
                  {c.status}
                </span>
              </div>
              <div className="mt-0.5 text-[11.5px] text-slate-500">
                {c.industry} · {c.projects.length} 个项目
              </div>
            </Link>
          ))}
        </div>
      </div>

      {error && (
        <div className="card" style={{ borderColor: "#e5484d", marginBottom: 12 }}>
          <span style={{ color: "#e5484d" }}>⚠️ {error}</span>
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(240px, 1fr))",
          gap: 12,
          alignItems: "start",
        }}
      >
        {COLUMNS.map((col) => (
          <div key={col.key} className="card" style={{ minHeight: 200, padding: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong>{col.label}</strong>
              <span className="tag tag-gray">{grouped[col.key].length}</span>
            </div>
            <p className="card-meta" style={{ marginTop: 4, fontSize: 12, opacity: 0.7 }}>
              {col.hint}
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
              {grouped[col.key].map((r) => (
                <div
                  key={r.id}
                  style={{
                    border: "1px solid rgba(128,128,128,0.25)",
                    borderRadius: 8,
                    padding: 8,
                    background: "rgba(128,128,128,0.06)",
                  }}
                >
                  <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 4 }}>
                    <span className={`tag ${PRIORITY_STYLE[r.priority] || "tag-gray"}`}>
                      {r.priority || "—"}
                    </span>
                    {r.domain && <span className="tag tag-gray">{r.domain}</span>}
                  </div>
                  <div style={{ fontSize: 13, lineHeight: 1.5 }}>{r.idea}</div>

                  {r.docUrl && (
                    <a
                      href={r.docUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="tag tag-accent"
                      style={{ display: "inline-block", marginTop: 6 }}
                    >
                      📄 {r.docTitle || "稿子"} ↗
                    </a>
                  )}

                  <div style={{ display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
                    {col.key === "inspiration" && (
                      <form action={updateStage}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="stage" value="writing" />
                        <button className="tag tag-gray" type="submit">✍️ 开始写稿</button>
                      </form>
                    )}
                    {col.key === "writing" && (
                      <form action={updateStage}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="stage" value="shooting" />
                        <button className="tag tag-gray" type="submit">🎬 稿好了，去拍</button>
                      </form>
                    )}
                    {col.key === "shooting" && (
                      <form action={updateStage}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="stage" value="editing" />
                        <button className="tag tag-gray" type="submit">✂️ 拍完，去剪辑</button>
                      </form>
                    )}
                    {col.key === "editing" && (
                      <form action={updateStage}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="stage" value="published" />
                        <button className="tag tag-gray" type="submit">🚀 发布</button>
                      </form>
                    )}
                    {col.key !== "inspiration" && (
                      <form action={updateStage}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="stage" value="inspiration" />
                        <button className="tag tag-gray" type="submit">↩ 退回灵感</button>
                      </form>
                    )}
                  </div>
                </div>
              ))}
              {grouped[col.key].length === 0 && (
                <p style={{ fontSize: 12, opacity: 0.5 }}>（空）</p>
              )}
            </div>
          </div>
        ))}
      </div>

      <p className="page-desc" style={{ marginTop: 20, opacity: 0.6 }}>
        共 {rows.length} 条 · 数据存 PostgreSQL aihub.ideas · 每周挑选几条规定待你定
      </p>
    </div>
  );
}

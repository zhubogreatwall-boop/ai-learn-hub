import { execFile } from "node:child_process";
import { promisify } from "node:util";
import Link from "next/link";
import { notFound } from "next/navigation";
import fs from "node:fs";
import { renderMarkdown } from "@/lib/wiki";

const execFileAsync = promisify(execFile);
const PSQL = "D:\\Program Files\\PostgreSQL\\18\\bin\\psql.exe";

export const dynamic = "force-dynamic";

export default async function CrossBorderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  let row: { title: string; author: string; platform: string; url: string; tags: string; summary: string; docPath: string; episode: string } | null = null;
  try {
    const sql = `SELECT coalesce(title,''), coalesce(author,''), coalesce(platform,''), coalesce(url,''),
                        coalesce(tags,''), coalesce(summary,''), coalesce(doc_path,''), coalesce(episode::text,'')
                 FROM cb_refs WHERE id = ${Number(id)} LIMIT 1`;
    const { stdout } = await execFileAsync(
      PSQL,
      ["-U", "postgres", "-h", "127.0.0.1", "-d", "aihub", "-t", "-A", "-F", "\u0001", "-c", sql],
      { env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD || "", PGCLIENTENCODING: "UTF8" }, maxBuffer: 5 * 1024 * 1024 },
    );
    const line = String(stdout || "").trim();
    if (line) {
      const p = line.split("\u0001");
      row = { title: p[0] || "", author: p[1] || "", platform: p[2] || "", url: p[3] || "", tags: p[4] || "", summary: p[5] || "", docPath: p[6] || "", episode: p[7] || "" };
    }
  } catch {}
  if (!row) notFound();

  let mdHtml = "";
  let mdExists = false;
  if (row.docPath && row.docPath.toLowerCase().endsWith(".md")) {
    try {
      mdHtml = renderMarkdown(fs.readFileSync(row.docPath, "utf8"));
      mdExists = true;
    } catch {}
  }

  return (
    <div>
      <div className="mb-3 text-[12px] text-[var(--text-faint)]">
        <Link href="/crossborder">← 跨境电商学习</Link>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {row.episode ? <span className="tag tag-accent">第 {row.episode} 集</span> : null}
        <span className="tag tag-blue">{row.platform || "抖音"}</span>
        <span className="tag tag-gray">{row.author}</span>
        {row.tags.split(/[,，]/).filter(Boolean).map((t) => (
          <span key={t} className="tag tag-gray">{t.trim()}</span>
        ))}
      </div>

      <h1 className="page-title mt-3" style={{ fontSize: 22, lineHeight: 1.5 }}>{row.title}</h1>
      <p className="page-desc">{row.summary}</p>

      <div className="card mb-5">
        <div className="text-[12px] text-[var(--text-faint)] mb-1">🔗 原视频</div>
        <a href={row.url} target="_blank" rel="noreferrer" className="text-[12.5px]" style={{ color: "var(--accent)", wordBreak: "break-all" }}>
          {row.url}
        </a>
        {row.docPath ? (
          <div className="mt-3 font-mono text-[11px] text-[var(--text-muted)]">
            整理稿：{row.docPath} {mdExists ? "✅" : "⚠️ 文件不存在"}
          </div>
        ) : null}
      </div>

      {mdExists ? (
        <>
          <h2 className="section-title mb-2">📄 整理稿全文</h2>
          <article className="prose" dangerouslySetInnerHTML={{ __html: mdHtml }} />
        </>
      ) : (
        <div className="rounded-lg border border-[var(--border)] bg-[var(--panel)] p-4 text-[12.5px] text-[var(--text-muted)]">
          这条的整理稿还在生成中（抖音转写 + 整理需要几分钟）。原视频链接在上面，可以先看原片。
        </div>
      )}
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import fs from "node:fs";
import { ideas } from "../../data/ideas";
import { renderMarkdown } from "@/lib/wiki";

export const dynamic = "force-dynamic";

const PLATFORM_COLOR: Record<string, string> = {
  小红书: "tag-red",
  抖音: "tag-blue",
  YouTube: "tag-amber",
  B站: "tag-blue",
  微信: "tag-green",
  飞书: "tag-amber",
  GitHub: "tag-gray",
  自己: "tag-green",
  学习材料: "tag-gray",
  海外: "tag-amber",
  别人: "tag-gray",
  未标注: "tag-gray",
};

function extractUrls(text: string): string[] {
  const m = text.match(/https?:\/\/[^\s，。、"'）)】]+/g) || [];
  return Array.from(new Set(m)).slice(0, 5);
}

export default async function IdeaDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const it = ideas.find((x) => x.id === id);
  if (!it) notFound();

  let mdHtml = "";
  let mdPath = "";
  let mdExists = false;
  const du = (it.docUrl || "").trim();
  if (du && du.toLowerCase().endsWith(".md")) {
    mdPath = du;
    try {
      mdHtml = renderMarkdown(fs.readFileSync(mdPath, "utf8"));
      mdExists = true;
    } catch {
      mdExists = false;
    }
  }

  const urls = extractUrls(it.idea || "");
  const created = it.created ? new Date(it.created * 1000).toISOString().slice(0, 10) : "";

  return (
    <div>
      <div className="mb-3 text-[12px] text-[var(--text-faint)]">
        <Link href="/ideas">← 返回灵感库</Link>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className={`tag ${PLATFORM_COLOR[it.platform] || "tag-gray"}`}>{it.platform || "未标注"}</span>
        <span className="tag tag-accent">{it.kind || "想法"}</span>
        {created && <span className="tag tag-gray">{created}</span>}
      </div>

      <h1 className="page-title mt-3" style={{ fontSize: 22, lineHeight: 1.5 }}>{it.idea}</h1>

      {urls.length > 0 && (
        <div className="card mb-4">
          <div className="text-[12px] text-[var(--text-faint)] mb-2">🔗 原始链接</div>
          <ul className="text-[12.5px]" style={{ wordBreak: "break-all" }}>
            {urls.map((u) => (
              <li key={u} style={{ marginBottom: 6 }}>
                <a href={u} target="_blank" rel="noreferrer" style={{ color: "var(--accent)" }}>{u}</a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {(it.next || mdPath) && (
        <div className="card mb-5 text-[12.5px]">
          {it.next ? (<div className="mb-1"><span className="text-[var(--text-faint)]">下一步：</span>{it.next}</div>) : null}
          {mdPath ? (
            <div className="font-mono text-[11px] text-[var(--text-muted)]">
              原文：{mdPath} {mdExists ? "✅" : "⚠️ 文件不存在"}
            </div>
          ) : null}
        </div>
      )}

      {mdExists ? (
        <>
          <h2 className="section-title mb-2">📄 整理稿全文</h2>
          <article className="prose" dangerouslySetInnerHTML={{ __html: mdHtml }} />
        </>
      ) : (
        <div className="rounded-lg border border-[var(--border)] bg-[var(--panel)] p-4 text-[12.5px] text-[var(--text-muted)]">
          这条没有关联整理稿文件。原文通常在 <code>D:\hermes\文案提取\</code> 对应目录里。
        </div>
      )}

      <div className="mt-8 flex flex-wrap gap-2">
        <Link href={`/studio-app/index.html?idea=${it.id}`} className="tag tag-accent">✍️ 用它写文案</Link>
      </div>
    </div>
  );
}

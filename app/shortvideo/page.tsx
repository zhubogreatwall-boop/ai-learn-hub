import Link from "next/link";
import fs from "node:fs";
import path from "node:path";
import { renderMarkdown } from "@/lib/wiki";

export const dynamic = "force-dynamic";

const DIR = "content/shortvideo";

function readArticles() {
  const dir = path.join(process.cwd(), DIR);
  let files: string[] = [];
  try {
    files = fs.readdirSync(dir).filter((f) => f.endsWith(".md")).sort();
  } catch {
    files = [];
  }
  return files.map((f) => {
    const raw = fs.readFileSync(path.join(dir, f), "utf8");
    const firstLine = raw.split(/\r?\n/).find((l) => l.trim().startsWith("#")) || "";
    const title = firstLine.replace(/^#+\s*/, "").trim() || f.replace(/\.md$/, "");
    const slug = f.replace(/\.md$/, "");
    return { slug, title, file: f, raw };
  });
}

export default function ShortVideoPage() {
  const articles = readArticles();
  const total = articles.reduce((n, a) => n + a.raw.length, 0);

  return (
    <div>
      <div className="page-overline">Short Video · 专题</div>
      <h1 className="page-title">🎬 AI 短视频制作</h1>
      <p className="page-desc">
        一个持续生长的专题：把"怎么用 AI 做一条短视频"拆成可照做的环节 ——
        选题、脚本、分镜、视觉一致性、生成、剪辑、复盘与商单。
        新收集的资料会归到对应环节篇。共 {articles.length} 篇 / {(total / 1000).toFixed(1)}k 字。
      </p>

      <div className="card-grid">
        {articles.map((a) => (
          <Link key={a.slug} href={`/shortvideo/${a.slug}`} className="card block">
            <h3 className="text-[15px] font-semibold">{a.title}</h3>
            <p className="mt-1 text-[12.5px] text-[var(--text-muted)]">
              {(a.raw.match(/^\s*[^\s#].{0,60}/m) || [""])[0].slice(0, 80)}
            </p>
            <div className="mt-2 text-[11px] text-[var(--text-faint)]">
              content/shortvideo/{a.file} · {a.raw.length} 字
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-8 rounded-lg border border-[var(--border)] bg-[var(--panel)] p-4">
        <h2 className="section-title mb-2">📥 资料库（你把资料发我，我提炼后归到对应篇）</h2>
        <p className="text-[12.5px] text-[var(--text-muted)]">
          已收：菲比《小红书AI视频百万播放商单过万》（16k 字原文 + 整理稿）、
          情报马《AI 工作流五层骨架》、硅基 MiniMax-H3 实测样片。
          待补：更多对标拆解、各类目脚本模板、图生视频一致性技巧、BGM 与平台差异。
        </p>
      </div>
    </div>
  );
}

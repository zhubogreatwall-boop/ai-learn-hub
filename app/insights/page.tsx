import Link from "next/link";
import fs from "node:fs";
import path from "node:path";

export const dynamic = "force-dynamic";

const DIR = "content/insights";

function readAll() {
  const dir = path.join(process.cwd(), DIR);
  let files: string[] = [];
  try {
    files = fs.readdirSync(dir).filter((f) => f.endsWith(".md")).sort();
  } catch {
    files = [];
  }
  return files.map((f) => {
    const raw = fs.readFileSync(path.join(dir, f), "utf8");
    const title = (raw.split(/\r?\n/).find((l) => l.trim().startsWith("#")) || "").replace(/^#+\s*/, "").trim();
    const oneLine = (raw.split(/\r?\n/).find((l) => l.includes("> **一句话观点**")) || "")
      .replace(/>\s*\*\*一句话观点\*\*：/, "")
      .trim();
    const src = (raw.split(/\r?\n/).find((l) => l.includes("出处")) || "").trim();
    return { slug: f.replace(/\.md$/, ""), title, oneLine, src };
  });
}

export default function InsightsPage() {
  const items = readAll();
  return (
    <div>
      <div className="page-overline">Insights · 观点库</div>
      <h1 className="page-title">💬 观点</h1>
      <p className="page-desc">
        一条可引用的判断 = 一篇。格式固定：<strong>原话 → 出处 → 待核 → 我的判断</strong>。
        目的是"怕忘 + 能引 + 别人也能读"。共 {items.length} 篇。
      </p>

      <div className="card-grid">
        {items.map((it) => (
          <Link key={it.slug} href={`/insights/${it.slug}`} className="card block">
            <h3 className="text-[15px] font-semibold">{it.title}</h3>
            {it.oneLine && <p className="mt-1 text-[12.5px] text-[var(--text-muted)]">{it.oneLine}</p>}
            <div className="mt-2 text-[11px] text-[var(--text-faint)]">content/insights/{it.slug}.md</div>
          </Link>
        ))}
      </div>

      <div className="mt-8 rounded-lg border border-[var(--border)] bg-[var(--panel)] p-4">
        <h2 className="section-title mb-2">📌 收录标准</h2>
        <p className="text-[12.5px] text-[var(--text-muted)]">
          只收"能引用、能拿来支撑判断"的原话或数据：大佬访谈、财报数字、官方口径、实测结论。
          不收：营销话术、标题党、无法核实的传闻（若收，必须标 ⚠️ 待核）。
        </p>
      </div>
    </div>
  );
}

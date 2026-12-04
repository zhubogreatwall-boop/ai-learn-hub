import Link from "next/link";
import { notFound } from "next/navigation";
import fs from "node:fs";
import path from "node:path";
import { renderMarkdown } from "@/lib/wiki";

export const dynamic = "force-dynamic";

const DIR = "content/shortvideo";

export default async function ShortVideoDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const file = path.join(process.cwd(), DIR, `${slug}.md`);
  if (!fs.existsSync(file)) notFound();

  const raw = fs.readFileSync(file, "utf8");
  const titleLine = (raw.split(/\r?\n/).find((l) => l.trim().startsWith("#")) || "").replace(/^#+\s*/, "");
  const html = renderMarkdown(raw);

  let siblings: string[] = [];
  try {
    siblings = fs.readdirSync(path.join(process.cwd(), DIR)).filter((f) => f.endsWith(".md")).sort();
  } catch {
    siblings = [];
  }

  return (
    <div>
      <div className="mb-3 text-[12px] text-[var(--text-faint)]">
        <Link href="/shortvideo">← 返回专题</Link>
      </div>
      <h1 className="page-title">{titleLine}</h1>
      <article className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      <div className="mt-8 flex flex-wrap gap-2 text-[12.5px]">
        {siblings
          .filter((f) => f !== `${slug}.md`)
          .map((f) => {
            const s = f.replace(/\.md$/, "");
            const t = (fs.readFileSync(path.join(process.cwd(), DIR, f), "utf8").split(/\r?\n/).find((l) => l.trim().startsWith("#")) || "").replace(/^#+\s*/, "");
            return (
              <Link key={s} href={`/shortvideo/${s}`} className="tag tag-gray">
                {t}
              </Link>
            );
          })}
      </div>
    </div>
  );
}

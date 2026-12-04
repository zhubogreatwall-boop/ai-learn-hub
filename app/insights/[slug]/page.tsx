import Link from "next/link";
import { notFound } from "next/navigation";
import fs from "node:fs";
import path from "node:path";
import { renderMarkdown } from "@/lib/wiki";

export const dynamic = "force-dynamic";

const DIR = "content/insights";

export default async function InsightDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const file = path.join(process.cwd(), DIR, `${slug}.md`);
  if (!fs.existsSync(file)) notFound();

  const raw = fs.readFileSync(file, "utf8");
  const title = (raw.split(/\r?\n/).find((l) => l.trim().startsWith("#")) || "").replace(/^#+\s*/, "");
  const html = renderMarkdown(raw);

  let others: { slug: string; title: string }[] = [];
  try {
    others = fs
      .readdirSync(path.join(process.cwd(), DIR))
      .filter((f) => f.endsWith(".md") && f !== `${slug}.md`)
      .map((f) => ({
        slug: f.replace(/\.md$/, ""),
        title: (fs.readFileSync(path.join(process.cwd(), DIR, f), "utf8").split(/\r?\n/).find((l) => l.trim().startsWith("#")) || "").replace(/^#+\s*/, ""),
      }));
  } catch {
    others = [];
  }

  return (
    <div>
      <div className="mb-3 text-[12px] text-[var(--text-faint)]">
        <Link href="/insights">← 返回观点库</Link>
      </div>
      <h1 className="page-title">{title}</h1>
      <article className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      <div className="mt-8 flex flex-wrap gap-2 text-[12.5px]">
        {others.map((o) => (
          <Link key={o.slug} href={`/insights/${o.slug}`} className="tag tag-gray">
            {o.title}
          </Link>
        ))}
      </div>
    </div>
  );
}

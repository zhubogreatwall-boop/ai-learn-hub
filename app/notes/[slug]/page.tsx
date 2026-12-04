import Link from "next/link";
import { notFound } from "next/navigation";
import fs from "node:fs";
import path from "node:path";
import { renderMarkdown } from "@/lib/wiki";

export const dynamic = "force-dynamic";

const DIR = path.join(process.cwd(), "content", "notes");

function load(slug: string) {
  const p = path.join(DIR, slug + ".md");
  if (!p.startsWith(DIR) || !fs.existsSync(p)) return null;
  const raw = fs.readFileSync(p, "utf8");
  const h1 = raw.match(/^#\s+(.+)$/m);
  return { raw, title: h1 ? h1[1].trim() : slug };
}

export default async function NotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = load(decodeURIComponent(slug));
  if (!doc) notFound();

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-4 flex items-center gap-2 text-xs text-slate-500">
        <Link href="/tools" className="text-sky-400 hover:text-sky-300">
          🧰 工具推荐
        </Link>
        <span>/</span>
        <span className="text-slate-400">笔记</span>
      </div>
      <article className="rounded-2xl border border-slate-700 bg-slate-900/40 p-6">
        <div dangerouslySetInnerHTML={{ __html: renderMarkdown(doc.raw) }} />
      </article>
    </main>
  );
}

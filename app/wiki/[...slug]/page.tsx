import Link from "next/link";
import { notFound } from "next/navigation";
import WikiTree from "@/components/WikiTree";
import { getDoc, getTree, listDocs, renderMarkdown } from "@/lib/wiki";

export const dynamic = "force-dynamic";

export default async function WikiDoc({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const key = slug.map((s) => decodeURIComponent(s)).join("/");
  const doc = getDoc(key);
  if (!doc) notFound();

  const all = listDocs();
  const idx = all.findIndex((d) => d.slug === doc.slug);
  const prev = idx > 0 ? all[idx - 1] : null;
  const next = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null;
  const html = renderMarkdown(doc.body);

  return (
    <main className="mx-auto max-w-[1440px] px-6 py-10">
      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link href="/enterprise" className="text-sky-400 hover:text-sky-300">
          🏢 企业应用
        </Link>
        <span>/</span>
        <Link href="/wiki" className="text-sky-400 hover:text-sky-300">
          🧭 NC6.5 拆解百科
        </Link>
        <span>/</span>
        <span className="text-slate-400">{doc.slug.split("/")[0]}</span>
        <span>/</span>
        <span className="font-mono">{doc.num}</span>
        <span className="text-slate-300">{doc.title}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <aside>
          <div className="sticky top-6">
            <WikiTree node={getTree()} active={doc.slug} />
            <div className="mt-3 rounded-xl border border-slate-700 bg-slate-900/60 p-3">
              <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">本篇小节</h2>
              <ul className="space-y-0.5">
                {doc.sections.map((s) => {
                  const id = s.replace(/[^\w\u4e00-\u9fa5]+/g, "-").toLowerCase();
                  return (
                    <li key={s}>
                      <a
                        href={`#${id}`}
                        className="block truncate rounded px-1.5 py-1 text-[12px] text-slate-400 hover:bg-slate-800 hover:text-emerald-300"
                      >
                        {s}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </aside>

        <article className="min-w-0">
          <div className="rounded-2xl border border-slate-700 bg-slate-900/40 p-5 lg:p-7">
            <div dangerouslySetInnerHTML={{ __html: html }} />
          </div>

          <nav className="mt-6 flex items-stretch justify-between gap-3 text-sm">
            {prev ? (
              <Link href={`/wiki/${prev.slug}`} className="flex-1 rounded-lg border border-slate-700 p-3 hover:border-emerald-600">
                <span className="block text-[11px] text-slate-500">← 上一篇</span>
                <span className="text-slate-300">{prev.title}</span>
              </Link>
            ) : (
              <div className="flex-1" />
            )}
            {next ? (
              <Link href={`/wiki/${next.slug}`} className="flex-1 rounded-lg border border-slate-700 p-3 text-right hover:border-emerald-600">
                <span className="block text-[11px] text-slate-500">下一篇 →</span>
                <span className="text-slate-300">{next.title}</span>
              </Link>
            ) : (
              <div className="flex-1" />
            )}
          </nav>
        </article>
      </div>
    </main>
  );
}

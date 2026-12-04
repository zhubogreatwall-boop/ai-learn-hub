import Link from "next/link";
import WikiTree from "@/components/WikiTree";
import { getTree, listDocs } from "@/lib/wiki";

export const dynamic = "force-dynamic";

export default async function WikiIndex({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q || "").trim();
  const tree = getTree();
  const all = listDocs();
  const hits = q
    ? all.filter((d) => (d.title + " " + d.summary + " " + d.sections.join(" ") + " " + d.body).toLowerCase().includes(q.toLowerCase()))
    : [];

  return (
    <main className="mx-auto max-w-[1440px] px-6 py-10">
      <header className="mb-6">
        <div className="mb-1 flex items-center gap-2 text-xs text-slate-500">
          <Link href="/enterprise" className="text-sky-400 hover:text-sky-300">
            🏢 企业应用
          </Link>
          <span>/</span>
          <span>NC6.5 拆解百科</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-100">🧭 NC6.5 拆解百科</h1>
        <p className="mt-2 text-sm text-slate-400">
          用友 NC6.5 演示环境代码包的逆向工程分析 · {all.length} 篇 · 按目录树浏览
        </p>
      </header>

      <form className="mb-6" action="/wiki">
        <input
          name="q"
          defaultValue={q}
          placeholder="搜索标题、小节、正文关键词（如 交叉表 / upm / 权限 / 多库）"
          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-slate-200 outline-none placeholder:text-slate-500 focus:border-emerald-600"
        />
      </form>

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <aside>
          <div className="sticky top-6">
            <WikiTree node={tree} />
          </div>
        </aside>

        <div className="min-w-0">
          {q ? (
            <>
              <p className="mb-3 text-xs text-slate-500">
                搜索「{q}」命中 {hits.length} 篇 · <Link className="text-sky-400" href="/wiki">清空</Link>
              </p>
              <ul className="space-y-2">
                {hits.map((d) => (
                  <li key={d.slug}>
                    <Link
                      href={`/wiki/${d.slug}`}
                      className="block rounded-lg border border-slate-700 bg-slate-900/50 p-3 hover:border-emerald-600"
                    >
                      <div className="flex items-baseline gap-2">
                        <span className="rounded bg-emerald-900/60 px-1.5 py-0.5 font-mono text-[11px] text-emerald-300">{d.num}</span>
                        <h3 className="text-sm font-semibold text-slate-100">{d.title}</h3>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[12px] text-slate-400">{d.summary}</p>
                    </Link>
                  </li>
                ))}
              </ul>
              {hits.length === 0 && <p className="text-sm text-slate-500">没有匹配的条目。</p>}
            </>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-800/60 bg-emerald-950/20 p-4">
                <p className="text-[13px] leading-6 text-emerald-200">
                  左侧是目录树，点击任意篇目进入。每篇固定三段：
                  <strong>它是什么</strong> / <strong>证据（10 秒可核实）</strong> / <strong>架构结论 + 设计取舍</strong>。
                </p>
              </div>
              {tree.children.map((g) => (
                <section key={g.key} className="rounded-xl border border-slate-700 bg-slate-900/40 p-4">
                  <div className="mb-2 flex items-baseline justify-between">
                    <h2 className="text-sm font-semibold text-slate-200">{g.name}</h2>
                    <span className="text-[11px] text-slate-500">{g.docs.length + g.children.reduce((a, c) => a + c.docs.length, 0)} 篇</span>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {g.docs.map((d) => (
                      <Link
                        key={d.slug}
                        href={`/wiki/${d.slug}`}
                        className="rounded-lg border border-slate-800 px-3 py-2 text-[12.5px] text-slate-300 hover:border-emerald-600 hover:text-emerald-300"
                      >
                        <span className="mr-1.5 font-mono text-[10.5px] text-slate-500">{d.num}</span>
                        {d.title}
                      </Link>
                    ))}
                    {g.children.map((c) =>
                      c.docs.map((d) => (
                        <Link
                          key={d.slug}
                          href={`/wiki/${d.slug}`}
                          className="rounded-lg border border-slate-800 px-3 py-2 text-[12.5px] text-slate-300 hover:border-emerald-600 hover:text-emerald-300"
                        >
                          <span className="mr-1.5 font-mono text-[10.5px] text-slate-500">{c.name}</span>
                          {d.title}
                        </Link>
                      ))
                    )}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

import Link from "next/link";
import { enterpriseItems } from "../data/enterprise";
import { listDocs } from "@/lib/wiki";

export const dynamic = "force-dynamic";

export default function EnterprisePage() {
  const wikiCount = listDocs().length;

  return (
    <div>
      <div className="page-overline">Enterprise AI</div>
      <h1 className="page-title">🏢 企业应用</h1>
      <p className="page-desc">
        AI 在企业落地的案例、方法论与行业观察。从组织变革到最后一公里交付。
      </p>

      <Link
        href="/wiki"
        className="mb-4 block rounded-xl border border-emerald-700 bg-emerald-950/30 p-4 transition hover:border-emerald-500 hover:bg-emerald-950/50"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-emerald-200">🧭 NC6.5 拆解百科</h2>
            <p className="mt-1 text-[13px] text-slate-400">
              用友 NC6.5 演示环境代码包的逆向工程分析 · {wikiCount} 篇 · 目录树浏览，按需读篇
            </p>
          </div>
          <span className="whitespace-nowrap text-sm text-emerald-300">进入百科 →</span>
        </div>
      </Link>

      <div className="space-y-3">
        {enterpriseItems.map((item) => (
          <article key={item.id} className="card hoverable">
            <div className="card-meta">
              <span className="tag">{item.tag}</span>
            </div>
            <a
              href={item.original || "#"}
              target={item.original ? "_blank" : undefined}
              rel={item.original ? "noopener noreferrer" : undefined}
              className="card-title"
            >
              {item.title}
            </a>
            <p className="card-summary">{item.summary}</p>
            <p className="card-reason">💬 {item.reason}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

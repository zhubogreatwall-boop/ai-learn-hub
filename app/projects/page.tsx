import Link from "next/link";
import { clientSets } from "../data/projects";

export default function ProjectsPage() {
  return (
    <div>
      <div className="page-overline">Projects · 项目集</div>
      <h1 className="page-title">🧩 项目集</h1>
      <p className="page-desc">
        按客户分的项目集：每个客户 → 多个项目 → 每个项目里有沟通记录、方法、计划与灵感。
      </p>

      <div className="card-grid">
        {clientSets.map((c) => {
          const readyDocs = c.projects.reduce(
            (n, p) => n + p.docs.length,
            0
          );
          return (
            <Link
              key={c.id}
              href={`/projects/${c.id}`}
              className="card hoverable flex flex-col no-underline"
            >
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="tag">{c.industry}</span>
                <span
                  className={`tag ${c.status === "进行中" ? "tag-green" : "tag-gray"}`}
                >
                  {c.status}
                </span>
              </div>
              <h2 className="font-bold text-[17px] mb-1">{c.client}</h2>
              <p className="card-summary flex-1">{c.summary}</p>
              <p className="mt-2 text-[12px] text-[var(--text-muted)]">
                {c.projects.length} 个项目 · {readyDocs} 份记录 · 起始 {c.startedAt}
              </p>
            </Link>
          );
        })}

        <article className="card flex flex-col opacity-55">
          <div className="flex items-center gap-2 mb-2">
            <span className="tag tag-gray">待接入</span>
          </div>
          <h2 className="font-bold text-[17px] mb-1 text-[var(--text-muted)]">
            下一个客户项目
          </h2>
          <p className="card-summary">
            后续新客户在这里新增一个项目集（在 app/data/projects.ts 里加一条即可）。
          </p>
        </article>
      </div>
    </div>
  );
}

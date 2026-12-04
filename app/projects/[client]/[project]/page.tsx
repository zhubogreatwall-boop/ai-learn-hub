import Link from "next/link";
import { notFound } from "next/navigation";
import fs from "node:fs";
import path from "node:path";
import { renderMarkdown } from "@/lib/wiki";
import { clientSets, docTypeMeta } from "../../../data/projects";
import PlanTable from "./PlanTable";

export const dynamic = "force-dynamic";

function loadDoc(client: string, project: string, file: string) {
  const p = path.join(process.cwd(), "content", "projects", client, project, file);
  const root = path.join(process.cwd(), "content", "projects");
  if (!p.startsWith(root) || !fs.existsSync(p)) {
    return `<p>（文档缺失：${file}）</p>`;
  }
  return renderMarkdown(fs.readFileSync(p, "utf8"));
}

export default async function ProjectDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ client: string; project: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { client, project } = await params;
  const tab = ((await searchParams) || {}).tab === "detail" ? "detail" : "plan";
  const c = clientSets.find((x) => x.id === client);
  const p = c?.projects.find((x) => x.id === project);
  if (!c || !p) notFound();

  const hasPlan = c.id === "self-shop";

  return (
    <div>
      <p className="mb-2 flex items-center gap-2 text-[13px] flex-wrap">
        <Link href="/projects" className="tag">← 项目集</Link>
        <span className="tag tag-gray">{c.client}</span>
        <span className="text-[var(--text-muted)]">{p.phase}</span>
      </p>

      <div className="page-overline">Project · 项目</div>
      <h1 className="page-title">{p.title}</h1>
      <p className="page-desc">{p.desc}</p>

      <div className="card mb-5">
        <div className="card-meta">
          <span className={`tag ${p.status === "进行中" ? "tag-green" : "tag-gray"}`}>{p.status}</span>
          <span className="tag tag-gray">{p.docs.length} 份文档</span>
          <span className="ml-auto text-[12px] text-[var(--text-muted)]">{c.industry}</span>
        </div>
        {p.next && <p className="card-reason">👉 下一步：{p.next}</p>}
      </div>

      {/* 页签 */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {hasPlan && (
          <Link
            href={`/projects/${c.id}/${p.id}`}
            className={`tag ${tab === "plan" ? "tag-accent" : "tag-gray"}`}
            style={{ textDecoration: "none", fontSize: 13, padding: "5px 12px" }}
          >
            🗓️ 项目计划
          </Link>
        )}
        <Link
          href={`/projects/${c.id}/${p.id}?tab=detail`}
          className={`tag ${tab === "detail" ? "tag-accent" : "tag-gray"}`}
          style={{ textDecoration: "none", fontSize: 13, padding: "5px 12px" }}
        >
          📄 项目详情
        </Link>
      </div>

      {tab === "plan" && hasPlan ? (
        <>
          <PlanTable />
          <p className="text-[12px] text-[var(--text-muted)] mb-6">
            计划表是"可执行版"；每条任务背后的完整说明与验收细则，在
            <Link href={`/projects/${c.id}/${p.id}?tab=detail`} style={{ color: "var(--accent)" }}> 项目详情 → 计划文档 </Link>
            里。
          </p>
        </>
      ) : (
        <div className="space-y-6">
          {p.docs.map((d) => {
            const meta = docTypeMeta[d.type];
            return (
              <section key={d.file}>
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className={`tag ${meta.cls}`}>
                    {meta.icon} {d.type}
                  </span>
                  <h2 className="text-[15px] font-semibold">{d.title}</h2>
                  {d.date && <span className="text-[12px] text-[var(--text-muted)]">{d.date}</span>}
                </div>
                <details open className="rounded-xl border border-slate-700 bg-slate-900/40 p-4">
                  <summary className="cursor-pointer text-[13px] text-slate-400 mb-2">展开 / 收起全文</summary>
                  <div dangerouslySetInnerHTML={{ __html: loadDoc(c.id, p.id, d.file) }} />
                </details>
              </section>
            );
          })}
        </div>
      )}

      <p className="mt-6">
        <Link href="/projects" className="tag">← 返回项目集</Link>
      </p>
    </div>
  );
}

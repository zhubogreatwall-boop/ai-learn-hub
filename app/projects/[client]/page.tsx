import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { clientSets } from "../../data/projects";

export default async function ClientPage({
  params,
}: {
  params: Promise<{ client: string }>;
}) {
  const { client } = await params;
  const c = clientSets.find((x) => x.id === client);
  if (!c) notFound();

  // 只有一个项目时，跳过"项目列表"这一层，直接进项目页（减少一层点击）
  if (c.projects.length === 1) {
    redirect(`/projects/${c.id}/${c.projects[0].id}`);
  }

  return (
    <div>
      <p className="mb-2 flex items-center gap-2 text-[13px]">
        <Link href="/projects" className="tag">
          ← 项目集
        </Link>
        <span className="text-[var(--text-muted)]">{c.industry}</span>
      </p>

      <div className="page-overline">Client · 项目列表</div>
      <h1 className="page-title">{c.client}</h1>
      <p className="page-desc">{c.summary}</p>
      {c.aliases && (
        <p className="mb-4 flex items-center gap-2 flex-wrap text-[12.5px] text-[var(--text-muted)]">
          <span className="tag tag-gray">别名</span>
          {c.aliases.map((a) => (
            <span key={a} className="tag tag-gray">{a}</span>
          ))}
          {c.groupChatId && <span className="tag tag-blue">飞书群已对接</span>}
        </p>
      )}

      <div className="card-grid">
        {c.projects.map((p) => (
          <Link
            key={p.id}
            href={`/projects/${c.id}/${p.id}`}
            className="card hoverable flex flex-col no-underline"
          >
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="tag">{p.phase}</span>
              <span
                className={`tag ${p.status === "进行中" ? "tag-green" : "tag-gray"}`}
              >
                {p.status}
              </span>
              <span className="tag tag-gray">{p.docs.length} 份记录</span>
            </div>
            <h2 className="font-bold text-[17px] mb-1">{p.title}</h2>
            <p className="card-summary flex-1">{p.desc}</p>
            {p.next && (
              <p className="card-reason mt-2">👉 {p.next}</p>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}

import { getSkills } from "../../lib/skills";

export const dynamic = "force-dynamic";

export default function SkillsPage() {
  const { items, categories } = getSkills();

  return (
    <div>
      <div className="page-overline">Skills · 能力库</div>
      <h1 className="page-title">斗篷的技能库</h1>
      <p className="page-desc">
        这些是装在这台机器上的技能（<code>D:\hermes\skills</code>）—— 每个技能是一份可复用的操作手册，
        说对话就会被我调用。共 <strong>{items.length}</strong> 个，分 {categories.length} 类。
      </p>

      <div className="mb-6 flex flex-wrap gap-2">
        {categories.map((c) => (
          <a
            key={c.name}
            href={`#cat-${encodeURIComponent(c.name)}`}
            className="tag tag-blue"
          >
            {c.name} · {c.count}
          </a>
        ))}
      </div>

      {categories.map((c) => {
        const group = items.filter((i) => i.category === c.name);
        return (
          <section key={c.name} id={`cat-${encodeURIComponent(c.name)}`} className="mb-8">
            <h2 className="section-title mb-3">
              {c.name} <span className="tag tag-gray">{group.length}</span>
            </h2>
            <div className="card-grid">
              {group.map((s) => (
                <div key={s.dirName} className="card">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[15px] font-semibold">{s.name}</h3>
                    <span className="tag tag-gray shrink-0">{s.updated}</span>
                  </div>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--text-muted)]">
                    {s.description || "（无描述）"}
                  </p>
                  {s.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {s.tags.map((t) => (
                        <span key={t} className="tag tag-gray">{t}</span>
                      ))}
                    </div>
                  )}
                  <div className="mt-2 text-[11px] text-[var(--text-faint)]">
                    skills/{s.category}/{s.dirName}/SKILL.md
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

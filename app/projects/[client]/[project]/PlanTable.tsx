"use client";

import { shopPlan } from "../../../data/shopPlan";

const STATUS_CLS: Record<string, string> = {
  未开始: "tag-gray",
  进行中: "tag-blue",
  已完成: "tag-green",
  阻塞: "tag-red",
};

export default function PlanTable() {
  const total = shopPlan.reduce((n, p) => n + p.groups.reduce((m, g) => m + g.tasks.length, 0), 0);
  const done = shopPlan.reduce(
    (n, p) => n + p.groups.reduce((m, g) => m + g.tasks.filter((t) => t.status === "已完成").length, 0),
    0,
  );

  return (
    <div className="mb-8">
      <div className="mb-2 flex items-center gap-3">
        <h2 className="section-title" style={{ marginBottom: 0 }}>🗓️ 项目计划表（阶段 → 计划 → 任务）</h2>
        <span className="tag tag-gray">{done}/{total} 完成</span>
        <span className="text-[11px] text-[var(--text-faint)]">日期为计划值，可随时调整</span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
        <table className="w-full text-[12px]" style={{ borderCollapse: "collapse", minWidth: 860 }}>
          <thead>
            <tr style={{ background: "var(--panel)" }}>
              {["阶段", "计划", "任务", "开始", "结束", "状态", "负责", "说明 / 验收"].map((h) => (
                <th key={h} className="text-left px-2 py-2 text-[var(--text-faint)] font-semibold" style={{ borderBottom: "1px solid var(--border)", whiteSpace: "nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shopPlan.map((p) =>
              p.groups.map((g, gi) =>
                g.tasks.map((t, ti) => {
                  const firstOfPhase = gi === 0 && ti === 0;
                  const firstOfGroup = ti === 0;
                  const span = g.tasks.length;
                  return (
                    <tr key={`${p.phase}-${g.plan}-${t.id}`} style={{ borderBottom: "1px solid var(--border)" }}>
                      {firstOfPhase ? (
                        <td rowSpan={p.groups.reduce((m, x) => m + x.tasks.length, 0)} className="px-2 py-2 align-top" style={{ borderRight: "1px solid var(--border)", minWidth: 130 }}>
                          <div className="font-semibold">{p.phase}</div>
                          <div className="text-[11px] text-[var(--text-faint)] mt-1">{p.intent}</div>
                        </td>
                      ) : null}
                      {firstOfGroup ? (
                        <td rowSpan={span} className="px-2 py-2 align-top" style={{ borderRight: "1px solid var(--border)", minWidth: 110 }}>
                          <div className="font-semibold">{g.plan}</div>
                          <div className="text-[11px] text-[var(--text-faint)] mt-1">{g.goal}</div>
                        </td>
                      ) : null}
                      <td className="px-2 py-2">
                        <span className="font-mono text-[11px] text-[var(--text-faint)] mr-1">{t.id}</span>
                        {t.name}
                      </td>
                      <td className="px-2 py-2 whitespace-nowrap text-[11.5px]">{t.start}</td>
                      <td className="px-2 py-2 whitespace-nowrap text-[11.5px]">{t.end}</td>
                      <td className="px-2 py-2"><span className={`tag ${STATUS_CLS[t.status] || "tag-gray"}`}>{t.status}</span></td>
                      <td className="px-2 py-2 whitespace-nowrap text-[11.5px]">{t.owner}</td>
                      <td className="px-2 py-2 text-[11.5px] text-[var(--text-muted)]">{t.note}</td>
                    </tr>
                  );
                }),
              ),
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

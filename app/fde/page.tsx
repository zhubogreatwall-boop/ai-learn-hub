import Link from "next/link";
import { fdeCourses } from "../data/fde";

const stages = ["基础", "进阶", "实战"] as const;

export default function FdePage() {
  return (
    <div>
      <div className="page-overline">FDE Learning Path</div>
      <h1 className="page-title">🧑‍💻 FDE 课程</h1>
      <p className="page-desc">
        前沿部署工程师（Forward-Deployed Engineer）学习路径。2026 年 AI 圈最抢手的职业，
        需求年内预计暴涨 2100%。
      </p>

      {/* 外部知识库（收录，非我方产出） */}
      <div className="mb-6 rounded-xl border border-emerald-700 bg-emerald-950/30 p-4">
        <div className="flex items-baseline justify-between gap-2 flex-wrap">
          <h2 className="text-[15px] font-semibold text-emerald-200">📚 外部知识库与教材 · 免费开放</h2>
          <span className="text-[12px] text-slate-400">团队整理 · 官方称 114 万人在用</span>
        </div>
        <p className="mt-1 text-[13px] text-slate-400">
          两个 AI 产品知识库 + 一本开源 Agent 教材。非本站产出，仅做收录索引；飞书链接点开直接跳转。
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          <a
            href="https://qqs7y1hozd1.feishu.cn/wiki/QnPwwpKgKiGpFCkUrs7ciMIbnff"
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-lg border border-slate-700 bg-slate-900/40 px-3 py-2 hover:border-emerald-500"
          >
            <div className="text-[13.5px] font-semibold text-slate-100">AI 产品经理知识库</div>
            <div className="mt-0.5 text-[11.5px] text-slate-500">知识体系全覆盖 · 免费 · 飞书 wiki</div>
          </a>
          <a
            href="https://v11enp9ok1h.feishu.cn/wiki/KiIvwdFOciiqqNkwKzTcmn88ndL"
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-lg border border-slate-700 bg-slate-900/40 px-3 py-2 hover:border-emerald-500"
          >
            <div className="text-[13.5px] font-semibold text-slate-100">一站式 AI 产品经理入门指南</div>
            <div className="mt-0.5 text-[11.5px] text-slate-500">入门路径 · 免费 · 飞书 wiki</div>
          </a>
          <a
            href="https://github.com/bojieli/ai-agent-book"
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-lg border border-slate-700 bg-slate-900/40 px-3 py-2 hover:border-emerald-500"
          >
            <div className="text-[13.5px] font-semibold text-slate-100">《深入理解 AI Agent》开源教材</div>
            <div className="mt-0.5 text-[11.5px] text-slate-500">
              李博杰著 · 10 章 / 109 实验 · Apache-2.0
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">
              在线阅读：bojieli.github.io/ai-agent-book
            </div>
          </a>
          <a
            href="/workbuddy-guide"
            className="block rounded-lg border border-slate-700 bg-slate-900/40 px-3 py-2 hover:border-emerald-500"
          >
            <div className="text-[13.5px] font-semibold text-slate-100">WorkBuddy 实战蓝皮书（本地版）</div>
            <div className="mt-0.5 text-[11.5px] text-slate-500">
              社区开源 · 4 篇 28 章 · 已部署到本站
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">
              /workbuddy-guide
            </div>
          </a>
        </div>
      </div>

      {/* 本站原创：FDE 能力标准 */}
      <div className="card mb-6" style={{ borderColor: "var(--accent)" }}>
        <div className="card-meta">
          <span className="tag tag-accent">本站原创</span>
          <span className="tag tag-gray">能力标准</span>
          <span className="ml-auto">读完约 4 分钟</span>
        </div>
        <Link href="/notes/fde-capability" className="card-title block">
          FDE 能力标准：生产级的六道拷问 + 三件事
        </Link>
        <p className="card-summary">
          FDE 拿 50–80K 不是因为会搭 demo，而是能把大模型应用做成生产级系统。
          六道拷问（多知识库/并发/re-rank/超时幂等/上下文爆/Memory/Trace）+ 三件事（压测、精排实测准确率、链路观测）。
        </p>
        <p className="card-reason">💬 交付前当自检表用；写简历只写数字，不写工具名。</p>
      </div>

      {/* 学习路径示意 */}
      <div className="card mb-6">
        <h2 className="font-bold mb-2 text-[14px]">🛤️ 学习路径</h2>
        <div className="path-steps">
          <span className="tag">① 认知入门</span>
          <span className="path-arrow">→</span>
          <span className="tag">② 技术底座</span>
          <span className="path-arrow">→</span>
          <span className="tag">③ RAG / Agent</span>
          <span className="path-arrow">→</span>
          <span className="tag">④ 客户交付</span>
          <span className="path-arrow">→</span>
          <span className="tag" style={{ background: "var(--error)", color: "#fff" }}>
            ⑤ 综合实战
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {fdeCourses.map((course) => (
          <article key={course.id} className="card hoverable">
            <div className="card-meta">
              <span className="tag">{course.stage}</span>
              <span className="tag tag-gray">{course.tag}</span>
              <span className="ml-auto">⏱ {course.duration}</span>
            </div>
            <h3 className="card-title">{course.title}</h3>
            <p className="card-summary">{course.summary}</p>
            <p className="card-reason">💬 {course.reason}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

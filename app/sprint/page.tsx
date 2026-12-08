import { cards, columns, sprint } from "../data/sprint";

const typeClass: Record<string, string> = {
  内容: "tag tag-blue",
  产品: "tag tag-accent",
  项目: "tag tag-amber",
  运营: "tag tag-green",
};

const colHint: Record<string, string> = {
  待办: "还没定什么时候做",
  本周计划: "这周必须动",
  进行中: "正在做（同时最多 2 张）",
  待发布: "做完等发/等确认",
  已完成: "发布或交付完成",
};

export default function SprintPage() {
  const planned = cards.filter((c) => c.status === "本周计划" || c.status === "进行中").length;
  const done = cards.filter((c) => c.status === "已完成").length;

  return (
    <div>
      <div className="page-overline">Agile</div>
      <h1 className="page-title">📋 周看板</h1>
      <p className="page-desc">
        一周一个 Sprint，周一过会定本周卡（不超过产能），周日复盘四个数 + 一条教训。
        卡片多了不叫努力，叫分散。
      </p>

      <div className="card mb-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13.5px]">
          <div>
            <b className="text-[15px]">{sprint.name}</b>{" "}
            <span className="opacity-60">{sprint.range}</span>
          </div>
          <div className="opacity-80">🎯 {sprint.goal}</div>
        </div>
        <div className="flex flex-wrap gap-6 mt-3 text-[13px]">
          <div>
            产能：长视频 <b>{sprint.capacity.longVideo}</b> 条/周 · 短内容{" "}
            <b>{sprint.capacity.shortPost}</b> 条/周
          </div>
          <div>
            本周在跑：<b>{planned}</b> 张
          </div>
          <div>
            已完成：<b>{done}</b> 张
          </div>
        </div>
        <p className="text-[12.5px] opacity-60 mt-2">{sprint.capacity.rule}</p>
      </div>

      <div className="grid gap-3 md:grid-cols-5 mb-8">
        {columns.map((col) => {
          const list = cards.filter((c) => c.status === col);
          return (
            <div key={col} className="rounded-xl border border-[var(--border-color,#333)]/60 p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-[13.5px]">{col}</span>
                <span className="text-[11.5px] opacity-60">{list.length}</span>
              </div>
              <p className="text-[11px] opacity-50 mb-2.5">{colHint[col]}</p>
              <div className="space-y-2">
                {list.map((c) => (
                  <div key={c.id} className="card !p-2.5">
                    <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                      <span className={typeClass[c.type] ?? "tag"}>{c.type}</span>
                      {c.due && <span className="text-[11px] opacity-60">{c.due}</span>}
                    </div>
                    <div className="text-[13px] font-semibold leading-snug">{c.title}</div>
                    {c.note && <p className="text-[11.5px] opacity-65 mt-1 leading-snug">{c.note}</p>}
                    <div className="text-[11px] opacity-50 mt-1.5">
                      {c.owner}
                      {c.theme ? ` · ${c.theme}` : ""}
                    </div>
                  </div>
                ))}
                {list.length === 0 && <div className="text-[11.5px] opacity-40 py-2">空</div>}
              </div>
            </div>
          );
        })}
      </div>

      <section className="card">
        <h2 className="font-bold text-[15px] mb-2">🔄 上周复盘（{sprint.retro.week}）</h2>
        <div className="grid gap-2 md:grid-cols-4 text-[13px] mb-3">
          {Object.entries(sprint.retro.metrics).map(([k, v]) => (
            <div key={k} className="rounded-lg border border-[var(--border-color,#333)]/50 p-2">
              <div className="opacity-60 text-[11.5px]">{k}</div>
              <div className="font-bold text-[15px]">{v}</div>
            </div>
          ))}
        </div>
        <p className="text-[13px] opacity-80">教训：{sprint.retro.lesson}</p>
      </section>

      <section className="card mt-4">
        <h2 className="font-bold text-[15px] mb-2">⚙️ 本周节奏（30 分钟能开完的会）</h2>
        <ul className="list-disc pl-5 space-y-1 text-[13.5px] leading-relaxed">
          <li>周一 10 分钟：过上周「已完成」，把没做完的写清原因（不追责，只看阻塞）</li>
          <li>周一 15 分钟：定本周卡 ≤ 产能（长视频 2 + 短内容 4），每张卡必须写「交付物是什么」</li>
          <li>周三 5 分钟：只看「进行中」有没有卡住</li>
          <li>周日 10 分钟：填四个数（完播/涨粉/互动/转化）+ 一条教训</li>
        </ul>
      </section>
    </div>
  );
}

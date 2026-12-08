import Link from "next/link";
import { accounts, themes, themeTotals } from "../data/accounts";

const statusClass: Record<string, string> = {
  启动中: "tag tag-blue",
  稳定运营: "tag tag-green",
  休眠: "tag tag-gray",
  已弃: "tag tag-red",
};

export default function AccountsPage() {
  const totalFans = accounts.reduce((s, a) => s + a.fans, 0);
  const totalPosts = accounts.reduce((s, a) => s + a.posts.length, 0);

  return (
    <div>
      <div className="page-overline">Accounts</div>
      <h1 className="page-title">📣 账号库</h1>
      <p className="page-desc">
        自媒体矩阵按「主题 → 平台号 → 作品」三级管理。同一批人在不同平台看你的不同形式；
        开新号要过三道门槛（人群不同 / 有 20 条粮 / 有后端产品）。
      </p>

      <div className="card mb-6">
        <div className="flex flex-wrap gap-6 text-[13.5px]">
          <div>
            <span className="opacity-60">主题</span> <b className="text-[16px]">{themes.length}</b>
          </div>
          <div>
            <span className="opacity-60">账号</span> <b className="text-[16px]">{accounts.length}</b>
          </div>
          <div>
            <span className="opacity-60">累计粉丝</span> <b className="text-[16px]">{totalFans.toLocaleString()}</b>
          </div>
          <div>
            <span className="opacity-60">已记录作品</span> <b className="text-[16px]">{totalPosts}</b>
          </div>
        </div>
      </div>

      {themes.map((t) => {
        const list = accounts.filter((a) => a.theme === t.name);
        const tot = themeTotals(t.name);
        return (
          <section key={t.name} className="mb-8">
            <div className="flex items-baseline gap-3 mb-1">
              <h2 className="font-bold text-[17px]">
                {t.icon} {t.name}
              </h2>
              <span className="text-[12.5px] opacity-60">
                {tot.count} 个号 · 粉丝 {tot.fans.toLocaleString()} · 作品 {tot.posts}
              </span>
            </div>
            <p className="text-[13px] opacity-70 mb-3">
              人群：{t.audience}
              <br />
              {t.note}
            </p>

            {list.length === 0 ? (
              <div className="card opacity-70 text-[13.5px]">
                还没有号。按规则：先在主号开「{t.name}」系列试水，攒够 20 条再单开号。
              </div>
            ) : (
              <div className="card-grid">
                {list.map((a) => (
                  <Link
                    key={a.id}
                    href={`/accounts/${a.id}`}
                    className="card hoverable flex flex-col no-underline"
                  >
                    <div className="flex items-center justify-between mb-2 gap-2">
                      <span className="tag">{a.platform}</span>
                      <span className={statusClass[a.status] ?? "tag"}>{a.status}</span>
                    </div>
                    <h3 className="font-bold text-[15.5px] mb-1.5 text-[var(--text-primary)]">{a.name}</h3>
                    <p className="card-summary flex-1">{a.positioning}</p>
                    <p className="card-meta mt-2 text-xs opacity-70">
                      👥 {a.fans.toLocaleString()} ｜ 📝 {a.posts.length} 条 ｜ {a.freq}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

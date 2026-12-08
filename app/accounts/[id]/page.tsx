import Link from "next/link";
import { notFound } from "next/navigation";
import { accounts, getAccount } from "../../data/accounts";

export function generateStaticParams() {
  return accounts.map((a) => ({ id: a.id }));
}

const statusClass: Record<string, string> = {
  启动中: "tag tag-blue",
  稳定运营: "tag tag-green",
  休眠: "tag tag-gray",
  已弃: "tag tag-red",
};

export default async function AccountDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const a = getAccount(id);
  if (!a) notFound();

  const n = a.posts.length;
  const sum = a.posts.reduce(
    (acc, p) => ({
      plays: acc.plays + p.plays,
      likes: acc.likes + p.likes,
      saves: acc.saves + p.saves,
      comments: acc.comments + p.comments,
      fans: acc.fans + p.fansGain,
    }),
    { plays: 0, likes: 0, saves: 0, comments: 0, fans: 0 }
  );
  const avgPlays = n ? Math.round(sum.plays / n) : 0;
  const hitRate = n ? Math.round((a.posts.filter((p) => p.isHit).length / n) * 100) : 0;

  return (
    <div>
      <div className="mb-4 flex items-center gap-2 text-xs opacity-70">
        <Link href="/accounts" className="hover:opacity-100">
          📣 账号库
        </Link>
        <span>/</span>
        <span>{a.theme}</span>
        <span>/</span>
        <span>{a.platform}</span>
      </div>

      <div className="page-overline">
        {a.theme} · {a.platform}
      </div>
      <h1 className="page-title">{a.name}</h1>
      <p className="page-desc">{a.positioning}</p>

      <div className="flex flex-wrap gap-2 mb-6">
        <span className={statusClass[a.status] ?? "tag"}>{a.status}</span>
        <span className="tag">👥 {a.fans.toLocaleString()} 粉丝</span>
        <span className="tag">📝 {n} 条作品</span>
        <span className="tag">⏱ {a.freq}</span>
      </div>

      <section className="mb-6 card">
        <h2 className="font-bold text-[15px] mb-2">🧬 内容公式</h2>
        <p className="text-[14px] leading-relaxed">{a.formula}</p>
        {a.products.length > 0 && (
          <p className="text-[13px] opacity-70 mt-2">挂的产品：{a.products.join(" / ")}</p>
        )}
      </section>

      <section className="mb-6 grid gap-4 md:grid-cols-4">
        <div className="card">
          <div className="text-[12px] opacity-60">平均播放</div>
          <div className="text-[20px] font-bold">{avgPlays.toLocaleString()}</div>
        </div>
        <div className="card">
          <div className="text-[12px] opacity-60">累计涨粉</div>
          <div className="text-[20px] font-bold">{sum.fans.toLocaleString()}</div>
        </div>
        <div className="card">
          <div className="text-[12px] opacity-60">互动合计</div>
          <div className="text-[20px] font-bold">
            {(sum.likes + sum.saves + sum.comments).toLocaleString()}
          </div>
        </div>
        <div className="card">
          <div className="text-[12px] opacity-60">爆款率</div>
          <div className="text-[20px] font-bold">{hitRate}%</div>
        </div>
      </section>

      <section className="mb-6">
        <h2 className="font-bold text-[17px] mb-3">📝 作品记录</h2>
        {n === 0 ? (
          <div className="card text-[13.5px] opacity-70">
            还没有记录作品。建议格式：标题 / 发布日 / 播放 / 点赞 / 收藏 / 评论 / 涨粉 / 是否爆款。
            <br />
            数据来源：平台后台「作品数据」页，每条填 5 个数即可（一个月 20 条 ≈ 20 分钟）。
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-left opacity-60 border-b border-[var(--border-color,#333)]">
                  <th className="py-2 pr-3">标题</th>
                  <th className="py-2 pr-3 whitespace-nowrap">发布</th>
                  <th className="py-2 pr-3 text-right">播放</th>
                  <th className="py-2 pr-3 text-right">赞</th>
                  <th className="py-2 pr-3 text-right">藏</th>
                  <th className="py-2 pr-3 text-right">评</th>
                  <th className="py-2 pr-3 text-right">涨粉</th>
                  <th className="py-2 text-right">爆款</th>
                </tr>
              </thead>
              <tbody>
                {a.posts.map((p, i) => (
                  <tr key={i} className="border-b border-[var(--border-color,#222)]/40">
                    <td className="py-2 pr-3">
                      {p.url ? (
                        <a href={p.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                          {p.title}
                        </a>
                      ) : (
                        p.title
                      )}
                    </td>
                    <td className="py-2 pr-3 whitespace-nowrap opacity-70">{p.date}</td>
                    <td className="py-2 pr-3 text-right">{p.plays.toLocaleString()}</td>
                    <td className="py-2 pr-3 text-right">{p.likes.toLocaleString()}</td>
                    <td className="py-2 pr-3 text-right">{p.saves.toLocaleString()}</td>
                    <td className="py-2 pr-3 text-right">{p.comments.toLocaleString()}</td>
                    <td className="py-2 pr-3 text-right">{p.fansGain}</td>
                    <td className="py-2 text-right">{p.isHit ? "🔥" : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <h2 className="font-bold text-[15px] mb-2">📌 这个号的管理要点</h2>
        <ul className="list-disc pl-5 space-y-1 text-[13.5px] leading-relaxed">
          <li>周复盘只看四个数：完播率、涨粉、互动率、转化（私域加人/成交）</li>
          <li>内容配比：70% 测试款 / 20% 爆款复刻 / 10% 品牌款</li>
          <li>连续三个月不达标 → 改公式；改完还不行 → 停更或转号（不硬撑）</li>
        </ul>
      </section>
    </div>
  );
}

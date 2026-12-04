import { ideas } from "../data/ideas";

export const metadata = {
  title: "灵感库 · AI 学习站",
  description: "按平台和类型分类：小红书 / 抖音 / YouTube 收藏的东西一眼找到，点开看链接和整理稿全文。",
};

const PLATFORM_COLOR: Record<string, string> = {
  小红书: "tag-red",
  抖音: "tag-blue",
  YouTube: "tag-accent",
  B站: "tag-blue",
  微信: "tag-green",
  飞书: "tag-accent",
  GitHub: "tag-gray",
  自己: "tag-green",
  学习材料: "tag-gray",
  海外: "tag-accent",
  别人: "tag-gray",
  未标注: "tag-gray",
};

const KIND_COLOR: Record<string, string> = {
  想法: "tag-green",
  选题: "tag-accent",
  工具: "tag-blue",
  案例: "tag-gray",
  方法论: "tag-accent",
  素材: "tag-blue",
  书籍: "tag-accent",
};

function day(ts: number) {
  if (!ts) return "";
  const d = new Date(ts * 1000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function buildQS(p: { platform?: string; kind?: string }) {
  const parts: string[] = [];
  if (p.platform) parts.push(`platform=${encodeURIComponent(p.platform)}`);
  if (p.kind) parts.push(`kind=${encodeURIComponent(p.kind)}`);
  return parts.length ? `?${parts.join("&")}` : "";
}

export default async function IdeasPage({
  searchParams,
}: {
  searchParams: Promise<{ platform?: string; kind?: string }>;
}) {
  const sp = (await searchParams) || {};
  const platformParam = sp.platform || "";
  const kindParam = sp.kind || "";

  // 平台（按数量排序，只显示有数据的）
  const platforms = Array.from(
    ideas.reduce((m, i) => {
      const k = i.platform || "未标注";
      m.set(k, (m.get(k) || 0) + 1);
      return m;
    }, new Map<string, number>()),
  ).sort((a, b) => b[1] - a[1]);

  const kinds = Array.from(
    ideas.reduce((m, i) => {
      const k = i.kind || "想法";
      m.set(k, (m.get(k) || 0) + 1);
      return m;
    }, new Map<string, number>()),
  ).sort((a, b) => b[1] - a[1]);

  let list = ideas;
  if (platformParam) list = list.filter((i) => (i.platform || "未标注") === platformParam);
  if (kindParam) list = list.filter((i) => (i.kind || "想法") === kindParam);

  return (
    <div>
      <div className="page-overline">Inspiration Library</div>
      <h1 className="page-title">💡 灵感库</h1>
      <p className="page-desc">
        按<strong>平台</strong>和<strong>类型</strong>看：小说红书/抖音/YouTube 收来的东西一眼能找到；点卡片进详情，里面有原始链接和整理稿全文。
      </p>

      {/* 平台筛选 */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
        <a href={`/ideas${buildQS({ kind: kindParam })}`} className={`tag ${!platformParam ? "tag-green" : "tag-gray"}`} style={{ textDecoration: "none" }}>
          全部 {ideas.length}
        </a>
        {platforms.map(([p, n]) => (
          <a
            key={p}
            href={`/ideas${buildQS({ platform: p, kind: kindParam })}`}
            className={`tag ${platformParam === p ? "tag-green" : PLATFORM_COLOR[p] || "tag-gray"}`}
            style={{ textDecoration: "none" }}
          >
            {p} {n}
          </a>
        ))}
      </div>

      {/* 类型筛选 */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
        <a href={`/ideas${buildQS({ platform: platformParam })}`} className={`tag ${!kindParam ? "tag-accent" : "tag-gray"}`} style={{ textDecoration: "none" }}>
          全部类型
        </a>
        {kinds.map(([k, n]) => (
          <a
            key={k}
            href={`/ideas${buildQS({ platform: platformParam, kind: k })}`}
            className={`tag ${kindParam === k ? "tag-accent" : KIND_COLOR[k] || "tag-gray"}`}
            style={{ textDecoration: "none" }}
          >
            {k} {n}
          </a>
        ))}
      </div>

      {/* 卡片网格 */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12 }}>
        {list.map((it) => (
          <a key={it.id} href={`/ideas/${it.id}`} className="card" style={{ textDecoration: "none", display: "block", padding: 14 }}>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
              <span className={`tag ${PLATFORM_COLOR[it.platform] || "tag-gray"}`} style={{ fontSize: 11 }}>
                {it.platform || "未标注"}
              </span>
              <span className={`tag ${KIND_COLOR[it.kind] || "tag-gray"}`} style={{ fontSize: 11 }}>
                {it.kind || "想法"}
              </span>
            </div>

            <h3
              style={{
                fontSize: 13.5,
                fontWeight: 600,
                lineHeight: 1.55,
                margin: 0,
                display: "-webkit-box",
                WebkitLineClamp: 4,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {it.idea}
            </h3>

            {it.created ? (
              <div style={{ marginTop: 10, fontSize: 11, color: "var(--text-faint)", textAlign: "right" }}>
                {day(it.created)}
              </div>
            ) : null}
          </a>
        ))}
      </div>

      <p className="page-desc" style={{ marginTop: 22, opacity: 0.65 }}>
        当前 {list.length} 条 / 共 {ideas.length} 条{platformParam ? ` · 平台：${platformParam}` : ""}{kindParam ? ` · 类型：${kindParam}` : ""}
      </p>
    </div>
  );
}

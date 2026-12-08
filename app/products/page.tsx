import Link from "next/link";
import { productItems } from "../data/products";

const stageClass: Record<string, string> = {
  发现: "tag tag-gray",
  界定: "tag tag-blue",
  论证: "tag tag-amber",
  开发: "tag tag-accent",
  验证: "tag tag-amber",
  上市: "tag tag-green",
  运营: "tag tag-green",
};

export default function ProductsPage() {
  const inDev = productItems.filter((p) => ["开发", "验证"].includes(p.stage)).length;

  return (
    <div>
      <div className="page-overline">Products</div>
      <h1 className="page-title">🧩 产品库</h1>
      <p className="page-desc">
        把能力封装成可交付的产品。每个产品按 NPDP 六关推进：发现 → 界定 → 商业论证 → 开发 → 验证 → 上市。
        同一时间只允许 {inDev > 1 ? inDev : 1} 个产品处在「开发/验证」阶段。
      </p>

      <div className="card-grid">
        {productItems.map((p) => (
          <Link key={p.slug} href={`/products/${p.slug}`} className="card hoverable flex flex-col no-underline">
            <div className="flex items-center justify-between mb-2 gap-2">
              <span className="tag">{p.line}</span>
              <span className={stageClass[p.stage] ?? "tag"}>{p.stage}</span>
            </div>
            <h3 className="font-bold text-[16px] mb-1.5 text-[var(--text-primary)]">
              {p.icon} {p.name}
            </h3>
            <p className="card-summary flex-1">{p.summary}</p>
            <p className="card-meta mt-2 text-xs opacity-70">📍 {p.stageNote}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

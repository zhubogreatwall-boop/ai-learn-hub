import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, productItems } from "../../data/products";

export function generateStaticParams() {
  return productItems.map((p) => ({ slug: p.slug }));
}

export default async function ProductDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();

  return (
    <div>
      <div className="mb-4 flex items-center gap-2 text-xs opacity-70">
        <Link href="/products" className="hover:opacity-100">
          🧩 产品库
        </Link>
        <span>/</span>
        <span>{p.name}</span>
      </div>

      <div className="page-overline">{p.line}</div>
      <h1 className="page-title">
        {p.icon} {p.name}
      </h1>
      <p className="page-desc">{p.summary}</p>

      <div className="flex flex-wrap gap-2 mb-6">
        <span className="tag">阶段：{p.stage}</span>
        <span className="tag">{p.stageNote}</span>
      </div>

      <section className="mb-6">
        <h2 className="font-bold text-[17px] mb-2">为什么做</h2>
        <ul className="list-disc pl-5 space-y-1 text-[14px] leading-relaxed">
          {p.why.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      </section>

      <section className="mb-6 grid gap-4 md:grid-cols-2">
        <div className="card">
          <h2 className="font-bold text-[15px] mb-2 text-[var(--tag-green,#16a34a)]">✅ 做什么</h2>
          <ul className="list-disc pl-5 space-y-1 text-[13.5px] leading-relaxed">
            {p.scope.do.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h2 className="font-bold text-[15px] mb-2 text-[var(--tag-red,#dc2626)]">🚫 不做什么</h2>
          <ul className="list-disc pl-5 space-y-1 text-[13.5px] leading-relaxed">
            {p.scope.notDo.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mb-6">
        <h2 className="font-bold text-[17px] mb-2">交付物（SOP / 工具 / 验收 / 踩坑）</h2>
        <ul className="list-disc pl-5 space-y-1.5 text-[14px] leading-relaxed">
          {p.deliver.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      </section>

      <section className="mb-6 grid gap-4 md:grid-cols-2">
        <div className="card">
          <h2 className="font-bold text-[15px] mb-2">💰 价格</h2>
          <p className="text-[14px] leading-relaxed">{p.price}</p>
        </div>
        <div className="card">
          <h2 className="font-bold text-[15px] mb-2">📊 指标</h2>
          <ul className="list-disc pl-5 space-y-1 text-[13.5px] leading-relaxed">
            {p.metrics.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mb-6 card">
        <h2 className="font-bold text-[15px] mb-2">➡️ 下一步</h2>
        <p className="text-[14px] leading-relaxed">{p.next}</p>
      </section>

      {p.docs.length > 0 && (
        <section className="mb-6">
          <h2 className="font-bold text-[17px] mb-2">📄 相关文档</h2>
          <ul className="space-y-1 text-[13.5px]">
            {p.docs.map((d, i) => (
              <li key={i} className="opacity-80">
                {d.label}：<code className="text-[12.5px]">{d.path}</code>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

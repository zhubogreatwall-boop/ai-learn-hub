export const dynamic = "force-static";

export default function Czerny599Page() {
  return (
    <div>
      <div className="page-overline">Practice</div>
      <h1 className="page-title">🎹 Czerny 599 Practice</h1>
      <p className="page-desc">车尔尼 599 练习页（乐谱渲染 + 播放），由本地练习工具接入。</p>
      <div className="overflow-hidden rounded-xl border border-slate-700">
        <iframe
          src="/practice/czerny599/index.html"
          title="Czerny 599 Practice"
          allow="midi; autoplay; fullscreen"
          className="h-[calc(100vh-220px)] min-h-[520px] w-full bg-slate-950"
        />
      </div>
      <p className="mt-3 text-[12px] text-slate-500">
        直链：<a className="text-sky-400" href="/practice/czerny599/index.html" target="_blank" rel="noreferrer">/practice/czerny599/index.html</a>
      </p>
    </div>
  );
}

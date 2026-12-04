import Link from "next/link";
import type { TreeNode } from "@/lib/wiki";

export default function WikiTree({ node, active }: { node: TreeNode; active?: string }) {
  function renderNode(n: TreeNode, depth: number): React.ReactElement {
    const pad = depth * 10;
    return (
      <li key={n.key} className="list-none">
        {n.key !== "" && (
          <div className="flex items-center gap-1" style={{ paddingLeft: pad }}>
            <span className="text-[11px] text-slate-500">{n.children.length ? "▾" : ""}</span>
            <span className="py-0.5 text-[12px] font-semibold text-slate-400">{n.name}</span>
          </div>
        )}
        <ul className={depth > 0 ? "border-l border-slate-800" : ""} style={{ marginLeft: depth > 0 ? pad + 4 : 0 }}>
          {n.docs.map((d) => {
            const isActive = active === d.slug;
            return (
              <li key={d.slug}>
                <Link
                  href={`/wiki/${d.slug}`}
                  className={
                    "flex items-start gap-1.5 rounded px-2 py-1 text-[12.5px] leading-5 hover:bg-slate-800 " +
                    (isActive ? "bg-emerald-900/40 text-emerald-300" : "text-slate-300")
                  }
                >
                  <span className="mt-0.5 font-mono text-[10.5px] text-slate-500">{d.num}</span>
                  <span className="min-w-0 flex-1">{d.title}</span>
                </Link>
              </li>
            );
          })}
          {n.children.map((c) => renderNode(c, depth + 1))}
        </ul>
      </li>
    );
  }

  return (
    <nav className="rounded-xl border border-slate-700 bg-slate-900/60 p-3">
      <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">目录树</h2>
      <ul className="space-y-1">{renderNode(node, 0)}</ul>
    </nav>
  );
}

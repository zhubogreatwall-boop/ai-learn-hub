import fs from "node:fs";
import path from "node:path";

const CONTENT_DIR = path.join(process.cwd(), "content", "nc65");

export type Doc = {
  slug: string; // 相对路径，如 "01-平台层/01-平台内核"
  num: string;
  title: string;
  summary: string;
  chars: number;
  sections: string[];
  body: string;
};

export type TreeNode = {
  name: string;
  key: string;
  docs: Doc[];
  children: TreeNode[];
  order: number;
};

const sortKey = (s: string) => {
  const m = s.match(/^(\d+)/);
  return m ? Number(m[1]) : 9999;
};

function buildDoc(filePath: string, rel: string): Doc {
  const raw = fs.readFileSync(filePath, "utf8");
  const slug = rel.replace(/\.md$/, "").split(path.sep).join("/");
  const numMatch = path.basename(rel).match(/(\d+)[-\.]/);
  const num = numMatch ? numMatch[1] : "";
  const h1 = raw.match(/^#\s+(.+)$/m);
  const title = h1 ? h1[1].replace(/^\d+\s*·\s*/, "").trim() : path.basename(rel, ".md");
  const sections = [...raw.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].replace(/^\d+\s*·\s*/, "").trim());

  const sec1 = (raw.split(/^##\s*①/m)[1] || "")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("```") && !l.startsWith("#"))
    .slice(0, 2)
    .join(" ");
  const firstPara =
    sec1 ||
    raw
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(
        (p) =>
          p &&
          !p.startsWith("#") &&
          !p.startsWith("```") &&
          !/^(拆解对象|对象|方法|深度|目的|来源|已有前置|目标类|扫描对象|统计口径)/.test(p) &&
          !/^[-*|>]+$/.test(p.replace(/\s/g, ""))
      )
      .find((p) => p.replace(/[^\w\u4e00-\u9fa5]/g, "").length >= 8);
  const summary = (firstPara || title)
    .replace(/^>\s*/gm, "")
    .replace(/[`*#>|]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 90);

  return { slug, num, title, summary, chars: raw.length, sections, body: raw };
}

function walk(dir: string, relDir: string, depth: number): TreeNode | null {
  let entries: fs.Dirent[] = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return null;
  }

  const docs: Doc[] = [];
  const children: TreeNode[] = [];

  for (const e of entries) {
    if (e.isDirectory()) {
      const child = walk(path.join(dir, e.name), path.join(relDir, e.name), depth + 1);
      if (child && (child.docs.length || child.children.length)) children.push(child);
    } else if (e.name.endsWith(".md")) {
      docs.push(buildDoc(path.join(dir, e.name), path.join(relDir, e.name)));
    }
  }

  docs.sort((a, b) => sortKey(a.slug.split("/").pop() || "") - sortKey(b.slug.split("/").pop() || ""));
  children.sort((a, b) => a.order - b.order);

  const name = path.basename(dir === CONTENT_DIR ? "" : dir) || "NC6.5 拆解";
  return { name, key: relDir.split(path.sep).join("/"), docs, children, order: sortKey(path.basename(dir)) };
}

export function getTree(): TreeNode {
  const root = walk(CONTENT_DIR, "", 0);
  return root || { name: "NC6.5 拆解", key: "", docs: [], children: [], order: 0 };
}

function flatten(node: TreeNode): Doc[] {
  return [...node.docs, ...node.children.flatMap(flatten)];
}

export function listDocs(): Doc[] {
  return flatten(getTree());
}

export function getDoc(slug: string): Doc | undefined {
  return listDocs().find((d) => d.slug === slug);
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function inline(s: string): string {
  let t = esc(s);
  t = t.replace(/`([^`]+)`/g, '<code class="md-icode">$1</code>');
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong class="md-strong">$1</strong>');
  t = t.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a class="text-sky-400 underline decoration-sky-700 hover:text-sky-300" href="$2" target="_blank" rel="noreferrer">$1</a>'
  );
  return t;
}

export function renderMarkdown(md: string): string {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  let i = 0;
  let inCode = false;
  let codeBuf: string[] = [];
  let listBuf: string[] = [];
  let listType: "ul" | "ol" | null = null;

  const flushList = () => {
    if (listBuf.length && listType) {
      out.push(`<${listType} class="md-list my-3 space-y-1 pl-5">${listBuf.join("")}</${listType}>`);
    }
    listBuf = [];
    listType = null;
  };

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith("```")) {
      if (inCode) {
        out.push(
          `<pre class="md-code"><code>${esc(codeBuf.join("\n"))}</code></pre>`
        );
        codeBuf = [];
        inCode = false;
      } else {
        flushList();
        inCode = true;
      }
      i++;
      continue;
    }
    if (inCode) {
      codeBuf.push(line);
      i++;
      continue;
    }

    if (line.trim().startsWith("|") && lines[i + 1] && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      flushList();
      const header = line.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(lines[i].trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
        i++;
      }
      out.push(
        `<div class="md-table-wrap my-4 overflow-x-auto rounded-lg"><table class="w-full border-collapse text-[13px]"><thead><tr class="md-thead">` +
          header.map((h) => `<th class="md-th px-3 py-2 text-left font-semibold">${inline(h)}</th>`).join("") +
          `</tr></thead><tbody>` +
          rows
            .map(
              (r) =>
                `<tr class="md-tr">` +
                r.map((c) => `<td class="md-td px-3 py-2 align-top">${inline(c)}</td>`).join("") +
                `</tr>`
            )
            .join("") +
          `</tbody></table></div>`
      );
      continue;
    }

    const h = line.match(/^(#{1,4})\s+(.+)$/);
    if (h) {
      flushList();
      const level = h[1].length;
      const text = h[2].replace(/^\d+\s*·\s*/, "");
      const id = text.replace(/[^\w\u4e00-\u9fa5]+/g, "-").toLowerCase();
      const cls =
        level === 1
          ? "md-h1 mt-2 mb-4 text-2xl font-bold"
          : level === 2
            ? "md-h2 mt-8 mb-3 pl-3 text-xl font-bold"
            : level === 3
              ? "md-h3 mt-6 mb-2 text-base font-semibold"
              : "md-h4 mt-4 mb-2 text-sm font-semibold";
      out.push(`<h${level} id="${id}" class="${cls}">${inline(text)}</h${level}>`);
      i++;
      continue;
    }

    if (/^---+$/.test(line.trim())) {
      flushList();
      out.push('<hr class="md-hr my-6" />');
      i++;
      continue;
    }

    if (line.trim().startsWith(">")) {
      flushList();
      out.push(
        `<blockquote class="my-3 border-l-4 border-sky-700 bg-sky-950/30 px-3 py-2 text-[13px] text-sky-200">${inline(line.trim().replace(/^>\s*/, ""))}</blockquote>`
      );
      i++;
      continue;
    }

    const li = line.match(/^\s*[-*]\s+(.+)$/);
    const oli = line.match(/^\s*\d+\.\s+(.+)$/);
    if (li || oli) {
      const type = li ? "ul" : "ol";
      if (listType && listType !== type) flushList();
      listType = type;
      listBuf.push(`<li>${inline((li || oli)![1])}</li>`);
      i++;
      continue;
    }

    if (!line.trim()) {
      flushList();
      i++;
      continue;
    }

    flushList();
    out.push(`<p class="md-p my-2 leading-7">${inline(line.trim())}</p>`);
    i++;
  }
  if (inCode && codeBuf.length) {
    out.push(
      `<pre class="md-code"><code>${esc(codeBuf.join("\n"))}</code></pre>`
    );
  }
  flushList();
  return out.join("\n");
}

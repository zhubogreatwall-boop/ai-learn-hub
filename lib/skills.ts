import fs from "node:fs";
import path from "node:path";

export interface SkillItem {
  name: string;
  description: string;
  category: string;
  tags: string[];
  dirName: string;
  updated: string;
}

const SKILLS_ROOT = process.env.HERMES_SKILLS_DIR || "D:\\hermes\\skills";

function parseFrontmatter(raw: string): Record<string, string> {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const out: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^(\w[\w-]*):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    out[kv[1]] = v;
  }
  return out;
}

function collect(): SkillItem[] {
  const items: SkillItem[] = [];
  const skip = new Set([".archive", ".deprecated", "node_modules", ".git"]);

  const walk = (dir: string, depth: number) => {
    if (depth > 3) return;
    let entries: fs.Dirent[] = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (!e.isDirectory() || skip.has(e.name)) continue;
      const full = path.join(dir, e.name);
      const skillFile = path.join(full, "SKILL.md");
      if (fs.existsSync(skillFile)) {
        try {
          const raw = fs.readFileSync(skillFile, "utf8");
          const fm = parseFrontmatter(raw);
          const rel = path.relative(SKILLS_ROOT, full);
          const category = rel.includes(path.sep) ? rel.split(path.sep)[0] : "未分类";
          const tagsRaw = fm["tags"] || "";
          const tags = tagsRaw
            .replace(/[__\[\]]/g, " ")
            .split(/[,、 ]+/)
            .filter(Boolean)
            .slice(0, 6);
          items.push({
            name: fm["name"] || e.name,
            description: fm["description"] || "",
            category,
            tags,
            dirName: e.name,
            updated: fs.statSync(skillFile).mtime.toISOString().slice(0, 10),
          });
        } catch {
          /* ignore */
        }
      } else {
        walk(full, depth + 1);
      }
    }
  };

  walk(SKILLS_ROOT, 0);
  return items;
}

export function getSkills(): { items: SkillItem[]; categories: { name: string; count: number }[] } {
  const items = collect().sort((a, b) => a.category.localeCompare(b.category, "zh") || a.name.localeCompare(b.name));
  const map = new Map<string, number>();
  for (const it of items) map.set(it.category, (map.get(it.category) || 0) + 1);
  const categories = Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
  return { items, categories };
}

import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

const STUDIO = "D:\\hermes\\项目\\AI操盘IP\\studio\\projects";
const ENV_FILE = "D:\\hermes\\.env";
const APP_TOKEN = "HnlubXSJ7aJrrqsZzkMcenE7nzc"; // 内容工厂（文档库）

function safeId(s: string) {
  return String(s || "").replace(/[^A-Za-z0-9_\-]/g, "");
}

function readEnv(): Record<string, string> {
  const out: Record<string, string> = {};
  try {
    for (const line of fs.readFileSync(ENV_FILE, "utf-8").split("\n")) {
      const t = line.trim();
      if (!t || t.startsWith("#")) continue;
      const i = t.indexOf("=");
      if (i > 0) out[t.slice(0, i).trim()] = t.slice(i + 1).trim();
    }
  } catch {}
  return out;
}

async function getToken(): Promise<string | null> {
  const env = readEnv();
  if (!env.FEISHU_APP_ID || !env.FEISHU_APP_SECRET) return null;
  const r = await fetch("https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ app_id: env.FEISHU_APP_ID, app_secret: env.FEISHU_APP_SECRET }),
  });
  const d = await r.json();
  return d.tenant_access_token || null;
}

// markdown → 飞书块（简化版：标题/段落/列表）
function mdToBlocks(md: string): any[] {
  const blocks: any[] = [];
  const lines = String(md || "").split("\n");
  for (const raw of lines) {
    const line = raw.replace(/\s+$/, "");
    if (!line.trim()) continue;
    if (line.startsWith("### ")) {
      blocks.push({ block_type: 5, heading3: { elements: [{ text_run: { content: line.slice(4) } }] } });
    } else if (line.startsWith("## ")) {
      blocks.push({ block_type: 4, heading2: { elements: [{ text_run: { content: line.slice(3) } }] } });
    } else if (line.startsWith("# ")) {
      blocks.push({ block_type: 3, heading1: { elements: [{ text_run: { content: line.slice(2) } }] } });
    } else if (/^[-*] /.test(line)) {
      blocks.push({ block_type: 12, bullet: { elements: [{ text_run: { content: line.slice(2) } }] } });
    } else {
      blocks.push({ block_type: 2, text: { elements: [{ text_run: { content: line } }] } });
    }
  }
  return blocks;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const ideaId = safeId(body.ideaId || "");
    if (!ideaId) return NextResponse.json({ ok: false, error: "缺少 ideaId" }, { status: 400 });

    const f = path.join(STUDIO, ideaId + ".json");
    if (!fs.existsSync(f)) {
      return NextResponse.json({ ok: false, error: "这条灵感还没有 Studio 数据（先编辑再导出）" }, { status: 400 });
    }
    const data = JSON.parse(fs.readFileSync(f, "utf-8"));
    const drafts = (data.draft && data.draft.versions) || [];
    const last = drafts[drafts.length - 1];
    if (!last || !last.body) {
      return NextResponse.json({ ok: false, error: "还没有成稿（先走完第 8 步）" }, { status: 400 });
    }

    const title = last.title || (data.name || "未命名文案");
    const mdBody = String(last.body || "");

    const token = await getToken();
    if (!token) return NextResponse.json({ ok: false, error: "飞书 token 获取失败" }, { status: 500 });

    // 1. 建文档（放进统一文件夹）
    const FOLDER_TOKEN = "V0pJf6iKZlSnb2dVWHtchqAQnRe"; // AI操盘IP-文案成稿
    const createRes = await fetch("https://open.feishu.cn/open-apis/docx/v1/documents", {
      method: "POST",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ title, folder_token: FOLDER_TOKEN }),
    });
    const createData = await createRes.json();
    if (createData.code !== 0) {
      return NextResponse.json({ ok: false, error: "建文档失败", detail: createData }, { status: 502 });
    }
    const docId = createData.data.document.document_id;

    // 2. 写内容（分块，每批 40）
    const blocks = mdToBlocks(mdBody);
    const BATCH = 40;
    for (let i = 0; i < blocks.length; i += BATCH) {
      const chunk = blocks.slice(i, i + BATCH);
      const wRes = await fetch(
        `https://open.feishu.cn/open-apis/docx/v1/documents/${docId}/blocks/${docId}/children`,
        {
          method: "POST",
          headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
          body: JSON.stringify({ children: chunk, index: i }),
        }
      );
      const wData = await wRes.json();
      if (wData.code !== 0) {
        return NextResponse.json(
          { ok: false, error: "写内容失败", detail: wData, docId },
          { status: 502 }
        );
      }
    }

    const url = `https://rcnyx8xe06yi.feishu.cn/docx/${docId}`;

    // 3. 回写 PG（draft_url）
    try {
      const { execFile } = await import("node:child_process");
      const { promisify } = await import("node:util");
      const psqlExec = promisify(execFile);
      const sql = `UPDATE ideas SET draft_url = '${url}', updated_at = NOW() WHERE idea_id = '${ideaId}';`;
      const tmp = "C:\\Windows\\Temp\\studio_export.sql";
      fs.writeFileSync(tmp, "\\encoding UTF8\n" + sql + "\n", "utf-8");
      await psqlExec("D:\\Program Files\\PostgreSQL\\18\\bin\\psql.exe", [
        "-U", "postgres", "-h", "127.0.0.1", "-d", "aihub", "-f", tmp,
      ], { env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD || "", PGCLIENTENCODING: "UTF8" } });
    } catch {}

    return NextResponse.json({ ok: true, docId, url, blocks: blocks.length });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: String(e?.message || e) }, { status: 500 });
  }
}

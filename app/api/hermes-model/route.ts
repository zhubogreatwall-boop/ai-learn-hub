import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const CONFIG = "D:\\hermes\\config.yaml";

function readConfig() {
  const raw = fs.readFileSync(CONFIG, "utf-8");
  return raw;
}

// 极简 YAML 提取（只取我们关心的字段，避免引入 yaml 依赖）
function parseModelInfo(raw: string) {
  const lines = raw.split(/\r?\n/);
  let provider = "";
  let model = "";
  const providers: { name: string; baseUrl: string; models: string[]; model: string }[] = [];
  let inModel = false;
  let inCustom = false;
  let cur: any = null;
  let inModels = false;

  for (const line of lines) {
    if (/^model:\s*$/.test(line)) { inModel = true; continue; }
    if (inModel) {
      const m1 = line.match(/^\s+default:\s*(.+)$/);
      if (m1) model = m1[1].trim();
      const m2 = line.match(/^\s+provider:\s*(.+)$/);
      if (m2) provider = m2[1].trim();
      if (/^[a-zA-Z_]/.test(line)) inModel = false;
    }
    if (/^custom_providers:\s*$/.test(line)) { inCustom = true; continue; }
    if (inCustom) {
      if (/^[a-zA-Z_]/.test(line)) { inCustom = false; cur = null; inModels = false; continue; }
      const mName = line.match(/^\s+-\s+name:\s*(.+)$/);
      if (mName) {
        cur = { name: mName[1].trim(), baseUrl: "", models: [], model: "" };
        providers.push(cur);
        inModels = false;
        continue;
      }
      if (!cur) continue;
      const mBase = line.match(/^\s+base_url:\s*(.+)$/);
      if (mBase) { cur.baseUrl = mBase[1].trim(); continue; }
      if (/^\s+models:\s*$/.test(line)) { inModels = true; continue; }
      if (inModels) {
        const mM = line.match(/^\s{6}([A-Za-z0-9_.\-/]+):\s*$/);
        if (mM) { cur.models.push(mM[1]); continue; }
        if (/^\s{4}[a-zA-Z]/.test(line)) inModels = false;
      }
      const mModel = line.match(/^\s{4}model:\s*(.+)$/);
      if (mModel && !inModels) cur.model = mModel[1].trim();
    }
  }
  return { provider, model, providers };
}

export async function GET() {
  try {
    const raw = readConfig();
    const info = parseModelInfo(raw);
    return NextResponse.json({ ok: true, ...info });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: String(e?.message || e) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const provider = String(body.provider || "").trim();
    const model = String(body.model || "").trim();
    if (!provider || !model) {
      return NextResponse.json({ ok: false, error: "缺少 provider 或 model" }, { status: 400 });
    }
    // 只允许已配置的 provider
    const info = parseModelInfo(readConfig());
    const p = info.providers.find((x) => x.name === provider);
    if (!p) return NextResponse.json({ ok: false, error: "未知 provider: " + provider }, { status: 400 });
    if (!p.models.includes(model)) {
      return NextResponse.json({ ok: false, error: `provider ${provider} 没有模型 ${model}` }, { status: 400 });
    }

    // 备份
    const bak = CONFIG + ".bak-" + new Date().toISOString().replace(/[:.]/g, "-");
    fs.copyFileSync(CONFIG, bak);

    await execFileAsync("hermes", ["config", "set", "model.provider", provider], { timeout: 60000 });
    await execFileAsync("hermes", ["config", "set", "model.default", model], { timeout: 60000 });

    const after = parseModelInfo(readConfig());
    return NextResponse.json({
      ok: true,
      provider: after.provider,
      model: after.model,
      backup: bak,
      note: "已写入配置。重启网关/新会话才生效。",
    });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: String(e?.message || e) }, { status: 500 });
  }
}

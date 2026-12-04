import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

// 每条灵感一个文案数据文件：D:\hermes\项目\AI操盘IP\studio\projects\{idea_id}.json
const BASE = "D:\\hermes\\项目\\AI操盘IP\\studio";
const DIR = path.join(BASE, "projects");

function ensure() {
  if (!fs.existsSync(DIR)) fs.mkdirSync(DIR, { recursive: true });
}

function safeId(id: string) {
  return String(id || "").replace(/[^A-Za-z0-9_\-]/g, "");
}

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id: raw } = await ctx.params;
    const id = safeId(raw);
    if (!id) return NextResponse.json({ ok: false, error: "无效 id" }, { status: 400 });
    ensure();
    const f = path.join(DIR, id + ".json");
    if (!fs.existsSync(f)) return NextResponse.json({ ok: true, data: null });
    return NextResponse.json({ ok: true, data: JSON.parse(fs.readFileSync(f, "utf-8")) });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: String(e?.message || e) }, { status: 500 });
  }
}

export async function PUT(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id: raw } = await ctx.params;
    const id = safeId(raw);
    if (!id) return NextResponse.json({ ok: false, error: "无效 id" }, { status: 400 });
    ensure();
    const body = await req.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ ok: false, error: "无效数据" }, { status: 400 });
    }
    const f = path.join(DIR, id + ".json");
    if (fs.existsSync(f)) {
      try { fs.copyFileSync(f, path.join(DIR, id + ".prev.json")); } catch {}
    }
    fs.writeFileSync(f, JSON.stringify(body, null, 2), "utf-8");
    return NextResponse.json({ ok: true, savedAt: new Date().toISOString(), file: f });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: String(e?.message || e) }, { status: 500 });
  }
}

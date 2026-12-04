import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

// 项目数据存服务器（我可以直接读写这个文件）
const DATA_DIR = "D:\\hermes\\项目\\AI操盘IP\\studio";
const DATA_FILE = path.join(DATA_DIR, "current.json");

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

export async function GET() {
  try {
    ensureDir();
    if (!fs.existsSync(DATA_FILE)) {
      return NextResponse.json({ ok: true, data: null });
    }
    const txt = fs.readFileSync(DATA_FILE, "utf-8");
    const data = JSON.parse(txt);
    return NextResponse.json({ ok: true, data });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: String(e?.message || e) }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    ensureDir();
    const body = await req.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ ok: false, error: "无效数据" }, { status: 400 });
    }
    // 备份上一版
    if (fs.existsSync(DATA_FILE)) {
      try {
        fs.copyFileSync(DATA_FILE, path.join(DATA_DIR, "current.prev.json"));
      } catch {}
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(body, null, 2), "utf-8");
    return NextResponse.json({ ok: true, savedAt: new Date().toISOString() });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: String(e?.message || e) }, { status: 500 });
  }
}

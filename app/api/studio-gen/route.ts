import { NextResponse } from "next/server";
import fs from "node:fs";

// 从 OpenMAIC 的 .env.local 读 DeepSeek key（避免把 key 写进前端）
function getDeepSeekKey(): string | null {
  const candidates = [
    "D:\\ProgramData\\OpenMAIC\\.env.local",
    "D:\\hermes\\.env",
  ];
  for (const p of candidates) {
    try {
      const txt = fs.readFileSync(p, "utf-8");
      for (const line of txt.split("\n")) {
        const m = line.match(/^DEEPSEEK_API_KEY=(sk-[A-Za-z0-9]+)/);
        if (m) return m[1].trim();
      }
    } catch {
      // 忽略
    }
  }
  return null;
}

const SYSTEM = `你是「文案 Studio」的写作助手，帮用户按 8 步流程创作口播/图文文案。

铁律：
1. 【紧扣立意】所有产出必须围绕用户给的那句立意展开，不许跑到别的话题上去。
   如果立意是"演讲可以变现"，你就要谈演讲、谈变现，不许转去谈 AI 工具、职场焦虑。
2. 说人话（口语化，不用书面语、不用"首先其次最后"）
3. 短句（一句一个意思）
4. 具体（有例子、有画面，不空泛）
5. 不吹（不用"赋能""抓手""闭环"这类词）
6. 严格按用户指定的输出格式返回（JSON 或纯文本）

作者背景（仅当写作者相关内容时参考，不要硬套）：20 年 ERP/PMO 专家，做 AI 内容。`;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const step: string = body.step || "";
    const prompt: string = body.prompt || "";
    const temperature: number = typeof body.temperature === "number" ? body.temperature : 0.8;

    if (!prompt) {
      return NextResponse.json({ ok: false, error: "缺少 prompt" }, { status: 400 });
    }

    const key = getDeepSeekKey();
    if (!key) {
      return NextResponse.json({ ok: false, error: "找不到 DEEPSEEK_API_KEY" }, { status: 500 });
    }

    const r = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: `【当前步骤：${step}】\n\n${prompt}` },
        ],
        temperature,
        max_tokens: 2000,
      }),
    });

    if (!r.ok) {
      const errText = await r.text();
      return NextResponse.json(
        { ok: false, error: `DeepSeek ${r.status}`, detail: errText.slice(0, 300) },
        { status: 502 }
      );
    }

    const data = await r.json();
    const text = data?.choices?.[0]?.message?.content || "";
    return NextResponse.json({ ok: true, text });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: String(e?.message || e) }, { status: 500 });
  }
}

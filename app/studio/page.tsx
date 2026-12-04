"use client";

import { useState } from "react";

const STEPS = [
  { id: 1, name: "立意", icon: "🎯" },
  { id: 2, name: "中心思想", icon: "💡" },
  { id: 3, name: "金句", icon: "✨" },
  { id: 4, name: "文体", icon: "📝" },
  { id: 5, name: "风格", icon: "🎨" },
  { id: 6, name: "结构", icon: "🏗️" },
  { id: 7, name: "例子", icon: "📚" },
  { id: 8, name: "成稿", icon: "📄" },
];

const GENRES = ["议论文", "清单体", "故事体", "短视频体"];
const STYLES = [
  { name: "木子", desc: "客观、清单、短句、不铺垫" },
  { name: "罗振宇", desc: "故事 + 概念 + 拔高" },
  { name: "鲁迅", desc: "尖刻、反讽、冷结尾" },
  { name: "王小波", desc: "荒诞、自嘲、幽默" },
  { name: "罗翔", desc: "温和、法理、人性" },
];

type Data = {
  topic: string;
  stance: string[];
  thesis: string;
  quote: string;
  genre: string;
  style: string;
  outline: string;
  examples: string;
  draft: string;
};

const EMPTY: Data = {
  topic: "",
  stance: [],
  thesis: "",
  quote: "",
  genre: "",
  style: "",
  outline: "",
  examples: "",
  draft: "",
};

export default function StudioPage() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<Data>(EMPTY);

  const set = (k: keyof Data, v: any) => setData((d) => ({ ...d, [k]: v }));

  const toggleStance = (s: string) =>
    set("stance", data.stance.includes(s) ? data.stance.filter((x) => x !== s) : [...data.stance, s]);

  const progress = (step / 8) * 100;

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* 左侧步骤导航 */}
      <aside
        style={{
          width: 220,
          borderRight: "1px solid var(--border, #e5e7eb)",
          padding: "24px 16px",
          flexShrink: 0,
        }}
      >
        <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>✍️ 文案 Studio</div>
        {STEPS.map((s) => {
          const active = step === s.id;
          const done = step > s.id;
          return (
            <button
              key={s.id}
              onClick={() => setStep(s.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                width: "100%",
                padding: "10px 12px",
                marginBottom: 6,
                borderRadius: 10,
                border: "none",
                cursor: "pointer",
                textAlign: "left",
                background: active ? "#4f8cff" : done ? "rgba(34,211,166,0.15)" : "transparent",
                color: active ? "#fff" : done ? "#0f9d76" : "inherit",
                fontWeight: active ? 700 : 500,
              }}
            >
              <span>{s.icon}</span>
              <span>
                {s.id}. {s.name}
              </span>
              {done && <span style={{ marginLeft: "auto" }}>✓</span>}
            </button>
          );
        })}
      </aside>

      {/* 中间操作区 */}
      <main style={{ flex: 1, padding: "28px 36px", maxWidth: 720 }}>
        <div style={{ height: 4, background: "#e5e7eb", borderRadius: 2, marginBottom: 24 }}>
          <div
            style={{
              width: `${progress}%`,
              height: "100%",
              background: "linear-gradient(90deg,#4f8cff,#22d3a6)",
              borderRadius: 2,
              transition: "width .25s",
            }}
          />
        </div>

        <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 6 }}>
          {STEPS[step - 1].icon} 第 {step} 步：{STEPS[step - 1].name}
        </h1>
        <p style={{ color: "#6b7280", marginBottom: 24, fontSize: 14 }}>
          {step === 1 && "输入你的观点，或从灵感库选一条"}
          {step === 2 && "确认一句话中心思想（AI 会给候选）"}
          {step === 3 && "选 1-2 句金句（AI 给 5 种句式）"}
          {step === 4 && "选文体"}
          {step === 5 && "选风格（决定语气）"}
          {step === 6 && "确认大纲（AI 按风格生成）"}
          {step === 7 && "选例子（AI 给 3-5 个方向）"}
          {step === 8 && "成稿（可编辑/导出）"}
        </p>

        {step === 1 && (
          <div>
            <label style={labelStyle}>原始观点</label>
            <textarea
              value={data.topic}
              onChange={(e) => set("topic", e.target.value)}
              placeholder="例：很多人说学会用 AI 就能开一人公司，其实中间隔着五关"
              rows={4}
              style={areaStyle}
            />
            <label style={{ ...labelStyle, marginTop: 20 }}>立意类型（可多选）</label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {["反常识", "反焦虑", "工具理性", "故事型"].map((s) => (
                <button
                  key={s}
                  onClick={() => toggleStance(s)}
                  style={chipStyle(data.stance.includes(s))}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <label style={labelStyle}>中心思想（一句话）</label>
            <textarea
              value={data.thesis}
              onChange={(e) => set("thesis", e.target.value)}
              placeholder="例：AI 只帮你过前两关，后面三关靠自己"
              rows={3}
              style={areaStyle}
            />
          </div>
        )}

        {step === 3 && (
          <div>
            <label style={labelStyle}>主金句</label>
            <textarea
              value={data.quote}
              onChange={(e) => set("quote", e.target.value)}
              placeholder="例：第一关考好奇，第二关考质量，第三关考工程，第四关考商业，第五关考经营"
              rows={3}
              style={areaStyle}
            />
          </div>
        )}

        {step === 4 && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {GENRES.map((g) => (
              <button key={g} onClick={() => set("genre", g)} style={cardStyle(data.genre === g)}>
                {g}
              </button>
            ))}
          </div>
        )}

        {step === 5 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {STYLES.map((s) => (
              <button key={s.name} onClick={() => set("style", s.name)} style={cardStyle(data.style === s.name)}>
                <div style={{ fontWeight: 700 }}>{s.name}</div>
                <div style={{ fontSize: 12, color: "#6b7280", marginTop: 4 }}>{s.desc}</div>
              </button>
            ))}
          </div>
        )}

        {step === 6 && (
          <div>
            <label style={labelStyle}>大纲（每行一段）</label>
            <textarea
              value={data.outline}
              onChange={(e) => set("outline", e.target.value)}
              placeholder={"1. 开场：钩子\n2. 第一关：玩票\n3. 第二关：工作产出\n..."}
              rows={8}
              style={areaStyle}
            />
          </div>
        )}

        {step === 7 && (
          <div>
            <label style={labelStyle}>例子（每行一个）</label>
            <textarea
              value={data.examples}
              onChange={(e) => set("examples", e.target.value)}
              placeholder={"· 豆包问问题\n· 会议纪要\n· 整个营销项目"}
              rows={6}
              style={areaStyle}
            />
          </div>
        )}

        {step === 8 && (
          <div>
            <label style={labelStyle}>成稿</label>
            <textarea
              value={data.draft}
              onChange={(e) => set("draft", e.target.value)}
              placeholder="在这里写/粘成稿，或者导出到飞书文档"
              rows={16}
              style={areaStyle}
            />
          </div>
        )}

        <div style={{ display: "flex", gap: 12, marginTop: 28 }}>
          <button
            onClick={() => setStep(Math.max(1, step - 1))}
            disabled={step === 1}
            style={{ ...btnStyle, background: "#f3f4f6", color: "#374151", opacity: step === 1 ? 0.5 : 1 }}
          >
            ← 上一步
          </button>
          <button
            onClick={() => setStep(Math.min(8, step + 1))}
            disabled={step === 8}
            style={{ ...btnStyle, background: "#4f8cff", color: "#fff", opacity: step === 8 ? 0.5 : 1 }}
          >
            下一步 →
          </button>
        </div>
      </main>

      {/* 右侧预览 */}
      <aside
        style={{
          width: 300,
          borderLeft: "1px solid #e5e7eb",
          padding: "24px 20px",
          flexShrink: 0,
          background: "#fafafa",
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 14, color: "#6b7280" }}>实时预览</div>
        <Preview label="观点" value={data.topic} />
        <Preview label="立意" value={data.stance.join(" / ")} />
        <Preview label="中心思想" value={data.thesis} />
        <Preview label="金句" value={data.quote} />
        <Preview label="文体" value={data.genre} />
        <Preview label="风格" value={data.style} />
        <Preview label="大纲" value={data.outline} />
        <Preview label="例子" value={data.examples} />
      </aside>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 13,
  fontWeight: 600,
  marginBottom: 8,
  color: "#374151",
};

const areaStyle: React.CSSProperties = {
  width: "100%",
  padding: 14,
  borderRadius: 12,
  border: "1px solid #d1d5db",
  fontSize: 14,
  lineHeight: 1.6,
  fontFamily: "inherit",
  resize: "vertical",
  outline: "none",
};

const btnStyle: React.CSSProperties = {
  padding: "12px 24px",
  borderRadius: 10,
  border: "none",
  fontSize: 14,
  fontWeight: 600,
  cursor: "pointer",
};

const chipStyle = (on: boolean): React.CSSProperties => ({
  padding: "9px 18px",
  borderRadius: 999,
  border: on ? "2px solid #4f8cff" : "1px solid #d1d5db",
  background: on ? "rgba(79,140,255,0.1)" : "#fff",
  color: on ? "#2563eb" : "#374151",
  fontWeight: on ? 700 : 500,
  cursor: "pointer",
  fontSize: 14,
});

const cardStyle = (on: boolean): React.CSSProperties => ({
  padding: 16,
  borderRadius: 12,
  border: on ? "2px solid #4f8cff" : "1px solid #d1d5db",
  background: on ? "rgba(79,140,255,0.06)" : "#fff",
  cursor: "pointer",
  textAlign: "left",
  fontSize: 15,
});

function Preview({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 13, lineHeight: 1.5, whiteSpace: "pre-wrap" }}>{value}</div>
    </div>
  );
}

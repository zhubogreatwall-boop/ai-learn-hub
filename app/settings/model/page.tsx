"use client";

import { useEffect, useState } from "react";

type Provider = { name: string; baseUrl: string; models: string[]; model: string };
type Info = { provider: string; model: string; providers: Provider[] };

const LABEL: Record<string, string> = {
  deep: "DeepSeek 官方",
  ark: "火山方舟（Ark）",
};

const DESC: Record<string, string> = {
  deep: "¥ 按量付费 · 稳定 · 现在在用",
  ark: "¥40/月套餐 · 已开通经济版",
};

export default function ModelSettingsPage() {
  const [info, setInfo] = useState<Info | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const load = () => {
    fetch("/api/hermes-model")
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) setInfo({ provider: d.provider, model: d.model, providers: d.providers });
      })
      .catch(() => {});
  };

  useEffect(load, []);

  const switchTo = async (provider: string, model: string) => {
    if (!confirm(`切换到 ${LABEL[provider] || provider} / ${model} ？\n\n（切换后需要重启网关或开新会话才生效）`)) return;
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/hermes-model", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, model }),
      });
      const d = await r.json();
      if (d.ok) {
        setMsg(`✅ 已切换到 ${LABEL[d.provider] || d.provider} / ${d.model}。重启网关或开新会话后生效。`);
        load();
      } else {
        setMsg("❌ " + (d.error || "切换失败"));
      }
    } catch (e: any) {
      setMsg("❌ " + String(e?.message || e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="page-overline">设置</div>
      <h1 className="page-title">🔧 模型设置</h1>
      <p className="page-desc">
        切换斗篷（Hermes）用哪个模型。切换后写进 config.yaml，重启网关或开新会话生效。
      </p>

      {msg && (
        <div className="card" style={{ marginBottom: 16, padding: "12px 16px" }}>
          {msg}
        </div>
      )}

      {/* 重启网关（常显） */}
      <div className="card" style={{ marginBottom: 16, padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <b>让配置生效</b>
          <div className="card-meta" style={{ marginTop: 4 }}>
            改完模型/视觉配置后，点这里重启网关（约 10-20 秒）
          </div>
        </div>
        <button
          className="tag tag-accent"
          style={{ cursor: busy ? "wait" : "pointer", border: "none", padding: "8px 16px" }}
          disabled={busy}
          onClick={async () => {
            if (!confirm("重启 Hermes 网关？\n\n重启期间（约 10-20 秒）飞书消息可能延迟或失败。")) return;
            setBusy(true);
            try {
              const r = await fetch("/api/hermes-restart", { method: "POST" });
              const d = await r.json();
              setMsg(d.ok ? "🔄 网关已重启（约 10-20 秒恢复）。新配置已生效。" : "❌ 重启失败：" + (d.error || ""));
            } catch (e: any) {
              setMsg("❌ 重启失败：" + String(e?.message || e));
            } finally {
              setBusy(false);
            }
          }}
        >
          🔄 重启网关
        </button>
      </div>

      {!info && <p className="page-desc">读取中…</p>}

      {info && (
        <div className="space-y-3">
          {info.providers.map((p) => {
            const active = p.name === info.provider;
            return (
              <article
                className="card"
                key={p.name}
                style={{
                  border: active ? "2px solid #C03D26" : "1px solid rgba(0,0,0,.08)",
                  padding: 18,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 12 }}>
                  <div>
                    <h3 className="card-title" style={{ margin: 0 }}>
                      {active ? "● " : "○ "}
                      {LABEL[p.name] || p.name}
                      {active && (
                        <span className="tag tag-accent" style={{ marginLeft: 8 }}>
                          当前使用
                        </span>
                      )}
                    </h3>
                    <div className="card-meta" style={{ marginTop: 6 }}>
                      <span>{DESC[p.name] || p.baseUrl}</span>
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
                  {p.models.map((m) => {
                    const isCur = active && m === info.model;
                    return (
                      <div
                        key={m}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 12,
                          padding: "8px 12px",
                          borderRadius: 8,
                          background: isCur ? "rgba(192,61,38,.06)" : "rgba(0,0,0,.02)",
                        }}
                      >
                        <code style={{ fontSize: 12 }}>{m}</code>
                        {isCur ? (
                          <span className="tag tag-green">使用中</span>
                        ) : (
                          <button
                            className="tag tag-accent"
                            style={{ cursor: busy ? "wait" : "pointer", border: "none" }}
                            disabled={busy}
                            onClick={() => switchTo(p.name, m)}
                          >
                            切换到这里
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="card" style={{ marginTop: 20, padding: "14px 18px" }}>
        <b>生效说明</b>
        <p className="card-summary" style={{ marginTop: 6 }}>
          配置写入后，<b>当前会话不变</b>；新开会话、或重启网关（Hermes_Gateway 计划任务）后使用新模型。
          切换前会自动备份 config.yaml（同目录 config.yaml.bak-时间戳）。
        </p>
      </div>
    </div>
  );
}

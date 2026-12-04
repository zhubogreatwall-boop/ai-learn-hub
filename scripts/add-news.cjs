#!/usr/bin/env node
// AI 速报入库（add-news.cjs）
// 把「AI 通用速报」的板块一（重点厂商动态）+ 板块二（AI 最新通用资讯）
// 追加进 app/data/hot.ts 与 app/data/daily.ts。
//
// 用法：
//   node scripts/add-news.cjs --file news.json
//   node scripts/add-news.cjs --file news.json --dry-run
//
// news.json 结构：
//   {
//     "date": "2026-11-27",            // 必填，YYYY-MM-DD
//     "intro": "今日关键词：……",        // 可选，日报开场白
//     "items": [                        // 必填，3-20 条
//       {
//         "title": "…",                 // 必填
//         "summary": "…",               // 必填
//         "source": "OpenAI 官方",      // 可选，默认「AI 速报」
//         "vendor": "OpenAI",           // 可选，板块一填厂商名
//         "board": 1,                   // 必填：1=重点厂商动态，2=最新通用资讯
//         "category": "模型",           // 可选，见 CATEGORIES
//         "url": "https://…",           // 可选
//         "heat": 85                    // 可选，1-100
//       }
//     ]
//   }
//
// 行为：
//   - 幂等：同一天重复跑会整体替换当天内容，不会重复插入
//   - 去重：标题（去空白后）与站内已有条目重复的会被丢弃
//   - 板块一不写入 hot.ts（首页只有两个板块），只进 daily.ts
// 写完自行 tsc 校验。

const fs = require("fs");
const path = require("path");

const HUB = path.resolve(__dirname, "..");
const HOT = path.join(HUB, "app/data/hot.ts");
const DAILY = path.join(HUB, "app/data/daily.ts");

const CATEGORIES = ["模型", "产品", "行业", "论文", "教程", "观点", "标准", "安全"];

const argv = process.argv.slice(2);
const arg = (k, d) => {
  const i = argv.indexOf(k);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : d;
};
const DRY = argv.includes("--dry-run");
const FILE = arg("--file");
if (!FILE) {
  console.error("缺少 --file news.json");
  process.exit(2);
}

const read = (p) => fs.readFileSync(p, "utf8").replace(/^\uFEFF/, "");
const norm = (s) => String(s || "").replace(/\s+/g, "").toLowerCase();

// ---------- 读输入 ----------
let input;
try {
  input = JSON.parse(read(path.resolve(FILE)).replace(/^\uFEFF/, ""));
} catch (e) {
  console.error("news.json 解析失败：", e.message);
  process.exit(2);
}

const date = String(input.date || "").trim();
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
  console.error("date 必须是 YYYY-MM-DD，收到：", input.date);
  process.exit(2);
}

const rawItems = Array.isArray(input.items) ? input.items : [];
if (rawItems.length < 1) {
  console.error("items 为空，不写入（宁可少发不误发）");
  process.exit(2);
}

const esc = (s) =>
  String(s || "")
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\r?\n/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// ---------- 清洗条目 ----------
const seen = new Set();
const items = [];
for (const raw of rawItems) {
  const title = esc(raw.title);
  const summary = esc(raw.summary);
  if (!title || !summary) continue;
  const board = Number(raw.board) === 1 ? 1 : 2;
  const cat = CATEGORIES.includes(raw.category) ? raw.category : "行业";
  const vendor = esc(raw.vendor);
  const source = esc(raw.source) || (vendor ? vendor : "AI 速报");
  const url = /^https?:\/\//.test(String(raw.url || "")) ? esc(raw.url) : "";
  let heat = Number(raw.heat);
  if (!Number.isFinite(heat)) heat = board === 1 ? 72 : 68;
  heat = Math.max(1, Math.min(100, Math.round(heat)));
  const key = norm(title);
  if (seen.has(key)) continue;
  seen.add(key);
  items.push({ board, title, summary, source, vendor, cat, url, heat });
}

if (!items.length) {
  console.error("清洗后没有有效条目，不写入");
  process.exit(2);
}

// ---------- 已有标题（跨两个文件去重）----------
const hotSrc = read(HOT);
const dailySrc = read(DAILY);
const existing = new Set();
for (const m of hotSrc.matchAll(/title:\s*\n?\s*"((?:[^"\\]|\\.)*)"/g)) existing.add(norm(m[1]));
for (const m of dailySrc.matchAll(/title:\s*"((?:[^"\\]|\\.)*)"/g)) existing.add(norm(m[1]));

// 同一天重跑时，先把自己那天的旧条目从去重集合里摘掉
const dayBlockRe = new RegExp(
  `\\n  \\{\\n    date: "${date}",[\\s\\S]*?\\n  \\},(?=\\n  \\{|\\n\\];)`
);
const prevDayBlock = dailySrc.match(dayBlockRe);
if (prevDayBlock) {
  for (const m of prevDayBlock[0].matchAll(/title:\s*"((?:[^"\\]|\\.)*)"/g)) {
    existing.delete(norm(m[1]));
  }
}

const dropped = [];
const fresh = items.filter((it) => {
  if (existing.has(norm(it.title))) {
    dropped.push(it.title);
    return false;
  }
  existing.add(norm(it.title));
  return true;
});

if (!fresh.length) {
  console.log("全部命中已有条目，无新增（幂等退出）");
  process.exit(0);
}

// ---------- hot.ts ----------
let nextHotId = 1;
for (const m of hotSrc.matchAll(/id:\s*"h(\d+)"/g)) nextHotId = Math.max(nextHotId, +m[1] + 1);

const hhmm = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const shortDate = `${date.slice(5, 7)}-${date.slice(8, 10)}`;
const timeStr = `${shortDate} ${hhmm()}`;

const hotItems = fresh
  .filter((it) => it.board === 2)
  .map((it) => {
    const id = `h${nextHotId++}`;
    const lines = [
      `  {`,
      `    id: "${id}",`,
      `    title: "${it.title}",`,
      `    category: "${it.cat}",`,
      `    source: "${it.source}",`,
      `    time: "${timeStr}",`,
      `    heat: ${it.heat},`,
      `    summary:`,
      `      "${it.summary}",`,
      `    reason: "${it.vendor ? it.vendor + " 动态" : "今日 AI 速报精选"}，站内热榜收录。",`,
      `    original: "${it.url}",`,
      `  },`,
    ];
    return lines.join("\n");
  });

// ---------- daily.ts ----------
let nextDaily = 1;
for (const m of dailySrc.matchAll(/id:\s*"d\d+-(\d+)"/g)) nextDaily = Math.max(nextDaily, +m[1] + 1);

const dailyItems = fresh.map((it) => {
  const id = `d${date.replace(/-/g, "")}-${nextDaily++}`;
  const cat = it.board === 1 && it.vendor ? it.vendor : it.cat;
  const lines = [
    `      {`,
    `        id: "${id}",`,
    `        title: "${it.title}",`,
    `        category: "${it.board === 1 ? "厂商" : cat}",`,
    `        source: "${it.source}",`,
    `        summary: "${it.summary}",`,
    it.url ? `        original: "${it.url}",` : null,
    `      },`,
  ].filter(Boolean);
  return lines.join("\n");
});

const board1 = fresh.filter((it) => it.board === 1).length;
const board2 = fresh.filter((it) => it.board === 2).length;
const intro =
  esc(input.intro) ||
  `今日收录 ${fresh.length} 条（重点厂商动态 ${board1} 条、通用资讯 ${board2} 条）。`;
const titleCn = `${+date.slice(5, 7)}月${+date.slice(8, 10)}日`;

const dayBlock = [
  `  {`,
  `    date: "${date}",`,
  `    title: "AI 速报 · ${titleCn}",`,
  `    intro: "${intro}",`,
  `    items: [`,
  dailyItems.join("\n"),
  `    ],`,
  `  },`,
].join("\n");

// ---------- 落盘（保留中文，utf8）----------
let newHot = hotSrc;
if (hotItems.length) {
  const anchor = hotSrc.lastIndexOf("\n];");
  if (anchor < 0) {
    console.error("hot.ts 找不到数组结尾，中止");
    process.exit(1);
  }
  newHot = hotSrc.slice(0, anchor) + "\n" + hotItems.join("\n") + hotSrc.slice(anchor);
}

let newDaily = dailySrc;
if (prevDayBlock) {
  newDaily = dailySrc.replace(dayBlockRe, "\n" + dayBlock);
} else {
  // 新的一天插到最前面（数组按时间倒序展示）
  const m = dailySrc.match(/export const dailies: Daily\[\] = \[\n/);
  if (!m) {
    console.error("daily.ts 找不到 dailies 数组起点，中止");
    process.exit(1);
  }
  const at = m.index + m[0].length;
  newDaily = dailySrc.slice(0, at) + dayBlock + "\n" + dailySrc.slice(at);
}

if (DRY) {
  console.log("=== DRY RUN ===");
  console.log(`将写入 hot.ts ${hotItems.length} 条，daily.ts ${fresh.length} 条（${date}）`);
  if (dropped.length) console.log("去重丢弃：\n  " + dropped.join("\n  "));
  console.log("--- hot 片段 ---\n" + hotItems.join("\n"));
  console.log("--- daily 片段 ---\n" + dayBlock);
  process.exit(0);
}

if (hotItems.length) fs.writeFileSync(HOT, newHot, "utf8");
fs.writeFileSync(DAILY, newDaily, "utf8");

console.log(`OK ${date}: hot.ts +${hotItems.length}，daily.ts +${fresh.length}`);
if (dropped.length) console.log(`去重丢弃 ${dropped.length} 条：${dropped.join(" / ")}`);

// T-94 插入：逻辑与 append-diary.cjs 一致（校验 + 幂等 + 渲染 + 插到数组最前），
// 额外：备份 diary.ts.bak_t94，并打印每条 block 长度便于核对。
const fs = require('fs');
const path = require('path');

const HUB = path.join(__dirname, '..');
const FILE = path.join(HUB, 'app', 'data', 'diary.ts');
const entry = JSON.parse(fs.readFileSync(path.join(__dirname, '_t94_entry.json'), 'utf8'));

if (!entry.day || !entry.title || !entry.intro || !Array.isArray(entry.sections)) {
  console.error('ERR: 缺少必需字段');
  process.exit(1);
}
const MAX_BLOCK_LEN = 2000;
let maxLen = 0;
for (const s of entry.sections) {
  if (!s.heading) { console.error('ERR: section 缺 heading'); process.exit(1); }
  for (const b of s.blocks || []) {
    const L = String(b).length;
    maxLen = Math.max(maxLen, L);
    if (L > MAX_BLOCK_LEN) {
      console.error('ERR: block 超长 ' + L + '：' + String(b).slice(0, 40));
      process.exit(1);
    }
  }
}

const src0 = fs.readFileSync(FILE, 'utf8');
const dayRe = new RegExp('day: "' + entry.day.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"');
if (dayRe.test(src0)) {
  console.error('SKIP: ' + entry.day + ' 已存在，不重复插入');
  process.exit(0);
}

const marker = 'export const diaryEntries: DiaryEntry[] = [';
const idx = src0.indexOf(marker);
if (idx < 0) { console.error('ERR: 找不到 marker'); process.exit(1); }

const esc = (s) => String(s)
  .replace(/\\/g, '\\\\')
  .replace(/"/g, '\\"')
  .replace(/\r\n/g, '\n')
  .replace(/\n/g, '\\n')
  .replace(/`/g, '\\`');

const renderSection = (s) => {
  const blocks = (s.blocks || []).map((b) => '          "' + esc(b) + '"');
  return `      {\n        heading: "${esc(s.heading)}",\n        blocks: [\n${blocks.join(',\n')}\n        ],\n      }`;
};

const noteLine = entry.note ? `\n    note: "${esc(entry.note)}",` : '';
const authorLine = entry.author ? `\n    author: "${esc(entry.author)}",` : '';
const blockText = `  {
    day: "${esc(entry.day)}",
    date: "${esc(entry.date)}",
    title: "${esc(entry.title)}",
    intro: "${esc(entry.intro)}",${noteLine}${authorLine}
    sections: [
${entry.sections.map(renderSection).join(',\n')}
    ],
  },
`;

let insertAt = idx + marker.length;
while (src0[insertAt] === '\r' || src0[insertAt] === '\n') insertAt++;
const out = src0.slice(0, insertAt) + blockText + src0.slice(insertAt);

fs.writeFileSync(FILE + '.bak_t94', src0, 'utf8');
fs.writeFileSync(FILE, out, 'utf8');
console.log('OK: ' + entry.day + ' 已插入 diaryEntries 顶部；最长 block ' + maxLen + ' 字符');


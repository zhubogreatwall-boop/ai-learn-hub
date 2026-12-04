// T-91 插入脚本（逻辑与 append-diary.cjs 一致，另加备份）
const fs = require('fs');
const path = require('path');

const HUB = path.join(__dirname, '..');
const FILE = path.join(HUB, 'app', 'data', 'diary.ts');
const entry = JSON.parse(fs.readFileSync(path.join(__dirname, '_t91_entry.json'), 'utf8'));

const esc = (s) => String(s)
  .replace(/\\/g, '\\\\')
  .replace(/"/g, '\\"')
  .replace(/\r\n/g, '\n')
  .replace(/\n/g, '\\n')
  .replace(/`/g, '\\`');

let src = fs.readFileSync(FILE, 'utf8');
if (src.includes('day: "' + entry.day + '"')) {
  console.log('SKIP: already exists');
  process.exit(0);
}

const MAX = 2000;
for (const s of entry.sections) {
  for (const b of s.blocks) {
    if (b.length > MAX) { console.error('ERR block too long ' + b.length); process.exit(1); }
  }
}

const noteLine = entry.note ? `\n    note: "${esc(entry.note)}",` : '';
const authorLine = entry.author ? `\n    author: "${esc(entry.author)}",` : '';
const sections = entry.sections.map((s) => {
  const blocks = s.blocks.map((b) => '          "' + esc(b) + '"').join(',\n');
  return `      {\n        heading: "${esc(s.heading)}",\n        blocks: [\n${blocks}\n        ],\n      }`;
}).join(',\n');

const block = `  {
    day: "${esc(entry.day)}",
    date: "${esc(entry.date)}",
    title: "${esc(entry.title)}",
    intro: "${esc(entry.intro)}",${noteLine}${authorLine}
    sections: [
${sections}
    ],
  },
`;

const marker = 'export const diaryEntries: DiaryEntry[] = [';
const idx = src.indexOf(marker);
if (idx < 0) { console.error('ERR marker not found'); process.exit(1); }
let insertAt = idx + marker.length;
while (src[insertAt] === '\r' || src[insertAt] === '\n') insertAt++;

fs.copyFileSync(FILE, FILE + '.bak_t91');
const out = src.slice(0, insertAt) + '\n' + block + src.slice(insertAt);
fs.writeFileSync(FILE, out, 'utf8');
console.log('OK: inserted ' + entry.day + ' at top');

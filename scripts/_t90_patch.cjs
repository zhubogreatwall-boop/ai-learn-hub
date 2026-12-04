// T-90 落地：在 diary.ts 的 diaryEntries 数组最前插入 T-90 条目（幂等）
const fs = require('fs');
const path = require('path');

const FILE = path.join('D:/ProgramData/boboblog/ai-learn-hub', 'app/data/diary.ts');
const entry = JSON.parse(fs.readFileSync(path.join(__dirname, '_t90_entry.json'), 'utf8'));

let src = fs.readFileSync(FILE, 'utf8');
if (src.includes('day: "斗篷 T-90"')) {
  console.log('SKIP: 斗篷 T-90 already exists');
  process.exit(0);
}

const esc = s => String(s)
  .replace(/\\/g, '\\\\')
  .replace(/"/g, '\\"')
  .replace(/\r\n/g, '\n')
  .replace(/\n/g, '\\n')
  .replace(/`/g, '\\`');

const blocks = entry.sections.map(s => {
  const bs = s.blocks.map(b => {
    if (String(b).length > 2000) {
      console.error('ERR: block too long ' + String(b).length);
      process.exit(1);
    }
    return '          "' + esc(b) + '"';
  });
  return `      {\n        heading: "${esc(s.heading)}",\n        blocks: [\n${bs.join(',\n')}\n        ],\n      }`;
}).join(',\n');

const noteLine = entry.note ? `\n    note: "${esc(entry.note)}",` : '';
const authorLine = entry.author ? `\n    author: "${esc(entry.author)}",` : '';

const block = `  {
    day: "${esc(entry.day)}",
    date: "${esc(entry.date)}",
    title: "${esc(entry.title)}",
    intro: "${esc(entry.intro)}",${noteLine}${authorLine}
    sections: [
${blocks}
    ],
  },
`;

const marker = 'export const diaryEntries: DiaryEntry[] = [';
const idx = src.indexOf(marker);
if (idx < 0) {
  console.error('ERR: marker not found');
  process.exit(1);
}
let insertAt = idx + marker.length;
while (src[insertAt] === '\r' || src[insertAt] === '\n') insertAt++;

fs.writeFileSync(FILE + '.bak_t90', src, 'utf8');
src = src.slice(0, insertAt) + block + src.slice(insertAt);
fs.writeFileSync(FILE, src, 'utf8');
console.log('OK: 斗篷 T-90 inserted at top');

const fs = require('fs');
const path = require('path');
const FILE = path.join(__dirname, '..', 'app', 'data', 'diary.ts');
const entry = JSON.parse(fs.readFileSync(path.join(__dirname, '_t89.json'), 'utf8'));

let src = fs.readFileSync(FILE, 'utf8');
const marker = 'day: "斗篷 T-89"';
const start = src.indexOf(marker);
if (start < 0) { console.error('ERR: T-89 not found'); process.exit(1); }
// 回退到该条目开头的 "  {\n"
const openIdx = src.lastIndexOf('  {\n    day:', start);
// 找到该条目结束：下一个 "\n  {\n    day:" 或数组结尾 "\n];"
const nextIdx = src.indexOf('\n  {\n    day:', start);
const endIdx = nextIdx > 0 ? nextIdx + 1 : src.indexOf('\n];', start);

const esc = s => String(s)
  .replace(/\\/g, '\\\\')
  .replace(/"/g, '\\"')
  .replace(/\r\n/g, '\n')
  .replace(/\n/g, '\\n')
  .replace(/`/g, '\\`');

const oldBlock = src.slice(openIdx, endIdx);
const titleMatch = oldBlock.match(/\n    title: "((?:[^"\\]|\\.)*)",/);
if (!titleMatch) { console.error('ERR: title not found'); process.exit(1); }
const newBlock = oldBlock.replace(titleMatch[0], '\n    title: "' + esc(entry.title) + '",');
src = src.slice(0, openIdx) + newBlock + src.slice(endIdx);
fs.writeFileSync(FILE, src, 'utf8');
console.log('OK: title updated');

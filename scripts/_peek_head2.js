const fs = require('fs');
const path = process.env.TEMP + '\\diary_head.ts';
const buf = fs.readFileSync(path);
// detect BOM / CRLF
console.log('bytes', buf.length, 'first bytes', [...buf.slice(0, 6)]);
const c = new TextDecoder('utf-8', { fatal: false }).decode(buf);
const lines = c.split(/\r?\n/);
let n = 0;
lines.forEach((l, k) => {
  if (l.includes('day: "') && l.startsWith('    ')) { if (n < 8) console.log(k + 1, JSON.stringify(l.trim().slice(0, 30))); n++; }
});
console.log('total day lines', n);

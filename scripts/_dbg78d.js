const fs = require('fs');
const F = 'app/data/diary.ts';
const c = fs.readFileSync(F, 'utf8');
const i = c.indexOf('day: "Day 78"');
const nx = c.indexOf('day: "斗篷 T-58"', i);
const lines = c.slice(i, nx).split('\n');
let bad = 0;
lines.forEach((raw, k) => {
  const l = raw.replace(/\r$/, '');
  if (!l.startsWith('          "') || !l.endsWith('"') && !l.endsWith('",')) return;
  // unescape TS string body: replace \" then handle \\
  let body = l.trim();
  body = body.slice(1);
  if (body.endsWith(',')) body = body.slice(0, -1);
  if (!body.endsWith('"')) return;
  body = body.slice(0, -1);
  // build JS literal by removing escaping of backslashes then quotes
  const s = body
    .replace(/\\\\/g, '\u0000')
    .replace(/\\"/g, '"')
    .replace(/\\n/g, '\n')
    .replace(/\\`/g, '`');
  // odd count of \u0000 means an escape sequence broke: count pairs properly in raw
  const rawBs = (body.match(/\\/g) || []).length;
  const pairBs = (body.match(/\\\\/g) || []).length;
  const single = rawBs - pairBs * 2;
  if (single % 2 !== 0 && !/\\[n"`\\]/.test(body)) {
    console.log('SUSPECT line', k, 'rawBackslashes', rawBs, 'pairs', pairBs);
    bad++;
  }
  if (s.includes('\u0000') && !/\\\\/.test(body)) { }
});
console.log('suspect', bad);
// simpler: find any backslash not followed by n, ", `, or \
lines.forEach((raw, k) => {
  const l = raw.replace(/\r$/, '');
  const re = /\\(.)/g; let m;
  while ((m = re.exec(l))) {
    if (!['n', '"', '`', '\\'].includes(m[1])) console.log('BAD ESC line', k, 'char', JSON.stringify(m[1]), 'at', m.index, JSON.stringify(l.slice(Math.max(0, m.index - 30), m.index + 30)));
  }
});

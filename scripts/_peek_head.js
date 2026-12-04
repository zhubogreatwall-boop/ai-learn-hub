const fs = require('fs');
const path = process.env.TEMP + '\\diary_head.ts';
const c = fs.readFileSync(path, 'utf8');
const lines = c.split('\n');
lines.forEach((l, k) => {
  if (/^    day: "/.test(l)) console.log(k + 1, l.trim().slice(0, 30));
  if (k > 400) process.exit(0);
});

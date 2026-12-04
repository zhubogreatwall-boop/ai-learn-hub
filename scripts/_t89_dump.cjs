const rows = require('./_probe_t89_out.json');
const fs = require('fs');
const path = require('path');
const pad = n => String(n).padStart(2, '0');
const t = s => {
  const d = new Date((s + 8 * 3600) * 1000);
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
};
const out = rows.map(r => `[${r.id}] ${r.role} ${t(r.timestamp)} len=${(r.content || '').length}\n${r.content || ''}`);
fs.writeFileSync(path.join(__dirname, '_t89_dump.txt'), out.join('\n=====\n'), 'utf8');
console.log('ok', out.length);

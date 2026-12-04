const o = require('./_probe_day72_out.json');
const rows = (o.msgs && o.msgs.rows) || [];
const users = rows.filter(r => r.role === 'user');
console.log('USER COUNT', users.length);
for (const r of users) console.log(r.id, r.ts, '|', r.c.replace(/\n/g, ' ').slice(0, 160));
const byDay = {};
for (const r of users) { const d = r.ts.slice(0, 10); byDay[d] = (byDay[d] || 0) + 1; }
console.log('BY DAY', JSON.stringify(byDay));
// 最后 3 条 assistant 文本
const asst = rows.filter(r => r.role === 'assistant' && r.c && r.c.trim().length > 20).slice(-3);
for (const a of asst) console.log('ASST', a.id, a.ts, '|', a.c.replace(/\n/g, ' ').slice(0, 400));
console.log('EXEC', JSON.stringify(o.exec, null, 1).slice(0, 3000));
console.log('GIT', JSON.stringify(o.git, null, 1));
console.log('ERRORS', JSON.stringify(o.errors, null, 1).slice(0, 2500));
console.log('PROJECTS', JSON.stringify(o.projects, null, 1).slice(0, 3000));

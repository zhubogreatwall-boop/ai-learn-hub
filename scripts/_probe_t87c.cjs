const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const start = Math.floor(new Date(2026, 10, 23, 3, 0, 0).getTime() / 1000);
const end = Math.floor(new Date(2026, 10, 24, 3, 0, 0).getTime() / 1000);
const pad = n => String(n).padStart(2, '0');
const t8 = s => { const d = new Date((s + 8 * 3600) * 1000); return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };
const human = db.prepare("SELECT id,timestamp,content FROM messages WHERE role='user' AND timestamp>=? AND timestamp<? AND content NOT LIKE '[IMPORTANT:%' AND content NOT LIKE '[The user sent an image%' ORDER BY timestamp").all(start, end);
let prev = null, gaps = [];
for (const h of human) { gaps.push(prev ? Math.round((h.timestamp - prev) / 60) : '-'); prev = h.timestamp; }
console.log('human', human.length, 'gaps(min)', gaps.join('/'));
const tools = db.prepare("SELECT tool_name, COUNT(*) c FROM messages WHERE role='tool' AND timestamp>=? AND timestamp<? GROUP BY tool_name ORDER BY c DESC").all(start, end);
console.log(tools.map(t => `${t.tool_name}:${t.c}`).join(' / '));
const ast = db.prepare("SELECT COUNT(*) c, SUM(LENGTH(content)) s FROM messages WHERE role='assistant' AND timestamp>=? AND timestamp<?").get(start, end);
console.log('assistant', ast.c, 'chars', ast.s);
const big = db.prepare("SELECT COUNT(*) c FROM messages WHERE role='assistant' AND timestamp>=? AND timestamp<? AND LENGTH(content)>400").get(start, end);
console.log('assistant >400 chars', big.c);
const toolChars = db.prepare("SELECT SUM(LENGTH(content)) s FROM messages WHERE role='tool' AND timestamp>=? AND timestamp<?").get(start, end);
console.log('tool chars', toolChars.s);
console.log('first human', t8(human[0].timestamp), 'last', t8(human[human.length - 1].timestamp));

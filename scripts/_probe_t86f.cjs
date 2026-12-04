const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const pad = n => String(n).padStart(2, '0');
const t8 = s => {
  const d = new Date((s + 8 * 3600) * 1000);
  return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()) + ' ' + pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds());
};
const s = new Date(2026, 10, 21, 3, 0, 0).getTime() / 1000;
const e = new Date(2026, 10, 22, 3, 0, 0).getTime() / 1000;
const users = db.prepare("SELECT id,timestamp,token_count,tool_call_id,display_kind,length(content) n,content FROM messages WHERE role='user' AND timestamp>=? AND timestamp<? ORDER BY timestamp").all(s, e);
let prev = null;
for (const u of users) {
  const gap = prev === null ? '-' : ((u.timestamp - prev) / 60).toFixed(0);
  prev = u.timestamp;
  const body = String(u.content || '');
  const kind = body.startsWith('[IMPORTANT:') ? 'BG-NOTIFY' : body.startsWith('[The user sent an image') ? 'IMAGE' : body.startsWith('[The user sent an audio') ? 'AUDIO' : 'REAL?';
  console.log([u.id, t8(u.timestamp), 'gap=' + gap, kind, 'len=' + u.n, 'tk=' + (u.token_count ?? '-')].join(' | '));
  if (kind === 'REAL?') console.log('    > ' + body.replace(/\s+/g, ' ').slice(0, 120));
}
// long assistant
const asst = db.prepare("SELECT COUNT(*) c, SUM(length(content)) s FROM messages WHERE role='assistant' AND timestamp>=? AND timestamp<? AND length(content)>400").all(s, e)[0];
console.log('assistant >400 chars:', asst.c, 'sum', asst.s);
const allA = db.prepare("SELECT COUNT(*) c, SUM(length(content)) s FROM messages WHERE role='assistant' AND timestamp>=? AND timestamp<?").all(s, e)[0];
console.log('assistant all:', allA.c, 'chars', allA.s);
const toolsChars = db.prepare("SELECT SUM(length(content)) s FROM messages WHERE role='tool' AND timestamp>=? AND timestamp<?").all(s, e)[0];
console.log('tool chars', toolsChars.s);

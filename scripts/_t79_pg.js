const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const t = db.prepare("SELECT name FROM sqlite_master WHERE type IN ('table','view') ORDER BY name").all();
console.log(t.map(x => x.name).join(' '));
try {
  const cols = db.prepare("SELECT * FROM creators").all();
  console.log('creators', JSON.stringify(cols));
} catch (e) { console.log('creators err', String(e)); }
try {
  const w = db.prepare("SELECT * FROM works").all();
  console.log('works', w.length, JSON.stringify(w.map(x => [x.id, x.creator_id, (x.title || '').slice(0, 40)])));
} catch (e) { console.log('works err', String(e)); }
try {
  const l = db.prepare("SELECT count(*) c FROM learn_log").all();
  console.log('learn_log', JSON.stringify(l));
} catch (e) { console.log('learn_log err', String(e)); }

const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');
const p = 'C:/Users/Mechrevo/.openclaw/state/openclaw.sqlite';
const db = new DatabaseSync(p, { readOnly: true });
const tabs = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
console.log('TABLES:', tabs.map(t => t.name).join(', '));
for (const t of tabs) {
  if (/run|job|task|cron/i.test(t.name)) {
    const cols = db.prepare(`PRAGMA table_info(${t.name})`).all().map(c => c.name);
    console.log('--', t.name, ':', cols.join(','));
  }
}
db.close();

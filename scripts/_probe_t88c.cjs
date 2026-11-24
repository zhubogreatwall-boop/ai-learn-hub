const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const ids = [22932, 22994, 22880, 23028, 22966, 22974, 22852, 23016, 22922, 22860];
const out = ids.map(id => {
  const r = db.prepare('SELECT id, content FROM messages WHERE id=?').get(id);
  return r ? `${r.id}\n${r.content}` : `${id} MISSING`;
}).join('\n\n=====\n\n');
require('fs').writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_t88_pick.txt', out, 'utf8');
console.log('ok', out.length);

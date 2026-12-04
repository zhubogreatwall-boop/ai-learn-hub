const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const r = db.prepare('SELECT id, content FROM messages WHERE id=11426').get();
console.log(String(r.content).replace(/\r/g, ''));

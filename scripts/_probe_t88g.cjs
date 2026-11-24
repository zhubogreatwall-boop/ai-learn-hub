const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
console.log(db.prepare("SELECT id, role, timestamp, substr(content,1,80) t FROM messages WHERE role='user' AND content NOT LIKE '[IMPORTANT:%' ORDER BY timestamp DESC LIMIT 5").all());
console.log(db.prepare("SELECT MAX(timestamp) m, COUNT(*) c FROM messages").get());
console.log(new Date(db.prepare("SELECT MAX(timestamp) m FROM messages").get().m * 1000).toISOString());

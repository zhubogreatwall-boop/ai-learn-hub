const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const out = db.prepare("SELECT id, api_content, reasoning_content, display_kind, display_metadata FROM messages WHERE id=12039").all();
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_12039_out.json', JSON.stringify(out, null, 1), 'utf8');
console.log('ok');

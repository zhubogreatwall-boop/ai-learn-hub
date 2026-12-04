const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const out = {};
const db = new DatabaseSync('D:/hermes/cron/executions.db', { readOnly: true });
const q = (sql, ...a) => db.prepare(sql).all(...a);
out.cols = q('PRAGMA table_info(executions)').map(r => r.name);
out.recent = q("SELECT * FROM executions ORDER BY claimed_at DESC LIMIT 5").map(r => {
  const { output, log, stdout, stderr, ...rest } = r;
  return rest;
});
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_exec_out.json', JSON.stringify(out, null, 1), 'utf8');
console.log('ok');

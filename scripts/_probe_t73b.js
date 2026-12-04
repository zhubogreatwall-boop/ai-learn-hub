const { execFileSync } = require('child_process');
const PSQL = 'D:\\Program Files\\PostgreSQL\\18\\bin\\psql.exe';
const env = { ...process.env, PGPASSWORD: 'openmaic2026', PGCLIENTENCODING: 'UTF8' };
const run = (sql) => execFileSync(PSQL, ['-U', 'postgres', '-h', '127.0.0.1', '-d', 'aihub', '-t', '-A', '-F', '|', '-c', sql], { env, encoding: 'utf8' }).trim();
const out = {};
try {
  out.stage = run('SELECT stage, count(*) FROM ideas GROUP BY stage ORDER BY 2 DESC');
  out.total = run('SELECT count(*) FROM ideas');
  out.writing = run("SELECT idea_id, coalesce(doc_url,''), coalesce(doc_title,''), coalesce(left(next_action,40),'') FROM ideas WHERE stage='writing'");
  out.cols = run("SELECT column_name FROM information_schema.columns WHERE table_name='ideas' ORDER BY ordinal_position");
} catch (e) { out.err = String(e).slice(0, 500); }
const fs = require('fs');
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_t73b_out.txt', JSON.stringify(out, null, 1), 'utf8');
console.log(JSON.stringify(out, null, 1));

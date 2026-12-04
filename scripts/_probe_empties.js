const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const rows = db.prepare("SELECT id, role, tool_name, tool_calls, api_content, reasoning_content, display_kind, display_metadata, finish_reason, token_count FROM messages WHERE session_id='cron_1face4bd2e78_20261027_030014' AND id BETWEEN 12024 AND 12041 ORDER BY id").all();
const out = rows.map(r => {
  const o = { ...r };
  if (o.tool_calls) o.tool_calls = String(o.tool_calls).slice(0, 400);
  if (o.api_content) o.api_content = String(o.api_content).slice(0, 600);
  if (o.reasoning_content) o.reasoning_content = String(o.reasoning_content).slice(0, 400);
  if (o.display_metadata) o.display_metadata = String(o.display_metadata).slice(0, 400);
  return o;
});
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_empties_out.json', JSON.stringify(out, null, 1), 'utf8');
console.log('ok');

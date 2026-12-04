const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const out = {};
const db = new DatabaseSync('D:/hermes/state.db', { readOnly: true });
const q = (sql, ...a) => db.prepare(sql).all(...a);
out.sess = q("SELECT id, started_at, ended_at, end_reason, message_count, tool_call_count, input_tokens, output_tokens, cache_read_tokens, reasoning_tokens, api_call_count, model, title FROM sessions WHERE id IN ('20260810_171619_9b2506ba','cron_1face4bd2e78_20261027_030014')");
out.sess2 = q("SELECT id, started_at, ended_at, message_count, tool_call_count, api_call_count, input_tokens, output_tokens, cache_read_tokens, reasoning_tokens FROM sessions ORDER BY started_at DESC LIMIT 4");
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_t55b_out.json', JSON.stringify(out, null, 1), 'utf8');
console.log('done');

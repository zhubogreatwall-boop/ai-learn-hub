const fs = require('fs');
const path = 'D:/hermes/logs/errors.log';
const lines = fs.readFileSync(path, 'utf8').split(/\r?\n/);
const stat = { total: 0, byDay: {}, window: [], tail: [] };
lines.forEach((l, i) => {
  if (!l.trim()) return;
  stat.total++;
  const m = l.match(/(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})/);
  if (m) {
    stat.byDay[m[1]] = (stat.byDay[m[1]] || 0) + 1;
    const key = m[1] + 'T' + m[2];
    if (key >= '2026-10-30T00:00:00' && key <= '2026-10-31T03:20:00') stat.window.push({ i, key, line: l.slice(0, 400) });
  }
});
stat.tail = lines.slice(-6).map(l => l.slice(0, 300));
fs.writeFileSync('D:/ProgramData/boboblog/ai-learn-hub/scripts/_probe_err_out.json', JSON.stringify(stat, null, 1), 'utf8');
console.log('total', stat.total, 'byDay keys', Object.keys(stat.byDay).slice(-6).join(','), 'window', stat.window.length);

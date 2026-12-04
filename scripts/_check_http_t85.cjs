const http = require('http');
const urls = ['http://127.0.0.1:3000/daily', 'http://127.0.0.1:3000/daily/2026-11-20'];
let done = 0;
for (const u of urls) {
  const req = http.get(u, res => {
    let body = '';
    res.on('data', c => body += c);
    res.on('end', () => {
      const hasTitle = body.includes('19 句话') || body.includes('T-85');
      console.log(u, res.statusCode, 'len', body.length, 'hasT85', hasTitle);
      if (++done === urls.length) process.exit(0);
    });
  });
  req.on('error', e => { console.log(u, 'ERR', e.message); if (++done === urls.length) process.exit(0); });
  req.setTimeout(15000, () => { console.log(u, 'TIMEOUT'); req.destroy(); });
}

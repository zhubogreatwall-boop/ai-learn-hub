const http = require('http');
const paths = ['/daily', '/daily/2026-11-25', '/fde', '/notes/fde-capability', '/skills'];
let done = 0;
for (const p of paths) {
  http.get({ host: '127.0.0.1', port: 3456, path: encodeURI(p), timeout: 25000 }, res => {
    let body = '';
    res.on('data', d => (body += d));
    res.on('end', () => {
      console.log(p, res.statusCode, 'T-89:', body.includes('T-89'), 'len', body.length);
      if (++done === paths.length) process.exit(0);
    });
  }).on('error', e => {
    console.log(p, 'ERR', e.message);
    if (++done === paths.length) process.exit(0);
  });
}

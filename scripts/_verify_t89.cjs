const http = require('http');
const paths = ['/diary', '/fde', '/notes/fde-capability'];
let done = 0;
for (const p of paths) {
  http.get({ host: '127.0.0.1', port: 3000, path: encodeURI(p), timeout: 20000 }, res => {
    let body = '';
    res.on('data', d => (body += d));
    res.on('end', () => {
      const has = body.includes('T-89');
      console.log(p, res.statusCode, 'T-89 in body:', has, 'len', body.length);
      if (++done === paths.length) process.exit(0);
    });
  }).on('error', e => {
    console.log(p, 'ERR', e.message);
    if (++done === paths.length) process.exit(0);
  });
}

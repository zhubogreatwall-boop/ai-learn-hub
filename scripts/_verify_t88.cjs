const http = require('http');
http.get('http://127.0.0.1:3000/daily/2026-11-24', res => {
  let b = '';
  res.setEncoding('utf8');
  res.on('data', d => b += d);
  res.on('end', () => {
    console.log('status', res.statusCode, 'len', b.length);
    for (const k of ['T-88', '李彦宏', '观点']) console.log(k, b.includes(k));
  });
}).on('error', e => console.log('ERR', e.message));

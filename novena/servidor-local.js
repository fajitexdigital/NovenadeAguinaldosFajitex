/* Prueba local sin Vercel: node servidor-local.js  →  http://localhost:3000
   Simula el CDN (public/) y la función /api/aguinaldo. */
const http = require('http'), fs = require('fs'), path = require('path'), url = require('url');
const api = require('./api/aguinaldo.js'), evento = require('./api/evento.js'), metricas = require('./api/metricas.js');
const TIPOS = {'.html':'text/html; charset=utf-8','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.mp4':'video/mp4','.woff2':'font/woff2','.mp3':'audio/mpeg','.txt':'text/plain','.jpg':'image/jpeg','.css':'text/css'};
http.createServer((req, res) => {
  const u = url.parse(req.url, true);
  if (u.pathname === '/api/aguinaldo'){ req.query = u.query; return api(req, res); }
  if (u.pathname === '/api/evento') return evento(req, res);
  if (u.pathname === '/api/metricas') return metricas(req, res);
  if (u.pathname === '/panel') u.pathname = '/panel.html';
  const f = path.join(__dirname, 'public', u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
  if (!f.startsWith(path.join(__dirname, 'public')) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.statusCode = 404; return res.end('404'); }
  res.setHeader('Content-Type', TIPOS[path.extname(f)] || 'application/octet-stream');
  fs.createReadStream(f).pipe(res);
}).listen(process.env.PORT || 3000, () => console.log('http://localhost:' + (process.env.PORT || 3000)));

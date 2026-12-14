// Minifica novena/public/index.html (HTML, CSS y JS). Uso: node herramientas/minificar.cjs
const fs = require('fs'), path = require('path');
const { minify } = require('html-minifier-terser');
const f = path.join(__dirname, '../novena/public/index.html');
(async () => {
  const src = fs.readFileSync(f, 'utf8');
  const out = await minify(src, { collapseWhitespace: true, conservativeCollapse: true, removeComments: true,
    minifyCSS: true, minifyJS: { compress: { passes: 2 }, mangle: { toplevel: false } }, keepClosingSlash: true });
  fs.writeFileSync(f, out);
  console.log(`minificado: ${Math.round(src.length / 1024)} KB → ${Math.round(Buffer.byteLength(out) / 1024)} KB`);
})().catch(e => { console.error(e); process.exit(1); });

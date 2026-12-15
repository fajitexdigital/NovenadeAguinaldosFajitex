/* GET /api/metricas  (cabecera x-clave: NOVENA_CLAVE_PANEL, o NOVENA_CLAVE_VISTA si no hay una propia)
   Devuelve los conteos para el panel. Sin datos personales. */
const A = require('../lib/almacen.js');
const { H, PRIMERO, ULTIMO, claveIgual, fechaBogota } = require('../lib/metricas-comun.js');

const cors = require('../lib/cors.js');
module.exports = async (req, res) => {
  if (cors(req, res, 'GET, OPTIONS')) return;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  const real = process.env.NOVENA_CLAVE_PANEL || process.env.NOVENA_CLAVE_VISTA || '';
  if (!claveIgual(req.headers['x-clave'], real)){ res.statusCode = 401; return res.end(JSON.stringify({error: 'clave'})); }
  if (!A.configurado()) return res.end(JSON.stringify({configurado: false, hoy: fechaBogota()}));
  try {
    const [todo] = await A.pipeline([['HGETALL', H]]);
    const filas = [];
    for (let i = 0; i + 1 < (todo || []).length; i += 2){ const [f, e, d, c, m] = todo[i].split('|'); filas.push([f, e, +d, c, m, +todo[i + 1]]); }
    const fechas = [...new Set(filas.map(r => r[0]))].sort();
    const canales = [...new Set(filas.map(r => r[3]))].sort();
    const dias = []; for (let d = PRIMERO; d <= ULTIMO; d++) dias.push(d);
    const cmds = [['PFCOUNT', 'novena:u:total'], ['PFCOUNT', 'novena:r:total'],
      ...fechas.map(f => ['PFCOUNT', 'novena:u:' + f]),
      ...dias.map(d => ['PFCOUNT', 'novena:a:' + d]), ...dias.map(d => ['PFCOUNT', 'novena:r:' + d]),
      ...canales.map(c => ['PFCOUNT', 'novena:uc:' + c]), ...canales.map(c => ['PFCOUNT', 'novena:rc:' + c])];
    const r = await A.pipeline(cmds); let k = 0;
    const out = { configurado: true, hoy: fechaBogota(), filas,
      personas: r[k++], personasIntencion: r[k++], personasPorFecha: {}, abrieronPorDia: {}, intencionPorDia: {}, personasPorCanal: {}, intencionPorCanal: {} };
    fechas.forEach(f => out.personasPorFecha[f] = r[k++]);
    dias.forEach(d => out.abrieronPorDia[d] = r[k++]);
    dias.forEach(d => out.intencionPorDia[d] = r[k++]);
    canales.forEach(c => out.personasPorCanal[c] = r[k++]);
    canales.forEach(c => out.intencionPorCanal[c] = r[k++]);
    res.end(JSON.stringify(out));
  } catch(err){ res.statusCode = 502; res.end(JSON.stringify({error: 'almacen', detalle: err.message})); }
};

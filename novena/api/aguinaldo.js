/* GET /api/aguinaldo           → { hoy }                          fecha oficial (America/Bogota)
   GET /api/aguinaldo?dia=18    → { hoy, dia, contenido }          solo si hoy es 18 de diciembre de 2026
   Vista previa del equipo: ?vista=<NOVENA_CLAVE_VISTA>&fecha=2026-12-20 simula otra fecha (sin caché).
   Los códigos y promociones viven solo aquí; el navegador los recibe el día que corresponde. */
const crypto = require('crypto');
const CONTENIDO = require('../lib/contenido.js');

const ANIO = 2026, MES = 12, PRIMERO = 16, ULTIMO = 24;

function fechaBogota(ahora = new Date()){
  // Colombia no tiene horario de verano: UTC-5 todo el año
  const t = new Date(ahora.getTime() - 5 * 3600e3);
  return t.toISOString().slice(0, 10);
}
function segundosHastaMedianoche(ahora = new Date()){
  const t = (ahora.getTime() - 5 * 3600e3) / 1000;
  return Math.max(1, Math.ceil(86400 - (t % 86400)));
}
function claveValida(dada){
  const real = process.env.NOVENA_CLAVE_VISTA || '';
  if (!real || typeof dada !== 'string' || dada.length !== real.length) return false;
  return crypto.timingSafeEqual(Buffer.from(dada), Buffer.from(real));
}

const cors = require('../lib/cors.js');
module.exports = (req, res) => {
  if (cors(req, res, 'GET, OPTIONS', true)) return;
  const q = req.query || {};
  const vista = claveValida(q.vista);
  let hoy = fechaBogota();
  if (vista && /^\d{4}-\d{2}-\d{2}$/.test(q.fecha || '')) hoy = q.fecha;

  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Robots-Tag', 'noindex');
  // Caché en la red de Vercel hasta la medianoche de Colombia (máx. 5 min) para aguantar mucho tráfico
  const ttl = Math.min(300, segundosHastaMedianoche());
  res.setHeader('Cache-Control', q.vista ? 'private, no-store' : `public, max-age=0, s-maxage=${ttl}`);

  if (q.vista && !vista){ res.statusCode = 401; return res.end(JSON.stringify({error: 'clave'})); }

  // Intenciones de los días ya vividos (para el reverso de las puertas)
  const intenciones = {};
  for (let d = PRIMERO; d <= ULTIMO; d++) if (`${ANIO}-${MES}-${d}` <= hoy) intenciones[d] = CONTENIDO[d].intencion;
  const base = {hoy, vista, intenciones};
  if (q.dia === undefined) return res.end(JSON.stringify(base));

  const dia = Number(q.dia);
  if (!Number.isInteger(dia) || dia < PRIMERO || dia > ULTIMO){ res.statusCode = 404; return res.end(JSON.stringify({...base, error: 'dia'})); }

  const fechaDia = `${ANIO}-${MES}-${dia}`;
  if (hoy < fechaDia){ res.statusCode = 403; return res.end(JSON.stringify({...base, dia, estado: 'bloqueada'})); }
  if (hoy > fechaDia){ res.statusCode = 410; return res.end(JSON.stringify({...base, dia, estado: 'finalizada'})); }

  return res.end(JSON.stringify({...base, dia, estado: 'disponible', contenido: CONTENIDO[dia]}));
};
module.exports.fechaBogota = fechaBogota;

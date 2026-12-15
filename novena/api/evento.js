/* POST /api/evento  {e, d, c, m, v}
   e: evento · d: día de la novena (16-24) · c: canal de llegada · m: movil|escritorio · v: id anónimo del navegador.
   No guarda IP, nombre, correo ni nada que identifique a la persona: solo conteos y un id aleatorio
   que se usa para contar personas únicas (HyperLogLog, no se puede leer de vuelta). */
const A = require('../lib/almacen.js');
const { EVENTOS, INTENCION, CANAL, H, PRIMERO, ULTIMO, fechaBogota } = require('../lib/metricas-comun.js');
const BOT = /bot|crawl|spider|preview|facebookexternalhit|headless|lighthouse|slurp/i;

function leerCuerpo(req){
  if (req.body !== undefined) return Promise.resolve(typeof req.body === 'string' ? req.body : JSON.stringify(req.body));
  return new Promise(ok => { let b = ''; req.on('data', x => { b += x; if (b.length > 2000) req.destroy(); }); req.on('end', () => ok(b)); req.on('error', () => ok('')); });
}

const cors = require('../lib/cors.js');
module.exports = async (req, res) => {
  if (cors(req, res, 'POST, OPTIONS', true)) return;
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  if (req.method !== 'POST'){ res.statusCode = 405; return res.end(); }
  if (BOT.test(req.headers['user-agent'] || '') || !A.configurado()){ res.statusCode = 204; return res.end(); }
  let j; try { j = JSON.parse(await leerCuerpo(req)); } catch(_){ res.statusCode = 400; return res.end(); }
  const e = EVENTOS.includes(j.e) ? j.e : null;
  if (!e){ res.statusCode = 400; return res.end(); }
  const d = Number.isInteger(j.d) && j.d >= PRIMERO && j.d <= ULTIMO ? j.d : 0;
  const c = typeof j.c === 'string' && CANAL.test(j.c) ? j.c : 'otro';
  const m = j.m === 'movil' ? 'movil' : 'escritorio';
  const v = typeof j.v === 'string' && /^[a-z0-9]{8,32}$/.test(j.v) ? j.v : null;
  const f = fechaBogota();
  const cmds = [['HINCRBY', H, `${f}|${e}|${d}|${c}|${m}`, 1]];
  if (v){
    cmds.push(['PFADD', 'novena:u:' + f, v], ['PFADD', 'novena:u:total', v], ['PFADD', 'novena:uc:' + c, v]);
    if (e === 'abrir' && d) cmds.push(['PFADD', 'novena:a:' + d, v]);
    if (INTENCION.includes(e)){ cmds.push(['PFADD', 'novena:r:total', v]); if (d) cmds.push(['PFADD', 'novena:r:' + d, v]); cmds.push(['PFADD', 'novena:rc:' + c, v]); }
  }
  try { await A.pipeline(cmds); } catch(err){ console.error(err.message); }
  res.statusCode = 204; res.end();
};

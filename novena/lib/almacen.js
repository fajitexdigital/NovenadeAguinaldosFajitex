/* Almacén de métricas: Redis de Upstash por su API REST (sin dependencias).
   Vercel → Storage → Upstash for Redis crea las variables KV_REST_API_URL / KV_REST_API_TOKEN
   (o UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN). Sin ellas, la medición queda apagada.
   Para pruebas locales: NOVENA_MEMORIA=1 guarda en memoria. */
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const MEMORIA = process.env.NOVENA_MEMORIA === '1';

const mem = { h: new Map(), s: new Map() };
function enMemoria(cmds){
  return cmds.map(([c, k, ...a]) => {
    c = c.toUpperCase();
    if (c === 'HINCRBY'){ const h = mem.h.get(k) || new Map(); mem.h.set(k, h); h.set(a[0], (h.get(a[0]) || 0) + Number(a[1])); return h.get(a[0]); }
    if (c === 'HGETALL'){ const h = mem.h.get(k) || new Map(); return [...h].flat().map(String); }
    if (c === 'PFADD'){ const s = mem.s.get(k) || new Set(); mem.s.set(k, s); a.forEach(x => s.add(x)); return 1; }
    if (c === 'PFCOUNT'){ const s = mem.s.get(k); return s ? s.size : 0; }
    if (c === 'EXPIRE') return 1;
    throw new Error('comando ' + c);
  });
}

const configurado = () => MEMORIA || !!(URL_ && TOKEN);

async function pipeline(cmds){
  if (MEMORIA) return enMemoria(cmds);
  if (!URL_ || !TOKEN) return null;
  const r = await fetch(URL_.replace(/\/$/, '') + '/pipeline', {
    method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds)
  });
  if (!r.ok) throw new Error('redis ' + r.status);
  const j = await r.json();
  return j.map(x => x.result);
}

module.exports = { configurado, pipeline };

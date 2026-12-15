/* Permite que la página publicada en Shopify consulte este servidor.
   NOVENA_ORIGENES: lista separada por comas. Por defecto, los dominios de la tienda. */
const ORIGENES = (process.env.NOVENA_ORIGENES || 'https://www.fajasfajitex.com,https://fajasfajitex.com')
  .split(',').map(x => x.trim().replace(/\/$/, '')).filter(Boolean);
/* abierto = true: contenido público que pasa por la caché de Vercel → '*' (no depende del origen). */
module.exports = function cors(req, res, metodos, abierto){
  const o = req.headers.origin;
  if (abierto){
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', metodos);
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  } else res.setHeader('Vary', 'Origin');
  if (!abierto && o && (ORIGENES.includes(o) || /^https:\/\/[a-z0-9-]+\.myshopify\.com$/.test(o))){
    res.setHeader('Access-Control-Allow-Origin', o);
    res.setHeader('Access-Control-Allow-Methods', metodos);
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-clave');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
  if (req.method === 'OPTIONS'){ res.statusCode = 204; res.end(); return true; }
  return false;
};

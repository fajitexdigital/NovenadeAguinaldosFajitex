/* Reglas compartidas de la medición (qué eventos existen y cómo se agrupan). */
const crypto = require('crypto');
const EVENTOS = ['visita', 'entrar', 'abrir', 'bloqueada', 'finalizada', 'copiar', 'tienda', 'whatsapp',
  'instrucciones', 'tallas', 'tarjeta', 'sonido_off', 'animaciones_off', 'compartir'];
/* Acciones que muestran intención de redimir el aguinaldo */
const INTENCION = ['copiar', 'tienda', 'whatsapp', 'tarjeta'];
const CANAL = /^[a-z0-9_-]{1,24}$/;
const H = 'novena:c', PRIMERO = 16, ULTIMO = 24;

function fechaBogota(ahora = new Date()){ return new Date(ahora.getTime() - 5 * 3600e3).toISOString().slice(0, 10); }
function claveIgual(dada, real){
  if (!real || typeof dada !== 'string' || dada.length !== real.length) return false;
  return crypto.timingSafeEqual(Buffer.from(dada), Buffer.from(real));
}
module.exports = { EVENTOS, INTENCION, CANAL, H, PRIMERO, ULTIMO, fechaBogota, claveIgual };

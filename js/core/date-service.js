/**
 * Servicio de fecha — America/Bogota (UTC-5, sin horario de verano).
 * PRODUCCIÓN: la fecha de referencia la entrega el servidor (respuesta del
 * endpoint /apps/novena/today). Nunca se confía en el reloj del dispositivo
 * para autorizar beneficios; aquí solo se usa para la interfaz.
 * DEMO: el panel de pruebas guarda un desfase (offset) respecto al reloj real
 * para simular cualquier fecha entre el 15 y el 25 de diciembre de 2026.
 */
const OFFSET_KEY = 'novena-demo-offset';
const BOGOTA_OFFSET_MS = -5 * 3600 * 1000;

let serverSkew = 0; // producción: diferencia entre reloj del servidor y del cliente

export function setServerTime(serverIso) {
  serverSkew = new Date(serverIso).getTime() - Date.now();
}

export function getDemoOffset() {
  const v = sessionStorage.getItem(OFFSET_KEY);
  return v ? Number(v) : 0;
}

export function setDemoDate(isoDate, time = '09:00') {
  // isoDate 'YYYY-MM-DD', time 'HH:MM' en hora Colombia
  const target = new Date(`${isoDate}T${time}:00-05:00`).getTime();
  sessionStorage.setItem(OFFSET_KEY, String(target - Date.now()));
}

export function clearDemoDate() {
  sessionStorage.removeItem(OFFSET_KEY);
}

export function now() {
  return new Date(Date.now() + serverSkew + getDemoOffset());
}

/** Partes de la fecha en hora de Colombia. */
export function bogota(date = now()) {
  const b = new Date(date.getTime() + BOGOTA_OFFSET_MS);
  const y = b.getUTCFullYear();
  const m = b.getUTCMonth() + 1;
  const d = b.getUTCDate();
  return {
    y, m, d,
    h: b.getUTCHours(), mi: b.getUTCMinutes(), s: b.getUTCSeconds(),
    iso: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
  };
}

/** Milisegundos hasta la próxima medianoche de Colombia. */
export function msToNextMidnight(date = now()) {
  const p = bogota(date);
  const next = Date.UTC(p.y, p.m - 1, p.d + 1, 5, 0, 0); // 00:00 COT = 05:00 UTC
  return next - date.getTime();
}

export function msUntil(iso, date = now()) {
  return new Date(iso).getTime() - date.getTime();
}

const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
export function formatLong(isoDate) {
  const [, m, d] = isoDate.split('-').map(Number);
  return `${d} de ${MESES[m - 1]}`;
}

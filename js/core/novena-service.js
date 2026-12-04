/**
 * Servicio de aguinaldos — capa de acceso a datos.
 *
 * El resto de la aplicación SOLO consume este servicio. Así, pasar de
 * prototipo a producción implica cambiar el adaptador, no los componentes.
 *
 *  - DemoAdapter: lee la fuente centralizada local (todos los días) y
 *    filtra por la fecha simulada.
 *  - ProductionAdapter (ver docs/ARQUITECTURA.md): GET /apps/novena/today
 *    (App Proxy de Shopify, firmado) → el servidor valida fecha, clienta y
 *    promoción y devuelve ÚNICAMENTE el aguinaldo autorizado de hoy.
 *    Días futuros: solo { day, date, state: 'locked' } sin contenido.
 */
import { AGUINALDOS, CAMPAIGN } from '../data/novena-data.js';
import { bogota } from './date-service.js';

export const STATE = {
  LOCKED: 'locked',
  AVAILABLE: 'available',
  OPENED: 'opened',
  FINISHED: 'finished',
};

// Estado visual (NO es autorización comercial): recuerda si la animación
// del día ya se vio, para no repetirla obligatoriamente.
const openedKey = (date) => `novena-opened-${date}`;
export const markOpened = (date) => localStorage.setItem(openedKey(date), '1');
export const wasOpened = (date) => localStorage.getItem(openedKey(date)) === '1';

export function campaignPhase(todayIso = bogota().iso) {
  if (todayIso < CAMPAIGN.start) return 'pre';
  if (todayIso > CAMPAIGN.end) return 'post';
  return 'live';
}

/** Resumen público del calendario: no incluye contenido de días futuros. */
export function getCalendar(todayIso = bogota().iso) {
  return AGUINALDOS.filter((a) => a.published).map((a) => {
    let state;
    if (a.date < todayIso) state = STATE.FINISHED;
    else if (a.date > todayIso) state = STATE.LOCKED;
    else state = wasOpened(a.date) ? STATE.OPENED : STATE.AVAILABLE;
    const pub = { day: a.day, date: a.date, dayOfMonth: Number(a.date.slice(-2)), state };
    // Solo el día actual expone su intención (para el estado "Descubierto").
    if (a.date === todayIso) pub.intention = a.intention;
    return pub;
  });
}

/** Contenido completo SOLO si la fecha es hoy (simula la validación del servidor). */
export function getTodayAguinaldo(todayIso = bogota().iso) {
  const a = AGUINALDOS.find((x) => x.date === todayIso && x.published);
  return a ? structuredClone(a) : null;
}

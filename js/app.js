/**
 * Landing — Novena de Aguinaldos Fajitex 2026
 * Componentes: calendario, modales, apertura animada, revelación,
 * aguinaldo comercial, productos elegibles, contador.
 */
import { CAMPAIGN, AGUINALDOS } from './data/novena-data.js';
import { BOX_STYLE } from './data/presentation.js';
import { CONFIG } from './config.js';
import { bogota, msToNextMidnight, msUntil, formatLong, now, setDemoDate } from './core/date-service.js';
import { getCalendar, getTodayAguinaldo, markOpened, campaignPhase, STATE } from './core/novena-service.js';
import { giftBoxSVG } from './core/gift-box.js';
import { launchFireworks, prefersReducedMotion } from './core/fireworks.js';
import { track } from './core/analytics.js';
import { ICON } from './core/icons.js';
import { renderBenefit, renderProducts, bindCommerce } from './commerce.js';
import { openModal, toast, initModal } from './ui.js';

const $ = (s, el = document) => el.querySelector(s);
const sleep = (ms) => new Promise((r) => setTimeout(r, prefersReducedMotion() ? 0 : ms));
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const LABEL = {
  [STATE.LOCKED]: 'Muy pronto',
  [STATE.AVAILABLE]: 'Tu aguinaldo de hoy',
  [STATE.OPENED]: 'Descubierto',
  [STATE.FINISHED]: 'Finalizado',
};

let countdownTimer = null;

/* ───────────────────────── Hero ───────────────────────── */
function renderHero() {
  const phase = campaignPhase();
  const status = $('#hero-status');
  if (phase === 'pre') status.textContent = 'Comienza el 16 de diciembre';
  else if (phase === 'post') status.textContent = 'Gracias por vivir la novena con nosotros';
  else {
    const t = getTodayAguinaldo();
    status.textContent = t ? `Hoy · Día ${t.day} de 9` : '';
  }
  $('#hero-cta').textContent = phase === 'live' ? 'Mi aguinaldo de hoy' : 'Ver el calendario';
  const art = $('#hero-boxes');
  if (!art.dataset.ready) {
    art.innerHTML = `
      <div class="hero-box hero-box--a">${giftBoxSVG({ color: 'morado', ribbon: 'marfil', shape: 'tall' })}</div>
      <div class="hero-box hero-box--b">${giftBoxSVG({ color: 'rojo', ribbon: 'marfil', shape: 'grand' })}</div>
      <div class="hero-box hero-box--c">${giftBoxSVG({ color: 'rojo', ribbon: 'morado', shape: 'wide' })}</div>`;
    art.dataset.ready = '1';
  }
}

/* ───────────────────────── Calendario ───────────────────────── */
function renderCalendar() {
  const todayIso = bogota().iso;
  const cal = getCalendar(todayIso);
  const grid = $('#calendar-grid');
  grid.innerHTML = cal.map((g) => {
    const st = BOX_STYLE[g.dayOfMonth];
    const extra = g.state === STATE.OPENED
      ? `<span class="gift-intention">${esc(g.intention)}</span>` : '';
    const icon = g.state === STATE.LOCKED ? ICON.lock
      : g.state === STATE.OPENED ? ICON.check : '';
    const aria = {
      locked: `${g.dayOfMonth} de diciembre. Bloqueado, muy pronto.`,
      available: `${g.dayOfMonth} de diciembre. Tu aguinaldo de hoy. Abrir regalo.`,
      opened: `${g.dayOfMonth} de diciembre. Descubierto: ${g.intention || ''}. Ver de nuevo tu aguinaldo.`,
      finished: `${g.dayOfMonth} de diciembre. Finalizado.`,
    }[g.state];
    return `
      <li class="gift-cell" style="--scale:${st.scale};--lift:${st.lift}px">
        <button type="button" class="gift gift--${st.color}" data-state="${g.state}" data-date="${g.date}"
          id="dia-${g.dayOfMonth}" aria-label="${aria}">
          <span class="gift-stage">
            ${giftBoxSVG({ color: st.color, ribbon: st.ribbon, shape: st.shape, label: g.dayOfMonth })}
          </span>
          <span class="gift-meta">
            <span class="gift-day">${g.dayOfMonth} dic</span>
            <span class="gift-label">${icon}${LABEL[g.state]}</span>
            ${extra}
          </span>
        </button>
      </li>`;
  }).join('');

  grid.querySelectorAll('.gift').forEach((btn) =>
    btn.addEventListener('click', () => onGiftClick(btn)));

  const phase = campaignPhase(todayIso);
  $('#calendar-note').textContent = phase === 'pre'
    ? 'Nuestra novena comienza el 16 de diciembre. Revisa tu correo esa mañana.'
    : phase === 'post'
      ? 'La Novena de Aguinaldos 2026 terminó. Gracias por celebrar con nosotros.'
      : 'Revisa tu correo cada mañana. Una nueva sorpresa estará esperando por ti.';
}

function scrollToToday() {
  const t = getTodayAguinaldo();
  if (!t) { $('#calendario').scrollIntoView({ behavior: 'smooth' }); return; }
  const el = $(`#dia-${t.date.slice(-2)}`);
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
  setTimeout(() => el.focus({ preventScroll: true }), 500);
}

function onGiftClick(btn) {
  const { state, date } = btn.dataset;
  const meta = AGUINALDOS.find((a) => a.date === date); // solo para `day`
  const dayLite = { day: meta.day, date, intention: undefined, giftType: undefined, emailCampaignId: undefined };

  if (state === STATE.LOCKED) {
    track('novena_gift_locked_click', dayLite);
    openModal({
      eyebrow: `Día ${meta.day} de 9`,
      title: '¡Todavía no es el momento!',
      body: `<p>Este aguinaldo estará disponible el <strong>${formatLong(date)}</strong>.</p>
             <p>Las mejores sorpresas también se hacen esperar.</p>
             <p>Ese día te esperamos con un nuevo correo de nuestra Novena de Aguinaldos.</p>`,
      cta: 'Seguir descubriendo',
    });
    return;
  }
  if (state === STATE.FINISHED) {
    const hasToday = !!getTodayAguinaldo();
    openModal({
      eyebrow: `${formatLong(date)}`,
      title: 'Este aguinaldo ya terminó',
      body: '<p>Este aguinaldo ya terminó, pero todavía tenemos nuevas sorpresas para ti.</p>',
      cta: hasToday ? 'Mi aguinaldo de hoy' : 'Volver al calendario',
      onCta: scrollToToday,
    });
    return;
  }
  const a = getTodayAguinaldo();
  if (!a || a.date !== date) return; // validación defensiva
  if (state === STATE.AVAILABLE) openGift(btn, a);
  else showReveal(a, { animate: false });
}

/* ───────────────────────── Apertura ───────────────────────── */
async function openGift(btn, a) {
  if (btn.dataset.busy) return;
  btn.dataset.busy = '1';
  track('novena_gift_open', a);
  const grand = a.day === 9;

  btn.classList.add('is-phase1'); // crece + la cinta se desata
  await sleep(750);
  btn.classList.add('is-phase2'); // la tapa se abre + luz interior
  await sleep(650);
  markOpened(a.date);
  launchFireworks({ duration: grand ? 4200 : 2600, grand }); // fase 3 (no bloquea)
  await sleep(500);
  btn.dataset.state = STATE.OPENED;
  btn.querySelector('.gift-label').innerHTML = `${ICON.check}${LABEL.opened}`;
  const meta = btn.querySelector('.gift-meta');
  if (!meta.querySelector('.gift-intention')) meta.insertAdjacentHTML('beforeend', `<span class="gift-intention">${esc(a.intention)}</span>`);
  btn.setAttribute('aria-label', `${a.date.slice(-2)} de diciembre. Descubierto: ${a.intention}. Ver de nuevo tu aguinaldo.`);
  delete btn.dataset.busy;
  showReveal(a, { animate: true });
}

/* ───────────────────────── Revelación ───────────────────────── */
function showReveal(a, { animate }) {
  const sec = $('#revelacion');
  const grand = a.day === 9;
  sec.hidden = false;
  sec.classList.toggle('is-grand', grand);
  sec.classList.toggle('is-animated', animate && !prefersReducedMotion());
  sec.innerHTML = `
    <div class="reveal-inner">
      <header class="rv rv-1 reveal-head">
        <p class="eyebrow">Novena de Aguinaldos · ${formatLong(a.date)}</p>
        <p class="reveal-daynum"><span>Día</span> ${a.day} <span>de 9</span></p>
      </header>

      <div class="rv rv-2 reveal-tradition">
        <span class="reveal-icon">${ICON[a.culturalIcon] || ''}</span>
        <div>
          <p class="label">Consideración de hoy</p>
          <p class="tradition-text">${esc(a.traditionalReference)}</p>
          <p class="tradition-element">${esc(a.culturalElement)}</p>
        </div>
      </div>

      <div class="rv rv-3 reveal-intention">
        <p class="label">Nuestra intención</p>
        <h2 class="intention-word">${esc(a.intention)}</h2>
      </div>

      <div class="rv rv-4 reveal-reflection">
        <h3 class="reflection-title">${esc(a.headline)}</h3>
        ${a.reflection.map((p) => `<p>${esc(p)}</p>`).join('')}
      </div>
    </div>

    <div class="rv rv-5 aguinaldo" id="aguinaldo">
      <div class="aguinaldo-divider"><span>${ICON.gift} Tu aguinaldo</span></div>
      ${renderBenefit(a)}
    </div>

    ${renderProducts(a)}

    <div class="rv rv-9 reveal-cta">
      <a class="btn btn--primary btn--lg" href="${CONFIG.shop.url}${a.ctaDestination}" data-cta>${esc(a.ctaLabel)} ${ICON.arrow}</a>
      <details class="conditions">
        <summary>Condiciones</summary>
        <ul>${a.conditions.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      </details>
    </div>

    ${grand ? renderClosing() : renderNext()}
  `;
  bindCommerce(sec, a);
  sec.querySelector('[data-cta]').addEventListener('click', (e) => {
    if (CONFIG.env === 'demo') { e.preventDefault(); toast('Demo: el CTA llevaría a ' + a.ctaDestination); }
    if (a.giftType === 'annual-code') track('novena_annual_reward_claim', a, { action: 'cta' });
    track('novena_product_click', a, { target: 'main_cta' });
  });

  if (!grand) startCountdown();
  track('novena_gift_revealed', a, { first_open: animate });

  // Fase 5: desplazamiento suave hacia el contenido revelado
  setTimeout(() => sec.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' }), animate ? 350 : 0);
  sec.focus({ preventScroll: true });
}

function renderNext() {
  return `
    <section class="next" aria-labelledby="next-title">
      <p class="label">Mañana a las 00:00, hora de Colombia</p>
      <h2 id="next-title" class="next-title">La magia continúa mañana.</h2>
      <p class="next-lines">Una nueva intención.<br>Una nueva sorpresa.<br>Un nuevo aguinaldo.</p>
      <div class="countdown" role="timer" aria-live="off">
        <div><span data-cd="h">00</span><small>horas</small></div>
        <div><span data-cd="m">00</span><small>minutos</small></div>
        <div><span data-cd="s">00</span><small>segundos</small></div>
      </div>
      <p class="next-mail">Revisa tu correo, tenemos algo más para ti.</p>
    </section>`;
}

function renderClosing() {
  return `
    <section class="next next--closing">
      <img class="closing-x" src="${CONFIG.brand.xMarkUrl}" alt="" width="88" height="88">
      <h2 class="next-title">Gracias por vivir nuestra novena.</h2>
      <p class="next-lines">Nueve noches, nueve intenciones y nueve aguinaldos compartidos contigo.<br>
      Que el 2027 te encuentre celebrando, sintiéndote segura y feliz con quien eres.</p>
      <p class="claim">${esc(CAMPAIGN.claim)}</p>
    </section>`;
}

function startCountdown() {
  clearInterval(countdownTimer);
  const tick = () => {
    const ms = Math.max(0, msToNextMidnight());
    const h = Math.floor(ms / 3.6e6), m = Math.floor((ms % 3.6e6) / 6e4), s = Math.floor((ms % 6e4) / 1000);
    const set = (k, v) => { const el = document.querySelector(`[data-cd="${k}"]`); if (el) el.textContent = String(v).padStart(2, '0'); };
    set('h', h); set('m', m); set('s', s);
    if (ms === 0) { clearInterval(countdownTimer); boot(); }
  };
  tick();
  countdownTimer = setInterval(tick, 1000);
}

/* Contador previo al inicio (15 de diciembre) */
function renderPreCountdown() {
  const box = $('#pre-countdown');
  if (campaignPhase() !== 'pre') { box.hidden = true; return; }
  box.hidden = false;
  const tick = () => {
    const ms = Math.max(0, msUntil(`${CAMPAIGN.start}T00:00:00-05:00`));
    const d = Math.floor(ms / 8.64e7), h = Math.floor((ms % 8.64e7) / 3.6e6), m = Math.floor((ms % 3.6e6) / 6e4);
    box.querySelector('[data-pre]').textContent =
      `${d > 0 ? d + ' d · ' : ''}${String(h).padStart(2, '0')} h · ${String(m).padStart(2, '0')} min`;
    if (ms === 0) boot();
  };
  tick();
  clearInterval(renderPreCountdown._t);
  renderPreCountdown._t = setInterval(tick, 15000);
}

/* ───────────────────────── Arranque ───────────────────────── */
export function boot({ fromDemo = false } = {}) {
  clearInterval(countdownTimer);
  const rv = $('#revelacion');
  rv.hidden = true; rv.innerHTML = '';
  renderHero();
  renderCalendar();
  renderPreCountdown();
  // Si hoy ya fue abierto, mostrar el contenido sin repetir la animación.
  const t = getTodayAguinaldo();
  if (t && localStorage.getItem(`novena-opened-${t.date}`) === '1' && !fromDemo) {
    showRevealSilently(t);
  }
}

function showRevealSilently(a) {
  // Muestra el contenido ya descubierto sin hacer scroll automático en la carga.
  const orig = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = () => {};
  showReveal(a, { animate: false });
  Element.prototype.scrollIntoView = orig;
}

function trackVisit() {
  const today = bogota().iso;
  const last = localStorage.getItem('novena-last-visit');
  const t = getTodayAguinaldo();
  track('novena_landing_view', t, { phase: campaignPhase() });
  if (last && last !== today) track('novena_return_visit', t, { previous_visit: last });
  localStorage.setItem('novena-last-visit', today);
}

document.addEventListener('DOMContentLoaded', () => {
  initModal();
  // DEMO: ?fecha=2026-12-18&hora=10:00 permite enlazar directamente a una fecha simulada.
  const qp = new URLSearchParams(location.search);
  if (CONFIG.env === 'demo' && /^2026-12-(1[5-9]|2[0-5])$/.test(qp.get('fecha') || '')) setDemoDate(qp.get('fecha'), qp.get('hora') || '09:00');
  boot();
  trackVisit();
  $('#hero-cta').addEventListener('click', (e) => { e.preventDefault(); scrollToToday(); });
  if (CONFIG.env === 'demo') {
    import('./demo-panel.js').then((m) => m.initDemoPanel({ boot, toast }));
  }
});

// Exponer utilidades para el panel de demo
export { scrollToToday, now };

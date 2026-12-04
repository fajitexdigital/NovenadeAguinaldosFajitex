/**
 * PANEL DE DEMOSTRACIÓN — solo entorno demo (CONFIG.env === 'demo').
 * Independiente del diseño comercial: no se incluye en producción.
 */
import { AGUINALDOS } from './data/novena-data.js';
import { setDemoDate, clearDemoDate, bogota } from './core/date-service.js';
import { launchFireworks } from './core/fireworks.js';
import { onTrack } from './core/analytics.js';
import { buildEmail, utmUrl } from './email/email-template.js';
import { CONFIG } from './config.js';

const DATES = Array.from({ length: 11 }, (_, i) => `2026-12-${String(15 + i).padStart(2, '0')}`);
const LABELS = { '2026-12-15': 'Pre', '2026-12-25': 'Post' };
const log = [];

export function initDemoPanel({ boot, toast }) {
  if (new URLSearchParams(location.search).has('frame')) return; // dentro del visor móvil/desktop

  const root = document.createElement('aside');
  root.className = 'demo';
  root.setAttribute('aria-label', 'Panel de demostración');
  root.innerHTML = `
    <button type="button" class="demo__toggle" aria-expanded="false" aria-controls="demo-body">
      <span class="demo__dot"></span> Panel de demo
    </button>
    <div class="demo__body" id="demo-body" hidden>
      <header class="demo__head">
        <strong>Modo demostración</strong>
        <span>Solo entorno de pruebas · no se publica</span>
      </header>

      <section>
        <h3>Fecha simulada (hora Colombia)</h3>
        <div class="demo__dates">
          ${DATES.map((d) => `<button type="button" data-date="${d}">${Number(d.slice(-2))}<small>${LABELS[d] || 'dic'}</small></button>`).join('')}
        </div>
        <div class="demo__row">
          <label>Hora <input type="time" value="09:00" data-time></label>
          <button type="button" data-real>Usar fecha real</button>
        </div>
        <p class="demo__now" data-now></p>
      </section>

      <section>
        <h3>Pruebas</h3>
        <div class="demo__grid">
          <button type="button" data-act="reset">Reiniciar apertura de hoy</button>
          <button type="button" data-act="visitor">Simular nuevo visitante</button>
          <button type="button" data-act="fw">Probar fuegos artificiales</button>
          <button type="button" data-act="fw-grand">Fuegos · gran aguinaldo</button>
          <button type="button" data-act="mobile">Ver en móvil</button>
          <button type="button" data-act="desktop">Ver en desktop</button>
        </div>
      </section>

      <section>
        <h3>Previsualizar emails</h3>
        <div class="demo__emails">
          ${AGUINALDOS.map((a) => `<button type="button" data-email="${a.day}">${Number(a.date.slice(-2))}<small>${a.intention}</small></button>`).join('')}
        </div>
      </section>

      <section>
        <h3>Eventos de analítica</h3>
        <ol class="demo__log" data-log aria-live="polite"></ol>
      </section>
    </div>`;
  document.body.append(root);

  const body = root.querySelector('.demo__body');
  const toggle = root.querySelector('.demo__toggle');
  toggle.addEventListener('click', () => {
    const open = body.hidden;
    body.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  });

  const timeInput = root.querySelector('[data-time]');
  const nowEl = root.querySelector('[data-now]');
  const refreshNow = () => {
    const b = bogota();
    nowEl.textContent = `Ahora (simulado): ${b.iso} ${String(b.h).padStart(2, '0')}:${String(b.mi).padStart(2, '0')} COT`;
    root.querySelectorAll('[data-date]').forEach((x) => x.classList.toggle('is-active', x.dataset.date === b.iso));
  };
  refreshNow();
  setInterval(refreshNow, 20000);

  root.querySelectorAll('[data-date]').forEach((b) => b.addEventListener('click', () => {
    setDemoDate(b.dataset.date, timeInput.value || '09:00');
    refreshNow(); boot({ fromDemo: false });
    toast(`Fecha simulada: ${b.dataset.date} ${timeInput.value}`);
  }));
  timeInput.addEventListener('change', () => {
    setDemoDate(bogota().iso, timeInput.value); refreshNow(); boot();
  });
  root.querySelector('[data-real]').addEventListener('click', () => { clearDemoDate(); refreshNow(); boot(); toast('Usando la fecha real del dispositivo'); });

  root.querySelector('[data-act="reset"]').addEventListener('click', () => {
    localStorage.removeItem(`novena-opened-${bogota().iso}`); boot(); toast('Apertura de hoy reiniciada');
  });
  root.querySelector('[data-act="visitor"]').addEventListener('click', () => {
    Object.keys(localStorage).filter((k) => k.startsWith('novena-')).forEach((k) => localStorage.removeItem(k));
    boot(); toast('Nuevo visitante: se borraron los estados visuales');
  });
  root.querySelector('[data-act="fw"]').addEventListener('click', () => launchFireworks({ duration: 2600 }));
  root.querySelector('[data-act="fw-grand"]').addEventListener('click', () => launchFireworks({ duration: 4200, grand: true }));
  root.querySelector('[data-act="mobile"]').addEventListener('click', () => viewer('frame', 390, 'Móvil · 390 px'));
  root.querySelector('[data-act="desktop"]').addEventListener('click', () => viewer('frame', 1366, 'Desktop · 1366 px'));
  root.querySelectorAll('[data-email]').forEach((b) => b.addEventListener('click', () => {
    const a = AGUINALDOS.find((x) => x.day === Number(b.dataset.email));
    viewer('email', 640, `Email día ${a.day} · ${a.intention}`, a);
  }));

  const logEl = root.querySelector('[data-log]');
  onTrack((e) => {
    log.unshift(e);
    logEl.innerHTML = log.slice(0, 14).map((x) =>
      `<li><code>${x.event}</code>${x.novena_day ? ` · día ${x.novena_day}` : ''}${x.gift_type ? ` · ${x.gift_type}` : ''}</li>`).join('');
  });
}

function viewer(kind, width, title, a) {
  document.querySelector('.viewer')?.remove();
  const v = document.createElement('div');
  v.className = 'viewer';
  v.setAttribute('role', 'dialog');
  v.setAttribute('aria-modal', 'true');
  v.setAttribute('aria-label', title);
  const meta = a ? `
    <dl class="viewer__meta">
      <div><dt>Asunto</dt><dd>${a.emailSubject}</dd></div>
      <div><dt>Preheader</dt><dd>${a.emailPreheader}</dd></div>
      <div><dt>CTA → UTM</dt><dd><code>${utmUrl(a)}</code></dd></div>
    </dl>` : '';
  v.innerHTML = `
    <div class="viewer__bar">
      <strong>${title}</strong>
      <div class="viewer__sizes">${a ? '<button type="button" data-w="375">375</button><button type="button" data-w="640">640</button>' : ''}</div>
      <button type="button" class="viewer__close" aria-label="Cerrar">Cerrar ✕</button>
    </div>
    ${meta}
    <div class="viewer__stage"><iframe title="${title}" style="width:${width}px"></iframe></div>`;
  document.body.append(v);
  const iframe = v.querySelector('iframe');
  if (kind === 'email') iframe.srcdoc = buildEmail(a, { logoUrl: CONFIG.brand.logoUrl });
  else {
    const u = new URL(location.href); u.searchParams.set('frame', '1');
    iframe.src = u.toString();
  }
  v.querySelectorAll('[data-w]').forEach((b) => b.addEventListener('click', () => { iframe.style.width = b.dataset.w + 'px'; }));
  const close = () => { v.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  v.querySelector('.viewer__close').addEventListener('click', close);
  v.querySelector('.viewer__close').focus();
}

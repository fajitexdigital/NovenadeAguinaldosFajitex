/* ==========================================================================
   Novena de Aguinaldos Fajitex 2026 — lógica del calendario
   - Todo el contenido viene de /data/novena.json.
   - La fecha se calcula en America/Bogota con Intl (no con la zona del dispositivo).
   - ?preview=2026-12-20 simula esa fecha (QA / aprobación).
   ========================================================================== */
(function () {
  'use strict';

  var TZ = 'America/Bogota';
  var STORE_KEY = 'novena-fajitex-2026';
  var DAY_MS = 86400000;
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var DATA = null;
  var lastToday = null;
  var lastTrigger = null;
  var $ = function (s, el) { return (el || document).querySelector(s); };

  /* ------------------------------------------------------------------ */
  /* Fecha                                                               */
  /* ------------------------------------------------------------------ */
  var params = new URLSearchParams(location.search);
  var preview = params.get('preview');
  var loadedAt = Date.now();
  var previewBase = null;
  if (preview && /^\d{4}-\d{2}-\d{2}$/.test(preview)) {
    // Simula la fecha indicada a las 10:00 hora Colombia; el reloj sigue corriendo.
    previewBase = new Date(preview + 'T10:00:00-05:00').getTime();
    if (isNaN(previewBase)) previewBase = null;
  }
  function now() {
    return previewBase !== null ? new Date(previewBase + (Date.now() - loadedAt)) : new Date();
  }
  var isoFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
  function todayISO() { return isoFmt.format(now()); }
  function startOf(iso) { return new Date(iso + 'T00:00:00-05:00').getTime(); } // Colombia: UTC-5 todo el año
  function longDate(iso) { var p = iso.split('-'); return Number(p[2]) + ' de ' + MESES[Number(p[1]) - 1]; }
  function countdown(ms) {
    if (ms <= 0) return '';
    var d = Math.floor(ms / DAY_MS), h = Math.floor((ms % DAY_MS) / 3600000), m = Math.floor((ms % 3600000) / 60000);
    if (d > 0) return d + ' d ' + h + ' h';
    if (h > 0) return h + ' h ' + m + ' min';
    return Math.max(1, m) + ' min';
  }

  /* ------------------------------------------------------------------ */
  /* Almacenamiento local (solo progreso visual)                          */
  /* ------------------------------------------------------------------ */
  function readStore() {
    try { var v = JSON.parse(localStorage.getItem(STORE_KEY)); return v && Array.isArray(v.opened) ? v : { opened: [] }; }
    catch (e) { return { opened: [] }; }
  }
  function markOpened(day) {
    var s = readStore();
    if (s.opened.indexOf(day) === -1) s.opened.push(day);
    try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) { /* modo privado: se ignora */ }
  }
  function isOpened(day) { return readStore().opened.indexOf(day) !== -1; }

  /* ------------------------------------------------------------------ */
  /* Utilidades                                                          */
  /* ------------------------------------------------------------------ */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var MARKER_RE = /\[[^\[\]]*POR_DEFINIR[^\[\]]*\]/g;
  function isMarker(v) { return typeof v === 'string' && /^\[[^\]]+\]$/.test(v.trim()); }
  // Escapa el texto y resalta los marcadores [..._POR_DEFINIR] en amarillo.
  function rich(text) {
    return esc(text).replace(MARKER_RE, function (m) { return '<span class="marker">' + m + '</span>'; });
  }
  function track(event, payload) {
    window.dataLayer = window.dataLayer || [];
    var o = { event: event };
    for (var k in payload) o[k] = payload[k];
    window.dataLayer.push(o);
  }
  function withUtm(url, d) {
    if (!url || isMarker(url)) return url;
    var c = DATA.campaign;
    try {
      var u = new URL(url);
      u.searchParams.set('utm_source', params.get('utm_source') || c.defaultUtmSource);
      u.searchParams.set('utm_medium', params.get('utm_medium') || c.defaultUtmMedium);
      u.searchParams.set('utm_campaign', c.utmCampaign);
      u.searchParams.set('utm_content', d.utmContent);
      return u.toString();
    } catch (e) { return url; }
  }
  var toastTimer;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-on'); }, 3200);
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, reduceMotion ? 0 : ms); }); }

  var ICON = {
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    gift: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="10"/><path d="M3 7h18v3H3zM12 7v13M12 7c-1.5-3-5.5-3.5-5.5-1S10 7 12 7zm0 0c1.5-3 5.5-3.5 5.5-1S14 7 12 7z"/></svg>',
    copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="1"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };
  var BOW = '<svg viewBox="0 0 120 70" aria-hidden="true">' +
    '<defs><linearGradient id="bw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D0384B"/><stop offset=".5" stop-color="#960C1D"/><stop offset="1" stop-color="#4A0410"/></linearGradient></defs>' +
    '<path class="bow-t" d="M57 44 C 50 52, 44 60, 34 68 L 42 66 L 44 70 C 52 62, 56 54, 60 46 Z M63 44 C 70 52, 76 60, 86 68 L 78 66 L 76 70 C 68 62, 64 54, 60 46 Z" fill="url(#bw)"/>' +
    '<path class="bow-l" d="M60 42 C 46 16, 12 10, 10 30 C 8 48, 40 50, 60 42 Z" fill="url(#bw)" stroke="#C9A96E" stroke-width=".8"/>' +
    '<path class="bow-r" d="M60 42 C 74 16, 108 10, 110 30 C 112 48, 80 50, 60 42 Z" fill="url(#bw)" stroke="#C9A96E" stroke-width=".8"/>' +
    '<ellipse cx="60" cy="42" rx="8" ry="7" fill="#B71A2E" stroke="#C9A96E" stroke-width=".8"/></svg>';

  /* ------------------------------------------------------------------ */
  /* Estado                                                              */
  /* ------------------------------------------------------------------ */
  function phase(today) {
    if (today < DATA.campaign.start) return 'pre';
    if (today > DATA.campaign.end) return 'post';
    return 'live';
  }
  function stateOf(d, today) {
    if (d.date > today) return 'locked';
    if (d.date === today) return 'today';
    return 'past';
  }
  function dayByNum(n) { return DATA.days.filter(function (d) { return d.day === n; })[0]; }

  /* ------------------------------------------------------------------ */
  /* Render del calendario                                               */
  /* ------------------------------------------------------------------ */
  function renderGrid() {
    var today = todayISO();
    lastToday = today;
    var html = DATA.days.map(function (d) {
      var st = stateOf(d, today);
      var open = st === 'past' || (st === 'today' && isOpened(d.day));
      var label, status;
      if (st === 'locked') {
        var cd = countdown(startOf(d.date) - now().getTime());
        label = 'Día ' + d.day + ', bloqueado, se abre en ' + cd;
        status = ICON.lock + '<span data-cd="' + d.date + '">Se abre en ' + cd + '</span>';
      } else if (st === 'today') {
        label = 'Día ' + d.day + ', ' + d.word + ', disponible';
        status = isOpened(d.day) ? d.word + ' · ver de nuevo' : 'Toca para abrir';
      } else {
        label = 'Día ' + d.day + ', ' + d.word + ', ya abierto';
        status = d.word;
      }
      return '<li class="' + (st === 'today' ? 'is-today' : '') + '">' +
        '<button type="button" class="box' + (open ? ' is-open' : '') + '" data-state="' + st + '" data-day="' + d.day + '" aria-label="' + esc(label) + '">' +
          (st === 'today' ? '<span class="box__tag">HOY</span>' : '') +
          '<span class="box__stage">' +
            '<span class="box__glow"></span>' +
            '<span class="box__body"><span class="box__ribbon"></span><span class="box__num">' + d.day + '</span></span>' +
            '<span class="box__lid"><span class="box__bow">' + BOW + '</span></span>' +
            (st === 'locked' ? '<span class="box__lock">' + ICON.lock + '</span>' : '') +
          '</span>' +
          '<span class="box__meta"><span class="box__date">' + longDate(d.date) + '</span>' +
          '<span class="box__status">' + status + '</span></span>' +
        '</button></li>';
    }).join('');
    $('#grid').innerHTML = html;
    renderBanner(today);
    renderProgress();
    renderHeroCta(today);
  }

  function renderBanner(today) {
    var b = $('#phase-banner');
    var ph = phase(today);
    if (ph === 'pre') {
      var days = Math.ceil((startOf(DATA.campaign.start) - now().getTime()) / DAY_MS);
      b.innerHTML = '<span class="phase-banner__big">' + (days === 1 ? 'Falta 1 día' : 'Faltan ' + days + ' días') +
        ' para la primera noche de novena</span><p>El 16 de diciembre se abre tu primera caja.</p>';
      b.hidden = false;
    } else if (ph === 'post') {
      var d24 = dayByNum(24);
      b.innerHTML = '<span class="phase-banner__big">Gracias por rezar la novena con nosotras</span>' +
        '<p>' + rich(d24.gift.charAt(0).toUpperCase() + d24.gift.slice(1)) + '</p>' + codeRow(d24, false);
      b.hidden = false;
      bindCopy(b, d24);
    } else {
      b.hidden = true; b.innerHTML = '';
    }
  }

  function renderProgress() {
    var opened = readStore().opened.filter(function (n) { return n >= 16 && n <= 24; });
    $('#progress-label').textContent = 'Abriste ' + opened.length + ' de 9';
    $('#candles').innerHTML = DATA.days.map(function (d) {
      var lit = opened.indexOf(d.day) !== -1;
      return '<li class="candle' + (lit ? ' is-lit' : '') + '">' +
        '<svg viewBox="0 0 20 60"><path class="flame" d="M10 2 C 15 10, 14 15, 10 17 C 6 15, 5 10, 10 2 Z" fill="#E8B54A"/>' +
        '<path class="flame" d="M10 8 C 12 12, 12 14, 10 15 C 8 14, 8 12, 10 8 Z" fill="#FFF4D6"/>' +
        '<line x1="10" y1="17" x2="10" y2="21" stroke="#3B2218" stroke-width="1.2"/>' +
        '<rect class="wax" x="5" y="21" width="10" height="38" rx="1.5" fill="rgba(248,242,236,.25)"/></svg>' +
        '<small>' + d.day + '</small></li>';
    }).join('');
  }

  function renderHeroCta(today) {
    var ph = phase(today);
    $('#hero-cta').textContent = ph === 'live' ? 'Abrir el regalo de hoy' : 'Ver el calendario';
  }

  function updateCountdowns() {
    if (todayISO() !== lastToday) { renderGrid(); return; }
    document.querySelectorAll('[data-cd]').forEach(function (el) {
      el.textContent = 'Se abre en ' + countdown(startOf(el.getAttribute('data-cd')) - now().getTime());
    });
    if (phase(lastToday) === 'pre') renderBanner(lastToday);
  }

  /* ------------------------------------------------------------------ */
  /* Interacción con las cajas                                           */
  /* ------------------------------------------------------------------ */
  function onBoxClick(btn) {
    var d = dayByNum(Number(btn.getAttribute('data-day')));
    var st = btn.getAttribute('data-state');
    lastTrigger = btn;
    if (st === 'locked') {
      track('novena_locked_click', { day: d.day });
      btn.classList.remove('is-shaking'); void btn.offsetWidth; btn.classList.add('is-shaking');
      toast('Aún no es momento, vuelve el ' + longDate(d.date));
      return;
    }
    if (st === 'today' && !btn.classList.contains('is-open')) { openAnimated(btn, d); return; }
    track('novena_open_day', { day: d.day, word: d.word });
    openModal(d, st);
  }

  function openAnimated(btn, d) {
    if (btn.getAttribute('aria-busy') === 'true') return;
    btn.setAttribute('aria-busy', 'true');
    track('novena_open_day', { day: d.day, word: d.word });
    markOpened(d.day);
    btn.classList.add('is-untying');           // se desata el moño
    wait(550).then(function () {
      btn.classList.add('is-open', 'is-lifting'); // se levanta la tapa + destello
      return wait(750);
    }).then(function () {
      btn.classList.remove('is-untying');
      btn.removeAttribute('aria-busy');
      renderProgress();
      btn.querySelector('.box__status').textContent = d.word + ' · ver de nuevo';
      openModal(d, 'today');
      if (d.day === 24) goldRain();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Modal del día                                                       */
  /* ------------------------------------------------------------------ */
  function codeRow(d, expired) {
    if (!d.code) return '';
    if (isMarker(d.code)) return '<div class="code-row"><span class="marker">' + esc(d.code) + '</span></div>';
    return '<div class="code-row"><span class="code' + (expired ? ' is-expired' : '') + '">' + esc(d.code) + '</span>' +
      (expired ? '' : '<button type="button" class="btn btn--copy" data-copy="' + esc(d.code) + '">' + ICON.copy + '<span>Copiar código</span></button>') +
      '</div>';
  }

  function photoHTML(p) {
    if (isMarker(p.src)) {
      return '<figure class="m-photo"><div class="m-photo__img is-marker"><span class="marker">' + esc(p.src) + '</span></div></figure>';
    }
    return '<figure class="m-photo"><div class="m-photo__img"><img src="' + esc(p.src) + '" alt="' + esc(p.alt) + '" loading="lazy" decoding="async"></div></figure>';
  }

  function openModal(d, st) {
    var expired = st === 'past' && !d.validAllYear;
    var url = withUtm(d.ctaUrl, d);
    var completed = d.day === 24 && st === 'today' && readStore().opened.length >= 9;
    var photos = d.photos || [];
    var validity = d.validityText || ('Válido solo hoy ' + longDate(d.date) + ' en fajasfajitex.com. Aplican términos y condiciones.');

    var html =
      '<p class="m-label">' + longDate(d.date).toUpperCase() + ' · ' + esc(d.ordinal) + '</p>' +
      '<h2 class="m-word" id="m-word">' + esc(d.word) + '</h2>' +
      '<p class="m-phrase">' + esc(d.phrase) + '</p>' +
      '<p class="m-text">' + esc(d.text) + '</p>' +
      (completed ? '<p class="m-complete">Completaste tu novena Fajitex</p>' : '') +
      '<section class="gift-card' + (d.day === 24 ? ' is-big' : '') + '" aria-label="' + esc(d.giftLabel) + '">' +
        '<p class="gift-card__label">' + ICON.gift + esc(d.giftLabel) + '</p>' +
        (expired ? '<p class="expired-note">Este aguinaldo ya pasó</p>' : '') +
        '<p class="gift-text">' + rich(d.gift) + '</p>' +
        codeRow(d, expired) +
      '</section>' +
      '<div class="m-products' + (photos.length > 1 ? ' is-pair' : '') + '">' + photos.map(photoHTML).join('') + '</div>' +
      '<p class="m-product-name">' + rich(d.productName) + '</p>' +
      '<div class="m-cta"><a class="btn btn--rojo btn--block" href="' + esc(url) + '" target="_blank" rel="noopener" data-cta>' +
        esc(d.ctaLabel) + ICON.arrow + '</a></div>' +
      (d.ctaUrlPending ? '<p class="m-cta-note">Enlace final del dúo: <span class="marker">' + esc(d.ctaUrlPending) + '</span>. Mientras tanto, colección de cinturillas.</p>' : '') +
      '<p class="m-valid">' + (expired ? 'Este aguinaldo fue válido solo el ' + longDate(d.date) + '.' : esc(validity)) + '</p>' +
      '<figure class="m-ambient"><img src="' + esc(d.ambientImage) + '" alt="Ambiente navideño: ' + esc(d.ambient) + '" loading="lazy" decoding="async">' +
        '<figcaption><small>Esta noche de novena</small>' + esc(d.ambient.charAt(0).toUpperCase() + d.ambient.slice(1)) + '</figcaption></figure>';

    var content = $('#modal-content');
    content.innerHTML = html;
    content.scrollTop = 0;

    // Imágenes que no existan: no romper el diseño
    content.querySelectorAll('.m-photo img').forEach(function (img) {
      img.addEventListener('error', function () { img.parentNode.classList.add('is-missing'); img.remove(); });
    });
    var amb = content.querySelector('.m-ambient img');
    amb.addEventListener('error', function () { amb.remove(); });

    bindCopy(content, d);
    content.querySelector('[data-cta]').addEventListener('click', function () {
      track('novena_cta_click', { day: d.day, url: url });
    });

    var modal = $('#modal');
    if (!modal.open) modal.showModal();
    $('#modal-close').focus();
  }

  function bindCopy(root, d) {
    var btn = root.querySelector('[data-copy]');
    if (!btn) return;
    btn.addEventListener('click', function () {
      copyText(d.code).then(function (ok) {
        btn.classList.add('is-done');
        btn.innerHTML = ICON.check + '<span>' + (ok ? '¡Copiado!' : 'Copia el código manualmente') + '</span>';
        track('novena_copy_code', { day: d.day, code: d.code });
        setTimeout(function () { btn.classList.remove('is-done'); btn.innerHTML = ICON.copy + '<span>Copiar código</span>'; }, 2400);
      });
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, fallback);
    }
    return Promise.resolve(fallback());
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove(); return ok;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Partículas doradas de fondo y lluvia dorada del día 24              */
  /* ------------------------------------------------------------------ */
  function ambientSparkles() {
    if (reduceMotion) return;
    var c = $('#sparkles'), ctx = c.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2), W, H, parts = [];
    function size() {
      W = window.innerWidth; H = window.innerHeight;
      c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(46, W / 22));
      parts = Array.from({ length: n }, function () {
        return { x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.4 + .4, s: Math.random() * .25 + .06, p: Math.random() * 6.28 };
      });
    }
    size(); window.addEventListener('resize', size);
    function frame(t) {
      if (!document.hidden) {
        ctx.clearRect(0, 0, W, H);
        parts.forEach(function (q) {
          q.y -= q.s; q.x += Math.sin(t / 3000 + q.p) * .12;
          if (q.y < -4) { q.y = H + 4; q.x = Math.random() * W; }
          ctx.globalAlpha = .25 + .35 * (0.5 + 0.5 * Math.sin(t / 900 + q.p));
          ctx.fillStyle = '#C9A96E';
          ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.283); ctx.fill();
        });
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function goldRain() {
    if (reduceMotion) return;
    var c = document.createElement('canvas');
    c.className = 'gold-rain'; c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var ctx = c.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = window.innerWidth, H = window.innerHeight;
    c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var cols = ['#C9A96E', '#E8D3A6', '#FFF4D6', '#B8925A'];
    var flakes = Array.from({ length: W < 600 ? 110 : 180 }, function () {
      return { x: Math.random() * W, y: -Math.random() * H, vy: 1.6 + Math.random() * 2.6, vx: (Math.random() - .5) * .8,
        r: 1 + Math.random() * 2.6, a: Math.random() * 6.28, col: cols[Math.floor(Math.random() * cols.length)] };
    });
    var t0 = performance.now();
    (function frame(t) {
      var el = t - t0;
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = el > 3200 ? Math.max(0, 1 - (el - 3200) / 900) : 1;
      flakes.forEach(function (f) {
        f.y += f.vy; f.x += f.vx + Math.sin(el / 400 + f.a) * .4;
        ctx.fillStyle = f.col;
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a + el / 500);
        ctx.fillRect(-f.r, -f.r / 2.5, f.r * 2, f.r / 1.25);
        ctx.restore();
      });
      if (el < 4100) requestAnimationFrame(frame); else c.remove();
    })(t0);
  }

  /* ------------------------------------------------------------------ */
  /* Secciones estáticas a partir del JSON                               */
  /* ------------------------------------------------------------------ */
  function renderStatic() {
    var c = DATA.campaign;
    $('#terms-list').innerHTML = c.terms.map(function (t) { return '<li>' + rich(t) + '</li>'; }).join('');
    $('#privacy-link').innerHTML = isMarker(c.privacyPolicyUrl)
      ? 'política de tratamiento de datos <span class="marker">' + esc(c.privacyPolicyUrl) + '</span>'
      : '<a href="' + esc(c.privacyPolicyUrl) + '" target="_blank" rel="noopener">política de tratamiento de datos</a>';
    $('#social').innerHTML = c.social.map(function (s) {
      return '<li>' + (isMarker(s.url)
        ? '<span class="footer__social-pending">' + esc(s.name) + ' <span class="marker">' + esc(s.url) + '</span></span>'
        : '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.name) + '</a>') + '</li>';
    }).join('');
    $('#free-shipping').textContent = c.freeShipping;
    $('#payments').innerHTML = c.payments.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('');

    // Logo oficial desde el CDN; si no carga, logo local.
    document.querySelectorAll('#logo, [data-logo]').forEach(function (img) {
      img.addEventListener('error', function onErr() {
        img.removeEventListener('error', onErr);
        img.src = c.logoLocal;
      });
      img.src = c.logo;
    });
  }

  /* ------------------------------------------------------------------ */
  /* Arranque                                                            */
  /* ------------------------------------------------------------------ */
  function init() {
    renderStatic();
    renderGrid();
    ambientSparkles();

    $('#grid').addEventListener('click', function (e) {
      var btn = e.target.closest('.box');
      if (btn) onBoxClick(btn);
    });

    var modal = $('#modal');
    $('#modal-close').addEventListener('click', function () { modal.close(); });
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); });
    modal.addEventListener('close', function () { if (lastTrigger) lastTrigger.focus(); });

    $('#hero-cta').addEventListener('click', function () {
      var btn = document.querySelector('.box[data-state="today"]');
      var target = btn || $('#calendario');
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      if (btn) setTimeout(function () { onBoxClick(btn); }, reduceMotion ? 0 : 650);
    });

    setInterval(updateCountdowns, 30000);
    if (previewBase !== null) console.info('[Novena] Modo prueba: fecha simulada ' + preview + ' (America/Bogota)');
  }

  fetch('data/novena.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (json) { DATA = json; init(); })
    .catch(function (err) {
      $('#grid').innerHTML = '<li style="grid-column:1/-1;text-align:center">No pudimos cargar la novena. Intenta de nuevo en unos minutos.</li>';
      console.error('[Novena] Error cargando data/novena.json', err);
    });
})();

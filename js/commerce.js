/**
 * Integración comercial: beneficio del día + tarjetas de producto.
 * Reutiliza la estructura de tarjeta de producto del ecommerce
 * (imagen, nombre, referencia, línea, compresión, precios, colores,
 * talla, vista rápida, acceso a PDP).
 *
 * DEMO: no se agrega nada al carrito real ni se activan descuentos.
 * PRODUCCIÓN: ver prepareCartUrl() — permalinks de carrito de Shopify
 * (/cart/{variant}:{qty},...?discount=CODE) o Cart AJAX API (/cart/add.js).
 */
import { CATALOG, DEMO, DEMO_SIZES } from './data/catalog-demo.js';
import { CONFIG } from './config.js';
import { ICON } from './core/icons.js';
import { track } from './core/analytics.js';
import { openModal, toast } from './ui.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cop = (n) => (n == null ? null : '$' + n.toLocaleString('es-CO'));
const MESES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const short = (iso) => { const d = new Date(iso); const b = new Date(d.getTime() - 5 * 3600e3); return `${b.getUTCDate()} ${MESES[b.getUTCMonth()]} ${b.getUTCFullYear()}`; };

const demoTag = '<span class="demo-tag" title="Dato de demostración: se conecta al catálogo Shopify">Demo</span>';
const pending = (txt = 'Pendiente de aprobación') => `<span class="pending">${txt}</span>`;

/* ───────── Imagen (slot de fotografía oficial) ───────── */
function photo(src, alt, label = 'Fotografía oficial') {
  if (src) return `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
  return `<span class="photo-slot" role="img" aria-label="${esc(alt)} — fotografía oficial pendiente">
    <span class="photo-slot__x"></span><span class="photo-slot__label">${esc(label)}<small>${esc(alt)}</small></span></span>`;
}

/* ───────── Código de descuento ───────── */
function codeBlock(a, { annual = false } = {}) {
  return `
    <div class="code ${annual ? 'code--annual' : ''}">
      <span class="code__label">Tu código</span>
      <span class="code__value" data-code>${esc(a.discountCode)}</span>
      <button type="button" class="btn btn--code" data-copy="${esc(a.discountCode)}" aria-live="polite">
        ${ICON.copy}<span>Copiar código</span>
      </button>
    </div>`;
}

/* ───────── Beneficio según tipo ───────── */
export function renderBenefit(a) {
  const P = (h) => CATALOG[h];
  const validity = a.redemptionEnd
    ? `Válido: ${short(a.redemptionStart)}${a.redemptionStart.slice(0, 10) !== a.redemptionEnd.slice(0, 10) ? ' — ' + short(a.redemptionEnd) : ''}`
    : 'Vigencia: por confirmar';

  switch (a.giftType) {
    case 'discount-code':
      return `
        <div class="benefit benefit--code">
          <div class="benefit__hero">
            <p class="benefit__big">${a.discountPercentage}<sup>%</sup><span>OFF</span></p>
            <div><h3 class="benefit__title">${esc(a.giftTitle)}</h3><p>${esc(a.giftDescription)}</p><p class="validity">${validity}</p></div>
          </div>
          ${codeBlock(a)}
          <p class="benefit__help">Copia tu código y aplícalo en el checkout, o usa el enlace directo: el código queda listo en tu carrito.</p>
        </div>`;

    case 'gift-with-purchase': {
      const main = a.eligibleProducts[0] ? P(a.eligibleProducts[0]) : null;
      const gift = a.giftProduct ? P(a.giftProduct) : null;
      return `
        <div class="benefit benefit--gwp">
          <h3 class="benefit__title">${esc(a.giftTitle)}</h3>
          <p>${esc(a.giftDescription)}</p>
          <div class="gwp">
            <figure class="gwp__item">
              <div class="gwp__img">${photo(main?.image, main ? main.title : 'Prendas Fajitex', main ? main.title : '2 o más prendas')}</div>
              <figcaption><span class="label">Compras</span>${main ? esc(main.title) : `${a.minItems || 2} o más prendas`}</figcaption>
            </figure>
            <span class="gwp__plus" aria-hidden="true">${ICON.plus}</span>
            <figure class="gwp__item gwp__item--gift">
              <div class="gwp__img">${photo(gift?.image, gift ? gift.title : 'Obsequio', gift ? gift.title : 'Obsequio')}</div>
              <figcaption><span class="label">Recibes de obsequio</span>${gift ? esc(gift.title) : pending('Obsequio por definir')}</figcaption>
            </figure>
          </div>
          <p class="benefit__help">${ICON.gift} Sin código: el obsequio se agrega automáticamente en el checkout al cumplir la condición. ${validity}.</p>
        </div>`;
    }

    case 'early-access':
      return `
        <div class="benefit benefit--early">
          <span class="badge-early">Acceso anticipado</span>
          <h3 class="benefit__title">${esc(a.giftTitle)}</h3>
          <p>${esc(a.giftDescription)}</p>
          <p class="benefit__help">Esta colección todavía no está disponible para el público. Hoy la abrimos primero para ti. Sin descuentos adicionales.</p>
        </div>`;

    case 'bogo':
      return `
        <div class="benefit benefit--bogo">
          <div class="bogo">
            <div class="bogo__step"><span class="bogo__n">1</span><p>Compra una faja <strong>Marilyn</strong></p></div>
            <span class="bogo__arrow" aria-hidden="true">${ICON.arrow}</span>
            <div class="bogo__step bogo__step--accent"><span class="bogo__n">2</span><p>La segunda con <strong>50% OFF</strong></p></div>
          </div>
          <p class="benefit__help">Descuento automático en el checkout, sobre la referencia Marilyn de menor valor. ${validity}.</p>
        </div>`;

    case 'voucher':
      return `
        <div class="benefit benefit--voucher">
          <div class="voucher">
            <div class="voucher__l">
              <span class="label">Bono de recompra</span>
              <p class="voucher__amount">${a.voucherAmount ? cop(a.voucherAmount) : pending('Monto por aprobar')}</p>
              <p class="voucher__dates">Redimible del 1 de enero al 28 de febrero de 2027</p>
            </div>
            <div class="voucher__r"><span>2027</span></div>
          </div>
          <p class="benefit__help">En producción se genera un código único por clienta, enviado a su correo y visible en "Mi cuenta". Condiciones configurables, pendientes de aprobación.</p>
        </div>`;

    case 'bundle':
      return `
        <div class="benefit benefit--bundle">
          <h3 class="benefit__title">${esc(a.giftTitle)}</h3>
          <p>${esc(a.giftDescription)}</p>
          <div class="bundle" data-bundle>
            ${a.eligibleProducts.map((h, i) => `
              ${i ? `<span class="gwp__plus" aria-hidden="true">${ICON.plus}</span>` : ''}
              <div class="bundle__item">
                <div class="bundle__img">${photo(P(h).image, P(h).title, P(h).title)}</div>
                <p class="bundle__name">${esc(P(h).title)} ${demoTag}</p>
                ${sizeSelect(P(h), `bundle-${h}`)}
              </div>`).join('')}
          </div>
          <div class="bundle__total">
            <div><span class="label">Precio del dúo</span><p>${a.bundlePrice ? cop(a.bundlePrice) : pending('Precio por aprobar')}</p></div>
            <div><span class="label">Beneficio total</span><p>${pending('Por aprobar')}</p></div>
            <button type="button" class="btn btn--primary" data-add-bundle>${ICON.cart} Agregar el dúo</button>
          </div>
        </div>`;

    case 'ticket':
      return `
        <div class="benefit benefit--ticket">
          <div class="ticket">
            <div class="ticket__main">
              <span class="label">Ticket For You</span>
              <p class="ticket__value">${cop(a.ticketValue)}</p>
              <p>Por compras superiores a <strong>${cop(a.minPurchase)}</strong></p>
            </div>
            <div class="ticket__stub"><span>Para regalar<br>o regalarte</span></div>
          </div>
          <p class="benefit__help">Realiza tu compra hoy; el Ticket For You llega a tu correo después de confirmar el pedido. ${validity}.</p>
        </div>`;

    case 'annual-code':
      return `
        <div class="benefit benefit--annual">
          <div class="annual-card" role="group" aria-label="Tarjeta del gran aguinaldo anual">
            <img class="annual-card__x" src="${CONFIG.brand.xMarkUrl}" alt="" aria-hidden="true">
            <p class="annual-card__eyebrow">Gran aguinaldo · Novena Fajitex</p>
            <p class="annual-card__big">20<sup>%</sup><span>OFF</span></p>
            <p class="annual-card__year">Todo el 2027</p>
            <p class="annual-card__text">En todas tus compras en fajasfajitex.com, del 1 de enero al 31 de diciembre de 2027.</p>
            ${codeBlock(a, { annual: true })}
            <p class="annual-card__fine">Apertura disponible solo el 24 de diciembre de 2026 · Redención 2027 · Sujeto a confirmación de condiciones.</p>
          </div>
        </div>`;
    default:
      return '';
  }
}

/* ───────── Tarjetas de producto ───────── */
function sizeSelect(p, id) {
  const sizes = p.sizes || DEMO_SIZES;
  return `<div class="sizes" role="radiogroup" aria-label="Talla de ${esc(p.title)}">
    ${sizes.map((s) => `<label class="size"><input type="radio" name="${id}" value="${s}"><span>${s}</span></label>`).join('')}
  </div>`;
}

function productCard(p, a) {
  const pdp = `${CONFIG.shop.url}/products/${p.handle}`;
  const badge = a.giftType === 'early-access' ? 'Acceso anticipado' : p.isGift ? 'Obsequio' : p.badge || 'Aguinaldo';
  const price = p.price != null
    ? `<span class="price">${cop(p.price)}</span>${p.compareAtPrice ? `<s class="price-old">${cop(p.compareAtPrice)}</s>` : ''}`
    : `<span class="price price--pending">Precio desde Shopify</span>`;
  return `
    <article class="pcard" data-handle="${esc(p.handle)}">
      <div class="pcard__media">
        <span class="pcard__badge">${esc(badge)}</span>
        <a href="${pdp}" class="pcard__link" data-pdp tabindex="-1" aria-hidden="true">${photo(p.image, p.title, 'Foto de producto')}</a>
        <button type="button" class="pcard__quick" data-quick aria-label="Vista rápida de ${esc(p.title)}">${ICON.eye}<span>Vista rápida</span></button>
      </div>
      <div class="pcard__body">
        <p class="pcard__cat">${esc(p.category)} ${demoTag}</p>
        <h4 class="pcard__title"><a href="${pdp}" data-pdp>${esc(p.title)}</a></h4>
        <dl class="pcard__specs">
          <div><dt>Ref.</dt><dd>${p.reference ? esc(p.reference) : '—'}</dd></div>
          <div><dt>Línea</dt><dd>${p.line ? esc(p.line) : '—'}</dd></div>
          <div><dt>Compresión</dt><dd>${p.compression ? esc(p.compression) : '—'}</dd></div>
        </dl>
        <div class="pcard__price">${price}</div>
        <div class="pcard__colors" aria-label="Colores disponibles">
          ${p.colors ? p.colors.map((c) => `<span class="swatch" style="background:${c.hex}" title="${esc(c.name)}"></span>`).join('')
            : '<span class="muted">Colores desde Shopify</span>'}
        </div>
        ${sizeSelect(p, `size-${a.day}-${p.handle}`)}
        <div class="pcard__actions">
          <button type="button" class="btn btn--primary btn--block" data-add>${ICON.cart} Agregar</button>
        </div>
      </div>
    </article>`;
}

export function renderProducts(a) {
  let handles = [...a.eligibleProducts];
  if (a.giftProduct && !handles.includes(a.giftProduct)) handles.push(a.giftProduct);
  if (a.giftType === 'bundle') return ''; // el dúo ya muestra sus prendas
  if (!handles.length) {
    return `
      <section class="products rv rv-8" aria-labelledby="pr-title">
        <h3 id="pr-title" class="products__title">Aplica en toda la tienda</h3>
        <p class="products__sub">Tu aguinaldo aplica sobre todo el catálogo elegible de fajasfajitex.com.</p>
        <p class="data-note">${demoTag} En producción aquí se muestran los más vendidos desde Shopify.</p>
      </section>`;
  }
  const titles = {
    'early-access': 'Solo para ti, antes que nadie',
    'gift-with-purchase': 'Prendas del aguinaldo',
    bogo: 'Referencias Marilyn elegibles',
  };
  return `
    <section class="products rv rv-8" aria-labelledby="pr-title">
      <div class="rv rv-6 campaign-photo">${photo(a.campaignImage, a.culturalElement, 'Fotografía oficial de campaña')}</div>
      <h3 id="pr-title" class="products__title">${titles[a.giftType] || 'Productos elegibles'}</h3>
      <p class="data-note">${demoTag} Datos comerciales de demostración: referencias, precios, colores, tallas e imágenes se conectan al catálogo Shopify.</p>
      <div class="products__grid">${handles.map((h) => productCard(CATALOG[h], a)).join('')}</div>
    </section>`;
}

/* ───────── Interacciones ───────── */
export function prepareCartUrl(items, code) {
  // items: [{ variantId, qty }] → permalink de carrito Shopify
  const path = items.map((i) => `${i.variantId}:${i.qty}`).join(',');
  return `${CONFIG.shop.url}/cart/${path}${code ? `?discount=${encodeURIComponent(code)}` : ''}`;
}
export const discountLink = (code, redirect) =>
  `${CONFIG.shop.url}/discount/${encodeURIComponent(code)}?redirect=${encodeURIComponent(redirect)}`;

async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.append(ta); ta.select();
    const ok = document.execCommand('copy'); ta.remove(); return ok;
  }
}

function demoCartNotice(what) {
  toast(`Demo: ${what}. No se agregó nada al carrito real.`);
}

export function bindCommerce(root, a) {
  root.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    const ok = await copy(b.dataset.copy);
    b.classList.add('is-copied');
    b.querySelector('span').textContent = ok ? '¡Código copiado!' : 'Copia manualmente';
    b.innerHTML = `${ICON.check}<span>${ok ? '¡Código copiado!' : 'Copia manualmente'}</span>`;
    track('novena_coupon_copy', a, { code_type: a.giftType });
    if (a.giftType === 'annual-code') track('novena_annual_reward_claim', a, { action: 'copy' });
    setTimeout(() => { b.classList.remove('is-copied'); b.innerHTML = `${ICON.copy}<span>Copiar código</span>`; }, 2600);
  }));

  root.querySelectorAll('.pcard').forEach((card) => {
    const p = CATALOG[card.dataset.handle];
    card.querySelectorAll('[data-pdp]').forEach((l) => l.addEventListener('click', (e) => {
      track('novena_product_click', a, { product_handle: p.handle });
      if (CONFIG.env === 'demo') { e.preventDefault(); toast(`Demo: abriría /products/${p.handle}`); }
    }));
    card.querySelector('[data-quick]').addEventListener('click', () => quickView(p, a));
    card.querySelector('[data-add]').addEventListener('click', () => {
      const size = card.querySelector('input[type=radio]:checked');
      if (!size) { toast('Selecciona una talla'); card.querySelector('.sizes').classList.add('is-error'); return; }
      card.querySelector('.sizes').classList.remove('is-error');
      track('novena_add_to_cart', a, { product_handle: p.handle, size: size.value });
      bumpCart(1);
      demoCartNotice(`${p.title} talla ${size.value}`);
    });
  });

  const addBundle = root.querySelector('[data-add-bundle]');
  if (addBundle) addBundle.addEventListener('click', () => {
    const missing = a.eligibleProducts.filter((h) => !root.querySelector(`input[name="bundle-${h}"]:checked`));
    if (missing.length) { toast('Selecciona la talla de ambas prendas'); return; }
    track('novena_add_to_cart', a, { bundle: a.eligibleProducts.join('+') });
    bumpCart(2);
    demoCartNotice('dúo cinturilla + short levantacola');
  });
}

function bumpCart(n) {
  const el = document.querySelector('[data-cart-count]');
  if (!el) return;
  el.textContent = String(Number(el.textContent || 0) + n);
  el.hidden = false;
}

function quickView(p, a) {
  track('novena_product_click', a, { product_handle: p.handle, action: 'quick_view' });
  openModal({
    eyebrow: `${p.category} · Vista rápida`,
    title: p.title,
    body: `<div class="qv">
      <div class="qv__img">${photo(p.image, p.title, 'Foto de producto')}</div>
      <div class="qv__info">
        <p class="data-note">${demoTag} Los atributos oficiales (línea de moldeo, compresión, beneficios, iconos y guía de tallas) se cargan desde Shopify.</p>
        <dl class="pcard__specs">
          <div><dt>Ref.</dt><dd>${p.reference || '—'}</dd></div>
          <div><dt>Línea</dt><dd>${p.line || '—'}</dd></div>
          <div><dt>Compresión</dt><dd>${p.compression || '—'}</dd></div>
          <div><dt>Precio</dt><dd>${p.price != null ? cop(p.price) : 'Desde Shopify'}</dd></div>
        </dl>
      </div></div>`,
    cta: 'Ver producto completo',
    onCta: () => toast(`Demo: abriría /products/${p.handle}`),
  });
}

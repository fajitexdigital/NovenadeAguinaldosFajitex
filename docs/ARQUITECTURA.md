# Arquitectura — Novena de Aguinaldos Fajitex 2026

## 1. Capas

| Capa | Archivo | Responsabilidad |
|---|---|---|
| Contenido | `js/data/novena-data.js` | Fuente única de los 9 aguinaldos (todos los campos de la sección 16 del brief). |
| Presentación | `js/data/presentation.js` | Color, cinta, forma y escala de cada caja. Sin contenido comercial. |
| Catálogo | `js/data/catalog-demo.js` | Productos de demostración. Se reemplaza por la Storefront API. |
| Fecha | `js/core/date-service.js` | Hora de Colombia (UTC-5), contador, simulación de fecha (solo demo). |
| Acceso a datos | `js/core/novena-service.js` | Calcula estados y entrega **solo** el aguinaldo de hoy. Es el único punto que cambia al pasar a producción. |
| UI | `js/app.js`, `js/commerce.js`, `js/ui.js` | Calendario, apertura, revelación, beneficio, tarjetas de producto, modales. |
| Animación | `js/core/gift-box.js`, `js/core/fireworks.js` | Cajas SVG de satín y fuegos artificiales en Canvas 2D. |
| Analítica | `js/core/analytics.js` | Eventos `novena_*` en `window.dataLayer`. |
| Email | `js/email/email-template.js` | Plantilla modular; `scripts/build-emails.mjs` genera los 9 HTML. |
| Demo | `js/demo-panel.js` | Panel de pruebas. Solo se carga con `CONFIG.env = 'demo'`. |

## 2. Estados de un regalo

| Estado | Condición (fecha del servidor, America/Bogota) | Qué recibe el navegador |
|---|---|---|
| `locked` | fecha > hoy | `{ day, date, state }`: sin intención, beneficio ni productos |
| `available` | fecha = hoy y no abierto | contenido completo del día |
| `opened` | fecha = hoy y abierto | contenido completo del día (sin repetir la animación) |
| `finished` | fecha < hoy | `{ day, date, state }`: el beneficio ya no se puede redimir |

`localStorage` (`novena-opened-YYYY-MM-DD`) solo recuerda si ya se vio la animación. **No autoriza nada.**

## 3. Producción en Shopify (propuesta)

### 3.1 Metaobjeto `novena_aguinaldo`
Mismos campos que `novena-data.js`: `day`, `date`, `intention`, `traditional_reference`, `cultural_element`,
`headline`, `reflection` (rich text), `campaign_image` (file), `gift_type` (lista: discount-code,
gift-with-purchase, early-access, bogo, voucher, bundle, ticket, annual-code), `gift_description`,
`discount_percentage`, `discount_node` (referencia al descuento de Shopify, **no** el código en texto),
`gift_product` (product reference), `eligible_collection` (collection reference),
`eligible_products` (list.product_reference), `opening_start`, `opening_end`, `redemption_start`,
`redemption_end`, `conditions`, `customer_eligibility`, `cta_label`, `cta_destination`,
`email_subject`, `email_preheader`, `email_body`, `email_image`, `email_campaign_id`, `published`.

El metaobjeto **no** se expone al storefront (sin acceso Storefront) para que los códigos futuros no puedan leerse.

### 3.2 Endpoint `GET /apps/novena/today` (App Proxy)
1. Verifica la firma HMAC del App Proxy.
2. Toma la hora **del servidor** y la convierte a America/Bogota.
3. Si la fecha está dentro de 16–24 dic 2026, carga el aguinaldo de esa fecha.
4. Valida elegibilidad (`logged_in_customer_id`, segmento o etiqueta de suscriptora).
5. Responde con el calendario público (estados) + el contenido completo solo del día actual
   y `serverTime` (el cliente lo usa con `setServerTime()` para el contador).
6. Para el bono de recompra (día 5) genera un código único por clienta (`discountCodeBasicCreate`).

### 3.3 Mecanismos de descuento
| Día | Mecanismo Shopify |
|---|---|
| 16 | Código `AGUINALDO25`, 25 % sobre colección Shorts, inicio/fin 16 dic |
| 17 | Descuento automático Compra X lleva Y (cinturilla → Nipskin gratis) |
| 18 | Colección oculta + acceso por etiqueta de clienta (sin descuento) |
| 19 | Automático Compra X lleva Y: 2ª Marilyn al 50 % |
| 20 | Código único por clienta, vigencia 1 ene–28 feb 2027 (monto por aprobar) |
| 21 | Bundle (Shopify Bundles) o descuento automático por combinación (precio por aprobar) |
| 22 | Automático: obsequio con 2+ prendas (obsequio por definir) |
| 23 | Flujo post-compra: pedido > $260.000 → envío del Ticket For You |
| 24 | Código `AmoFajitex20`, vigencia 1 ene–31 dic 2027 (condiciones por confirmar) |

Todos los descuentos tienen fechas de inicio/fin en Shopify: aunque alguien conozca un código, Shopify lo rechaza fuera de su vigencia.

### 3.4 Carrito
- Aplicar código: `/discount/{CODE}?redirect=/collections/shorts` (ver `discountLink()` en `commerce.js`).
- Agregar dúo: `POST /cart/add.js` con `items: [{id, quantity}, …]` o permalink `/cart/{variant}:1,{variant}:1?discount=CODE` (`prepareCartUrl()`).
- En demo, `CONFIG.shop.allowRealCart = false`: no se agrega nada al carrito real.

## 4. Analítica
Eventos: `novena_landing_view`, `novena_gift_locked_click`, `novena_gift_open`, `novena_gift_revealed`,
`novena_coupon_copy`, `novena_product_click`, `novena_add_to_cart`, `novena_purchase` (desde el
checkout / Web Pixel), `novena_return_visit`, `novena_annual_reward_claim`.

Atributos: `novena_day`, `novena_date`, `intention`, `gift_type`, `benefit_id`, `campaign`,
`traffic_source`, `traffic_medium`, `utm_content`. Sin datos personales.

### UTM por correo
`?utm_source=email&utm_medium=email&utm_campaign=novena_aguinaldos_2026&utm_content=dXX_cta&utm_id={emailCampaignId}#dia-DD`
(se generan con `utmUrl()` en `email-template.js` y se listan en `emails/index.html`).

## 5. Rendimiento y accesibilidad
- Sin dependencias ni frameworks; cajas en SVG inline (sin imágenes pesadas). Fuegos artificiales en
  Canvas 2D, se autodestruyen, `pointer-events: none`, sin cambios bruscos de luminancia.
- `prefers-reduced-motion`: sin fuegos ni animaciones; el contenido aparece directamente.
- Fotografías: usar `image_url` de Shopify con `format: 'webp'`, `width` responsive y `loading="lazy"`.
- Botones nativos, `aria-label` por estado, `<dialog>` nativo (foco atrapado y cierre con Escape),
  objetivos táctiles ≥ 44 px, contraste AA con los colores oficiales.

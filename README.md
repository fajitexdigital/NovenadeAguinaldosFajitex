# La Novena de Aguinaldos Fajitex 2026 — Prototipo funcional

*9 días, 9 intenciones, 9 aguinaldos. Navidad, qué bien te queda celebrar.*

Prototipo independiente (HTML + CSS + JavaScript, sin dependencias) de la landing, el calendario
interactivo, la apertura animada, los fuegos artificiales, los nueve aguinaldos, la plantilla de
email y el panel de demostración.

## Cómo verlo

Los módulos ES necesitan un servidor HTTP local (no funcionan con `file://`):

```bash
python3 -m http.server 8080
```

Abrir `http://localhost:8080/`. El **Panel de demo** está abajo a la izquierda.
Enlace directo a una fecha: `http://localhost:8080/?fecha=2026-12-24&hora=10:00`.

- Emails: `http://localhost:8080/emails/` (galería con asunto, preheader y UTM de cada día).
- Regenerar los emails después de editar el contenido:

```bash
node scripts/build-emails.mjs
```

## Estructura

```
index.html                  Landing
css/novena.css              Estilos (tokens de marca al inicio)
js/config.js                Entorno (demo/producción) y espacios para los activos oficiales
js/data/novena-data.js      FUENTE ÚNICA de los 9 aguinaldos
js/data/presentation.js     Presentación de las cajas (separada del contenido)
js/data/catalog-demo.js     Catálogo de DEMOSTRACIÓN
js/core/…                   Fechas, servicio de aguinaldos, analítica, cajas SVG, fuegos, iconos
js/app.js · commerce.js     UI del calendario, revelación, beneficios y tarjetas de producto
js/demo-panel.js            Panel de pruebas (solo en demo)
js/email/email-template.js  Plantilla modular de email
emails/                     9 correos HTML generados + galería
shopify/sections/…          Sección Liquid de partida para un tema de pruebas
docs/ARQUITECTURA.md        Seguridad, Shopify, descuentos, analítica, UTM
```

## Pendientes antes de producción

Durante la construcción no hubo acceso a fajasfajitex.com, a carinosanto.co, al catálogo Shopify
ni a los archivos adjuntos de la campaña. Por eso:

1. **Logo oficial**: hoy hay un logotipo de texto provisional (`CONFIG.brand.logoUrl`).
2. **X escultórica oficial**: `assets/brand/x-placeholder.svg` es un **marcador de posición**.
   Debe reemplazarse por el archivo oficial, conservando su geometría.
3. **Tipografías**: Bodoni Moda y Jost son provisionales (variables `--font-display` y `--font-sans`).
4. **Fotografías**: todos los espacios "Fotografía oficial" esperan las imágenes de campaña y de producto.
5. **Catálogo**: referencias, precios, compresión, colores, tallas e inventario se toman de Shopify.
   No se inventó ningún dato; en pantalla se marcan con la etiqueta **Demo**.
6. **Condiciones por aprobar**: monto del bono 2027 (día 5), precio del dúo (día 6), obsequio del día 7,
   vigencia del Ticket For You (día 8), condiciones del 20 % anual (día 9), duración del acceso anticipado (día 3).
7. **Pie legal de los emails** y sintaxis de variables (`{{unsubscribe_url}}`) de la plataforma de envío.

## Restricciones respetadas

No se publicó nada en el ecommerce, no se modificó ningún tema, no se enviaron correos, no se
activaron descuentos, no se crearon pedidos y no se agrega nada al carrito real.

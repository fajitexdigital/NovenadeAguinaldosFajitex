> **Nota:** la novena se publica en Shopify (ver `docs/shopify-publicar.md`). Este proyecto de Vercel sirve solo el tablero de métricas (`/panel`, `/api/evento`, `/api/metricas`); la dirección principal redirige a la novena en la tienda.

# La Novena de Aguinaldos Fajitex · versión definitiva (Vercel)

- `public/`: la página (HTML + imágenes). **No contiene códigos ni promociones.**
- `api/aguinaldo.js`: entrega el contenido de cada día **solo en su fecha** (hora de Colombia, UTC−5).
  Respuestas en caché del CDN hasta 5 minutos para aguantar mucho tráfico.
- `lib/contenido.js`: códigos, beneficios, productos y textos de cada día. Solo servidor.

## Generar la página
La página se genera desde la muestra aprobada:

    python3 herramientas/produccion.py

El script falla si algún código o promoción queda en el HTML público.

## Probar en local
    NOVENA_CLAVE_VISTA=una-clave node novena/servidor-local.js
    # http://localhost:3000                     → como la verá una clienta hoy
    # http://localhost:3000/?vista=una-clave    → vista previa del equipo con barra de fechas

## Vercel
- Directorio raíz del proyecto: `novena`. Sin comando de build; salida: `public`.
- Variable de entorno `NOVENA_CLAVE_VISTA` (tipo *sensitive*): clave de la vista previa del equipo.

## Imagen al compartir por WhatsApp

Las redes necesitan la dirección completa de la imagen. Cuando tengas el dominio final, genera de nuevo con:

    NOVENA_DOMINIO=https://tu-dominio python3 herramientas/produccion.py

## Panel de métricas (/panel)

Mide visitas, aguinaldos abiertos, códigos copiados, clics a la tienda y a WhatsApp, canales de llegada y dispositivo.
No guarda datos personales (ni IP, ni nombre, ni correo): solo conteos y un id aleatorio del navegador para contar personas únicas.

1. En Vercel, dentro del proyecto: **Storage → Create Database → Upstash for Redis**, y conéctala al proyecto.
   Eso crea solas las variables `KV_REST_API_URL` y `KV_REST_API_TOKEN`.
2. En **Settings → Environment Variables** agrega `NOVENA_CLAVE_PANEL` (clave para entrar al panel).
   Si no la creas, el panel usa la misma clave de `NOVENA_CLAVE_VISTA`.
3. Vuelve a publicar (Redeploy). El panel queda en `https://tu-dominio/panel`.

Para saber de dónde llega la gente, comparte en cada canal un enlace con `utm_source`
(el panel tiene un generador de enlaces). Las compras reales con cada código se ven en Shopify → Informes → Ventas por código de descuento.

Prueba local: `NOVENA_MEMORIA=1 NOVENA_CLAVE_VISTA=prueba node servidor-local.js` y abre http://localhost:3000/panel

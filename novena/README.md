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

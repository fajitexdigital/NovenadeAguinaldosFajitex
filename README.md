# Novena de Aguinaldos Fajitex 2026

Calendario de adviento digital de 9 días (16 al 24 de diciembre de 2026) para las clientas B2C de Fajas Fajitex.
Es un sitio estático hecho con HTML, CSS y JavaScript vanilla, sin frameworks ni proceso de compilación.

```
index.html            Página
css/styles.css        Estilos (paleta y tipografías al inicio del archivo)
js/app.js             Lógica del calendario
data/novena.json      TODO el contenido editable (textos, códigos, fotos, enlaces, términos)
assets/novena/        Fotos de ambiente por día: dia-16.jpg … dia-24.jpg
assets/hero/          Foto del hero
assets/brand/         Logo local (respaldo si el logo del CDN no carga)
```

## Cómo editar el contenido

Todo se edita en `data/novena.json`, sin tocar código.

- `campaign`: logo, enlaces de redes, política de datos, envío gratis, medios de pago y términos y condiciones.
- `days`: un objeto por día con estos campos:

| Campo | Qué es |
|---|---|
| `word`, `phrase`, `text` | Palabra del día, frase y párrafo |
| `giftLabel` | "Tu aguinaldo" (el día 24 dice "Tu gran aguinaldo") |
| `gift` | Descripción del aguinaldo |
| `code` | Código de descuento. Si es un marcador `[…]`, no se muestra el botón de copiar |
| `ctaLabel`, `ctaUrl` | Texto y destino del botón. Los UTM se agregan solos |
| `photos` | Una o dos fotos de producto (`src`, `alt`). Con dos fotos se muestran juntas |
| `productName` | Nombre que aparece bajo la foto |
| `ambient`, `ambientImage` | Tema de la noche y ruta de su foto de ambiente |
| `validAllYear`, `validityText` | Solo el día 24: el premio sigue vigente en 2027 |
| `utmContent` | Valor de `utm_content` (por ejemplo `dia_16_amor`) |

**Marcadores:** cualquier texto con la forma `[ALGO_POR_DEFINIR]` se muestra en pantalla con fondo amarillo para que se note que falta confirmarlo. Para quitar el marcador, reemplázalo por el valor real.

**Fotos de ambiente:** guarda la foto como `assets/novena/dia-XX.jpg`, de unos 900 px de ancho y menos de 200 KB. Si la foto no existe, el modal muestra una textura satinada color vino y el diseño no se rompe.

## Modo prueba (QA y aprobación)

Agrega `?preview=AAAA-MM-DD` a la URL para simular esa fecha a las 10:00, hora de Colombia:

```
https://TU-DOMINIO/?preview=2026-12-10   antes de la novena (cuenta regresiva)
https://TU-DOMINIO/?preview=2026-12-16   primer día
https://TU-DOMINIO/?preview=2026-12-20   mitad de la novena
https://TU-DOMINIO/?preview=2026-12-24   día 24 (lluvia dorada)
https://TU-DOMINIO/?preview=2026-12-26   después de la novena
```

El progreso "Abriste X de 9" se guarda en el navegador (`localStorage`, clave `novena-fajitex-2026`). Para empezar de cero, borra esa clave o abre una ventana de incógnito.

## Cómo funciona la fecha

- El día de hoy se calcula con `Intl.DateTimeFormat` en la zona `America/Bogota`. Las cajas se abren a las 00:00, hora de Colombia, sin importar la zona horaria del teléfono.
- La hora base es el reloj del dispositivo. Por eso el código del día queda visible para quien cambie la fecha de su teléfono o use `?preview=`. La protección real es la **vigencia configurada en Shopify** para cada código. Configura en Shopify la fecha de inicio y fin de cada descuento.
- Solo cuentan para el progreso las cajas abiertas el mismo día. Las cajas de días pasados se pueden releer, pero su premio aparece como "Este aguinaldo ya pasó" con el código tachado. El día 24 es la excepción: su premio sigue vigente en 2027.
- Si la clienta abrió las 9 cajas, el día 24 ve el mensaje "Completaste tu novena Fajitex".

## Medición

- **UTM:** `utm_source` y `utm_medium` se heredan de la URL de entrada (por ejemplo, el enlace del email o de WhatsApp). Si no vienen, se usan `landing_novena` y `referral`. Siempre se agregan `utm_campaign=novena_aguinaldos_2026` y `utm_content=dia_XX_palabra`.
  - Enlace sugerido para email: `?utm_source=email&utm_medium=email`
  - Enlace sugerido para WhatsApp: `?utm_source=whatsapp&utm_medium=social`
- **Eventos en `window.dataLayer`:**
  - `novena_open_day {day, word}`
  - `novena_copy_code {day, code}`
  - `novena_cta_click {day, url}`
  - `novena_locked_click {day}`
- **GTM:** el snippet está comentado en `index.html`. Para activarlo, reemplaza `[GTM_ID_POR_DEFINIR]` por el ID del contenedor y quita el comentario.

## Publicar

Para probar en tu computador, ejecuta un servidor local (el JSON no carga si abres el archivo directamente con `file://`):

```bash
python3 -m http.server 8080
```

Luego abre `http://localhost:8080/?preview=2026-12-16`.

**GitHub Pages:** en el repositorio, entra a Settings → Pages, elige "Deploy from a branch", la rama y la carpeta `/ (root)`, y guarda.

**Vercel:** importa el repositorio y usa el preset "Other". No necesita comando de compilación y el directorio de salida es la raíz `/`.

## Marcadores pendientes por definir

| Marcador | Dónde |
|---|---|
| `[CÓDIGO_DIA_17_POR_DEFINIR]` | `data/novena.json` día 17, `code` |
| `[URL_NIPSKIN_POR_DEFINIR]` | Día 17, foto secundaria del Nipskin |
| `[CÓDIGO_O_LINK_ACCESO_DIA_18_POR_DEFINIR]` | Día 18, `code` |
| `[CÓDIGO_DIA_19_POR_DEFINIR]` | Día 19, `code` |
| `[CÓDIGO_DIA_20_POR_DEFINIR]` | Día 20, `code` |
| `[CÓDIGO_DIA_21_POR_DEFINIR]` | Día 21, `code` |
| `[URL_DUO_POR_DEFINIR]` | Día 21, `ctaUrlPending`. Mientras tanto, el botón lleva a la colección de cinturillas. Cuando exista la URL, ponla en `ctaUrl` y borra `ctaUrlPending` |
| `[CÓDIGO_DIA_22_POR_DEFINIR]` | Día 22, `code` |
| `[CÓDIGO_DIA_23_POR_DEFINIR]` | Día 23, `code` |
| `[POR_DEFINIR]` | Términos y condiciones: condiciones del aguinaldo del 24 durante 2027 |
| `[URL_POR_DEFINIR]` | `campaign.privacyPolicyUrl`, política de tratamiento de datos |
| `[URL_INSTAGRAM_POR_DEFINIR]`, `[URL_FACEBOOK_POR_DEFINIR]`, `[URL_TIKTOK_POR_DEFINIR]` | `campaign.social` (footer) |
| `[GTM_ID_POR_DEFINIR]` | `index.html`, snippet de GTM comentado |

**Fotos de ambiente pendientes:** faltan `dia-16.jpg` (pesebre), `dia-18.jpg` (natilla y buñuelos), `dia-20.jpg` (carta de deseos), `dia-21.jpg` (panderetas y maracas) y `dia-22.jpg` (familia reunida). Mientras no existan, esos días muestran la textura satinada.

Las fotos incluidas salen del material de campaña entregado:

| Archivo | Contenido |
|---|---|
| `dia-17` | Estrellas doradas |
| `dia-19` | Velitas Fajitex |
| `dia-23` | Regalos bajo el árbol |
| `dia-24` | Velitas, estrella y árbol |
| `hero` | X escultórica con velitas |

Conviene que gerencia valide estas asignaciones.

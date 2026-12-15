# Publicar la Novena en Shopify (+ tablero de métricas en Vercel)

La novena y sus códigos quedan dentro de la tienda. Vercel se usa **solo para el tablero de métricas**: si Vercel fallara, la novena sigue funcionando igual (solo se dejarían de contar los clics).

- **La novena:** `https://www.fajasfajitex.com/pages/aguinaldos-navideno-2026`
- **La vista previa del equipo (solo hasta el 15 de diciembre):** `https://www.fajasfajitex.com/pages/novena-vista-TU_CLAVE`

Son dos plantillas:

| Plantilla | Qué hace |
|---|---|
| `page.novena.liquid` | La página que ven las clientas. **No tiene ningún código ni promoción.** |
| `page.novena-datos.liquid` | El contenido de los 9 días. Shopify entrega cada día **solo en su fecha**, a medianoche de Colombia. Los códigos viven aquí, dentro del tema, que nadie de afuera puede leer. |

GitHub guarda el proyecto y su historial. Desde ahí se generan estos archivos con `python3 herramientas/produccion.py && python3 herramientas/shopify.py`.

---

## Lista de lanzamiento, en orden (todo antes del 16 de diciembre, 12:00 a. m.)

| # | Qué | Quién | Detalle |
|---|---|---|---|
| 1 | Poner el repositorio de GitHub en **privado** | Equipo | GitHub → Settings → General → Danger Zone → Change visibility → Private. Hoy cualquiera puede ver los códigos ahí. |
| 2 | Crear los **9 descuentos** en Shopify | Equipo | Según `parametrizacion-descuentos-shopify.md`: nombre exacto, fechas y condiciones. El del 24 también para tiendas físicas. |
| 3 | Reconectar Vercel en Claude con la cuenta de **fajitexdigital** | Equipo | Claude → Configuración → Conectores → Vercel → Desconectar; cerrar sesión en vercel.com; entrar con la cuenta de fajitexdigital; volver a Conectar y marcar el equipo fajitexdigital. |
| 4 | Crear el **tablero en Vercel** (paso 0) | Claude, una vez reconectado | La conexión de la base Upstash la aprueba el equipo en Vercel. Claude pone la dirección de Vercel en la plantilla y reenvía el paquete. |
| 5 | **Zona horaria**, **archivos**, **plantillas** y **páginas** en Shopify (pasos 1 a 4) | Equipo | Con el paquete final que reenvía Claude. |
| 6 | **Revisar los 9 días** en la vista previa (paso 5) | Equipo | Solo funciona hasta el 15 de diciembre. |
| 7 | Revisar en el celular y **programar los envíos** con los enlaces por canal (paso 6) | Equipo | Un enlace distinto por canal. |

## Cómo se abre cada día (calendario)

- Antes del 16 de diciembre: todas las puertas cerradas.
- Del 16 al 24, a las 12:00 a. m. de Colombia, se abre **solo** la puerta de ese día, con su código y su WhatsApp. Las puertas de días pasados quedan como «Finalizada» y las de días futuros como «Muy pronto».
- Desde el 25: todas finalizadas; ningún código disponible.
- La fecha la decide Shopify, no el teléfono de la clienta: cambiar la fecha del celular no abre días futuros.
- La vista previa del equipo deja revisar los 9 días **solo hasta el 15 de diciembre**. Desde el 16 se apaga sola: nadie, ni con la clave, puede ver días futuros.

## 0. Vercel: el tablero de métricas (una sola vez)

1. En vercel.com/fajitexdigital: **Add New → Project** → importa `fajitexdigital/novenadeaguinaldosfajitex`, rama `claude/gracious-turing-eb7vxm`.
   - **Root Directory:** `novena`
   - **Framework Preset:** Other
   - **Build Command:** vacío (Override, sin texto)
   - **Output Directory:** `public`
2. **Settings → Environment Variables:** `NOVENA_CLAVE_PANEL` = la clave para entrar al tablero (tipo Sensitive).
3. **Storage → Create Database → Upstash for Redis** → conéctala al proyecto (crea sola sus variables).
4. **Redeploy.** Copia la dirección, por ejemplo `https://novenadeaguinaldosfajitex.vercel.app`.
   - El tablero queda en `…vercel.app/panel` (pide la clave). La dirección principal redirige a la novena en la tienda.

## 1. Revisar la zona horaria de la tienda

**Configuración → General → Zona horaria:** debe ser **(GMT-05:00) Bogotá**. Shopify usa esa hora para decidir qué día abrir.

## 2. Subir las imágenes

1. **Contenido → Archivos → Subir archivos.**
2. Selecciona **todos** los archivos de la carpeta `archivos-para-subir` (todos empiezan por `novena-`).
3. Comprueba que los nombres no cambiaron. Abre en el navegador:
   `https://www.fajasfajitex.com/cdn/shop/files/novena-logo-fajitex-crema.webp`
   Si se ve el logo, quedaron bien.

## 3. Crear las dos plantillas

Las plantillas van en el **tema publicado** (el que ven las clientas). Agregarlas no cambia ninguna otra página de la tienda. Si primero las prueban en una copia del tema, **después hay que repetir este paso en el tema publicado**: las páginas solo usan las plantillas del tema activo.

1. **Tienda online → Temas → … → Editar código.**
2. **Templates → Añadir una nueva plantilla:** tipo **page**, formato **liquid**, nombre **novena**. Borra lo que trae, pega todo `templates/page.novena.liquid` y **Guardar**.
   - En la línea `novena_metricas`, cambia `https://CAMBIAR-POR-TU-PROYECTO.vercel.app` por la dirección de Vercel del paso 0 (sin `/` al final). Mientras diga CAMBIAR, la novena funciona pero no envía clics al tablero.
   - Opcional: si usan Google Analytics 4, escribe su ID en la línea `ga4_id` (por ejemplo `G-ABC123XYZ`).
3. Otra plantilla: tipo **page**, formato **liquid**, nombre **novena-datos**. Pega todo `templates/page.novena-datos.liquid`.
   - En la línea `clave_vista`, cambia `CAMBIAR-CLAVE` por una clave del equipo: mínimo 8 caracteres, solo letras minúsculas, números y guiones. Ejemplo: `equipo-fajitex-2026`.
   - **Guardar**.

## 4. Crear las dos páginas

1. **Tienda online → Páginas → Añadir página:**
   - Título: `La Novena de Aguinaldos`
   - Plantilla: `novena`
   - En SEO, el identificador de URL: `novena`
2. Otra página, para el equipo:
   - Título: `Novena vista previa`
   - Plantilla: `novena` (la misma)
   - Identificador: `novena-vista-` + la clave del paso 3. Ejemplo: `novena-vista-equipo-fajitex-2026`
   - **No** la agregues a ningún menú. La página le pide a Google que no la muestre.

## 5. Probar antes de enviar

- **Vista previa (hasta el 15 de diciembre):** abre `/pages/novena-vista-TU_CLAVE`. Aparece la barra de fechas y puedes revisar los 9 días. Para ir directo a un día: `?fecha=2026-12-20`. Desde el 16 esa página se ve igual que la pública.
- **Página pública:** abre `/pages/novena`. Antes del 16 todas las puertas están cerradas.
- **En el celular:** abre la novena, toca "Entrar a la novena" y, desde el 16, abre el aguinaldo del día.

## 6. Enlaces para cada canal

Usa un enlace distinto en cada envío. Así Shopify y Google Analytics saben de dónde llegó la gente:

| Canal | Enlace |
|---|---|
| WhatsApp | `https://www.fajasfajitex.com/pages/aguinaldos-navideno-2026?utm_source=whatsapp&utm_medium=mensaje&utm_campaign=novena_fajitex_2026` |
| Correo | `https://www.fajasfajitex.com/pages/aguinaldos-navideno-2026?utm_source=correo&utm_medium=email&utm_campaign=novena_fajitex_2026` |
| SMS | `https://www.fajasfajitex.com/pages/aguinaldos-navideno-2026?utm_source=sms&utm_medium=sms&utm_campaign=novena_fajitex_2026` |
| Calendario | `https://www.fajasfajitex.com/pages/aguinaldos-navideno-2026?utm_source=calendario&utm_medium=invitacion&utm_campaign=novena_fajitex_2026` |
| Instagram | `https://www.fajasfajitex.com/pages/aguinaldos-navideno-2026?utm_source=instagram&utm_medium=social&utm_campaign=novena_fajitex_2026` |
| Facebook | `https://www.fajasfajitex.com/pages/aguinaldos-navideno-2026?utm_source=facebook&utm_medium=social&utm_campaign=novena_fajitex_2026` |
| TikTok | `https://www.fajasfajitex.com/pages/aguinaldos-navideno-2026?utm_source=tiktok&utm_medium=social&utm_campaign=novena_fajitex_2026` |

## Métricas: dónde ver cada cosa

| Qué | Dónde |
|---|---|
| Visitas a la novena y canal de llegada | Shopify → Análisis → Informes → Sesiones por página de destino / por UTM |
| Compras reales con cada código | Shopify → Análisis → Informes → Ventas por código de descuento |
| Aperturas por día, códigos copiados, clics a la tienda y a WhatsApp, canales, personas únicas, intención de redimir | **Tablero** (`…vercel.app/panel`), al minuto |
| Lo mismo, en Google (opcional) | Google Analytics 4 (si escribieron `ga4_id`) → Informes → Eventos |

**Eventos que envía la novena a GA4:** `novena_visita`, `novena_entrar`, `novena_abrir`, `novena_copiar`, `novena_tienda`, `novena_whatsapp`, `novena_instrucciones`, `novena_tallas`, `novena_tarjeta`, `novena_bloqueada`, `novena_finalizada`, `novena_sonido_off`, `novena_animaciones_off`. Cada uno lleva `dia`, `canal` y `dispositivo`.

Para ver los eventos por día y por canal: en GA4, **Administrar → Definiciones personalizadas → Crear dimensión personalizada** (alcance Evento) para `dia`, `canal` y `dispositivo`. Hazlo antes del 16: GA4 no aplica las dimensiones a datos anteriores.

**Intención de redimir** = `novena_copiar` + `novena_tienda` + `novena_whatsapp` + `novena_tarjeta`.

Los mismos eventos también quedan disponibles en **Configuración → Eventos de clientes** de Shopify, por si prefieren conectarlos a un píxel (por ejemplo, Meta).

Si la tienda pide consentimiento de cookies, GA4 cargado así no lo consulta. En ese caso es mejor enviar los eventos con un píxel personalizado de Shopify; avísennos y lo preparamos.

## Si algo no funciona

- **Las puertas dicen "Todavía no es el momento" el día correcto:** revisa la zona horaria del paso 1. Justo después de medianoche, el cambio puede tardar hasta 5 minutos.
- **No se ven las imágenes:** revisa que los archivos se subieron con su nombre exacto (paso 2).
- **La vista previa no muestra la barra de fechas:** desde el 16 de diciembre es normal (se apaga sola). Antes de esa fecha, el identificador de la página debe ser exactamente `novena-vista-` + la clave escrita en `page.novena-datos.liquid`, y la clave debe tener al menos 8 caracteres.
- **Nada abre:** la plantilla de datos debe llamarse exactamente `novena-datos` (archivo `page.novena-datos.liquid`).

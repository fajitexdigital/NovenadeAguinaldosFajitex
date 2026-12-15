# Publicar la Novena y el panel en Shopify

Las dos páginas quedan dentro de la tienda:

- **La novena:** `https://www.fajasfajitex.com/pages/novena`
- **El panel de métricas:** `https://www.fajasfajitex.com/pages/novena-panel` (solo con clave)

Los códigos de cada día y las métricas siguen saliendo del servidor en Vercel. Por eso ningún código se puede ver antes de su fecha y el panel tiene dónde guardar los datos. **Primero se publica Vercel y después Shopify.**

---

## 1. Vercel (el servidor), una sola vez

1. En vercel.com/fajitexdigital: **Add New → Project** → importa `fajitexdigital/novenadeaguinaldosfajitex`.
   - **Root Directory:** `novena`
   - **Framework Preset:** Other
   - **Build Command:** vacío
   - **Output Directory:** `public`
2. **Settings → Environment Variables:**
   - `NOVENA_CLAVE_VISTA`: clave del equipo para ver cualquier día antes de tiempo.
   - `NOVENA_CLAVE_PANEL`: clave para entrar al panel. Si no la creas, sirve la misma de vista.
   - `NOVENA_ORIGENES`: solo si la tienda usa otro dominio. Por defecto ya acepta `https://www.fajasfajitex.com` y `https://fajasfajitex.com`.
3. **Storage → Create Database → Upstash for Redis** → conéctala al proyecto. Es la base donde se guardan las métricas.
4. **Redeploy.** Copia la dirección del proyecto, por ejemplo `https://novenadeaguinaldosfajitex.vercel.app`.

## 2. Shopify: subir las imágenes

1. **Contenido → Archivos → Subir archivos.**
2. Selecciona **todos** los archivos de la carpeta `archivos-para-subir` (todos empiezan por `novena-`).
3. Comprueba que los nombres no cambiaron. Abre en el navegador:
   `https://www.fajasfajitex.com/cdn/shop/files/novena-logo-fajitex-crema.webp`
   Si se ve el logo, quedaron bien.

## 3. Shopify: las dos plantillas

Recomendado: hazlo primero en una **copia del tema** (Tienda online → Temas → … → Duplicar) para probar. Agregar estas plantillas no cambia ninguna otra página de la tienda.

1. **Tienda online → Temas → … → Editar código.**
2. En **Templates → Añadir una nueva plantilla**:
   - tipo **page**, formato **liquid**, nombre **novena**;
   - borra lo que trae y pega todo el contenido de `templates/page.novena.liquid`;
   - en la línea `novena_api`, cambia `https://CAMBIAR-POR-TU-PROYECTO.vercel.app` por la dirección de Vercel del paso 1;
   - **Guardar**.
3. Repite con el nombre **novena-panel** y el archivo `templates/page.novena-panel.liquid`. Cambia también la línea `novena_api`.

## 4. Shopify: las dos páginas

1. **Tienda online → Páginas → Añadir página:**
   - Título: `La Novena de Aguinaldos`
   - Plantilla: `novena`
   - En SEO, el identificador de URL: `novena`
2. Otra página:
   - Título: `Panel Novena`
   - Plantilla: `novena-panel`
   - Identificador: `novena-panel`
   - **No** la agregues a ningún menú. La página ya le pide a Google que no la muestre.

## 5. Probar antes de enviar

- **Cualquier día:** `https://www.fajasfajitex.com/pages/novena?vista=TU_CLAVE_DE_VISTA` muestra la barra de fechas del equipo.
- **El panel:** `https://www.fajasfajitex.com/pages/novena-panel` → escribe la clave del panel. Las visitas de prueba también se cuentan.
- **En el celular:** abre la novena, toca "Entrar a la novena" y abre el aguinaldo del día.

## 6. Enlaces para cada canal

En el panel, la sección **Enlaces por canal** arma la dirección de la novena marcada para WhatsApp, correo, SMS, calendario o redes. Usa un enlace distinto por canal. Así el panel y Shopify (Análisis → Informes → Sesiones por UTM) saben de dónde llegó la gente.

## Métricas: dónde ver cada cosa

| Qué | Dónde |
|---|---|
| Aperturas por día, códigos copiados, clics a la tienda y a WhatsApp, canales | Panel (`/pages/novena-panel`) |
| Visitas a la página y canal de llegada | Shopify → Análisis → Informes → Sesiones por página de destino / por UTM |
| Compras reales con cada código | Shopify → Análisis → Informes → Ventas por código de descuento |

## Si algo no funciona

- **Las puertas no abren o dicen "Todavía no es el momento" el día correcto:** revisa la línea `novena_api` de la plantilla (sin `/` al final) y que el proyecto de Vercel esté publicado.
- **No se ven las imágenes:** revisa que los archivos se subieron con su nombre exacto (paso 2).
- **El panel dice "clave incorrecta":** es la variable `NOVENA_CLAVE_PANEL` (o `NOVENA_CLAVE_VISTA`) de Vercel. Después de cambiarla hay que hacer Redeploy.

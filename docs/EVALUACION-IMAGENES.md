# Evaluación de imágenes — Novena de Aguinaldos Fajitex 2026

**Respuesta corta: sí, conviene subir las imágenes al repositorio.**
Desde el entorno de desarrollo no hay acceso a fajasfajitex.com (bloqueado por red) ni a Shopify, así que no se pueden descargar ni verificar fotos, precios ni referencias. Si las imágenes están en el repo, la app funciona sin depender de enlaces externos y se puede revisar cada pieza antes de publicar.

## 1. Lo que ya está resuelto con las fotos entregadas

| Uso | Archivo generado | Origen |
|---|---|---|
| Logo crema para fondos oscuros | `assets/marca/logo-fajitex-crema.png` | Logo entregado (recoloreado a #F8F1E7) |
| Puerta 17 · Estrella de Belén | `assets/puertas/17-estrella.webp` | Recorte de la foto con estrellas |
| Puerta 19 · Velitas | `assets/puertas/19-velitas.webp` | Recorte de las velas Fajitex |
| Puerta 23 · Regalos con cinta satinada | `assets/puertas/23-regalos.webp` | Recorte de la caja con moño |
| X satinada (encabezado, provisional) | `assets/campana/x-satin-velitas.webp` | Foto X + velas |
| Fotos de campaña | `assets/campana/*.webp` | Velitas, estrellas, regalos, nochebuena, X roja |

## 2. Lo que falta (pendiente — prioridad alta)

| # | Recurso | Nombre sugerido | Especificación |
|---|---|---|---|
| 1 | Logo oficial en PNG transparente o SVG (versión crema/blanca y roja) | `assets/marca/logo-fajitex.svg` | Vector preferido |
| 2 | **X escultórica 3D recortada** (fondo transparente) | `assets/marca/x-escultorica.png` | PNG con alfa, ≥1200 px |
| 3 | Puerta 16 · Pesebre | `assets/puertas/16-pesebre.webp` | ver formato abajo |
| 4 | Puerta 18 · Natilla y buñuelos | `assets/puertas/18-natilla-bunuelos.webp` | |
| 5 | Puerta 20 · Carta de deseos | `assets/puertas/20-carta.webp` | |
| 6 | Puerta 21 · Panderetas / maracas | `assets/puertas/21-panderetas.webp` | |
| 7 | Puerta 22 · Libro de la novena | `assets/puertas/22-libro-novena.webp` | |
| 8 | Puerta 24 · Nacimiento + regalos Fajitex | `assets/puertas/24-nacimiento.webp` | horizontal (es la puerta ancha) |
| 9 | Fotos oficiales de producto por día (sin editar) | `assets/productos/<referencia>.webp` | Fondo original de la tienda |
| 10 | Foto del Nipskin (regalo del día 17) | `assets/productos/nipskin.webp` | |
| 11 | Diseño oficial del Ticket For You (día 23) | `assets/campana/ticket-for-you.webp` | |
| 12 | Datos de producto: nombre, referencia, precio, URL, línea, compresión | `docs/productos.csv` | Una fila por producto |

## 3. Otros recursos (no son imágenes)

- **Música:** MP3 con licencia de uso para los 9 villancicos (`assets/audio/16-tutaina.mp3`, …). Sin licencia, se usará un sonido original generado con Web Audio.
- **Tipografía oficial del ecommerce:** nombre y archivos (`.woff2`) si tiene licencia web. Mientras tanto: Cormorant Garamond + Montserrat.

## 4. Formato recomendado

- **WebP**, calidad 80–85, peso < 150 KB por imagen.
- Puertas: 900 px en el lado largo; la del 24 en horizontal (aprox. 1600×600).
- Estilo: fotografía editorial, luz cálida, fondos rojo/morado/crema, sin exceso de dorado ni ilustraciones infantiles.
- No subir imágenes de otras marcas ni bancos con licencia dudosa.
- Las fotos de producto no se retocan: se usan tal como están en la tienda.

Si prefieres no subir las fotos de producto, basta con confirmar las URL del CDN de la tienda (`fajasfajitex.com/cdn/shop/files/...`); se cargarán en el navegador del cliente aunque aquí no se puedan verificar.

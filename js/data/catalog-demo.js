/**
 * CATÁLOGO DE DEMOSTRACIÓN
 * ------------------------
 * ⚠ DATOS DE DEMOSTRACIÓN. No hubo acceso autorizado al catálogo Shopify
 * de Fajitex durante la construcción del prototipo, por lo que:
 *  - Los nombres corresponden solo a las líneas mencionadas en el brief.
 *  - Referencias, precios, colores, tallas, compresión e imágenes
 *    quedan en `null` y se muestran como "Desde Shopify".
 *  - No se inventan referencias, fotografías, precios ni inventario.
 *
 * En producción este módulo se reemplaza por una consulta a la Storefront
 * API (ver js/core/catalog-service.js) usando el `handle` real.
 */
export const DEMO = true;

const blank = {
  reference: null,
  line: null, // Línea de moldeo
  compression: null, // Nivel de compresión
  price: null,
  compareAtPrice: null,
  colors: null, // [{ name, hex }]
  sizes: null, // ['XS','S',...]
  image: null, // URL CDN Shopify
  attributes: null, // iconos oficiales
  variantIds: null,
};

export const CATALOG = {
  'short-push-up': { ...blank, handle: 'short-push-up', title: 'Short Push Up', category: 'Shorts' },
  'short-levantacola': { ...blank, handle: 'short-levantacola', title: 'Short levantacola', category: 'Shorts' },
  'short-levanta-gluteos': { ...blank, handle: 'short-levanta-gluteos', title: 'Short levanta glúteos', category: 'Shorts' },
  cinturilla: { ...blank, handle: 'cinturilla', title: 'Cinturilla', category: 'Cinturillas' },
  nipskin: { ...blank, handle: 'nipskin', title: 'Nipskin', category: 'Accesorios', isGift: true },
  'body-control': { ...blank, handle: 'body-control', title: 'Body Control', category: 'Bodys', badge: 'Nuevo' },
  'faja-marilyn': { ...blank, handle: 'faja-marilyn', title: 'Faja Marilyn', category: 'Fajas' },
};

// Tallas solo para demostrar el selector; en producción vienen de Shopify.
export const DEMO_SIZES = ['XS', 'S', 'M', 'L', 'XL'];

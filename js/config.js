/**
 * Configuración de entorno y activos de marca.
 * Reemplazar las rutas `null` por los activos oficiales de Fajitex
 * (logo, X escultórica, fotografías) cuando estén disponibles.
 */
export const CONFIG = {
  // 'demo' habilita el panel de pruebas y la simulación de fechas.
  // En producción debe ser 'production' (el panel no se carga ni se publica).
  env: 'demo',
  brand: {
    logoUrl: null, // TODO: logo oficial Fajitex (SVG). Mientras tanto se usa un logotipo de texto provisional.
    xMarkUrl: 'assets/brand/x-placeholder.svg', // TODO: reemplazar por la X escultórica OFICIAL (geometría original).
    heroImage: null, // TODO: fotografía oficial de campaña navideña 2026
  },
  shop: {
    url: 'https://www.fajasfajitex.com',
    accountUrl: 'https://www.fajasfajitex.com/account',
    cartUrl: 'https://www.fajasfajitex.com/cart',
    // En demo NO se agregan productos reales al carrito ni se activan descuentos.
    allowRealCart: false,
  },
  analytics: {
    // En producción: GTM / GA4 / Klaviyo vía dataLayer. Sin datos personales.
    debug: true,
  },
};

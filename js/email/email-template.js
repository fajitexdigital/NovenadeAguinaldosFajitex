/**
 * PLANTILLA MODULAR DE EMAIL — Novena de Aguinaldos Fajitex
 * ---------------------------------------------------------
 * Un único sistema editorial; cambian solo el contenido y la fotografía.
 * - HTML de email: tablas, estilos inline, ancho 600px, responsive (fluido + media query).
 * - Sin JavaScript. Botón "a prueba de balas" (celda con fondo + VML para Outlook).
 * - NO revela códigos ni el beneficio: la sorpresa se descubre en la landing.
 * - Variables de la plataforma de envío: {{unsubscribe_url}}, {{view_in_browser_url}}
 *   (ajustar a la sintaxis de Klaviyo/Shopify Email/etc.).
 *
 * Funciona tanto en navegador (panel de demo) como en Node (scripts/build-emails.mjs).
 */
import { CAMPAIGN, ordinalFem } from '../data/novena-data.js';

const RED = '#960C1D';
const PURPLE = '#441533';
const IVORY = '#F6F1EC';
const INK = '#1B1416';
const MUTED = '#6B5F63';

const CULTURAL_LABEL = {
  pesebre: 'El pesebre',
  estrella: 'La Estrella de Belén',
  bunuelos: 'Natilla y buñuelos',
  velitas: 'Las velitas',
  carta: 'La carta de deseos',
  pandereta: 'Panderetas y villancicos',
  familia: 'La familia reunida',
  aguinaldos: 'Los juegos de aguinaldos',
  nochebuena: 'La Nochebuena',
};

const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const fmt = (iso) => { const [, m, d] = iso.split('-').map(Number); return `${d} de ${MESES[m - 1]}`; };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function utmUrl(a, { base = CAMPAIGN.landingUrl, content = 'cta' } = {}) {
  const p = new URLSearchParams({
    utm_source: 'email',
    utm_medium: 'email',
    utm_campaign: 'novena_aguinaldos_2026',
    utm_content: `d${String(a.day).padStart(2, '0')}_${content}`,
    utm_id: a.emailCampaignId,
  });
  return `${base}?${p.toString()}#dia-${a.date.slice(-2)}`;
}

/**
 * @param {object} a  aguinaldo de la fuente centralizada
 * @param {object} opts { logoUrl, imageUrl, assetBase }
 */
export function buildEmail(a, opts = {}) {
  const isLast = a.day === 9;
  const logo = opts.logoUrl
    ? `<img src="${esc(opts.logoUrl)}" width="150" alt="FAJITEX" style="display:block;border:0;width:150px;height:auto;margin:0 auto;">`
    : `<span style="font-family:'Didot','Bodoni 72',Georgia,'Times New Roman',serif;font-size:28px;letter-spacing:9px;color:#FFFFFF;font-weight:400;">FAJITEX</span>`;

  const image = (opts.imageUrl || a.emailImage)
    ? `<img src="${esc(opts.imageUrl || a.emailImage)}" width="600" alt="${esc(a.culturalElement)}" style="display:block;width:100%;max-width:600px;height:auto;border:0;">`
    : `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td align="center" valign="middle" height="300" bgcolor="${PURPLE}" style="height:300px;background-color:${PURPLE};font-family:Arial,Helvetica,sans-serif;color:#E9DCE3;font-size:11px;letter-spacing:2px;text-transform:uppercase;">
          Fotografía oficial de campaña<br><span style="font-size:10px;opacity:.7;letter-spacing:1px;text-transform:none;">Espacio reservado · ${esc(a.culturalElement)}</span>
        </td></tr></table>`;

  const ctaUrl = utmUrl(a);
  const ctaLabel = 'Mi aguinaldo de hoy';
  const body = a.emailBody.map((p) =>
    `<p style="margin:0 0 16px 0;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:26px;color:${INK};">${esc(p)}</p>`).join('');

  const closing = isLast
    ? 'Gracias por vivir con nosotros estas nueve noches de novena.'
    : 'Mañana una nueva sorpresa te espera en tu correo.';

  return `<!DOCTYPE html>
<html lang="es" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light only">
<title>${esc(a.emailSubject)}</title>
<!--[if mso]><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><![endif]-->
<style>
  body,table,td,a{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;}
  table,td{mso-table-lspace:0pt;mso-table-rspace:0pt;}
  img{-ms-interpolation-mode:bicubic;}
  a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important;}
  @media screen and (max-width:620px){
    .container{width:100%!important;}
    .px{padding-left:24px!important;padding-right:24px!important;}
    .h1{font-size:28px!important;line-height:34px!important;}
    .intention{font-size:44px!important;line-height:48px!important;letter-spacing:6px!important;}
  }
</style>
</head>
<body style="margin:0;padding:0;background-color:${IVORY};">
<!-- Preheader (oculto) -->
<div style="display:none;font-size:1px;color:${IVORY};line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${esc(a.emailPreheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${IVORY}" style="background-color:${IVORY};">
<tr><td align="center" style="padding:16px 8px 32px 8px;">

  <!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
  <table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background-color:#FFFFFF;">

    <!-- Ver en navegador -->
    <tr><td align="center" bgcolor="${IVORY}" style="background-color:${IVORY};padding:0 0 10px 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;color:${MUTED};">
      <a href="{{view_in_browser_url}}" style="color:${MUTED};text-decoration:underline;">Ver en el navegador</a>
    </td></tr>

    <!-- 1. Logo -->
    <tr><td align="center" bgcolor="${PURPLE}" style="background-color:${PURPLE};padding:28px 24px 24px 24px;">
      <a href="${esc(CAMPAIGN.storeUrl)}" style="text-decoration:none;">${logo}</a>
    </td></tr>

    <!-- 2. Identificación del día -->
    <tr><td align="center" bgcolor="${RED}" style="background-color:${RED};padding:12px 24px;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#FFFFFF;">
      Novena de Aguinaldos &nbsp;·&nbsp; Día ${a.day} de 9 &nbsp;·&nbsp; ${fmt(a.date)}
    </td></tr>

    <!-- 3. Anuncio + 4. Reflexión -->
    <tr><td class="px" align="left" style="padding:44px 56px 8px 56px;">
      <p style="margin:0 0 14px 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:${RED};">Llegó el ${ordinalFem[a.day]} día</p>
      <h1 class="h1" style="margin:0 0 22px 0;font-family:'Didot','Bodoni 72',Georgia,'Times New Roman',serif;font-weight:400;font-size:34px;line-height:40px;color:${PURPLE};">${esc(a.emailHeadline)}</h1>
      ${body}
    </td></tr>

    <!-- 5. Elemento cultural -->
    <tr><td class="px" style="padding:4px 56px 28px 56px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td width="28" style="border-top:1px solid ${RED};font-size:0;line-height:0;">&nbsp;</td>
        <td style="padding-left:12px;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${MUTED};">Esta noche: ${esc(CULTURAL_LABEL[a.culturalIcon] || a.culturalElement)}</td>
      </tr></table>
    </td></tr>

    <!-- 6. Fotografía -->
    <tr><td style="padding:0;">${image}</td></tr>

    <!-- 7. Intención -->
    <tr><td align="center" bgcolor="${PURPLE}" style="background-color:${PURPLE};padding:40px 24px 42px 24px;">
      <p style="margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#D9C3CF;">Nuestra intención de hoy</p>
      <p class="intention" style="margin:0;font-family:'Didot','Bodoni 72',Georgia,'Times New Roman',serif;font-size:56px;line-height:60px;letter-spacing:10px;text-transform:uppercase;color:#FFFFFF;">${esc(a.intention)}</p>
    </td></tr>

    <!-- 8. Curiosidad + 9. CTA -->
    <tr><td class="px" align="center" style="padding:40px 56px 12px 56px;">
      <p style="margin:0 0 26px 0;font-family:Arial,Helvetica,sans-serif;font-size:17px;line-height:27px;color:${INK};">${esc(a.emailCuriosity)}</p>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr>
        <td align="center" bgcolor="${RED}" style="background-color:${RED};">
          <!--[if mso]><v:rect xmlns:v="urn:schemas-microsoft-com:vml" href="${esc(ctaUrl)}" style="height:52px;v-text-anchor:middle;width:280px;" stroke="f" fillcolor="${RED}"><center style="color:#FFFFFF;font-family:Arial,sans-serif;font-size:14px;letter-spacing:2px;">${ctaLabel.toUpperCase()}</center></v:rect><![endif]-->
          <!--[if !mso]><!-- --><a href="${esc(ctaUrl)}" style="display:inline-block;padding:18px 44px;font-family:Arial,Helvetica,sans-serif;font-size:13px;letter-spacing:2.5px;text-transform:uppercase;color:#FFFFFF;text-decoration:none;font-weight:bold;">${ctaLabel}</a><!--<![endif]-->
        </td></tr></table>
    </td></tr>

    <!-- Cierre -->
    <tr><td class="px" align="center" style="padding:26px 56px 44px 56px;">
      <p style="margin:0 0 18px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:${MUTED};">${closing}</p>
      <p style="margin:0 0 6px 0;font-family:'Didot','Bodoni 72',Georgia,'Times New Roman',serif;font-style:italic;font-size:20px;line-height:26px;color:${RED};">${esc(CAMPAIGN.claim)}</p>
      <p style="margin:0;font-family:'Didot','Bodoni 72',Georgia,'Times New Roman',serif;font-size:14px;letter-spacing:7px;color:${PURPLE};">FAJITEX</p>
    </td></tr>

    <!-- 10. Pie de página -->
    <tr><td class="px" align="center" bgcolor="${PURPLE}" style="background-color:${PURPLE};padding:28px 40px;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:18px;color:#D9C3CF;">
      <p style="margin:0 0 10px 0;">
        <a href="${esc(CAMPAIGN.storeUrl)}" style="color:#FFFFFF;text-decoration:none;">fajasfajitex.com</a> &nbsp;·&nbsp;
        <a href="${esc(CAMPAIGN.storeUrl)}/account" style="color:#FFFFFF;text-decoration:none;">Mi cuenta</a>
      </p>
      <p style="margin:0 0 10px 0;">Recibes este correo porque haces parte de la comunidad Fajitex.<br>[Razón social, dirección y datos legales oficiales — pendientes]</p>
      <p style="margin:0;"><a href="{{unsubscribe_url}}" style="color:#FFFFFF;text-decoration:underline;">Cancelar suscripción</a></p>
    </td></tr>

  </table>
  <!--[if mso]></td></tr></table><![endif]-->

</td></tr></table>
</body>
</html>`;
}

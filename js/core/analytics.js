/**
 * Analítica — eventos preparados para GTM / GA4 vía window.dataLayer.
 * No se envían datos personales (correo, nombre, teléfono).
 */
import { CAMPAIGN } from '../data/novena-data.js';

window.dataLayer = window.dataLayer || [];
const listeners = new Set();
export const onTrack = (fn) => listeners.add(fn);

function trafficSource() {
  const p = new URLSearchParams(location.search);
  return {
    traffic_source: p.get('utm_source') || (document.referrer ? 'referral' : 'direct'),
    traffic_medium: p.get('utm_medium') || null,
    utm_content: p.get('utm_content') || null,
  };
}

/**
 * @param {string} event  novena_landing_view | novena_gift_locked_click | novena_gift_open |
 *   novena_gift_revealed | novena_coupon_copy | novena_product_click | novena_add_to_cart |
 *   novena_purchase | novena_return_visit | novena_annual_reward_claim
 * @param {object} a aguinaldo (opcional) para derivar atributos
 */
export function track(event, a = null, extra = {}) {
  const payload = {
    event,
    campaign: CAMPAIGN.id,
    ...trafficSource(),
    ...(a && {
      novena_day: a.day,
      novena_date: a.date,
      intention: a.intention,
      gift_type: a.giftType,
      benefit_id: a.emailCampaignId,
    }),
    ...extra,
  };
  window.dataLayer.push(payload);
  listeners.forEach((fn) => fn(payload));
}

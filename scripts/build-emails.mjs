/**
 * Genera los 9 correos HTML estáticos desde la fuente centralizada.
 * Uso: node scripts/build-emails.mjs
 * Salida: emails/dia-XX-intencion.html + emails/index.html (galería)
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { AGUINALDOS } from '../js/data/novena-data.js';
import { buildEmail, utmUrl } from '../js/email/email-template.js';

const out = new URL('../emails/', import.meta.url);
mkdirSync(out, { recursive: true });
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const rows = AGUINALDOS.map((a) => {
  const file = `dia-${a.date.slice(-2)}-${slug(a.intention)}.html`;
  writeFileSync(new URL(file, out), buildEmail(a));
  return { a, file };
});

writeFileSync(new URL('index.html', out), `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Emails · Novena de Aguinaldos Fajitex</title>
<style>body{font:14px/1.5 system-ui,sans-serif;margin:0;background:#F6F1EC;color:#17110F}header{background:#441533;color:#fff;padding:24px}
h1{margin:0;font:400 26px Georgia,serif}main{padding:24px;display:grid;gap:28px}
article{background:#fff;padding:16px;display:grid;grid-template-columns:320px 1fr;gap:20px}
iframe{width:640px;max-width:100%;height:900px;border:1px solid #ddd}dt{color:#960C1D;font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:.1em}dd{margin:0 0 10px;word-break:break-all}
@media(max-width:900px){article{grid-template-columns:1fr}}</style></head><body>
<header><h1>Novena de Aguinaldos Fajitex · Sistema de emails</h1><p>Un único sistema editorial modular · 9 correos · HTML compatible con estilos inline</p></header><main>
${rows.map(({ a, file }) => `<article><dl>
<dt>Envío</dt><dd>${a.date} · 6:00 a. m. COT (sugerido)</dd>
<dt>Día</dt><dd>${a.day} — ${a.intention}</dd>
<dt>Asunto</dt><dd>${a.emailSubject}</dd>
<dt>Preheader</dt><dd>${a.emailPreheader}</dd>
<dt>ID campaña</dt><dd>${a.emailCampaignId}</dd>
<dt>CTA (UTM)</dt><dd><code>${utmUrl(a)}</code></dd>
<dt>Archivo</dt><dd><a href="${file}">${file}</a></dd></dl>
<iframe src="${file}" title="Email día ${a.day}" loading="lazy"></iframe></article>`).join('')}
</main></body></html>`);
console.log(`✓ ${rows.length} emails generados en emails/`);

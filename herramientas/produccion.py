#!/usr/bin/env python3
"""Genera novena/public/index.html (producción) a partir de muestra/index.html.

- Quita del navegador los códigos, beneficios, productos, destinos y textos de cada día:
  la página los pide a /api/aguinaldo?dia=N, que solo responde el día que corresponde (hora de Colombia).
- Quita el aviso de muestra y la barra de simulación (solo aparecen en la vista previa con clave).
- Las rutas ../assets/ pasan a /assets/.
El contenido de servidor está en novena/lib/contenido.js.
Uso: python3 herramientas/produccion.py
"""
import re, pathlib, subprocess, json

RAIZ = pathlib.Path(__file__).resolve().parent.parent
s = (RAIZ / 'muestra/index.html').read_text()


def cambia(viejo, nuevo, n=1):
    global s
    c = s.count(viejo)
    if c != n:
        raise SystemExit(f'Esperaba {n} coincidencia(s) y hay {c}: {viejo[:80]!r}')
    s = s.replace(viejo, nuevo)


def bloque(inicio, fin, nuevo):
    global s
    a = s.index(inicio)
    b = s.index(fin, a) + len(fin)
    s = s[:a] + nuevo + s[b:]


# 1) Rutas
s = s.replace('../assets/', '/assets/')

# Nexa Light: solo se pide el archivo si ya está en assets/fuentes (evita errores 404)
if not (RAIZ / 'assets/fuentes/Nexa-Light.woff2').exists():
    s = s.replace(',url(/assets/fuentes/Nexa-Light.woff2) format("woff2"),url(/assets/fuentes/Nexa-Light.otf) format("opentype")', '')

# 2) Cabecera
cambia('<title>Muestra visual · La Novena de Aguinaldos Fajitex</title>\n<meta name="robots" content="noindex">',
       '<title>La Novena de Aguinaldos Fajitex</title>\n'
       '<meta name="description" content="9 días, 9 intenciones, 9 aguinaldos. Del 16 al 24 de diciembre, una sorpresa diaria de Fajitex.">\n'
       '<meta property="og:title" content="La Novena de Aguinaldos Fajitex">\n'
       '<meta property="og:description" content="9 días, 9 intenciones, 9 aguinaldos. Abre tu aguinaldo de hoy.">\n'
       '<meta property="og:type" content="website">\n'
       '<meta name="theme-color" content="#441533">')

# 3) Aviso y barra de simulación: solo en vista previa
cambia('<p class="aviso"><b>Muestra visual · Etapa 1</b> · Para aprobar dirección de arte. Productos, precios y varias imágenes están pendientes.</p>',
       '<p class="aviso" hidden><b>Vista previa del equipo</b> · Fecha simulada. Esta barra no la ven las clientas.</p>')
s = s.replace('<div class="sim" role="group"', '<div class="sim" hidden role="group"')

# 4) Puertas: solo datos visuales (sin consideración, reflexión, titular, beneficio, código ni CTA)
ns = {}
a = s.index('const PUERTAS = {'); b = s.index('\n};', a) + 3
js = s[a:b].replace('const PUERTAS = ', 'module.exports = ')
tmp = RAIZ / 'novena/.puertas.tmp.js'
tmp.write_text(js)
puertas = json.loads(subprocess.check_output(['node', '-e', f'console.log(JSON.stringify(require({json.dumps(str(tmp))})))']))
tmp.unlink()
PUB = ('color', 'img', 'elemento', 'icon', 'etiqueta', 'ordinal')  # la intención llega del servidor (los códigos se parecen)
pub = {d: {k: v for k, v in p.items() if k in PUB} for d, p in puertas.items()}
s = s[:a] + 'const PUERTAS = ' + json.dumps(pub, ensure_ascii=False) + ';' + s[b:]

# 5) Productos, destinos y carrito: llegan del servidor
bloque('const PRODUCTOS = {', '\n};', 'const PRODUCTOS = {};')
s = re.sub(r'const CTA_URL = \{.*?\};', 'const CTA_URL = {};', s, count=1)
s = re.sub(r"const CARRITO = \{20: .*?\};\n", 'const CARRITO = {};\n', s, count=1)
bloque("const DUO_T = duoT([", "]);", '')
cambia("${pr.duoT ? duoT(pr.duoT) : pr.duo ? DUO_T : `", "${pr.duoT ? duoT(pr.duoT) : `")

# 6) Textos de promoción que estaban fijos en el código
cambia("const prods = !pr ? '' :", "const prods = !pr || pr.anual ? '' :")
cambia('<span class="regalo4__off">−25%</span>', '<span class="regalo4__off">${pr.sello}</span>')
cambia('<div class="arma" data-meta="${pr.arma}">', '<div class="arma" data-meta="${pr.arma}" data-premio="${pr.premio}">')
cambia("`<b>¡30% OFF desbloqueado!</b> Llevas ${tot} shorts.` : `Llevas ${tot}. Te ${meta - tot === 1 ? 'falta 1' : `faltan ${meta - tot}`} para el 30% OFF.`",
       "`<b>¡${arma.dataset.premio} desbloqueado!</b> Llevas ${tot} shorts.` : `Llevas ${tot}. Te ${meta - tot === 1 ? 'falta 1' : `faltan ${meta - tot}`} para el ${arma.dataset.premio}.`")
cambia('<span class="lux__sello"><b>25%</b><small>OFF</small></span>\n    <span class="lux__txt">En todas las prendas Luxury</span>',
       '<span class="lux__sello"><b>${pr.pct}%</b><small>OFF</small></span>\n    <span class="lux__txt">${pr.txt}</span>')
cambia('aria-label="Nuevos Bodys. Paga 2, lleva 3. Control y reducción de abdomen."', 'aria-label="${pr.trio.banner}"')
cambia('<div class="trio" role="group" aria-label="Paga 2 y lleva 3">', '<div class="trio" role="group" aria-label="${pr.trio.aria}">')
cambia('<p class="trio__txt">Elige 3 bodys y paga solo 2.</p>', '<p class="trio__txt">${pr.trio.txt}</p>')
cambia('''<p style="font:400 10px/1.4 var(--sans);letter-spacing:.24em">GRAN AGUINALDO · 2027</p>
        <p class="anual__big">20<small>% OFF</small></p><p>En todas tus compras en fajasfajitex.com durante 2027.</p>''',
       '''<p style="font:400 10px/1.4 var(--sans);letter-spacing:.24em">${pr.anual.pre}</p>
        <p class="anual__big">${pr.anual.pct}<small>% OFF</small></p><p>${pr.anual.txt}</p>''')
cambia("de 2026 en fajasfajitex.com${d === 24 ? ' (redención: 1 ene – 31 dic 2027, por confirmar)' : ''}.",
       "de 2026 en fajasfajitex.com${p.cond || ''}.")

# 7) revelar(d) pide el contenido del día al servidor
cambia('function revelar(d){\n  const p = PUERTAS[d];', 'function pintarAguinaldo(d){\n  const p = PUERTAS[d];')
cambia("/* Día 20: regalo de cuatro cuadrantes", r'''/* Contenido del día: se pide al servidor, que solo lo entrega en su fecha (hora de Colombia) */
const API = '/api/aguinaldo';
const VISTA = new URLSearchParams(location.search).get('vista');
const qsVista = f => VISTA ? `&vista=${encodeURIComponent(VISTA)}&fecha=${f}` : '';
const pedidos = {};
function pedirAguinaldo(d){
  if (!pedidos[d]) pedidos[d] = fetch(`${API}?dia=${d}${qsVista(fechaMuestra === 'todas' ? `2026-12-${d}` : fechaMuestra)}`)
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(j => { const c = j.contenido;
      Object.assign(PUERTAS[d], c); PRODUCTOS[d] = c.productos; CTA_URL[d] = c.ctaUrl; if (c.carrito) CARRITO[d] = c.carrito; return c; })
    .catch(e => { delete pedidos[d]; throw e; });
  return pedidos[d];
}
async function revelar(d){
  try { await pedirAguinaldo(d); }
  catch(e){
    abrirModal(`<div class="m__body"><h2>${e === 403 ? '¡Todavía no es el momento!' : e === 410 ? 'Este aguinaldo ya terminó.' : 'No pudimos abrir tu aguinaldo.'}</h2>
      <p>${e === 403 || e === 410 ? 'Revisa la fecha de tu teléfono y vuelve a cargar la página.' : 'Revisa tu conexión e inténtalo de nuevo.'}</p>
      <button class="btn btn--morado" onclick="modal.close()">Volver a mi novena</button></div>`, true);
    return;
  }
  pintarAguinaldo(d);
}
/* Día 20: regalo de cuatro cuadrantes''')
# Mientras la puerta se abre, el contenido ya se está pidiendo
cambia("  btn.classList.add('is-abriendo');\n  sonidoApertura();", "  btn.classList.add('is-abriendo');\n  pedirAguinaldo(d).catch(() => {});\n  sonidoApertura();")

# 8) Fecha oficial: la del servidor (no la del teléfono). Vista previa con clave: barra de simulación
cambia("let fechaMuestra = '2026-12-18';", "let fechaMuestra = '2026-12-01';")
cambia('const MODO_DEMO = true;', 'const MODO_DEMO = false;')
cambia('render();\ndesbloqueoDelDia();\n</script>', r'''render();
(async function iniciar(){
  try {
    const j = await (await fetch(API + (VISTA ? `?vista=${encodeURIComponent(VISTA)}` : ''), {cache: 'no-store'})).json();
    if (j.vista){ document.querySelectorAll('.aviso,.sim').forEach(x => x.hidden = false); irAFecha(j.hoy); render(); return; }
    fechaMuestra = j.hoy;
  } catch(_){ /* sin conexión: se usa la fecha del teléfono en hora de Colombia */
    fechaMuestra = new Date(Date.now() - 5 * 3600e3).toISOString().slice(0, 10);
  }
  actualizarEstados(false);
  desbloqueoDelDia();
  // Si la página queda abierta a medianoche, el día cambia solo
  setInterval(async () => { try { const j = await (await fetch(API, {cache: 'no-store'})).json();
    if (j.hoy !== fechaMuestra){ fechaMuestra = j.hoy; actualizarEstados(true); } } catch(_){} }, 5 * 60e3);
})();
</script>''')
# En vista previa, al cambiar de fecha se vuelve a pedir el contenido con esa fecha
cambia('  fechaMuestra = f; abiertas.clear();', '  fechaMuestra = f; abiertas.clear(); for (const k in pedidos) delete pedidos[k];\n  if (VISTA) fetch(`${API}?vista=${encodeURIComponent(VISTA)}&fecha=${f === \'todas\' ? \'2026-12-24\' : f}`).then(r => r.json()).then(j => ponerIntenciones(j.intenciones)).catch(() => {});')

# 8b) Vitrina del día 23 sin nombres en el código público
s = s.replace('luxuryHTML', 'vitrinaHTML').replace('pr.luxury ?', 'pr.vitrina ?')
cambia('<span class="lux__marca"><small>Colección</small>Luxury</span>', '<span class="lux__marca"><small>Colección</small>${pr.marca}</span>')
# Intenciones: el servidor entrega las de los días ya abiertos
cambia("    fechaMuestra = j.hoy;\n", "    fechaMuestra = j.hoy; ponerIntenciones(j.intenciones);\n")
cambia("    if (j.vista){", "    if (j.vista){ ponerIntenciones(j.intenciones);")
cambia("render();\n(async function iniciar(){", "function ponerIntenciones(o){ for (const d in o || {}){ PUERTAS[d].intencion = o[d]; const b = document.querySelector(`.door[data-dia=\"${d}\"] .door__in-vivido b`); if (b) b.textContent = o[d]; } }\nrender();\n(async function iniciar(){")
s = s.replace("<b>${p.intencion}</b>", "<b>${p.intencion || ''}</b>")
# Sin comentarios en el código público (describen las promociones)
s = re.sub(r'/\*[^*]*\*+(?:[^/*][^*]*\*+)*/', '', s)
s = re.sub(r'<!--.*?-->', '', s, flags=re.S)

# 9) Comprobación: nada de códigos ni promociones en el HTML público
contenido = (RAIZ / 'novena/lib/contenido.js').read_text()
codigos = re.findall(r'"codigo": "([^"]+)"', contenido)
assert len(codigos) == 9, codigos
for c in codigos:
    if re.search(r'(?<![A-Za-z0-9+/])' + re.escape(c) + r'(?![A-Za-z0-9+/=])', s): raise SystemExit(f'Fuga en el HTML público: {c}')
for c in ['Paga 2', 'paga 2', '50% OFF', '30% OFF', '25% OFF', '20% OFF', 'Cubrepezones', 'Luxury', 'Marilyn', 'Bodys', 'Shorts Push']:
    if c in s:
        raise SystemExit(f'Fuga en el HTML público: {c}')

out = RAIZ / 'novena/public/index.html'
out.write_text(s)
print(f'{out.relative_to(RAIZ)}: {len(s.encode()) // 1024} KB, sin códigos ni promociones')

#!/usr/bin/env python3
"""Genera la versión de producción (para Shopify, con herramientas/shopify.py) a partir de muestra/index.html, que es la única fuente.

Salidas:
  novena/public/index.html  → la página. NO contiene códigos, beneficios, productos, destinos ni textos de los días.
  novena/lib/contenido.js   → el contenido de cada día. Pasa a la plantilla page.novena-datos de Shopify, que lo entrega en su fecha.
  novena/public/assets/     → copia de assets/.

Uso: python3 herramientas/produccion.py
"""
import re, pathlib, subprocess, json, shutil

DOMINIO = __import__('os').environ.get('NOVENA_DOMINIO', '').rstrip('/')  # p. ej. https://novena.fajasfajitex.com (para la imagen al compartir)
RAIZ = pathlib.Path(__file__).resolve().parent.parent
s = (RAIZ / 'muestra/index.html').read_text()


def cambia(viejo, nuevo, n=1):
    global s
    c = s.count(viejo)
    if c != n:
        raise SystemExit(f'Esperaba {n} coincidencia(s) y hay {c}: {viejo[:90]!r}')
    s = s.replace(viejo, nuevo)


def objeto_js(nombre):
    """Lee un objeto JS de la muestra (const NOMBRE = {...};) y lo devuelve como dict."""
    a = s.index(f'const {nombre} = {{'); b = s.index('\n};', a) + 3
    tmp = RAIZ / 'novena/.tmp.js'
    tmp.write_text(s[a:b].replace(f'const {nombre} = ', 'module.exports = '))
    try:
        return json.loads(subprocess.check_output(['node', '-e', f'console.log(JSON.stringify(require({json.dumps(str(tmp))})))'])), a, b
    finally:
        tmp.unlink()


# ---------------------------------------------------------------- 1) Contenido de servidor
puertas, *_ = objeto_js('PUERTAS')
productos, *_ = objeto_js('PRODUCTOS')
m = re.search(r"PRODUCTOS\[24\] = (\{anual:.*?\}\});", s, re.S)
tmp = RAIZ / 'novena/.tmp.js'; tmp.write_text('module.exports = ' + m.group(1))
productos['24'] = json.loads(subprocess.check_output(['node', '-e', f'console.log(JSON.stringify(require({json.dumps(str(tmp))})))'])); tmp.unlink()
cta_url = json.loads(re.sub(r'/\*.*?\*/', '', re.search(r'const CTA_URL = (\{.*?\});', s).group(1)))
carrito = {'20': {'items': [{'corto': 'Faja', 'handle': 'faja-marilyn-a-la-rodilla-con-broches'},
                            {'corto': 'Brasier', 'handle': 'brasier-de-control-con-broche-post-quirurgico'}]}}
assert "const CARRITO = {20: {items:[{corto:'Faja', handle:'faja-marilyn-a-la-rodilla-con-broches'}" in s, 'Revisar CARRITO'

# Textos de promoción que en la muestra están escritos dentro de las funciones
extra = {
    '19': {'duoT': ['Paga', '1', 'la segunda con', '50', 'OFF', 'Paga una Marilyn y llévate la segunda con 50% de descuento']},
    '20': {'sello': '−25%'},
    '22': {'msg': 'Combina 3 o más Shorts Push Up en tu carrito: talla, color, largo y tiro. El 30% se aplica con tu código.'},
    '23': {'pct': '25', 'txt': 'En todas las prendas Luxury', 'marca': 'Luxury'},
}
SOLO_PUBLICO = ('color', 'img', 'elemento', 'icon', 'etiqueta', 'ordinal')
contenido = {}
for d, p in puertas.items():
    pr = productos.get(d)
    if pr:
        pr = json.loads(json.dumps(pr).replace('../assets/', '/assets/'))
        pr.update(extra.get(d, {}))
        if pr.pop('luxury', None): pr['vitrina'] = True
    contenido[d] = {**{k: v for k, v in p.items() if k not in SOLO_PUBLICO},
                    'ctaUrl': cta_url.get(d), 'productos': pr, 'carrito': carrito.get(d)}
(RAIZ / 'novena/lib/contenido.js').write_text(
    '/* GENERADO por herramientas/produccion.py desde muestra/index.html. No editar a mano.\n'
    '   Contenido de cada aguinaldo. SOLO servidor: el navegador lo recibe el día que corresponde. */\n'
    'module.exports = ' + json.dumps(contenido, ensure_ascii=False, indent=2) + ';\n')

# ---------------------------------------------------------------- 2) Página pública
s = s.replace('../assets/', '/assets/')
s = re.sub(r'<meta name="claude:search"[^>]*>\n?', '', s)
if not (RAIZ / 'assets/fuentes/Nexa-Light.woff2').exists():
    s = s.replace(',url(/assets/fuentes/Nexa-Light.woff2) format("woff2"),url(/assets/fuentes/Nexa-Light.otf) format("opentype")', '')

cambia('<title>Muestra visual · La Novena de Aguinaldos Fajitex</title>',
       '<title>La Novena de Aguinaldos Fajitex</title>\n'
       '<meta name="description" content="9 días, 9 intenciones, 9 aguinaldos. Del 16 al 24 de diciembre, una sorpresa diaria de Fajitex.">\n'
       '<meta property="og:title" content="La Novena de Aguinaldos Fajitex">\n'
       '<meta property="og:description" content="9 días, 9 intenciones, 9 aguinaldos. Abre tu aguinaldo de hoy.">\n'
       '<meta property="og:type" content="website">\n'
       f'<meta property="og:image" content="{DOMINIO}/assets/marca/compartir-novena.jpg">\n'
       '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">\n'
       '<meta name="twitter:card" content="summary_large_image">\n'
       '<link rel="icon" href="/assets/marca/icono-180.png"><link rel="apple-touch-icon" href="/assets/marca/icono-180.png">\n'
       '<meta name="theme-color" content="#441533">')

# Aviso y barras de simulación: solo en la vista previa del equipo
cambia('<p class="aviso"><b>Muestra visual · Etapa 1</b> · Para aprobar dirección de arte. Productos, precios y varias imágenes están pendientes.</p>',
       '<p class="aviso" hidden><b>Vista previa del equipo</b> · Fecha simulada. Esta barra no la ven las clientas.</p>')
s = s.replace('<div class="sim" role="group"', '<div class="sim" hidden role="group"')

# Datos: solo lo visual de cada puerta; lo demás llega del servidor
_, a, b = objeto_js('PUERTAS')
pub = {d: {k: v for k, v in p.items() if k in SOLO_PUBLICO} for d, p in puertas.items()}
s = s[:a] + 'const PUERTAS = ' + json.dumps(pub, ensure_ascii=False) + ';' + s[b:]
_, a, b = objeto_js('PRODUCTOS')
s = s[:a] + 'const PRODUCTOS = {};' + s[b:]
s = re.sub(r"PRODUCTOS\[24\] = \{anual:.*?\}\};\n", '', s, count=1, flags=re.S)
s = re.sub(r'const CTA_URL = \{.*?\};', 'const CTA_URL = {};', s, count=1)
s = re.sub(r"const CARRITO = \{20: .*?\};\n", 'const CARRITO = {};\n', s, count=1)
s = re.sub(r"const DUO_T = duoT\(\[.*?\]\);", '', s, count=1)
cambia("pr.duo ? DUO_T :", "")

# Textos de promoción escritos en las funciones → desde los datos del día
cambia('<span class="regalo4__off">−25%</span>', '<span class="regalo4__off">${pr.sello}</span>')
cambia('<p class="arma__msg">Combina 3 o más Shorts Push Up en tu carrito: talla, color, largo y tiro. El 30% se aplica con tu código.</p>',
       '<p class="arma__msg">${pr.msg}</p>')
cambia('<span class="lux__sello"><b>25%</b><small>OFF</small></span>', '<span class="lux__sello"><b>${pr.pct}%</b><small>OFF</small></span>')
cambia('En todas las prendas Luxury</span>', '${pr.txt}</span>')
cambia('<small>Colección</small>Luxury', '<small>Colección</small>${pr.marca}')
s = s.replace('luxuryHTML', 'vitrinaHTML').replace('pr.luxury ?', 'pr.vitrina ?')
s = s.replace('<b>${p.intencion}</b>', "<b>${p.intencion || ''}</b>")

# revelar(d): primero pide el contenido del día al servidor
cambia('function revelar(d){\n  const p = PUERTAS[d];', 'function pintarAguinaldo(d){\n  const p = PUERTAS[d];')
cambia("/* Día 20: regalo de cuatro cuadrantes", r"""/* El contenido de cada día lo entrega Shopify (plantilla page.novena-datos, ?view=novena-datos)
   solo en su fecha, hora Colombia. NOVENA_ARCHIVOS: las imágenes se leen de Archivos de Shopify. */
const RUTA = t => window.NOVENA_ARCHIVOS ? t.replace(/\/assets\/(?:[a-z]+\/)*([\w.-]+)/g, window.NOVENA_ARCHIVOS + 'novena-$1') : t;
const fechaLocal = () => new Date(Date.now() - 5 * 3600e3).toISOString().slice(0, 10);
const contenidos = {};
async function pedirDatos(extra){
  const u = location.pathname + '?view=novena-datos&t=' + Math.floor(Date.now() / 300e3) + (extra || '');
  const r = await fetch(u, {cache: 'no-store', credentials: 'same-origin'});
  if (!r.ok) throw r.status;
  const j = JSON.parse(RUTA(await r.text()));
  for (const d in j.dias || {}) if (/^\d+$/.test(d)) contenidos[d] = j.dias[d];
  ponerIntenciones(j.intenciones);
  return j;
}
function aplicar(d, c){ Object.assign(PUERTAS[d], c); PRODUCTOS[d] = c.productos; CTA_URL[d] = c.ctaUrl; if (c.carrito) CARRITO[d] = c.carrito; pintaWa(); return c; }
const pedidos = {};
function pedirAguinaldo(d){
  if (contenidos[d]) return Promise.resolve(aplicar(d, contenidos[d]));
  if (!pedidos[d]) pedidos[d] = pedirDatos('&d=' + d).then(j => {
      if (contenidos[d]) return aplicar(d, contenidos[d]);
      const f = `2026-12-${d}`; throw (f > j.hoy ? 403 : f < j.hoy ? 410 : 0);
    }).finally(() => { delete pedidos[d]; });
  return pedidos[d];
}
async function revelar(d){
  try { await pedirAguinaldo(d); }
  catch(e){
    abrirModal(`<div class="m__body"><h2>${e === 403 ? '¡Todavía no es el momento!' : e === 410 ? 'Este aguinaldo ya terminó.' : 'No pudimos abrir tu aguinaldo.'}</h2>
      <p>${e === 403 || e === 410 ? 'Revisa la fecha de tu teléfono y vuelve a cargar la página.' : 'Revisa tu conexión e inténtalo de nuevo.'}</p>
      <button type="button" class="btn btn--morado" onclick="modal.close()">Volver a mi novena</button></div>`, true);
    return;
  }
  pintarAguinaldo(d);
}
/* Día 20: regalo de cuatro cuadrantes""")
cambia("  btn.classList.add('is-abriendo');\n", "  btn.classList.add('is-abriendo');\n  pedirAguinaldo(d).catch(() => {});\n")
# Instrucciones y tarjeta del 24: si el contenido aún no llegó, lo piden
cambia("function abrirInstrucciones(d){\n  d = d || diaDeHoy();",
       "async function abrirInstrucciones(d){\n  d = d || diaDeHoy();\n  if (d && abiertas.has(d)) await pedirAguinaldo(d).catch(() => {});")

# Fecha oficial: la del servidor (no la del teléfono). Vista previa con clave: barra de simulación
cambia("let fechaMuestra = '2026-12-18';", "let fechaMuestra = '2026-12-01';")
cambia('const MODO_DEMO = true;', 'const MODO_DEMO = false;')
cambia('const MEDIR = false;', 'const MEDIR = true;')

cambia('render();\npintaWa();\ndesbloqueoDelDia();\n</script>', r'''function ponerIntenciones(o){ for (const d in o || {}){ if (!PUERTAS[d]) continue; PUERTAS[d].intencion = o[d];
  const b = document.querySelector(`.door[data-dia="${d}"] .door__in-vivido b`); if (b) b.textContent = o[d]; } pintaWa(); }
render();
(async function iniciar(){
  let j = null;
  try {
    j = await pedirDatos();
    /* Justo después de medianoche Shopify puede tener guardada la copia de ayer: se pide una nueva */
    if (!j.vista && j.hoy < fechaLocal() && fechaLocal() <= '2026-12-25') j = await pedirDatos('&r=' + Math.random().toString(36).slice(2, 8));
  } catch(_){}
  if (j && j.vista){
    document.querySelectorAll('.aviso,.sim').forEach(x => x.hidden = false);
    const f = new URLSearchParams(location.search).get('fecha');
    irAFecha(/^\d{4}-\d{2}-\d{2}$/.test(f || '') ? f : j.hoy); return;
  }
  fechaMuestra = j ? j.hoy : fechaLocal();
  actualizarEstados(false); pintaWa();
  desbloqueoDelDia();
  /* Precarga en segundo plano las fotos del aguinaldo de hoy, para que la ficha abra al instante */
  const hoyD = diaDeHoy();
  if (hoyD) setTimeout(() => pedirAguinaldo(hoyD).then(c => {
    (JSON.stringify(c).match(/\/(?:cdn\/shop\/files|assets)\/[^"]+?\.webp/g) || []).forEach(u => { const i = new Image(); i.decoding = 'async'; i.src = u; });
  }).catch(() => {}), 1200);
  setInterval(async () => { try { const k = await pedirDatos();
    if (k.hoy !== fechaMuestra){ fechaMuestra = k.hoy; actualizarEstados(true); pintaWa(); } } catch(_){} }, 5 * 60e3);
})();
</script>''')

s = s.replace('Foto oficial pendiente', '')
# Sin comentarios en el código público (describen las promociones)
s = re.sub(r'/\*[^*]*\*+(?:[^/*][^*]*\*+)*/', '', s)
s = re.sub(r'<!--.*?-->', '', s, flags=re.S)

# ---------------------------------------------------------------- 3) Comprobación de fugas
codigos = [c['codigo'] for c in contenido.values()]
assert len(codigos) == 9, codigos
for c in codigos:
    if re.search(r'(?<![A-Za-z0-9+/])' + re.escape(c) + r'(?![A-Za-z0-9+/=])', s):
        raise SystemExit(f'Fuga en el HTML público: {c}')
for c in ['Paga 2', 'paga 2', '50% OFF', '30% OFF', '25% OFF', '20% OFF', 'Cubrepezones', 'Luxury', 'Marilyn', 'Bodys', 'Shorts Push', 'GRAN AGUINALDO DE NAVIDAD', '30% en']:
    if c in s:
        raise SystemExit(f'Fuga en el HTML público: {c}')

# Precarga de lo que se ve primero (fuentes y logo) para pintar antes
pre = ''.join(f'<link rel="preload" href="{h}" as="{t}"{x}>' for h, t, x in [
    ('/assets/marca/logo-fajitex-crema.webp', 'image', ' fetchpriority="high"')])
s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + pre, 1) if '<meta charset="utf-8">' in s else s.replace('<head>', '<head>' + pre, 1)
assert 'rel="preload"' in s
s = s.replace('loading="lazy">', 'loading="lazy" decoding="async">')

out = RAIZ / 'novena/public/index.html'
out.write_text(s)
import subprocess
if (RAIZ / 'herramientas/node_modules/html-minifier-terser').exists():
    subprocess.run(['node', str(RAIZ / 'herramientas/minificar.cjs')], check=True)
    s = out.read_text()
    for c in codigos:
        if re.search(r'(?<![A-Za-z0-9+/])' + re.escape(c) + r'(?![A-Za-z0-9+/=])', s): raise SystemExit(f'Fuga tras minificar: {c}')
else:
    print('Aviso: sin minificar (ejecuta npm i en herramientas/)')
dst = RAIZ / 'novena/public/assets'
shutil.rmtree(dst, ignore_errors=True); shutil.copytree(RAIZ / 'assets', dst)
print(f'{out.relative_to(RAIZ)}: {len(s.encode()) // 1024} KB, sin códigos ni promociones · contenido.js: {len(contenido)} días')

"""Prepara la novena para publicarla solo en Shopify (sin servidor externo).
Uso (después de produccion.py):  python3 herramientas/shopify.py

Genera entrega/shopify/:
  templates/page.novena.liquid        → la novena (fajasfajitex.com/pages/novena). Sin códigos ni promociones.
  templates/page.novena-datos.liquid  → el contenido de cada día. Shopify lo entrega solo en su fecha
                                        (la página lo pide con ?view=novena-datos). Los códigos viven aquí,
                                        en el tema, que no es público.
  archivos-para-subir/                → imágenes y fuentes para Contenido → Archivos de Shopify
  LEEME.md                            → pasos para el equipo

Vista previa del equipo: una página con el identificador novena-vista-<clave> y la plantilla novena
muestra la barra de fechas y todos los días. La clave se escribe en page.novena-datos.liquid."""
import re, json, shutil
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PUB = RAIZ / 'novena/public'
SAL = RAIZ / 'entrega/shopify'
ARCH = '/cdn/shop/files/'
RUTA = re.compile(r'/assets/(?:[a-z]+/)*([\w.-]+\.(?:webp|png|jpg|woff2|svg|mp4))')
ANIO, MES = 2026, 12

shutil.rmtree(SAL, ignore_errors=True)
(SAL / 'templates').mkdir(parents=True)
(SAL / 'archivos-para-subir').mkdir()

novena = (PUB / 'index.html').read_text()
js = (RAIZ / 'novena/lib/contenido.js').read_text()
contenido = json.loads(js[js.index('module.exports = ') + 17:js.rindex(';')])
dias = sorted(contenido, key=int)
assert dias == [str(d) for d in range(16, 25)], dias

# Solo los archivos que de verdad se usan (página y contenido de los 9 días)
usados = sorted({m.group(0) for t in (novena, js) for m in RUTA.finditer(t)})
for u in usados:
    origen = PUB / u.lstrip('/')
    assert origen.exists(), u
    shutil.copy(origen, SAL / 'archivos-para-subir' / ('novena-' + origen.name))

def a_shopify(t):
    return RUTA.sub(lambda m: ARCH + 'novena-' + m.group(1), t)

def crudo(t):
    assert 'endraw' not in t and '{%' not in t, 'texto con marcas de Liquid'
    return '{% raw %}' + t + '{% endraw %}'

# ---------------------------------------------------------------- La página
html = a_shopify(novena)
# La imagen al compartir necesita la dirección completa de la tienda
og = 'content="' + ARCH + 'novena-compartir-novena.jpg"'
assert html.count(og) == 1, 'og:image'
i = html.index('</head>')
cabeza, cuerpo = html[:i], html[i:]
a, b = cabeza.split(og)
pagina = ('{%- comment -%}\n  La Novena de Aguinaldos Fajitex. Generado por herramientas/shopify.py: no se edita a mano,\n'
          '  salvo novena_metricas (la dirección del tablero en Vercel) y ga4_id (opcional, Google Analytics 4).\n{%- endcomment -%}\n'
          '{%- layout none -%}\n'
          "{%- assign novena_metricas = 'https://CAMBIAR-POR-TU-PROYECTO.vercel.app' -%}\n"
          "{%- assign ga4_id = '' -%}\n"
          + crudo(a) + 'content="{{ shop.url }}' + ARCH + 'novena-compartir-novena.jpg"' + crudo(b)
          + "{%- if page.handle contains 'novena-vista' -%}<meta name=\"robots\" content=\"noindex,nofollow\">{%- endif -%}\n"
          + '{{ content_for_header }}\n'
          + "{%- if ga4_id != '' -%}<script async src=\"https://www.googletagmanager.com/gtag/js?id={{ ga4_id }}\"></script>"
            "<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());"
            "gtag('config',{{ ga4_id | json }},{send_page_view:false});</script>{%- endif -%}\n"
          + "<script>window.NOVENA_ARCHIVOS = '" + ARCH + "';{%- unless novena_metricas contains 'CAMBIAR' -%}window.NOVENA_METRICAS = {{ novena_metricas | json }};{%- endunless -%}</script>"
          + crudo(cuerpo) + '\n')
(SAL / 'templates/page.novena.liquid').write_text(pagina)

# ---------------------------------------------------------------- Los datos por fecha
def jn(o): return json.dumps(o, ensure_ascii=False, separators=(',', ':'))
fecha_n = lambda d: f'{ANIO}{MES:02d}{int(d):02d}'
datos = ['{%- comment -%}\n  Contenido de cada aguinaldo de la Novena. Generado por herramientas/shopify.py: no se edita a mano,\n'
         '  salvo clave_vista. Shopify entrega cada día solo en su fecha (zona horaria de la tienda: Bogotá).\n'
         '  La vista previa del equipo funciona solo hasta el 15 de diciembre; desde el 16 nadie puede ver días futuros.\n'
         '  Vista previa del equipo: crea una página con el identificador novena-vista-<clave_vista> y la plantilla novena.\n'
         '{%- endcomment -%}',
         '{%- layout none -%}',
         "{%- assign clave_vista = 'CAMBIAR-CLAVE' -%}",
         "{%- assign pagina_vista = 'novena-vista-' | append: clave_vista -%}",
         "{%- assign hoy = 'now' | date: '%Y-%m-%d' -%}",
         "{%- assign hoy_n = 'now' | date: '%Y%m%d' | plus: 0 -%}",
         '{%- assign vista = false -%}',
         "{%- if hoy_n < 20261216 and clave_vista != 'CAMBIAR-CLAVE' and clave_vista.size >= 8 and page.handle == pagina_vista -%}{%- assign vista = true -%}{%- endif -%}",
         '{"hoy":{{ hoy | json }},"vista":{{ vista }},"intenciones":{"_":0']
for d in dias:
    datos.append(f'{{%- if vista or hoy_n >= {fecha_n(d)} -%}},{crudo(jn(d) + ":" + jn(contenido[d]["intencion"]))}{{%- endif -%}}')
datos.append('},"dias":{"_":0')
for d in dias:
    datos.append(f'{{%- if vista or hoy_n == {fecha_n(d)} -%}},{crudo(jn(d) + ":" + a_shopify(jn(contenido[d])))}{{%- endif -%}}')
datos.append('}}')
(SAL / 'templates/page.novena-datos.liquid').write_text('\n'.join(datos) + '\n')

# ---------------------------------------------------------------- Comprobaciones
assert not RUTA.findall(pagina) and not RUTA.findall('\n'.join(datos)), 'rutas /assets sueltas'
codigos = [c['codigo'] for c in contenido.values()]
assert len(codigos) == 9, codigos
for c in codigos:
    if re.search(r'(?<![A-Za-z0-9+/])' + re.escape(c) + r'(?![A-Za-z0-9+/=])', pagina):
        raise SystemExit(f'Fuga en page.novena.liquid: {c}')
for c in ['Marilyn', 'Luxury', '30% OFF', 'Cubrepezones']:
    if c in pagina: raise SystemExit(f'Fuga en page.novena.liquid: {c}')

shutil.copy(RAIZ / 'docs/shopify-publicar.md', SAL / 'LEEME.md')
print(f'{SAL.relative_to(RAIZ)}: 2 plantillas, {len(usados)} archivos para subir; la página sin códigos')

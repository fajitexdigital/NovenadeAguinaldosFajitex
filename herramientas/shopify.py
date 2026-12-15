"""Prepara la novena y el panel para publicarlos como páginas de Shopify.
Uso (después de produccion.py):  python3 herramientas/shopify.py

Genera entrega/shopify/:
  templates/page.novena.liquid         → la novena (fajasfajitex.com/pages/novena)
  templates/page.novena-panel.liquid   → el panel de métricas (fajasfajitex.com/pages/novena-panel)
  archivos-para-subir/                 → imágenes y fuentes para Contenido → Archivos de Shopify
  LEEME.md                             → pasos para el equipo

Las páginas viven en Shopify; los códigos por fecha y las métricas siguen en el servidor de Vercel.
Las imágenes se leen de /cdn/shop/files/ (Archivos de Shopify, mismo dominio de la tienda)."""
import re, shutil
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PUB = RAIZ / 'novena/public'
SAL = RAIZ / 'entrega/shopify'
ARCH = '/cdn/shop/files/'
RUTA = re.compile(r'/assets/(?:[a-z]+/)*([\w.-]+\.(?:webp|png|jpg|woff2|svg|mp4))')

shutil.rmtree(SAL, ignore_errors=True)
(SAL / 'templates').mkdir(parents=True)
(SAL / 'archivos-para-subir').mkdir()

novena = (PUB / 'index.html').read_text()
panel = (PUB / 'panel.html').read_text()
contenido = (RAIZ / 'novena/lib/contenido.js').read_text()

# Solo los archivos que de verdad se usan (página, panel y contenido de los 9 días)
usados = sorted({m.group(0) for t in (novena, panel, contenido) for m in RUTA.finditer(t)})
for u in usados:
    origen = PUB / u.lstrip('/')
    assert origen.exists(), u
    shutil.copy(origen, SAL / 'archivos-para-subir' / ('novena-' + origen.name))

def a_shopify(html):
    return RUTA.sub(lambda m: ARCH + 'novena-' + m.group(1), html)

def plantilla(html, config, analitica, titulo):
    html = a_shopify(html)
    assert '{% endraw' not in html and 'endraw' not in html
    i = html.index('</head>')   # al final del head: después de charset y antes de los scripts de la página
    return ('{%- comment -%}\n  ' + titulo + '. Generado por herramientas/shopify.py: no se edita a mano,\n'
            '  salvo la línea de novena_api (la dirección del proyecto en Vercel).\n{%- endcomment -%}\n'
            '{%- layout none -%}\n'
            "{%- assign novena_api = 'https://CAMBIAR-POR-TU-PROYECTO.vercel.app' -%}\n"
            '{% raw %}' + html[:i] + '{% endraw %}'
            + ('{{ content_for_header }}' if analitica else '')
            + '<script>' + config + '</script>'
            + '{% raw %}' + html[i:] + '{% endraw %}\n')

(SAL / 'templates/page.novena.liquid').write_text(plantilla(
    novena, "window.NOVENA_BASE = {{ novena_api | json }}; window.NOVENA_ARCHIVOS = '" + ARCH + "';",
    True, 'La Novena de Aguinaldos Fajitex'))
(SAL / 'templates/page.novena-panel.liquid').write_text(plantilla(
    panel, "window.NOVENA_BASE = {{ novena_api | json }}; window.NOVENA_PAGINA = {{ shop.url | append: '/pages/novena' | json }};",
    False, 'Panel de métricas de la Novena'))

# Comprobaciones: sin rutas /assets sueltas y sin códigos en las plantillas
for f in (SAL / 'templates').iterdir():
    t = f.read_text()
    sueltas = [m.group(0) for m in RUTA.finditer(t)]
    assert not sueltas, (f.name, sueltas[:3])
codigos = re.findall(r'"codigo":\s*"([^"]+)"', contenido)
assert len(codigos) == 9, codigos
for c in codigos:
    for f in (SAL / 'templates').iterdir():
        if re.search(r'(?<![A-Za-z0-9+/])' + re.escape(c) + r'(?![A-Za-z0-9+/=])', f.read_text()):
            raise SystemExit(f'Fuga en {f.name}: {c}')

shutil.copy(RAIZ / 'docs/shopify-publicar.md', SAL / 'LEEME.md')
n = len(usados)
print(f'{SAL.relative_to(RAIZ)}: 2 plantillas, {n} archivos para subir, sin códigos')

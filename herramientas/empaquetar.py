"""Genera una versión autocontenida de la muestra: incrusta todas las imágenes de assets/ como data URI,
para que el HTML funcione aunque se abra solo (sin la carpeta assets).
Uso: python3 herramientas/empaquetar.py"""
import base64, re, os
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIGEN = os.path.join(RAIZ, 'muestra', 'index.html')
DESTINO = os.path.join(RAIZ, 'muestra', 'novena-fajitex-muestra.html')
MIME = {'.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.otf': 'font/otf', '.mp4': 'video/mp4'}
html = open(ORIGEN, encoding='utf-8').read()
import io
_cache = {}
def liviano(ruta, ext):
    """Fotos más livianas para el archivo único (máx. 720 px de ancho, calidad 62). Los originales no se tocan."""
    if ruta in _cache: return _cache[ruta]
    datos = open(ruta, 'rb').read()
    if ext == '.webp' and len(datos) > 25000:
        from PIL import Image
        im = Image.open(ruta); im.load()
        if im.width > 720: im = im.resize((720, round(im.height * 720 / im.width)), Image.LANCZOS)
        b = io.BytesIO(); im.save(b, 'WEBP', quality=62, method=6)
        if b.tell() < len(datos): datos = b.getvalue()
    _cache[ruta] = datos
    return datos
def incrusta(m):
    ruta = os.path.normpath(os.path.join(RAIZ, 'muestra', m.group(0)))
    if not os.path.exists(ruta):
        return m.group(0)  # recurso pendiente (p. ej. Nexa Light): se deja la ruta
    ext = os.path.splitext(ruta)[1].lower()
    return f"data:{MIME[ext]};base64," + base64.b64encode(liviano(ruta, ext)).decode()
html = re.sub(r'\.\./assets/[^"\')\s]+', incrusta, html)
# Sin archivos de Nexa todavía: usar solo la fuente instalada, sin rutas rotas
html = re.sub(r',url\(\.\./assets/fuentes/Nexa-Light\.[a-z0-9]+\) format\("[a-z0-9]+"\)', '', html)
open(DESTINO, 'w', encoding='utf-8').write(html)
print(DESTINO, round(len(html) / 1024), 'KB; rutas sin incrustar:', re.findall(r'\.\./assets/[^"\')\s]+', html))

#!/usr/bin/env python3
# Arma la extensión de Chrome "Offline Games: No WiFi Games" a partir de ../juegos-offline
# (30 juegos jugables sin internet + el resto bloqueados que invitan a la app de Android).
# Uso: python3 construir.py  ->  deja la carpeta dist/ y el zip offline-games-chrome.zip
import json, os, re, shutil, zipfile

AQUI = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(AQUI, '..', 'juegos-offline')
DIST = os.path.join(AQUI, 'dist')
N_JUEGOS = 30
VERSION = json.load(open(os.path.join(AQUI, 'version.json')))['version']
PLAY_URL = json.load(open(os.path.join(AQUI, 'version.json'))).get('play_url', '')

shutil.rmtree(DIST, ignore_errors=True)
os.makedirs(DIST)

html = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()
scripts = re.findall(r'js/juegos/([a-z0-9_]+)\.js', html)
jugables, bloqueados = scripts[:N_JUEGOS], scripts[N_JUEGOS:]

def info(nombre_archivo):
    t = open(os.path.join(SRC, 'js', 'juegos', nombre_archivo + '.js'), encoding='utf-8').read().replace('\n', ' ')
    gid = re.search(r'registrar\(\{\s*id:\s*"([^"]+)"', t).group(1)
    nom = re.findall(r'nombre:\s*\{[^}]*\}', t)[-1]
    en = re.search(r'en:\s*"([^"]*)"', nom).group(1)
    return gid, en

# copiar archivos
for d in ('css', 'fonts', 'img', 'snd'):
    shutil.copytree(os.path.join(SRC, d), os.path.join(DIST, d))
os.makedirs(os.path.join(DIST, 'js', 'juegos'))
os.makedirs(os.path.join(DIST, 'js', 'datos'))
for f in ('i18n.js', 'frutas_dibujo.js'):
    shutil.copy(os.path.join(SRC, 'js', f), os.path.join(DIST, 'js', f))
shutil.copy(os.path.join(SRC, 'js', 'datos', 'palabras.js'), os.path.join(DIST, 'js', 'datos', 'palabras.js'))
for j in jugables:
    shutil.copy(os.path.join(SRC, 'js', 'juegos', j + '.js'), os.path.join(DIST, 'js', 'juegos', j + '.js'))

# app.js: las tarjetas bloqueadas abren la invitación en vez del juego
app = open(os.path.join(SRC, 'js', 'app.js'), encoding='utf-8').read()
viejo = 'b.addEventListener("click", () => { sonido("toque"); abrir(j); });'
assert viejo in app, 'no encontré el click de la tarjeta en app.js'
app = app.replace(viejo, 'if (j.bloqueado) b.classList.add("bloqueada");\n    b.addEventListener("click", () => { sonido("toque"); if (j.bloqueado) { window.extPromo && window.extPromo(j); return; } abrir(j); });')
open(os.path.join(DIST, 'js', 'app.js'), 'w', encoding='utf-8').write(app)

# juegos bloqueados + invitación
lista = [dict(zip(('id', 'en'), info(b))) for b in bloqueados]
ext = open(os.path.join(AQUI, 'ext.js'), encoding='utf-8').read()
ext = ext.replace('/*BLOQUEADOS*/[]', json.dumps(lista, ensure_ascii=False)).replace('/*PLAY_URL*/""', json.dumps(PLAY_URL)).replace('/*N_TOTAL*/0', str(len(scripts)))
open(os.path.join(DIST, 'js', 'ext.js'), 'w', encoding='utf-8').write(ext)
shutil.copy(os.path.join(AQUI, 'ext.css'), os.path.join(DIST, 'css', 'ext.css'))
shutil.copy(os.path.join(AQUI, 'arranque.js'), os.path.join(DIST, 'js', 'arranque.js'))
shutil.copy(os.path.join(AQUI, 'fondo.js'), os.path.join(DIST, 'fondo.js'))

# index.html sin scripts en línea (Chrome no los permite) y solo con los 30 juegos
html = re.sub(r'\s*<script src="js/juegos/[a-z0-9_]+\.js[^"]*"></script>', '', html)
html = html.replace('<script src="js/nativo.js?v=53"></script>', '')
html = re.sub(r'<script src="js/nativo\.js[^"]*"></script>', '', html)
juegos_tags = ''.join(f'\n<script src="js/juegos/{j}.js"></script>' for j in jugables)
html = re.sub(r'<script>\s*App\.arrancar\(\);\s*</script>', juegos_tags + '\n<script src="js/ext.js"></script>\n<script src="js/arranque.js"></script>', html)
html = re.sub(r'\?v=\d+', '', html)
html = html.replace('<link rel="stylesheet" href="css/estilo.css">', '<link rel="stylesheet" href="css/estilo.css">\n<link rel="stylesheet" href="css/ext.css">')
html = html.replace('<title>Juegos sin conexión a internet</title>', '<title>Offline Games</title>')
assert '<script>' not in html
open(os.path.join(DIST, 'index.html'), 'w', encoding='utf-8').write(html)

# íconos de la extensión
for s in (16, 32, 48, 128):
    shutil.copy(os.path.join(AQUI, 'iconos', f'icon{s}.png'), os.path.join(DIST, f'icon{s}.png'))

# idiomas del manifiesto
shutil.copytree(os.path.join(AQUI, '_locales'), os.path.join(DIST, '_locales'))

manifest = {
    'manifest_version': 3,
    'name': '__MSG_nombre__',
    'short_name': 'Offline Games',
    'description': '__MSG_descripcion__',
    'default_locale': 'en',
    'version': VERSION,
    'icons': {str(s): f'icon{s}.png' for s in (16, 32, 48, 128)},
    'action': {'default_title': '__MSG_nombre__', 'default_icon': {str(s): f'icon{s}.png' for s in (16, 32, 48, 128)}},
    'background': {'service_worker': 'fondo.js'},
    'offline_enabled': True,
}
json.dump(manifest, open(os.path.join(DIST, 'manifest.json'), 'w'), indent=2, ensure_ascii=False)

z = os.path.join(AQUI, 'offline-games-chrome.zip')
if os.path.exists(z): os.remove(z)
with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as f:
    for raiz, _, archivos in os.walk(DIST):
        for a in archivos:
            ruta = os.path.join(raiz, a)
            f.write(ruta, os.path.relpath(ruta, DIST))
print('listo', VERSION, len(jugables), 'jugables', len(lista), 'bloqueados', os.path.getsize(z) // 1024, 'KB')

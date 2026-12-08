"""Yeşiltepe yayın derleyicisi.

index.html'deki yerel <script> ve <link rel=stylesheet> sırasını okur,
hepsini tek bir bundle.js ve bundle.css dosyasında birleştirir ve
DostCiftligi-yayin/ klasörüne tek dosya yükleyen index.html yazar.
Ayrıca çevrimdışı çalışma için sw.js (servis çalışanı) üretir.

Kullanım:  python build.py
"""
import io, os, re, shutil, hashlib

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, 'DostCiftligi-yayin')
rd = lambda p: io.open(os.path.join(ROOT, p), encoding='utf-8-sig').read()

html = rd('index.html')
scripts = re.findall(r'<script src="([^"?:]+\.js)(?:\?v=\d+)?"></script>', html)
styles = re.findall(r'<link rel="stylesheet" href="([^"?:]+\.css)(?:\?v=\d+)?">', html)

# Her dosya ayrı bir <script> gibi (satır içi) çalıştırılır: tek indirme,
# ama bir dosyadaki hata diğerlerini durdurmaz (ayrı dosyalardaki gibi).
import json
chunks = ',\n'.join(json.dumps([f, rd(f)], ensure_ascii=False).replace('</', '<\\/') for f in scripts)
js = ("(function(){var F=[\n" + chunks + "\n];for(var i=0;i<F.length;i++){var e=document.createElement('script');"
      "e.textContent=F[i][1]+'\\n//# sourceURL='+F[i][0];document.head.appendChild(e);}})();\n")
css = ''.join(f'\n/* ===== {f} ===== */\n' + rd(f) + '\n' for f in styles)
ver = hashlib.md5((js + css).encode('utf-8')).hexdigest()[:10]

io.open(os.path.join(OUT, 'bundle.js'), 'w', encoding='utf-8').write(js)
io.open(os.path.join(OUT, 'bundle.css'), 'w', encoding='utf-8').write(css)

# index.html: yerel dosyaları tek pakete indir
out = html
first_js = True
def js_sub(m):
    global first_js
    if first_js:
        first_js = False
        return f'<script src="bundle.js?v={ver}"></script>'
    return ''
out = re.sub(r'[ \t]*<script src="[^"?:]+\.js(?:\?v=\d+)?"></script>\n?', js_sub, out)
first_css = True
def css_sub(m):
    global first_css
    if first_css:
        first_css = False
        return f'<link rel="stylesheet" href="bundle.css?v={ver}">\n'
    return ''
out = re.sub(r'<link rel="stylesheet" href="[^"?:]+\.css(?:\?v=\d+)?">\n?', css_sub, out)
sw_reg = ("<script>if('serviceWorker' in navigator&&location.protocol==='https:')"
          "addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));</script>\n")
out = out.replace('</body>', sw_reg + '</body>')
io.open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(out)

# servis çalışanı: sayfa ve paket ağdan gelir (güncel kalsın), ağ yoksa önbellekten
assets = ['./', 'index.html', 'bundle.js', 'bundle.css', 'manifest.json', 'favicon.svg', 'favicon-32.png', 'icon-192.png', 'icon-512.png']
for a in ['worldmap.png', 'map.png']:
    if os.path.exists(os.path.join(ROOT, a)): assets.append(a)
# bina resimleri (assets/village)
VDIR = os.path.join(ROOT, 'assets', 'village')
if os.path.isdir(VDIR):
    for f in sorted(os.listdir(VDIR)):
        if f.lower().endswith('.png'): assets.append('assets/village/' + f)
sw = f"""const CACHE = 'yesiltepe-{ver}';
const ASSETS = {assets!r};
self.addEventListener('install', e => {{ e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); }});
self.addEventListener('activate', e => {{ e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); }});
self.addEventListener('fetch', e => {{
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // bu sürüme ait paket (bundle.js?v=...) ve resimler önbellekten anında gelir: her açılışta 1.5 MB yeniden inmez.
  // Önbellek her derlemede yenilendiği için eski dosya kalmaz; sayfanın kendisi her zaman önce ağdan denenir.
  if (u.searchParams.get('v') === '{ver}' || /\\.(png|webp|svg)$/i.test(u.pathname))
    return e.respondWith(caches.open(CACHE).then(ca => ca.match(e.request, {{ ignoreSearch: true }}).then(hit => hit || fetch(e.request).then(r => {{ if (r.ok) ca.put(e.request, r.clone()); return r; }}))));
  e.respondWith(fetch(e.request).then(r => {{ const c = r.clone(); caches.open(CACHE).then(ca => ca.put(e.request, c)); return r; }}).catch(() => caches.match(e.request, {{ ignoreSearch: true }})));
}});
"""
io.open(os.path.join(OUT, 'sw.js'), 'w', encoding='utf-8').write(sw)

# görseller ve manifest
for f in os.listdir(ROOT):
    if f.lower().endswith(('.png', '.svg', '.json', '.jpg', '.webp')) and f != 'package.json':
        shutil.copy2(os.path.join(ROOT, f), os.path.join(OUT, f))
if os.path.isdir(VDIR):
    os.makedirs(os.path.join(OUT, 'assets', 'village'), exist_ok=True)
    for f in os.listdir(VDIR):
        if f.lower().endswith('.png'): shutil.copy2(os.path.join(VDIR, f), os.path.join(OUT, 'assets', 'village', f))
print(f'{len(scripts)} script + {len(styles)} css -> bundle (v {ver}), {len(js)//1024} KB js, {len(css)//1024} KB css')

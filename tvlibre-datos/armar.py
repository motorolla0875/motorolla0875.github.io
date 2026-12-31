#!/usr/bin/env python3
"""Robot de datos de la app de TV y cine gratis (versión pública y legal).

Corre en GitHub Actions todos los días:
  1. Canales: toma la lista Free-TV (solo canales gratis y oficiales), saca lo dudoso,
     prueba cada señal y averigua el video en vivo de los canales de YouTube.
  2. Películas: arma el catálogo de cine de dominio público de Internet Archive.
Escribe tvlibre/datos/canales.json y tvlibre/datos/peliculas.json.
"""
import json, re, os, sys, time, urllib.request, urllib.parse, ipaddress
from concurrent.futures import ThreadPoolExecutor

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SALIDA = os.path.join(RAIZ, "tvlibre", "datos")
os.makedirs(SALIDA, exist_ok=True)
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36"
ORIGEN = "https://motorolla0875.github.io"


def bajar(url, t=15, cab=None, n=None):
    h = {"User-Agent": UA}
    if cab: h.update(cab)
    r = urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=t)
    return r, (r.read(n) if n else r.read())


def leer_excluir():
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "excluir.txt")
    if not os.path.exists(p): return []
    return [l.strip().lower() for l in open(p, encoding="utf-8") if l.strip() and not l.startswith("#")]


# ---------------------------------------------------------------- canales
def leer_freetv():
    _, d = bajar("https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8", 30)
    lineas = d.decode("utf-8", "replace").splitlines()
    out = []
    for i, l in enumerate(lineas):
        if not l.startswith("#EXTINF") or i + 1 >= len(lineas): continue
        url = lineas[i + 1].strip()
        at = dict(re.findall(r'([\w-]+)="([^"]*)"', l))
        nombre = l.rsplit(",", 1)[-1].strip()
        out.append({
            "nombre": re.sub(r"\s*[ⓈⒼⓎⓉ]", "", nombre).strip(),
            "hd": "Ⓢ" not in nombre, "geo": "Ⓖ" in nombre,
            "logo": at.get("tvg-logo", ""), "tid": at.get("tvg-id", ""),
            "pais": (at.get("tvg-country", "") or "").upper()[:2],
            "grupo": at.get("group-title", ""), "url": url,
        })
    return out


def base_iptvorg():
    """Categorías e idiomas de cada canal (base de datos abierta de iptv-org)."""
    cats, idi = {}, {}
    try:
        _, d = bajar("https://iptv-org.github.io/api/channels.json", 60)
        for c in json.loads(d):
            cats[c["id"].lower()] = c.get("categories") or []
            if c.get("is_nsfw"): cats[c["id"].lower()] = ["xxx"]
    except Exception as e:
        print("sin base iptv-org:", e)
    try:
        _, d = bajar("https://iptv-org.github.io/api/feeds.json", 60)
        for f in json.loads(d):
            if f.get("languages"): idi.setdefault(f["channel"].lower(), f["languages"])
    except Exception as e:
        print("sin feeds iptv-org:", e)
    return cats, idi


def es_ip(host):
    try: ipaddress.ip_address(host); return True
    except ValueError: return False


YT_DEBUG = []
def yt_vivo(url):
    """Devuelve el id del video en vivo de un canal de YouTube (o None)."""
    try:
        r, d = bajar(url, 15, {"Accept-Language": "es-AR,es;q=0.9", "Cookie": "CONSENT=YES+cb.20210328-17-p0.es+FX+000; SOCS=CAESEwgDEgk0ODE3Nzk3MjQaAmVzIAEaBgiA_LyaBg"})
        s = d.decode("utf-8", "replace")
        vivo = any(x in s for x in ('"isLiveNow":true', '"isLive":true', '"isLiveContent":true', 'hlsManifestUrl'))
        m = (re.search(r'rel="canonical" href="https://(?:www|m)\.youtube\.com/watch\?v=([\w-]{11})', s)
             or re.search(r'og:url" content="https://(?:www|m)\.youtube\.com/watch\?v=([\w-]{11})', s)
             or re.search(r'"videoDetails":\{"videoId":"([\w-]{11})"', s)
             or re.search(r'"currentVideoEndpoint":\{[^{}]*?"videoId":"([\w-]{11})"', s)
             or re.compile(r'"videoId":"([\w-]{11})"').search(s, max(0, s.find("ytInitialPlayerResponse"))))
        if not (vivo and m): return None
        if '"playableInEmbed":false' in s: return None
        return m.group(1)
    except Exception as e:
        return None


def _cors(r):
    return r.headers.get("Access-Control-Allow-Origin", "") in ("*", ORIGEN)


def probar_hls(url):
    """La señal anda si responde una lista m3u8. Anota si se puede ver desde la web:
    el navegador necesita permiso (CORS) en la lista, en la sublista y en los pedacitos de video."""
    try:
        r, d = bajar(url, 12, {"Origin": ORIGEN}, 65536)
        if b"#EXTM3U" not in d: return None
        web = _cors(r)
        base = r.geturl()
        txt = d.decode("utf-8", "replace")
        if web and "#EXT-X-STREAM-INF" in txt:
            sub = next((l.strip() for l in txt.splitlines() if l.strip() and not l.startswith("#")), None)
            if sub:
                base = urllib.parse.urljoin(base, sub)
                r2, d2 = bajar(base, 12, {"Origin": ORIGEN}, 65536)
                web = _cors(r2); base = r2.geturl(); txt = d2.decode("utf-8", "replace")
        if web:
            seg = next((l.strip() for l in txt.splitlines() if l.strip() and not l.startswith("#")), None)
            if seg:
                try:
                    r3, _ = bajar(urllib.parse.urljoin(base, seg), 12, {"Origin": ORIGEN, "Range": "bytes=0-1023"}, 1024)
                    web = _cors(r3)
                except Exception:
                    web = False
        return {"web": web}
    except Exception:
        return None


CATS_OK = {"general", "news", "sports", "documentary", "kids", "animation", "music", "movies",
           "entertainment", "culture", "education", "science", "travel", "cooking", "lifestyle",
           "series", "comedy", "classic", "family", "outdoor", "weather", "business", "auto",
           "relax", "legislative"}
CATS_NO = {"religious", "xxx", "shop"}


def canales():
    lista = leer_freetv()
    cats, idi = base_iptvorg()
    excl = leer_excluir()
    cand = []
    for c in lista:
        g = c["grupo"]
        u = c["url"]
        host = urllib.parse.urlparse(u).hostname or ""
        if g.lower().startswith(("vod", "invalid")): continue
        if not u.startswith("https://"): continue  # sin https no se puede ver de forma segura
        if es_ip(host): continue                    # señales desde IP sueltas = retransmisiones no oficiales
        if "twitch.tv" in host: continue
        if any(x in (c["nombre"].lower() + " " + u.lower()) for x in excl): continue
        cc = [x for x in cats.get(c["tid"].lower(), [])]
        if any(x in CATS_NO for x in cc): continue
        c["cats"] = [x for x in cc if x in CATS_OK] or (["news"] if "news" in g.lower() else ["general"])
        c["idiomas"] = idi.get(c["tid"].lower(), [])
        if not c["pais"] and "(" in g: c["pais"] = ""
        cand.append(c)

    def chequear(c):
        h = urllib.parse.urlparse(c["url"]).hostname or ""
        if "youtube.com" in h:
            v = yt_vivo(c["url"])
            if not v: return None
            return {"t": "yt", "v": v, "web": True}
        if ".m3u8" in c["url"] or "m3u8" in c["url"]:
            p = probar_hls(c["url"])
            if not p: return None
            return {"t": "hls", "web": p["web"]}
        return None

    with ThreadPoolExecutor(40) as ex:
        res = list(ex.map(chequear, cand))
    out = []
    for c, r in zip(cand, res):
        if not r: continue
        item = {"n": c["nombre"], "l": c["logo"], "p": c["pais"], "c": c["cats"], "hd": c["hd"],
                "t": r["t"], "w": r["web"]}
        if c["idiomas"]: item["i"] = c["idiomas"][:2]
        if c["geo"]: item["g"] = 1
        if r["t"] == "yt": item["v"] = r["v"]
        else: item["u"] = c["url"]
        out.append(item)
    print(f"canales: {len(lista)} en Free-TV, {len(cand)} pasan el filtro, {len(out)} andan")
    return out


# ---------------------------------------------------------------- películas
GENEROS = [
    ("terror", ["horror", "terror", "zombie", "vampire", "monster", "ghost"]),
    ("ciencia_ficcion", ["science fiction", "sci-fi", "sci fi", "space", "alien"]),
    ("western", ["western", "cowboy"]),
    ("policial", ["film noir", "noir", "crime", "detective", "mystery", "gangster", "thriller"]),
    ("comedia", ["comedy", "comedies", "funny"]),
    ("aventura", ["adventure", "action", "war", "swashbuckler"]),
    ("romance", ["romance", "romantic"]),
    ("drama", ["drama"]),
]


def ia_buscar(q, filas, campos="identifier,title,year,description,downloads,subject,collection,runtime"):
    url = "https://archive.org/advancedsearch.php?" + urllib.parse.urlencode(
        {"q": q, "fl[]": campos.split(","), "sort[]": "downloads desc", "rows": filas, "page": 1, "output": "json"}, doseq=True)
    _, d = bajar(url, 60)
    return json.loads(d)["response"]["docs"]


def ia_archivo(ident):
    """Elige el mejor archivo de video que se pueda ver en el navegador (mp4 h.264)."""
    try:
        _, d = bajar(f"https://archive.org/metadata/{ident}/files", 20)
        fs = json.loads(d).get("result", [])
    except Exception:
        return None
    mp4 = [f for f in fs if f.get("name", "").lower().endswith(".mp4")]
    if not mp4: return None
    def puntaje(f):
        n = f["name"].lower(); s = int(f.get("size", 0) or 0)
        pref = 0 if ("512kb" in n or "h.264" in (f.get("format", "").lower())) else 1
        return (pref, -s if pref else s)
    # preferimos el h.264 de calidad media (carga rápido) y si no, el mp4 más chico
    f = sorted(mp4, key=puntaje)[0]
    return f["name"]


def texto(x):
    if isinstance(x, list): x = " ".join(map(str, x))
    x = re.sub(r"<[^>]+>", " ", str(x or ""))
    return re.sub(r"\s+", " ", x).strip()


SUBS = r"(spanish subtitles|subt[ií]tulos en espa|subtitulad|subs? (en )?espa|vose|v\.o\.s\.e)"
# películas y series conocidas que tienen dueño aunque alguien las haya subido
CON_DUENO = ("frankenstein", "dracula", "drácula", "invisible man", "hombre invisible", "wolf man", "hombre lobo",
             "the mummy", "la momia", "king kong", "gilda", "farscape", "star wars", "sabrina", "doblada", "doblaje",
             "1080p", "night of the hunter", "noche del cazador", "night of the living dead (colorized", "casablanca", "wizard of oz", "mago de oz")

CURADAS = {"feature_films", "silent_films", "film_noir", "SciFi_Horror", "classic_cartoons", "classic_tv"}

PERSONAJES = [("popeye", "Popeye"), ("betty boop", "Betty Boop"), ("superman", "Superman"),
              ("bugs bunny", "Looney Tunes"), ("daffy", "Looney Tunes"), ("porky", "Looney Tunes"),
              ("looney", "Looney Tunes"), ("merrie melod", "Looney Tunes"), ("felix", "El Gato Félix"),
              ("mighty mouse", "Super Ratón"), ("woody", "El Pájaro Loco"), ("casper", "Casper"),
              ("little lulu", "La Pequeña Lulú"), ("tom and jerry", "Tom y Jerry (Van Beuren)"),
              ("color classic", "Color Classics"), ("private snafu", "Private Snafu")]


def peliculas():
    docs = []
    vistos = set()
    M = "mediatype:movies"
    ES = "(language:spa OR language:spanish OR language:español OR language:espanol OR language:castellano)"
    DIB = "(collection:classic_cartoons OR collection:animationandcartoons)"
    consultas = [
        # clásicos subtitulados al español
        (f'(collection:feature_films OR collection:film_noir OR collection:SciFi_Horror OR collection:silent_films) AND {M} AND (title:"spanish subtitles" OR title:subtitulada OR title:"subtitulos" OR title:"subtítulos" OR description:"subtítulos en español" OR description:"spanish subtitles")', 400, None),
        # cine en español (colecciones curadas de dominio público)
        (f"{ES} AND (collection:feature_films OR collection:silent_films OR collection:film_noir OR collection:SciFi_Horror OR collection:classic_tv) AND {M}", 400, None),
        # cine en inglés
        (f"collection:feature_films AND {M}", 1200, None),
        (f"collection:silent_films AND {M}", 200, "mudo"),
        (f"collection:film_noir AND {M}", 150, "policial"),
        (f"collection:SciFi_Horror AND {M}", 200, None),
        # dibujos animados clásicos, de todo tipo
        (f"collection:classic_cartoons AND {M}", 1000, "dibujos"),
    ]
    for personaje in ["popeye", "betty boop", "superman", "bugs bunny", "daffy duck", "porky pig", "felix the cat",
                      "mighty mouse", "woody woodpecker", "casper", "little lulu", "tom and jerry", "color classics",
                      "merrie melodies", "looney tunes", "fleischer", "van beuren", "noveltoons", "terrytoons",
                      "gabby", "raggedy ann", "andy panda", "heckle and jeckle", "private snafu", "ub iwerks", "flip the frog"]:
        consultas.append((f'{DIB} AND {M} AND (title:"{personaje}" OR subject:"{personaje}")', 120, "dibujos"))
    for q, n, forz in consultas:
        try:
            for d in ia_buscar(q, n, "identifier,title,year,description,downloads,subject,collection,runtime,language,licenseurl"):
                if d["identifier"] in vistos: continue
                vistos.add(d["identifier"]); d["_forz"] = forz; docs.append(d)
        except Exception as e:
            print("falló búsqueda", q, e)
    print("películas candidatas:", len(docs))

    PROHIBIDO = ("sex", "pleasure", "nudis", "nude", "burlesque", "strip", "erotic", "marihuana", "marijuana", "reefer",
                 "cocaine", "narcotic", "dope", "hitler", "nazi", "propaganda", "triumph of the will", "kkk")

    def armar(d):
        t = (texto(d.get("title")) + " " + texto(d.get("subject"))).lower()
        if any(x in t for x in PROHIBIDO): return None
        # derechos: con licencia libre declarada (dominio público o Creative Commons) va siempre;
        # si no, solo películas hasta 1964 (las de EE.UU. de esa época que no se renovaron son de dominio público)
        lic = texto(d.get("licenseurl")).lower()
        anio = str(d.get("year") or "")[:4]
        libre = "publicdomain" in lic or "creativecommons" in lic
        cols = set(d.get("collection") or []) if isinstance(d.get("collection"), list) else {texto(d.get("collection"))}
        curada = bool(cols & CURADAS)
        suj0 = texto(d.get("subject")).lower() + " " + texto(d.get("title")).lower()
        if any(x in suj0 for x in CON_DUENO): return None
        if d["_forz"] == "dibujos":
            pers = any(k in suj0 for k, _ in PERSONAJES)
            if anio.isdigit() and int(anio) > 1964 and not libre: return None
            if not anio and not (curada or pers): return None
            if anio.isdigit() and int(anio) > 1950 and not curada and not pers: return None
        else:
            if not anio.isdigit(): return None
            if int(anio) > 1964 and not libre: return None
            if not curada: return None
        tt0 = (texto(d.get("title")) + " " + texto(d.get("description"))).lower()
        lg0 = texto(d.get("language")).lower()
        # películas habladas en español después de 1929 casi siempre siguen con dueño: solo van las subtituladas
        if re.search(r"\b(spa|spanish|español|espanol|castellano)\b", lg0) and not re.search(SUBS, tt0) and not (anio.isdigit() and int(anio) < 1929):
            return None
        a = ia_archivo(d["identifier"])
        if not a: return None
        suj = texto(d.get("subject")).lower() + " " + texto(d.get("title")).lower()
        gen = d["_forz"]
        if not gen:
            for g, claves in GENEROS:
                if any(k in suj for k in claves): gen = g; break
        y = str(d.get("year") or "")[:4]
        if not gen and y.isdigit() and int(y) < 1929: gen = "mudo"
        desc = texto(d.get("description"))
        if len(desc) > 420: desc = desc[:417].rsplit(" ", 1)[0] + "…"
        lg = texto(d.get("language")).lower()
        tt = (texto(d.get("title")) + " " + texto(d.get("description"))).lower()
        subt = bool(re.search(SUBS, tt))
        idioma = "es" if re.search(r"\b(spa|spanish|español|espanol|castellano)\b", lg) else ("en" if (not lg or re.search(r"\b(eng|english|en)\b", lg)) else "otro")
        r = {"id": d["identifier"], "n": texto(d.get("title"))[:90], "y": y, "g": gen or "drama",
             "d": desc, "a": a, "dl": int(d.get("downloads") or 0), "l": "es" if subt else idioma}
        if subt: r["sub"] = 1
        if gen == "dibujos":
            for clave, nombre in PERSONAJES:
                if clave in suj: r["s"] = nombre; break
        return r

    with ThreadPoolExecutor(16) as ex:
        res = [r for r in ex.map(armar, docs) if r]
    res.sort(key=lambda r: -r["dl"])
    print("películas que se pueden ver:", len(res), "| español:", sum(r["l"] == "es" for r in res), "| dibujos:", sum(r["g"] == "dibujos" for r in res))
    return res


if __name__ == "__main__":
    que = sys.argv[1:] or ["canales", "peliculas"]
    t0 = time.time()
    if "canales" in que:
        cs = canales()
        if len(cs) > 50:
            json.dump({"actualizado": time.strftime("%Y-%m-%d"), "canales": cs},
                      open(os.path.join(SALIDA, "canales.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    if "peliculas" in que:
        ps = peliculas()
        if len(ps) > 50:
            json.dump({"actualizado": time.strftime("%Y-%m-%d"), "peliculas": ps},
                      open(os.path.join(SALIDA, "peliculas.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    print(f"listo en {time.time()-t0:.0f}s")

# Adhani en App Store Connect: suscripción Premium (anual con prueba gratis y mensual).
# Usa la clave ASC (secretos del repo). No imprime ningún secreto.
import os, sys, time, json, hashlib, jwt, requests

BUNDLE = "com.dmithbuilds.adhani"
BASE = "https://api.appstoreconnect.apple.com/v1"
HERE = os.path.dirname(os.path.abspath(__file__))
ONLY = sys.argv[1] if len(sys.argv) > 1 else "status"
TRIAL = os.environ.get("TRIAL", "ONE_WEEK")
GROUP = "Adhani Premium"
SUBS = [
    {"pid": "adhani_premium_anual", "name": "Adhani Premium Yearly", "period": "ONE_YEAR", "price": "19.99", "level": 1, "trial": True},
    {"pid": "adhani_premium_mensual", "name": "Adhani Premium Monthly", "period": "ONE_MONTH", "price": "3.99", "level": 2, "trial": False},
]
# nombre del grupo, nombre anual, nombre mensual, descripción (máx. 45 letras)
LOC = {
    "en-US": ("Adhani Premium", "Premium Yearly", "Premium Monthly", "Full Azan, Quran, Qibla and more, no ads"),
    "es-MX": ("Adhani Premium", "Premium Anual", "Premium Mensual", "Azan, Corán, Qibla y más, sin anuncios"),
    "ar-SA": ("أذاني بريميوم", "بريميوم سنوي", "بريميوم شهري", "الأذان والقرآن والقبلة والمزيد بلا إعلانات"),
    "tr": ("Adhani Premium", "Yıllık Premium", "Aylık Premium", "Ezan, Kur'an, kıble ve fazlası, reklamsız"),
    "id": ("Adhani Premium", "Premium Tahunan", "Premium Bulanan", "Adzan, Qur'an, kiblat & lainnya, tanpa iklan"),
    "ms": ("Adhani Premium", "Premium Tahunan", "Premium Bulanan", "Azan, Al-Quran, kiblat & lagi, tanpa iklan"),
    "fr-FR": ("Adhani Premium", "Premium annuel", "Premium mensuel", "Adhan, Coran, Qibla et plus, sans pub"),
    "de-DE": ("Adhani Premium", "Premium jährlich", "Premium monatlich", "Adhan, Koran, Qibla und mehr, ohne Werbung"),
    "bn-BD": ("Adhani প্রিমিয়াম", "বার্ষিক প্রিমিয়াম", "মাসিক প্রিমিয়াম", "আজান, কুরআন, কিবলা ও আরও, বিজ্ঞাপন নেই"),
}
REVIEW_NOTE = ("Auto-renewable subscription. The paywall appears right after the welcome screen and when tapping any locked feature "
               "(Quran, Qibla, My prayers, Tasbih, Duas, Ramadan). Without a subscription the app shows today's prayer times. "
               "'Restore' is on the paywall and in More > Adhani Premium.")

def token():
    return jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": int(time.time()), "exp": int(time.time()) + 1100, "aud": "appstoreconnect-v1"},
                      os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})
TOK = [token(), time.time()]
def H():
    if time.time() - TOK[1] > 900: TOK[0], TOK[1] = token(), time.time()
    return {"Authorization": "Bearer " + TOK[0], "Content-Type": "application/json"}
def call(m, path, body=None, ok=(200, 201, 204), quiet=False):
    url = path if path.startswith("http") else BASE + path
    for i in range(5):
        r = requests.request(m, url, headers=H(), data=json.dumps(body) if body else None, timeout=60)
        if r.status_code == 429 or r.status_code >= 500: time.sleep(5 * (i + 1)); continue
        break
    if r.status_code not in ok:
        if not quiet: print("ERROR", m, path.split("?")[0][-60:], r.status_code, r.text[:600])
        return None
    return r.json() if r.text else {}
def rel(t, i): return {"data": {"type": t, "id": i}}
def pages(url):
    out = []
    while url:
        r = call("GET", url)
        if not r: break
        out += r["data"]; url = r.get("links", {}).get("next")
    return out

def app_id():
    r = call("GET", f"/apps?filter[bundleId]={BUNDLE}")
    return r["data"][0]["id"]

def status():
    a = app_id(); print("app", a)
    for v in pages(f"/apps/{a}/appStoreVersions?limit=10"):
        print("versión", v["attributes"]["versionString"], v["attributes"].get("appStoreState"))
    for x in pages(f"/apps/{a}/inAppPurchasesV2?limit=50"):
        print("compra", x["attributes"]["productId"], x["attributes"].get("state"))
    for g in pages(f"/apps/{a}/subscriptionGroups?limit=20"):
        print("grupo", g["attributes"]["referenceName"])
        for s in pages(f"/subscriptionGroups/{g['id']}/subscriptions?limit=20"):
            print("  suscripción", s["attributes"]["productId"], s["attributes"].get("state"))
    b = call("GET", f"/builds?filter[app]={a}&sort=-uploadedDate&limit=3")
    for x in (b or {"data": []})["data"]:
        print("build", x["attributes"].get("version"), x["attributes"].get("processingState"))

def territories():
    return [x["id"] for x in pages("/territories?limit=200")]

def subs():
    a = app_id()
    gs = [g for g in pages(f"/apps/{a}/subscriptionGroups?limit=20") if g["attributes"]["referenceName"] == GROUP]
    if gs: gid = gs[0]["id"]; print("grupo ya existe")
    else:
        r = call("POST", "/subscriptionGroups", {"data": {"type": "subscriptionGroups", "attributes": {"referenceName": GROUP}, "relationships": {"app": rel("apps", a)}}})
        gid = r["data"]["id"]; print("grupo creado")
    have = {x["attributes"]["locale"] for x in pages(f"/subscriptionGroups/{gid}/subscriptionGroupLocalizations?limit=50")}
    for loc, v in LOC.items():
        if loc in have: continue
        r = call("POST", "/subscriptionGroupLocalizations", {"data": {"type": "subscriptionGroupLocalizations", "attributes": {"locale": loc, "name": v[0], "customAppName": None},
                 "relationships": {"subscriptionGroup": rel("subscriptionGroups", gid)}}})
        print("grupo idioma", loc, "ok" if r is not None else "fallo")
    ex = {s["attributes"]["productId"]: s["id"] for s in pages(f"/subscriptionGroups/{gid}/subscriptions?limit=20")}
    terr = territories()
    for i, S in enumerate(SUBS):
        sid = ex.get(S["pid"])
        if not sid:
            r = call("POST", "/subscriptions", {"data": {"type": "subscriptions", "attributes": {"name": S["name"], "productId": S["pid"], "subscriptionPeriod": S["period"],
                     "familySharable": False, "reviewNote": REVIEW_NOTE, "groupLevel": S["level"]}, "relationships": {"group": rel("subscriptionGroups", gid)}}})
            if not r: continue
            sid = r["data"]["id"]; print("suscripción creada", S["pid"])
        else: print("suscripción ya existe", S["pid"])
        have = {x["attributes"]["locale"] for x in pages(f"/subscriptions/{sid}/subscriptionLocalizations?limit=50")}
        for loc, v in LOC.items():
            if loc in have: continue
            r = call("POST", "/subscriptionLocalizations", {"data": {"type": "subscriptionLocalizations", "attributes": {"locale": loc, "name": v[1 + i], "description": v[3]},
                     "relationships": {"subscription": rel("subscriptions", sid)}}})
            print("  idioma", loc, "ok" if r is not None else "fallo")
        # países
        r = call("POST", "/subscriptionAvailabilities", {"data": {"type": "subscriptionAvailabilities", "attributes": {"availableInNewTerritories": True},
                 "relationships": {"subscription": rel("subscriptions", sid), "availableTerritories": {"data": [{"type": "territories", "id": t} for t in terr]}}}}, quiet=True)
        print("  países", len(terr), "ok" if r is not None else "(ya estaban o falló)")
        # precios: base Estados Unidos y el equivalente de Apple en cada país
        cur = pages(f"/subscriptions/{sid}/prices?limit=200&include=territory")
        if len(cur) >= len(terr) - 5: print("  precios ya cargados", len(cur))
        else:
            pts = pages(f"/subscriptions/{sid}/pricePoints?filter[territory]=USA&limit=200")
            us = [p for p in pts if p["attributes"]["customerPrice"] == S["price"]]
            if not us: print("  no encontré el precio", S["price"]); continue
            eq = pages(f"/subscriptionPricePoints/{us[0]['id']}/equalizations?limit=200&include=territory")
            allp = [(("USA"), us[0]["id"])] + [(p["relationships"]["territory"]["data"]["id"], p["id"]) for p in eq]
            done = 0
            for t, pp in allp:
                r = call("POST", "/subscriptionPrices", {"data": {"type": "subscriptionPrices", "attributes": {"startDate": None, "preserveCurrentPrice": False},
                         "relationships": {"subscription": rel("subscriptions", sid), "subscriptionPricePoint": rel("subscriptionPricePoints", pp), "territory": rel("territories", t)}}}, quiet=True)
                if r is not None: done += 1
            print("  precio", S["price"], "en", done, "países")
        # prueba gratis (solo el anual)
        if S["trial"]:
            ofs = pages(f"/subscriptions/{sid}/introductoryOffers?limit=200")
            if ofs: print("  prueba gratis ya cargada en", len(ofs), "países")
            else:
                r = call("POST", "/subscriptionIntroductoryOffers", {"data": {"type": "subscriptionIntroductoryOffers",
                         "attributes": {"duration": TRIAL, "offerMode": "FREE_TRIAL", "numberOfPeriods": 1, "startDate": None},
                         "relationships": {"subscription": rel("subscriptions", sid)}}}, quiet=True)
                if r is not None: print("  prueba gratis", TRIAL, "ok (todos los países)")
                else:
                    n = 0
                    for t in terr:
                        r = call("POST", "/subscriptionIntroductoryOffers", {"data": {"type": "subscriptionIntroductoryOffers",
                                 "attributes": {"duration": TRIAL, "offerMode": "FREE_TRIAL", "numberOfPeriods": 1, "startDate": None},
                                 "relationships": {"subscription": rel("subscriptions", sid), "territory": rel("territories", t)}}}, quiet=True)
                        if r is not None: n += 1
                    print("  prueba gratis", TRIAL, "en", n, "países")
        # captura para la revisión
        rr = call("GET", f"/subscriptions/{sid}/appStoreReviewScreenshot", ok=(200, 404), quiet=True)
        if rr and rr.get("data"): print("  captura ya está")
        else:
            path = os.path.join(HERE, "sub-review.png"); data = open(path, "rb").read()
            r = call("POST", "/subscriptionAppStoreReviewScreenshots", {"data": {"type": "subscriptionAppStoreReviewScreenshots",
                     "attributes": {"fileSize": len(data), "fileName": "sub-review.png"}, "relationships": {"subscription": rel("subscriptions", sid)}}})
            if r:
                sh = r["data"]
                for op in sh["attributes"]["uploadOperations"]:
                    hd = {h["name"]: h["value"] for h in op.get("requestHeaders", [])}
                    requests.request(op["method"], op["url"], headers=hd, data=data[op["offset"]: op["offset"] + op["length"]], timeout=120)
                r = call("PATCH", f"/subscriptionAppStoreReviewScreenshots/{sh['id']}", {"data": {"type": "subscriptionAppStoreReviewScreenshots", "id": sh["id"],
                         "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()}}})
                print("  captura", "ok" if r is not None else "fallo")
    for s in pages(f"/subscriptionGroups/{gid}/subscriptions?limit=20"):
        print("estado", s["attributes"]["productId"], s["attributes"].get("state"))

def build():
    a = app_id()
    b = call("GET", f"/builds?filter[app]={a}&sort=-uploadedDate&limit=1")
    if not (b and b["data"]): print("sin compilación"); return
    bd = b["data"][0]; print("build", bd["attributes"].get("version"), bd["attributes"].get("processingState"))
    if bd["attributes"].get("processingState") == "VALID":
        call("PATCH", f"/builds/{bd['id']}", {"data": {"type": "builds", "id": bd["id"], "attributes": {"usesNonExemptEncryption": False}}}, ok=(200, 409))
        print("lista para TestFlight")

def trial():
    # cambia la prueba gratis del anual: borra la que hay y crea la nueva (TRIAL) en todos los países
    a = app_id()
    for g in pages(f"/apps/{a}/subscriptionGroups?limit=20"):
        for s in pages(f"/subscriptionGroups/{g['id']}/subscriptions?limit=20"):
            if s["attributes"]["productId"] != "adhani_premium_anual": continue
            sid = s["id"]; ofs = pages(f"/subscriptions/{sid}/introductoryOffers?limit=200")
            d = 0
            for o in ofs:
                if call("DELETE", f"/subscriptionIntroductoryOffers/{o['id']}", quiet=True) is not None: d += 1
            print("pruebas viejas borradas", d, "de", len(ofs))
            n = 0
            for t in territories():
                r = call("POST", "/subscriptionIntroductoryOffers", {"data": {"type": "subscriptionIntroductoryOffers",
                         "attributes": {"duration": TRIAL, "offerMode": "FREE_TRIAL", "numberOfPeriods": 1, "startDate": None},
                         "relationships": {"subscription": rel("subscriptions", sid), "territory": rel("territories", t)}}}, quiet=True)
                if r is not None: n += 1
            print("prueba gratis", TRIAL, "en", n, "países")
    # capturas de revisión nuevas (la pantalla cambió)
    for g in pages(f"/apps/{a}/subscriptionGroups?limit=20"):
        for s in pages(f"/subscriptionGroups/{g['id']}/subscriptions?limit=20"):
            rr = call("GET", f"/subscriptions/{s['id']}/appStoreReviewScreenshot", ok=(200, 404), quiet=True)
            if rr and rr.get("data"): call("DELETE", f"/subscriptionAppStoreReviewScreenshots/{rr['data']['id']}", quiet=True)
    subs()

STAGES = {"status": status, "subs": subs, "build": build, "trial": trial}
for s in ONLY.split(","):
    STAGES[s]()
print("FIN")

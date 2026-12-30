# Configura Piano Game 3: Music Game en App Store Connect por la API (igual que en Google Play).
# Usa la clave ASC (secretos del repo). No imprime ningun secreto.
import os, sys, time, json, jwt, requests

APP = "6853229339"
BUNDLE = "com.dmithbuilds.pianogame3"
BASE = "https://api.appstoreconnect.apple.com/v1"
HERE = os.path.dirname(os.path.abspath(__file__))
ONLY = sys.argv[1] if len(sys.argv) > 1 else "all"

def token():
    k = os.environ["ASC_KEY_P8"]
    return jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": int(time.time()), "exp": int(time.time()) + 1100,
                       "aud": "appstoreconnect-v1"}, k, algorithm="ES256",
                      headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})

TOK = [token(), time.time()]
def H():
    if time.time() - TOK[1] > 900: TOK[0], TOK[1] = token(), time.time()
    return {"Authorization": "Bearer " + TOK[0], "Content-Type": "application/json"}

def call(m, path, body=None, ok=(200, 201, 204)):
    url = path if path.startswith("http") else BASE + path
    for i in range(4):
        r = requests.request(m, url, headers=H(), data=json.dumps(body) if body else None, timeout=60)
        if r.status_code == 429 or r.status_code >= 500: time.sleep(5 * (i + 1)); continue
        break
    if r.status_code not in ok:
        print("ERROR", m, path, r.status_code, r.text[:800]); return None
    return r.json() if r.text else {}

def rel(t, i): return {"data": {"type": t, "id": i}}


# ---------------- bundle ID con Game Center ----------------
def bundle():
    r = call("GET", f"/bundleIds?filter[identifier]={BUNDLE}")
    ex = [x for x in r["data"] if x["attributes"]["identifier"] == BUNDLE]
    if ex: bid = ex[0]["id"]; print("bundle ya existe", bid)
    else:
        r = call("POST", "/bundleIds", {"data": {"type": "bundleIds", "attributes": {"identifier": BUNDLE, "name": "Piano Game 3", "platform": "IOS"}}})
        bid = r["data"]["id"]; print("bundle creado", bid)
    caps = [x["attributes"]["capabilityType"] for x in (call("GET", f"/bundleIds/{bid}/bundleIdCapabilities") or {"data": []})["data"]]
    print("capacidades", caps)
    for c in ("GAME_CENTER", "IN_APP_PURCHASE"):
        if c not in caps:
            r = call("POST", "/bundleIdCapabilities", {"data": {"type": "bundleIdCapabilities", "attributes": {"capabilityType": c},
                     "relationships": {"bundleId": rel("bundleIds", bid)}}})
            print("capacidad", c, "ok" if r is not None else "fallo")

def findapp():
    r = call("GET", f"/apps?filter[bundleId]={BUNDLE}")
    for x in r["data"]: print("APP", x["id"], x["attributes"]["name"], x["attributes"]["sku"])


def upload_image(kind, loc_rel_type, loc_id, path):
    data = open(path, "rb").read()
    r = call("POST", f"/{kind}", {"data": {"type": kind, "attributes": {"fileSize": len(data), "fileName": os.path.basename(path)},
             "relationships": {loc_rel_type[0]: rel(loc_rel_type[1], loc_id)}}})
    if not r: return False
    img = r["data"]
    for op in img["attributes"]["uploadOperations"]:
        hd = {h["name"]: h["value"] for h in op.get("requestHeaders", [])}
        chunk = data[op["offset"]: op["offset"] + op["length"]]
        rr = requests.request(op["method"], op["url"], headers=hd, data=chunk, timeout=120)
        if rr.status_code >= 300: print("ERROR subida", rr.status_code); return False
    r = call("PATCH", f"/{kind}/{img['id']}", {"data": {"type": kind, "id": img["id"], "attributes": {"uploaded": True}}})
    return r is not None

def upload_shot(set_id, path):
    data = open(path, "rb").read()
    r = call("POST", "/appScreenshots", {"data": {"type": "appScreenshots", "attributes": {"fileSize": len(data), "fileName": os.path.basename(path)},
             "relationships": {"appScreenshotSet": rel("appScreenshotSets", set_id)}}})
    if not r: return False
    sh = r["data"]
    for op in sh["attributes"]["uploadOperations"]:
        hd = {h["name"]: h["value"] for h in op.get("requestHeaders", [])}
        rr = requests.request(op["method"], op["url"], headers=hd, data=data[op["offset"]: op["offset"] + op["length"]], timeout=120)
        if rr.status_code >= 300: print("ERROR subida", rr.status_code); return False
    import hashlib
    r = call("PATCH", f"/appScreenshots/{sh['id']}", {"data": {"type": "appScreenshots", "id": sh["id"], "attributes": {
        "uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()}}})
    return r is not None


T = json.load(open(os.path.join(HERE, "listing.json"), encoding="utf-8"))
LOCS = list(T["loc"].keys())
VERSION = open(os.path.join(HERE, "version.txt")).read().strip()

def get_version():
    vers = call("GET", f"/apps/{APP}/appStoreVersions?filter[platform]=IOS")["data"]
    return vers[0]["id"], vers[0]["attributes"]

def sin_emojis(t):  # Apple no acepta emojis en la descripción (Google Play sí)
    import re
    t = re.sub("[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F\u200D]+ ?", "", t)
    return "\n".join(l.strip() if l.strip() else "" for l in t.split("\n"))

def listing():
    call("PATCH", f"/apps/{APP}", {"data": {"type": "apps", "id": APP, "attributes": {"contentRightsDeclaration": "USES_THIRD_PARTY_CONTENT"}}})
    infos = call("GET", f"/apps/{APP}/appInfos")["data"]
    info = [x for x in infos if x["attributes"].get("appStoreState") != "READY_FOR_SALE"][0]["id"]
    r = call("PATCH", f"/appInfos/{info}", {"data": {"type": "appInfos", "id": info, "relationships": {
        "primaryCategory": rel("appCategories", "GAMES"),
        "primarySubcategoryOne": rel("appCategories", "GAMES_MUSIC"),
        "primarySubcategoryTwo": rel("appCategories", "GAMES_CASUAL")}}})
    print("categoria", "ok" if r is not None else "fallo")
    have = {x["attributes"]["locale"]: x["id"] for x in call("GET", f"/appInfos/{info}/appInfoLocalizations")["data"]}
    for loc in LOCS:
        L = T["loc"][loc]
        a = {"name": L["name"], "subtitle": L["subtitle"], "privacyPolicyUrl": T["privacy"]}
        if loc in have:
            r = call("PATCH", f"/appInfoLocalizations/{have[loc]}", {"data": {"type": "appInfoLocalizations", "id": have[loc], "attributes": a}})
        else:
            a["locale"] = loc
            r = call("POST", "/appInfoLocalizations", {"data": {"type": "appInfoLocalizations", "attributes": a, "relationships": {"appInfo": rel("appInfos", info)}}})
        if r is None and loc != "en-US":  # nombre ocupado en ese idioma: se usa el nombre principal
            a["name"] = T["loc"]["en-US"]["name"]
            if loc in have: r = call("PATCH", f"/appInfoLocalizations/{have[loc]}", {"data": {"type": "appInfoLocalizations", "id": have[loc], "attributes": a}})
            else: r = call("POST", "/appInfoLocalizations", {"data": {"type": "appInfoLocalizations", "attributes": a, "relationships": {"appInfo": rel("appInfos", info)}}})
            print("info", loc, "con nombre principal")
        print("info", loc, "ok" if r is not None else "fallo")
    v, va = get_version()
    att = {"copyright": T["copyright"]}
    if va.get("versionString") != VERSION: att["versionString"] = VERSION
    r = call("PATCH", f"/appStoreVersions/{v}", {"data": {"type": "appStoreVersions", "id": v, "attributes": att}})
    print("version", VERSION, "ok" if r is not None else "fallo")
    have = {x["attributes"]["locale"]: x["id"] for x in call("GET", f"/appStoreVersions/{v}/appStoreVersionLocalizations")["data"]}
    for loc in LOCS:
        L = T["loc"][loc]
        a = {"description": sin_emojis(L["description"]), "keywords": L["keywords"], "promotionalText": L["promo"],
             "supportUrl": T["support"], "marketingUrl": T["marketing"]}
        if loc in have:
            r = call("PATCH", f"/appStoreVersionLocalizations/{have[loc]}", {"data": {"type": "appStoreVersionLocalizations", "id": have[loc], "attributes": a}})
        else:
            a["locale"] = loc
            r = call("POST", "/appStoreVersionLocalizations", {"data": {"type": "appStoreVersionLocalizations", "attributes": a, "relationships": {"appStoreVersion": rel("appStoreVersions", v)}}})
        print("ficha", loc, "ok" if r is not None else "fallo")

SHOTLANG = {"en-US": "en", "es-MX": "es", "es-ES": "es", "pt-BR": "pt", "pt-PT": "pt", "ru": "ru", "tr": "tr", "fr-FR": "fr",
            "de-DE": "de", "it": "it", "ar-SA": "ar", "id": "id", "ko": "ko"}

def shots():
    v, _ = get_version()
    locs = {x["attributes"]["locale"]: x["id"] for x in call("GET", f"/appStoreVersions/{v}/appStoreVersionLocalizations")["data"]}
    for loc in LOCS:
        if loc not in locs: print("falta idioma", loc); continue
        lg = SHOTLANG[loc]
        sets = {x["attributes"]["screenshotDisplayType"]: x["id"] for x in call("GET", f"/appStoreVersionLocalizations/{locs[loc]}/appScreenshotSets")["data"]}
        disp = "APP_IPHONE_67"
        sid = sets.get(disp)
        if not sid:
            r = call("POST", "/appScreenshotSets", {"data": {"type": "appScreenshotSets", "attributes": {"screenshotDisplayType": disp},
                     "relationships": {"appStoreVersionLocalization": rel("appStoreVersionLocalizations", locs[loc])}}})
            if not r: continue
            sid = r["data"]["id"]
        n = len((call("GET", f"/appScreenshotSets/{sid}/appScreenshots") or {"data": []})["data"])
        if n: print(loc, "ya tiene", n); continue
        for i in range(1, 8):
            ok = upload_shot(sid, os.path.join(HERE, "shots", f"{lg}-{i}.jpg"))
            print(loc, i, "ok" if ok else "fallo")

G = json.load(open(os.path.join(HERE, "gamecenter.json"), encoding="utf-8"))
GC_LOCS = ["en-US", "es-MX", "es-ES", "pt-BR"]

def gamecenter():
    r = call("GET", f"/apps/{APP}/gameCenterDetail", ok=(200, 404))
    det = r["data"]["id"] if r and r.get("data") else None
    if not det:
        r = call("POST", "/gameCenterDetails", {"data": {"type": "gameCenterDetails", "relationships": {"app": rel("apps", APP)}}})
        det = r["data"]["id"]
    print("game center", det)
    have = {}
    for x in (call("GET", f"/gameCenterDetails/{det}/gameCenterAchievements?limit=200") or {"data": []})["data"]:
        have[x["attributes"]["vendorIdentifier"]] = x["id"]
    for a in G["achievements"]:
        vid = "pg3_" + a["key"]
        aid = have.get(vid)
        if not aid:
            r = call("POST", "/gameCenterAchievements", {"data": {"type": "gameCenterAchievements", "attributes": {
                "referenceName": a["en"][0], "vendorIdentifier": vid, "points": a["points"], "showBeforeEarned": True, "repeatable": False},
                "relationships": {"gameCenterDetail": rel("gameCenterDetails", det)}}})
            if not r: continue
            aid = r["data"]["id"]
        locs = {x["attributes"]["locale"]: x for x in (call("GET", f"/gameCenterAchievements/{aid}/localizations") or {"data": []})["data"]}
        for loc in GC_LOCS:
            nm, ds = a[loc[:2]]
            x = locs.get(loc)
            if not x:
                r = call("POST", "/gameCenterAchievementLocalizations", {"data": {"type": "gameCenterAchievementLocalizations", "attributes": {
                    "locale": loc, "name": nm, "beforeEarnedDescription": ds, "afterEarnedDescription": ds},
                    "relationships": {"gameCenterAchievement": rel("gameCenterAchievements", aid)}}})
                if not r: continue
                lid, hasimg = r["data"]["id"], False
            else:
                lid = x["id"]
                im = call("GET", f"/gameCenterAchievementLocalizations/{lid}/gameCenterAchievementImage", ok=(200, 404))
                hasimg = bool(im and im.get("data"))
            if not hasimg:
                ok = upload_image("gameCenterAchievementImages", ("gameCenterAchievementLocalization", "gameCenterAchievementLocalizations"), lid,
                                  os.path.join(HERE, "ach", a["key"] + ".png"))
                if not ok: print(" ", vid, loc, "imagen fallo")
        print("logro", vid, "listo")
    lbs = {x["attributes"]["vendorIdentifier"]: x["id"] for x in (call("GET", f"/gameCenterDetails/{det}/gameCenterLeaderboards?limit=200") or {"data": []})["data"]}
    for L in G["leaderboards"]:
        vid = "pg3lb_" + L["key"]
        lid = lbs.get(vid)
        if not lid:
            r = call("POST", "/gameCenterLeaderboards", {"data": {"type": "gameCenterLeaderboards", "attributes": {
                "defaultFormatter": "INTEGER", "referenceName": L["en"], "vendorIdentifier": vid,
                "submissionType": "BEST_SCORE", "scoreSortType": "DESC"},
                "relationships": {"gameCenterDetail": rel("gameCenterDetails", det)}}})
            lid = r["data"]["id"] if r else None
        if not lid: continue
        locs = {x["attributes"]["locale"] for x in (call("GET", f"/gameCenterLeaderboards/{lid}/localizations") or {"data": []})["data"]}
        for loc in GC_LOCS:
            if loc in locs: continue
            call("POST", "/gameCenterLeaderboardLocalizations", {"data": {"type": "gameCenterLeaderboardLocalizations", "attributes": {
                "locale": loc, "name": L[loc[:2]]}, "relationships": {"gameCenterLeaderboard": rel("gameCenterLeaderboards", lid)}}})
        print("ranking", vid, "listo")

PRODUCT = "piano3_sin_anuncios"
IAP_LOC = {"en-US": ("Remove Ads", "Remove all ads forever. One-time payment."), "es-MX": ("Quitar anuncios", "Quita todos los anuncios para siempre."),
           "es-ES": ("Quitar anuncios", "Quita todos los anuncios para siempre."), "pt-BR": ("Remover anúncios", "Remove todos os anúncios para sempre."),
           "fr-FR": ("Supprimer les pubs", "Supprime toutes les pubs pour toujours."), "de-DE": ("Werbung entfernen", "Entfernt alle Werbung für immer."),
           "it": ("Rimuovi pubblicità", "Rimuove tutta la pubblicità per sempre."), "ru": ("Убрать рекламу", "Убирает всю рекламу навсегда."),
           "tr": ("Reklamları kaldır", "Tüm reklamları süresiz kaldırır."), "ar-SA": ("إزالة الإعلانات", "يزيل جميع الإعلانات للأبد."),
           "id": ("Hapus iklan", "Menghapus semua iklan selamanya."), "ko": ("광고 제거", "모든 광고를 영구적으로 제거합니다."), "pt-PT": ("Remover anúncios", "Remove todos os anúncios para sempre.")}

def all_territories():
    out, url = [], "/territories?limit=200"
    while url:
        r = call("GET", url); out += [x["id"] for x in r["data"]]
        url = r.get("links", {}).get("next")
    return out

def iap():
    r = call("GET", f"/apps/{APP}/inAppPurchasesV2?limit=50")
    ex = [x for x in r["data"] if x["attributes"]["productId"] == PRODUCT]
    if ex: iid = ex[0]["id"]; print("compra ya existe", iid)
    else:
        r = call("POST", "/v2/inAppPurchases".replace("/v2", "https://api.appstoreconnect.apple.com/v2", 1) if False else "https://api.appstoreconnect.apple.com/v2/inAppPurchases",
                 {"data": {"type": "inAppPurchases", "attributes": {"name": "Remove Ads", "productId": PRODUCT, "inAppPurchaseType": "NON_CONSUMABLE",
                  "reviewNote": "Removes all ads (banner, interstitials). Buy it from the result screen ('Remove ads') or Settings (gear icon); 'Restore purchase' is in Settings.",
                  "familySharable": False}, "relationships": {"app": rel("apps", APP)}}})
        if not r: return
        iid = r["data"]["id"]; print("compra creada", iid)
    locs = {x["attributes"]["locale"] for x in (call("GET", f"https://api.appstoreconnect.apple.com/v2/inAppPurchases/{iid}/inAppPurchaseLocalizations") or {"data": []})["data"]}
    for loc, (nm, ds) in IAP_LOC.items():
        if loc in locs: continue
        r = call("POST", "/inAppPurchaseLocalizations", {"data": {"type": "inAppPurchaseLocalizations", "attributes": {"locale": loc, "name": nm, "description": ds},
                 "relationships": {"inAppPurchaseV2": rel("inAppPurchases", iid)}}})
        print("compra idioma", loc, "ok" if r is not None else "fallo")
    # precio US$ 4.99 (base Estados Unidos; Apple ajusta los demás países)
    ps = call("GET", f"https://api.appstoreconnect.apple.com/v2/inAppPurchases/{iid}/priceSchedule", ok=(200, 404))
    pts = call("GET", f"https://api.appstoreconnect.apple.com/v2/inAppPurchases/{iid}/pricePoints?filter[territory]=USA&limit=200")
    pp = [x for x in pts["data"] if x["attributes"]["customerPrice"] in ("4.99",)]
    if pp:
        r = call("POST", "/inAppPurchasePriceSchedules", {"data": {"type": "inAppPurchasePriceSchedules", "relationships": {
                 "inAppPurchase": rel("inAppPurchases", iid), "baseTerritory": rel("territories", "USA"),
                 "manualPrices": {"data": [{"type": "inAppPurchasePrices", "id": "${p1}"}]}}},
                 "included": [{"type": "inAppPurchasePrices", "id": "${p1}", "attributes": {"startDate": None},
                               "relationships": {"inAppPurchasePricePoint": rel("inAppPurchasePricePoints", pp[0]["id"])}}]})
        print("compra precio 4.99", "ok" if r is not None else "fallo")
    terr = all_territories()
    r = call("POST", "/inAppPurchaseAvailabilities", {"data": {"type": "inAppPurchaseAvailabilities", "attributes": {"availableInNewTerritories": True},
             "relationships": {"inAppPurchase": rel("inAppPurchases", iid), "availableTerritories": {"data": [{"type": "territories", "id": t} for t in terr]}}}})
    print("compra países", len(terr), "ok" if r is not None else "fallo")
    # captura para la revisión
    rr = call("GET", f"https://api.appstoreconnect.apple.com/v2/inAppPurchases/{iid}/appStoreReviewScreenshot", ok=(200, 404))
    if rr and rr.get("data"):
        if os.environ.get("REDO_SHOT"):
            call("DELETE", f"/inAppPurchaseAppStoreReviewScreenshots/{rr['data']['id']}"); print("captura vieja borrada")
        else: print("captura compra ya está"); return
    path = os.path.join(HERE, "iap-review.png"); data = open(path, "rb").read()
    r = call("POST", "/inAppPurchaseAppStoreReviewScreenshots", {"data": {"type": "inAppPurchaseAppStoreReviewScreenshots",
             "attributes": {"fileSize": len(data), "fileName": "iap-review.png"}, "relationships": {"inAppPurchaseV2": rel("inAppPurchases", iid)}}})
    if not r: return
    sh = r["data"]
    for op in sh["attributes"]["uploadOperations"]:
        hd = {h["name"]: h["value"] for h in op.get("requestHeaders", [])}
        requests.request(op["method"], op["url"], headers=hd, data=data[op["offset"]: op["offset"] + op["length"]], timeout=120)
    import hashlib
    r = call("PATCH", f"/inAppPurchaseAppStoreReviewScreenshots/{sh['id']}", {"data": {"type": "inAppPurchaseAppStoreReviewScreenshots", "id": sh["id"],
             "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()}}})
    print("captura compra", "ok" if r is not None else "fallo")

def iapshot():
    os.environ["REDO_SHOT"] = "1"; iap()

def pricing():
    # app gratis
    pts = call("GET", f"/apps/{APP}/appPricePoints?filter[territory]=USA&limit=200")
    free = [x for x in pts["data"] if float(x["attributes"]["customerPrice"]) == 0]
    if free:
        r = call("POST", "/appPriceSchedules", {"data": {"type": "appPriceSchedules", "relationships": {
                 "app": rel("apps", APP), "baseTerritory": rel("territories", "USA"),
                 "manualPrices": {"data": [{"type": "appPrices", "id": "${p1}"}]}}},
                 "included": [{"type": "appPrices", "id": "${p1}", "attributes": {"startDate": None},
                               "relationships": {"appPricePoint": rel("appPricePoints", free[0]["id"])}}]})
        print("precio gratis", "ok" if r is not None else "fallo")
    # disponible en todos los países
    terr = all_territories()
    inc = [{"type": "territoryAvailabilities", "id": f"${{t{i}}}", "attributes": {"available": True},
            "relationships": {"territory": rel("territories", t)}} for i, t in enumerate(terr)]
    r = call("POST", "https://api.appstoreconnect.apple.com/v2/appAvailabilities", {"data": {"type": "appAvailabilities",
             "attributes": {"availableInNewTerritories": True}, "relationships": {"app": rel("apps", APP),
             "territoryAvailabilities": {"data": [{"type": "territoryAvailabilities", "id": x["id"]} for x in inc]}}}, "included": inc})
    print("países", len(terr), "ok" if r is not None else "fallo")

def agerating():
    # mismas respuestas que Mahjong Jungle (juego con anuncios, sin contenido sensible)
    src = None
    for x in call("GET", "/apps/6852130114/appInfos")["data"]:
        r = call("GET", f"/appInfos/{x['id']}/ageRatingDeclaration", ok=(200, 404))
        if r and r.get("data"): src = r["data"]["attributes"]; break
    infos = call("GET", f"/apps/{APP}/appInfos")["data"]
    info = [x for x in infos if x["attributes"].get("appStoreState") != "READY_FOR_SALE"][0]["id"]
    d = call("GET", f"/appInfos/{info}/ageRatingDeclaration")["data"]
    att = {k: v for k, v in (src or {}).items() if v is not None and k not in ("ageRatingOverride", "koreaAgeRatingOverride")}
    print("edad: copiando", sorted(att.keys()))
    r = call("PATCH", f"/ageRatingDeclarations/{d['id']}", {"data": {"type": "ageRatingDeclarations", "id": d["id"], "attributes": att}})
    print("edad", "ok" if r is not None else "fallo")

NOTES = ("Piano Game 3: Music Game is a rhythm game: tap the notes when they reach the line. No account or login is needed and the game works offline "
         "(some songs are downloaded the first time they are played).\n\n"
         "Ads: Google AdMob banner during gameplay, an interstitial when a song ends and an optional rewarded video to keep playing after failing. "
         "App Tracking Transparency permission is requested before ads are loaded.\n\n"
         "In-app purchase: 'Remove Ads' (non-consumable, piano3_sin_anuncios). It appears on the result screen after each song and in Settings (gear icon); "
         "'Restore purchase' is in Settings.\n\n"
         "Game Center: achievements and leaderboards, opened from the trophy and ranking buttons on the home screen.\n\n"
         "Music: royalty-free tracks from Pixabay (Pixabay Content License) and public-domain classical pieces. Piano samples: Salamander Grand Piano (CC BY 3.0).")

def review():
    src = None
    for x in call("GET", "/apps/6850282811/appStoreVersions?filter[platform]=IOS&limit=5")["data"]:
        r = call("GET", f"/appStoreVersions/{x['id']}/appStoreReviewDetail", ok=(200, 404))
        if r and r.get("data"):
            a = r["data"]["attributes"]
            if a.get("contactEmail"): src = a; break
    v, _ = get_version()
    att = {k: (src or {}).get(k) for k in ("contactFirstName", "contactLastName", "contactPhone", "contactEmail")}
    att.update({"demoAccountRequired": False, "notes": NOTES})
    r = call("GET", f"/appStoreVersions/{v}/appStoreReviewDetail", ok=(200, 404))
    if r and r.get("data"):
        rid = r["data"]["id"]
        r = call("PATCH", f"/appStoreReviewDetails/{rid}", {"data": {"type": "appStoreReviewDetails", "id": rid, "attributes": att}})
    else:
        r = call("POST", "/appStoreReviewDetails", {"data": {"type": "appStoreReviewDetails", "attributes": att,
                 "relationships": {"appStoreVersion": rel("appStoreVersions", v)}}})
    print("revision", "ok" if r is not None else "fallo")

def build():
    v, _ = get_version()
    b = call("GET", f"/builds?filter[app]={APP}&sort=-uploadedDate&limit=1")
    if not (b and b["data"]): print("todavía no hay compilación"); return
    bd = b["data"][0]; print("build", bd["attributes"].get("version"), bd["attributes"].get("processingState"))
    if bd["attributes"].get("processingState") == "VALID":
        call("PATCH", f"/builds/{bd['id']}", {"data": {"type": "builds", "id": bd["id"], "attributes": {"usesNonExemptEncryption": False}}}, ok=(200, 409))
        r = call("PATCH", f"/appStoreVersions/{v}/relationships/build", {"data": {"type": "builds", "id": bd["id"]}})
        print("build asignada", "ok" if r is not None else "fallo")
        # el IAP va con esta versión
        r = call("GET", f"/apps/{APP}/inAppPurchasesV2?limit=50")
        for x in r["data"]:
            print("compra", x["attributes"]["productId"], x["attributes"].get("state"))

def nochina():
    # sin China continental (pide evaluación de seguridad y declaración AIGC)
    r = call("GET", f"/apps/{APP}/appAvailabilityV2", ok=(200, 404))
    if not (r and r.get("data")): print("sin disponibilidad"); return
    aid = r["data"]["id"]; url = f"https://api.appstoreconnect.apple.com/v2/appAvailabilities/{aid}/territoryAvailabilities?include=territory&limit=200"
    while url:
        r = call("GET", url)
        for x in r["data"]:
            t = x["relationships"]["territory"]["data"]["id"]
            if t == "CHN":
                rr = call("PATCH", f"/territoryAvailabilities/{x['id']}", {"data": {"type": "territoryAvailabilities", "id": x["id"], "attributes": {"available": False}}})
                print("China quitada", "ok" if rr is not None else "fallo"); return
        url = r.get("links", {}).get("next")
    print("China no encontrada")

def status():
    v, va = get_version(); print("versión", va.get("versionString"), va.get("appStoreState") or va.get("appVersionState"))
    r = call("GET", f"/apps/{APP}/inAppPurchasesV2?limit=50")
    for x in r["data"]: print("compra", x["attributes"]["productId"], x["attributes"].get("state"))

STAGES = {"bundle": bundle, "findapp": findapp, "listing": listing, "shots": shots, "gamecenter": gamecenter, "iap": iap, "pricing": pricing, "agerating": agerating, "review": review, "build": build, "status": status, "nochina": nochina, "iapshot": iapshot}
for s in ONLY.split(","):
    STAGES[s]()
print("FIN")

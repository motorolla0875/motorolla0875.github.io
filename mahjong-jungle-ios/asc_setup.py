# Configura Mahjong Jungle en App Store Connect por la API:
# ficha (EN principal + ES + PT), categoria, Game Center (16 logros + ranking).
# Usa la clave ASC (secretos del repo). No imprime ningun secreto.
import os, sys, time, json, jwt, requests

APP = "6852130114"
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

# ---------------- textos ----------------
T = json.load(open(os.path.join(HERE, "listing.json"), encoding="utf-8"))
LOC = {"en-US": "en", "es-MX": "es", "es-ES": "es", "pt-BR": "pt", "pt-PT": "pt"}

def listing():
    infos = call("GET", f"/apps/{APP}/appInfos")["data"]
    info = [x for x in infos if x["attributes"].get("appStoreState") != "READY_FOR_SALE"][0]["id"]
    r = call("PATCH", f"/appInfos/{info}", {"data": {"type": "appInfos", "id": info, "relationships": {
        "primaryCategory": rel("appCategories", "GAMES"),
        "primarySubcategoryOne": rel("appCategories", "GAMES_PUZZLE"),
        "primarySubcategoryTwo": rel("appCategories", "GAMES_BOARD")}}})
    print("categoria", "ok" if r is not None else "fallo")
    have = {x["attributes"]["locale"]: x["id"] for x in call("GET", f"/appInfos/{info}/appInfoLocalizations")["data"]}
    for loc, lg in LOC.items():
        a = {"name": T["name"], "subtitle": T[lg]["subtitle"], "privacyPolicyUrl": T["privacy"]}
        if loc in have:
            r = call("PATCH", f"/appInfoLocalizations/{have[loc]}", {"data": {"type": "appInfoLocalizations", "id": have[loc], "attributes": a}})
        else:
            a["locale"] = loc
            r = call("POST", "/appInfoLocalizations", {"data": {"type": "appInfoLocalizations", "attributes": a, "relationships": {"appInfo": rel("appInfos", info)}}})
        print("info", loc, "ok" if r is not None else "fallo")
    vers = call("GET", f"/apps/{APP}/appStoreVersions?filter[platform]=IOS")["data"]
    v = vers[0]["id"]
    call("PATCH", f"/appStoreVersions/{v}", {"data": {"type": "appStoreVersions", "id": v, "attributes": {"copyright": T["copyright"]}}})
    have = {x["attributes"]["locale"]: x["id"] for x in call("GET", f"/appStoreVersions/{v}/appStoreVersionLocalizations")["data"]}
    for loc, lg in LOC.items():
        kw = T[lg]["keywords"]
        assert len(kw) <= 100, (loc, len(kw))
        a = {"description": T[lg]["description"], "keywords": kw, "promotionalText": T[lg]["promo"],
             "supportUrl": T["support"], "marketingUrl": T["marketing"]}
        if loc in have:
            r = call("PATCH", f"/appStoreVersionLocalizations/{have[loc]}", {"data": {"type": "appStoreVersionLocalizations", "id": have[loc], "attributes": a}})
        else:
            a["locale"] = loc
            r = call("POST", "/appStoreVersionLocalizations", {"data": {"type": "appStoreVersionLocalizations", "attributes": a, "relationships": {"appStoreVersion": rel("appStoreVersions", v)}}})
        print("version", loc, "ok" if r is not None else "fallo")

# ---------------- Game Center ----------------
G = json.load(open(os.path.join(HERE, "gamecenter.json"), encoding="utf-8"))
GC_LOCS = ["en-US", "es-MX", "es-ES", "pt-BR"]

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

def gamecenter():
    r = call("GET", f"/apps/{APP}/gameCenterDetail", ok=(200, 404))
    det = r["data"]["id"] if r and r.get("data") else None
    if not det:
        r = call("POST", "/gameCenterDetails", {"data": {"type": "gameCenterDetails", "relationships": {"app": rel("apps", APP)}}})
        det = r["data"]["id"]
    print("game center", det)
    have = {}
    url = f"/gameCenterDetails/{det}/gameCenterAchievements?limit=200"
    for x in (call("GET", url) or {"data": []})["data"]:
        have[x["attributes"]["vendorIdentifier"]] = x["id"]
    for a in G["achievements"]:
        vid = "mjj_" + a["key"]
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
                print(" ", vid, loc, "imagen", "ok" if ok else "fallo")
        print("logro", vid, "listo")
    # ranking
    lbs = {x["attributes"]["vendorIdentifier"]: x["id"] for x in (call("GET", f"/gameCenterDetails/{det}/gameCenterLeaderboards?limit=50") or {"data": []})["data"]}
    L = G["leaderboard"]
    lid = lbs.get(L["id"])
    if not lid:
        r = call("POST", "/gameCenterLeaderboards", {"data": {"type": "gameCenterLeaderboards", "attributes": {
            "defaultFormatter": "INTEGER", "referenceName": L["en"], "vendorIdentifier": L["id"],
            "submissionType": "BEST_SCORE", "scoreSortType": "DESC"},
            "relationships": {"gameCenterDetail": rel("gameCenterDetails", det)}}})
        lid = r["data"]["id"] if r else None
    if lid:
        locs = {x["attributes"]["locale"] for x in (call("GET", f"/gameCenterLeaderboards/{lid}/localizations") or {"data": []})["data"]}
        for loc in GC_LOCS:
            if loc in locs: continue
            r = call("POST", "/gameCenterLeaderboardLocalizations", {"data": {"type": "gameCenterLeaderboardLocalizations", "attributes": {
                "locale": loc, "name": L[loc[:2]]}, "relationships": {"gameCenterLeaderboard": rel("gameCenterLeaderboards", lid)}}})
            print("ranking", loc, "ok" if r else "fallo")
    print("ranking", L["id"], lid)


# ---------------- capturas ----------------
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

def shots():
    v = call("GET", f"/apps/{APP}/appStoreVersions?filter[platform]=IOS")["data"][0]["id"]
    locs = {x["attributes"]["locale"]: x["id"] for x in call("GET", f"/appStoreVersions/{v}/appStoreVersionLocalizations")["data"]}
    for loc, lg in LOC.items():
        if loc not in locs: print("falta idioma", loc); continue
        sets = {x["attributes"]["screenshotDisplayType"]: x["id"] for x in call("GET", f"/appStoreVersionLocalizations/{locs[loc]}/appScreenshotSets")["data"]}
        for disp, dev in (("APP_IPHONE_67", "iphone"), ("APP_IPAD_PRO_3GEN_129", "ipad")):
            sid = sets.get(disp)
            if not sid:
                r = call("POST", "/appScreenshotSets", {"data": {"type": "appScreenshotSets", "attributes": {"screenshotDisplayType": disp},
                         "relationships": {"appStoreVersionLocalization": rel("appStoreVersionLocalizations", locs[loc])}}})
                if not r: continue
                sid = r["data"]["id"]
            n = len((call("GET", f"/appScreenshotSets/{sid}/appScreenshots") or {"data": []})["data"])
            if n: print(loc, disp, "ya tiene", n); continue
            for i in range(1, 6):
                ok = upload_shot(sid, os.path.join(HERE, "shots", f"{lg}-{dev}-{i}.jpg"))
                print(loc, disp, i, "ok" if ok else "fallo")

# ---------------- datos para la revisión (contacto copiado de Adhani) ----------------
NOTES = ("Mahjong Jungle is a tile-matching solitaire puzzle. No account or login is needed and the game works fully offline.\n\n"
         "Ads: Google AdMob interstitials (never in the first minutes of a session) and an optional rewarded video that gives 15 ad-free minutes. "
         "App Tracking Transparency permission is requested before ads are loaded.\n\n"
         "In-app purchase: 'Remove Ads' (non-consumable, mahjong_jungle_sin_anuncios). Open Settings (gear icon) and tap 'Remove ads'; "
         "'Restore purchase' is right below it.\n\n"
         "Game Center: 16 achievements and the 'Levels Cleared' leaderboard, opened from the Achievements and Ranking buttons on the home screen.")

def review():
    src = None
    for x in call("GET", "/apps/6850282811/appStoreVersions?filter[platform]=IOS&limit=5")["data"]:
        r = call("GET", f"/appStoreVersions/{x['id']}/appStoreReviewDetail", ok=(200, 404))
        if r and r.get("data"):
            a = r["data"]["attributes"]
            if a.get("contactEmail"): src = a; break
    if not src: print("no encontré contacto"); return
    v = call("GET", f"/apps/{APP}/appStoreVersions?filter[platform]=IOS")["data"][0]["id"]
    att = {k: src.get(k) for k in ("contactFirstName", "contactLastName", "contactPhone", "contactEmail")}
    att.update({"demoAccountRequired": False, "notes": NOTES})
    r = call("GET", f"/appStoreVersions/{v}/appStoreReviewDetail", ok=(200, 404))
    if r and r.get("data"):
        rid = r["data"]["id"]
        r = call("PATCH", f"/appStoreReviewDetails/{rid}", {"data": {"type": "appStoreReviewDetails", "id": rid, "attributes": att}})
    else:
        r = call("POST", "/appStoreReviewDetails", {"data": {"type": "appStoreReviewDetails", "attributes": att,
                 "relationships": {"appStoreVersion": rel("appStoreVersions", v)}}})
    print("revision", "ok" if r is not None else "fallo")
    # compilación más nueva, si ya está procesada
    b = call("GET", f"/builds?filter[app]={APP}&sort=-uploadedDate&limit=1")
    if b and b["data"]:
        bd = b["data"][0]; print("build", bd["attributes"].get("version"), bd["attributes"].get("processingState"))
        if bd["attributes"].get("processingState") == "VALID":
            r = call("PATCH", f"/appStoreVersions/{v}/relationships/build", {"data": {"type": "builds", "id": bd["id"]}})
            print("build asignada", "ok" if r is not None else "fallo")

def iapshot():
    iap = "6852131236"
    r = call("GET", f"/inAppPurchasesV2/{iap}/appStoreReviewScreenshot", ok=(200, 404))
    if r and r.get("data"): print("captura compra ya está"); return
    path = os.path.join(HERE, "iap-review.png"); data = open(path, "rb").read()
    r = call("POST", "/inAppPurchaseAppStoreReviewScreenshots", {"data": {"type": "inAppPurchaseAppStoreReviewScreenshots",
             "attributes": {"fileSize": len(data), "fileName": "iap-review.png"},
             "relationships": {"inAppPurchaseV2": rel("inAppPurchases", iap)}}})
    if not r: return
    sh = r["data"]
    for op in sh["attributes"]["uploadOperations"]:
        hd = {h["name"]: h["value"] for h in op.get("requestHeaders", [])}
        requests.request(op["method"], op["url"], headers=hd, data=data[op["offset"]: op["offset"] + op["length"]], timeout=120)
    import hashlib
    r = call("PATCH", f"/inAppPurchaseAppStoreReviewScreenshots/{sh['id']}", {"data": {"type": "inAppPurchaseAppStoreReviewScreenshots", "id": sh["id"],
             "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()}}})
    print("captura compra", "ok" if r is not None else "fallo")

if ONLY in ("all", "listing"): listing()
if ONLY == "iap": iapshot()
if ONLY == "review": review()
if ONLY in ("all", "shots"): shots()
if ONLY in ("all", "gamecenter"): gamecenter()
print("FIN")

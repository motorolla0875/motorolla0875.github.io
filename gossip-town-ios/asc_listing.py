# Configura Gossip Town en App Store Connect por la API (igual que en Google Play).
# Usa la clave ASC (secretos del repo). No imprime ningun secreto.
import os, sys, time, json, jwt, requests

APP = "6842915099"
BUNDLE = "com.dmithbuilds.gossiptown"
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



def get_version():
    vers = call("GET", f"/apps/{APP}/appStoreVersions?filter[platform]=IOS")["data"]
    for x in vers:
        if x["attributes"]["appStoreState"] != "READY_FOR_SALE": return x["id"], x["attributes"]
    return vers[0]["id"], vers[0]["attributes"]

def get_info():
    infos = call("GET", f"/apps/{APP}/appInfos")["data"]
    for x in infos:
        if x["attributes"].get("appStoreState") != "READY_FOR_SALE": return x["id"]
    return infos[0]["id"]

def dump():
    v, va = get_version(); print("VERSION", va.get("versionString"), va.get("appStoreState"))
    info = get_info()
    for x in call("GET", f"/appInfos/{info}/appInfoLocalizations")["data"]:
        print("INFO", json.dumps(x["attributes"], ensure_ascii=False))
    for x in call("GET", f"/appStoreVersions/{v}/appStoreVersionLocalizations")["data"]:
        print("VLOC", json.dumps(x["attributes"], ensure_ascii=False))

def listing():
    T = json.load(open(os.path.join(HERE, "listing.json"), encoding="utf-8"))
    info = get_info()
    have = {x["attributes"]["locale"]: x["id"] for x in call("GET", f"/appInfos/{info}/appInfoLocalizations?limit=200")["data"]}
    v, _ = get_version()
    vhave = {x["attributes"]["locale"]: x for x in call("GET", f"/appStoreVersions/{v}/appStoreVersionLocalizations?limit=200")["data"]}
    en = vhave.get("en-US", {}).get("attributes", {})
    ok, bad = [], []
    for loc, L in T["loc"].items():
        a = {"name": L["name"], "subtitle": L["subtitle"], "privacyPolicyUrl": T["privacy"]}
        def put(a):
            if loc in have: return call("PATCH", f"/appInfoLocalizations/{have[loc]}", {"data": {"type": "appInfoLocalizations", "id": have[loc], "attributes": a}})
            b = dict(a, locale=loc); return call("POST", "/appInfoLocalizations", {"data": {"type": "appInfoLocalizations", "attributes": b, "relationships": {"appInfo": rel("appInfos", info)}}})
        r = put(a)
        if r is None:
            a["name"] = T["fallback_name"]; r = put(a)
        if r is None: bad.append(loc); print("INFO FALLO", loc); continue
        if r and r.get("data"): have[loc] = r["data"]["id"]
        if loc not in vhave:
            for x in call("GET", f"/appStoreVersions/{v}/appStoreVersionLocalizations?limit=200")["data"]: vhave[x["attributes"]["locale"]] = x
        va = {"description": L["description"], "keywords": L["keywords"], "promotionalText": L["promo"],
              "supportUrl": en.get("supportUrl") or T["support"]}
        if en.get("marketingUrl"): va["marketingUrl"] = en["marketingUrl"]
        if loc in vhave:
            r = call("PATCH", f"/appStoreVersionLocalizations/{vhave[loc]['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": vhave[loc]["id"], "attributes": va}})
        else:
            b = dict(va, locale=loc)
            r = call("POST", "/appStoreVersionLocalizations", {"data": {"type": "appStoreVersionLocalizations", "attributes": b, "relationships": {"appStoreVersion": rel("appStoreVersions", v)}}})
        (ok if r is not None else bad).append(loc); print("FICHA", loc, "ok" if r is not None else "FALLO")
    print("OK", len(ok), "FALLOS", bad)

def shots():
    v, _ = get_version()
    locs = {x["attributes"]["locale"]: x["id"] for x in call("GET", f"/appStoreVersions/{v}/appStoreVersionLocalizations")["data"]}
    for loc, lg in {"es-ES": "es", "es-MX": "es", "pt-BR": "pt"}.items():
        if loc not in locs: print("falta", loc); continue
        sets = {x["attributes"]["screenshotDisplayType"]: x["id"] for x in call("GET", f"/appStoreVersionLocalizations/{locs[loc]}/appScreenshotSets")["data"]}
        for disp, dv in (("APP_IPHONE_67", "ip"), ("APP_IPAD_PRO_3GEN_129", "ipad")):
            sid = sets.get(disp)
            if sid:
                for s in call("GET", f"/appScreenshotSets/{sid}/appScreenshots")["data"]: call("DELETE", f"/appScreenshots/{s['id']}")
            else:
                r = call("POST", "/appScreenshotSets", {"data": {"type": "appScreenshotSets", "attributes": {"screenshotDisplayType": disp},
                         "relationships": {"appStoreVersionLocalization": rel("appStoreVersionLocalizations", locs[loc])}}})
                if not r: continue
                sid = r["data"]["id"]
            for i in range(1, 9):
                f = sorted(x for x in os.listdir(os.path.join(HERE, "shots")) if x.startswith(f"{lg}_{dv}_{i}_"))
                okk = upload_shot(sid, os.path.join(HERE, "shots", f[0]))
                print(loc, disp, i, "ok" if okk else "FALLO")

def setver():
    want = os.environ.get("VER", "1.0.9")
    v, va = get_version()
    r = call("PATCH", f"/appStoreVersions/{v}", {"data": {"type": "appStoreVersions", "id": v, "attributes": {"versionString": want}}})
    print("VERSION", va.get("versionString"), "->", want, "ok" if r is not None else "FALLO")

def setbuild():
    want = os.environ.get("BUILD", "108")
    v, va = get_version()
    bs = call("GET", f"/builds?filter[app]={APP}&filter[version]={want}&limit=5")["data"]
    if not bs: print("NO EXISTE BUILD", want); return
    b = bs[0]; print("BUILD", want, b["attributes"].get("processingState"), b["attributes"].get("version"))
    if b["attributes"].get("processingState") != "VALID": print("BUILD NO LISTA"); return
    r = call("PATCH", f"/appStoreVersions/{v}/relationships/build", {"data": {"type": "builds", "id": b["id"]}})
    print("ASIGNADA", "ok" if r is not None else "FALLO")
    cur = call("GET", f"/appStoreVersions/{v}/build")
    print("AHORA", cur and cur.get("data") and cur["data"]["attributes"].get("version"))

STAGES = {"setver": setver, "setbuild": setbuild, "dump": dump, "listing": listing, "shots": shots}
for s in ONLY.split(","): STAGES[s.strip()]()

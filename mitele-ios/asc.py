# Mi Tele (app personal de Diego, solo TestFlight) en App Store Connect por la API. No imprime secretos.
import os, sys, time, json, jwt, requests
BUNDLE = "com.dmithbuilds.mitele"
BASE = "https://api.appstoreconnect.apple.com/v1"
ONLY = sys.argv[1] if len(sys.argv) > 1 else "bundle"
def token():
    return jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": int(time.time()), "exp": int(time.time()) + 1100, "aud": "appstoreconnect-v1"},
                      os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})
TOK = token()
def call(m, path, body=None, ok=(200, 201, 204)):
    r = requests.request(m, BASE + path, headers={"Authorization": "Bearer " + TOK, "Content-Type": "application/json"},
                         data=json.dumps(body) if body else None, timeout=60)
    if r.status_code not in ok: print("ERROR", m, path, r.status_code, r.text[:600]); return None
    return r.json() if r.text else {}
def rel(t, i): return {"data": {"type": t, "id": i}}
def app_id():
    r = call("GET", f"/apps?filter[bundleId]={BUNDLE}")
    return r["data"][0]["id"] if r and r["data"] else None

def bundle():
    r = call("GET", f"/bundleIds?filter[identifier]={BUNDLE}")
    if r and [x for x in r["data"] if x["attributes"]["identifier"] == BUNDLE]: print("bundle ya existe"); return
    r = call("POST", "/bundleIds", {"data": {"type": "bundleIds", "attributes": {"identifier": BUNDLE, "name": "Mi Tele", "platform": "IOS"}}})
    print("bundle creado" if r else "bundle fallo")

def findapp():
    a = app_id(); print("APP", a)

def grupo():
    a = app_id()
    if not a: print("todavía no existe la app en App Store Connect"); return
    r = call("GET", f"/apps/{a}/betaGroups")
    for g in r["data"]:
        print("grupo", g["attributes"]["name"], "interno" if g["attributes"].get("isInternalGroup") else "externo")
        if g["attributes"].get("isInternalGroup"): return
    r = call("POST", "/betaGroups", {"data": {"type": "betaGroups", "attributes": {"name": "Yo", "isInternalGroup": True, "hasAccessToAllBuilds": True},
             "relationships": {"app": rel("apps", a)}}})
    print("grupo interno creado" if r else "no se pudo crear el grupo")

def build():
    a = app_id()
    b = call("GET", f"/builds?filter[app]={a}&sort=-uploadedDate&limit=3")
    for bd in b["data"]:
        print("build", bd["attributes"].get("version"), bd["attributes"].get("processingState"))
        if bd["attributes"].get("processingState") == "VALID" and bd["attributes"].get("usesNonExemptEncryption") is None:
            call("PATCH", f"/builds/{bd['id']}", {"data": {"type": "builds", "id": bd["id"], "attributes": {"usesNonExemptEncryption": False}}}, ok=(200, 409))

for s in ONLY.split(","): {"bundle": bundle, "findapp": findapp, "grupo": grupo, "build": build}[s]()
print("FIN")

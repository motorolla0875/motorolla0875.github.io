# Configura Piano Game 3: Music Game en App Store Connect por la API (igual que en Google Play).
# Usa la clave ASC (secretos del repo). No imprime ningun secreto.
import os, sys, time, json, jwt, requests

APP = os.environ.get("PG3_APP", "")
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

STAGES = {"bundle": bundle, "findapp": findapp}
for s in ONLY.split(","):
    STAGES[s]()
print("FIN")

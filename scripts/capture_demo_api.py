"""Record the live demo's API answers as JSON, for the static browser demo on the portfolio site.

    python scripts/capture_demo_api.py http://localhost:3000 snapshot/

Signs in to the demo tenant (Acme Cloud) and saves every GET the dashboard makes, plus the
what-if simulator for each single feature (the browser combines them exactly like core/simulate.py).
"""
from __future__ import annotations

import json
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3000").rstrip("/")
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else "snapshot")
OUT.mkdir(parents=True, exist_ok=True)
store: dict[str, object] = {}


def call(method: str, path: str, token: str | None = None, body: object | None = None):
    headers = {"Content-Type": "application/json", "X-FL-CSRF": "1"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(BASE + path, method=method, headers=headers,
                                 data=None if body is None else json.dumps(body).encode())
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return r.status, json.load(r)
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.load(e)
        except Exception:
            return e.code, {"detail": str(e)}


def token(role: str) -> str:
    status, d = call("POST", "/api/v1/demo/launch", body={"role": role})
    assert status == 200, d
    return d["token"]


def get(path: str, tok: str) -> object:
    status, d = call("GET", path, tok)
    store[f"GET {path}"] = {"status": status, "body": d}
    print(status, path)
    return d


tok = token("admin")
for p in ["/api/v1/auth/me", "/api/v1/auth/config", "/api/v1/demo/status", "/api/v1/auth/rbac", "/api/v1/users",
          "/api/v1/settings", "/api/v1/flags", "/api/v1/manifest/versions", "/api/v1/ai-margin?months=6",
          "/api/v1/sunset-plans", "/api/v1/zombie-guard/comments", "/api/v1/integrations",
          "/api/v1/reports/executive-digest", "/api/v1/pnl?window=3"]:
    get(p, tok)

ledgers = []
for model in ["usage_weighted", "tier_gated", "critical_dependency"]:
    for view in ["contribution", "fully_loaded"]:
        for win in ["1", "3", "6"]:
            for arch in [False, True]:
                q = {"model": model, "view": view, "window": win, **({"include_archived": "true"} if arch else {})}
                ledgers.append(get(f"/api/v1/pnl?{urllib.parse.urlencode(q)}", tok))

keys = sorted({f["key"] if "key" in f else f["feature_key"] for led in ledgers if isinstance(led, dict)
               for f in led.get("features", [])})
for k in keys:
    ek = urllib.parse.quote(k)
    get(f"/api/v1/features/{ek}", tok)
    get(f"/api/v1/features/{ek}/explain", tok)
    get(f"/api/v1/damage-signals?feature_key={ek}", tok)

plans = store["GET /api/v1/sunset-plans"]["body"]
for p in plans if isinstance(plans, list) else []:
    get(f"/api/v1/sunset-plans/{p['id']}", tok)

integ = store["GET /api/v1/integrations"]["body"]
for i in (integ.get("integrations", []) if isinstance(integ, dict) else []):
    get(f"/api/v1/integrations/{i['id']}/dead-letters", tok)

for status in ["pending", "auto", "decided"]:
    for tier in ["", "&tier=2", "&tier=3"]:
        get(f"/api/v1/triage?status={status}{tier}", tok)

example = ["services/export/pdf_v1/render.py", "services/export/pdf_v1/api.py",
           "services/integrations/zapier_v1/hooks.py", "services/editor/handlers/export.py"]
s, d = call("POST", "/api/v1/zombie-guard/preview", tok, {"paths": example})
store["POST /api/v1/zombie-guard/preview"] = {"status": s, "body": d, "request": {"paths": example}}

sims: dict[str, object] = {}
for win in [1, 3, 6]:
    for k in keys:
        s, d = call("POST", "/api/v1/simulate", tok, {"feature_keys": [k], "window": win, "migration_success": 0.7,
                                                       "one_off_migration_cost": 0})
        sims[f"{win}:{k}"] = {"status": s, "body": d}
store["simulate"] = sims

(OUT / "api.json").write_text(json.dumps(store, separators=(",", ":"), default=str))
print("saved", len(store), "entries,", (OUT / "api.json").stat().st_size, "bytes")

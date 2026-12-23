#!/usr/bin/env python3
import hashlib
import json
import secrets
from datetime import datetime, timezone, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

BASE = Path(__file__).resolve().parents[1]
STORE = BASE / "data" / "vault_keys.json"
EAT = timezone(timedelta(hours=3))

def load_keys() -> list:
    if not STORE.exists():
        seed = [{
            "id": "KEY-001",
            "label": "RKM-ETIMS-SIGNING-KEY",
            "fingerprint": hashlib.sha256(secrets.token_bytes(32)).hexdigest()[:24],
            "created_eat": datetime.now(EAT).isoformat(timespec="seconds")
        }]
        STORE.write_text(json.dumps(seed, indent=2), encoding="utf-8")
    return json.loads(STORE.read_text(encoding="utf-8"))

HTML = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>RKM Vaulter // CSPRNG Key &amp; Credential Vault (Port 8098)</title>
<style>
  body { margin: 0; font-family: ui-monospace, monospace; background: #0f1419; color: #e6edf3; padding: 20px; }
  h1 { color: #38bdf8; font-size: 1.15rem; margin-top: 0; }
  .card { background: #161d26; border: 1px solid #263241; border-radius: 8px; padding: 14px; margin-bottom: 16px; }
  input, button { font-family: inherit; padding: 8px 10px; border-radius: 6px; border: 1px solid #263241; background: #0b1015; color: #e6edf3; }
  button { background: #38bdf8; color: #081018; font-weight: bold; border: none; cursor: pointer; }
  table { width: 100%; border-collapse: collapse; font-size: 0.82rem; }
  th, td { text-align: left; padding: 7px 6px; border-bottom: 1px solid #263241; }
  th { color: #8b9bb0; }
</style>
</head>
<body>
  <h1>RKM VAULTER // CSPRNG KEY &amp; CREDENTIAL VAULT (PORT 8098)</h1>
  <div class="card">
    <input id="lbl" placeholder="Key / Credential Label (e.g. MPESA-DARAJA-SECRET)">
    <button onclick="genKey()">Generate 256-Bit CSPRNG Key</button>
    <span id="out" style="margin-left:10px;color:#22c55e;"></span>
  </div>
  <div class="card">
    <table>
      <thead><tr><th>ID</th><th>Label</th><th>SHA-256 Fingerprint</th><th>Created (EAT)</th></tr></thead>
      <tbody id="rows"></tbody>
    </table>
  </div>
<script>
const BOOT = __BOOT__;
function render(list) {
  document.getElementById('rows').innerHTML = list.map(k => `<tr><td><strong>${k.id}</strong></td><td>${k.label}</td><td>${k.fingerprint}</td><td>${k.created_eat}</td></tr>`).join('');
}
async function genKey() {
  const label = document.getElementById('lbl').value.trim() || 'RKM-SECRET-KEY';
  const res = await fetch('/api/generate', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({label}) }).then(r => r.json());
  document.getElementById('lbl').value = '';
  document.getElementById('out').textContent = 'Generated: ' + res.secret_once;
  render(res.keys);
}
render(BOOT);
</script>
</body>
</html>"""

class VaulterHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        pass
    def _send(self, code, ctype, body):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)
    def do_GET(self):
        p = urlparse(self.path).path
        keys = load_keys()
        if p in ("/", "/index.html"):
            self._send(200, "text/html; charset=utf-8", HTML.replace("__BOOT__", json.dumps(keys)).encode("utf-8"))
        elif p == "/api/keys":
            self._send(200, "application/json", json.dumps(keys, indent=2).encode("utf-8"))
        else:
            self._send(404, "application/json", b'{"error":"Not found"}')
    def do_POST(self):
        if urlparse(self.path).path == "/api/generate":
            length = int(self.headers.get("Content-Length", 0))
            data = json.loads(self.rfile.read(length).decode("utf-8")) if length else {}
            keys = load_keys()
            raw_secret = "rkm_" + secrets.token_hex(24)
            keys.insert(0, {
                "id": f"KEY-{len(keys)+1:03d}",
                "label": data.get("label", "RKM-KEY"),
                "fingerprint": hashlib.sha256(raw_secret.encode()).hexdigest()[:24],
                "created_eat": datetime.now(EAT).isoformat(timespec="seconds")
            })
            STORE.write_text(json.dumps(keys, indent=2), encoding="utf-8")
            self._send(200, "application/json", json.dumps({"secret_once": raw_secret, "keys": keys}).encode("utf-8"))
        else:
            self._send(404, "application/json", b'{"error":"Not found"}')

if __name__ == "__main__":
    load_keys()
    server = ThreadingHTTPServer(("127.0.0.1", 8098), VaulterHandler)
    print("RKM Vaulter active at http://localhost:8098/")
    server.serve_forever()

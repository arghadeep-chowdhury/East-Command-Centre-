import os
import time
import threading
from flask import Flask, jsonify
import google.auth
from google.auth.transport.requests import AuthorizedSession

app = Flask(__name__)
lock = threading.Lock()
cache = None
updated = 0
TTL = 300

@app.get("/api/revenue")
def revenue():
    # Deploy ONLY behind Cloud Run IAM or an approved authenticated gateway.
    # Never grant allUsers or allAuthenticatedUsers invocation access.
    global cache, updated
    with lock:
        if cache is not None and time.monotonic() - updated < TTL:
            response = jsonify(cache)
        else:
            try:
                credentials, _ = google.auth.default(scopes=["https://www.googleapis.com/auth/spreadsheets.readonly"])
                sheet = os.environ["SPREADSHEET_ID"]
                source = os.environ["SHEET_RANGE"]
                with AuthorizedSession(credentials) as session:
                    from urllib.parse import quote
                    url = "https://sheets.googleapis.com/v4/spreadsheets/" + quote(sheet, safe="") + "/values/" + quote(source, safe="")
                    result = session.get(url, params={"valueRenderOption":"UNFORMATTED_VALUE"}, timeout=30)
                    result.raise_for_status()
                    values = result.json().get("values", [])
                cache = {"values": values, "refreshed_at": time.time()}
                updated = time.monotonic()
                response = jsonify(cache)
            except Exception:
                app.logger.warning("Source refresh failed")
                response = jsonify({"error":"Source refresh failed"}); response.status_code = 503
    response.headers["Cache-Control"] = "no-store"
    return response

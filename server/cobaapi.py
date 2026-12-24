import json
import os
import urllib.request

api_key = os.environ.get("GEMINI_API_KEY", "").strip()
if not api_key:
    raise SystemExit("Set dulu GEMINI_API_KEY di environment variable.")

url = f"https://generativelanguage.googleapis.com/v1beta/models?key={api_key}&pageSize=100"

try:
    with urllib.request.urlopen(url) as resp:
        data = json.loads(resp.read().decode("utf-8"))
        models = data.get("models", [])
        print(f"Total model: {len(models)}\n")
        for m in models:
            name = m.get("name", "")
            display = m.get("displayName", "")
            methods = ", ".join(m.get("supportedGenerationMethods", []))
            print(f"- {name} ({display}) -> [{methods}]")
        if data.get("nextPageToken"):
            print("\nCatatan: masih ada halaman berikutnya (nextPageToken).")
except urllib.error.HTTPError as e:
    print("GAGAL:", e.code, e.read().decode("utf-8"))
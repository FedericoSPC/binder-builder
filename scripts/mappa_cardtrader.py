"""Mappa gli id Scryfall delle terre ai blueprint di CardTrader, per i link diretti alla carta.

Uso:  CARDTRADER_TOKEN="il-tuo-token" python3 scripts/mappa_cardtrader.py

Il token NON viene salvato da nessuna parte: si legge dalla variabile d'ambiente CARDTRADER_TOKEN
e resta solo nella tua sessione del terminale. Lo script scrive app/cardtrader.json, che contiene
solo { id_scryfall: id_cardtrader } (dati pubblici, nessuna chiave).

API: https://api.cardtrader.com/api/v2 (limite 200 richieste ogni 10 secondi).
"""
import json, os, sys, time, urllib.request, urllib.error
from pathlib import Path

R = Path(__file__).resolve().parent.parent
TOKEN = os.environ.get("CARDTRADER_TOKEN", "").strip()
if not TOKEN:
    sys.exit('Manca il token. Esegui:  CARDTRADER_TOKEN="il-tuo-token" python3 scripts/mappa_cardtrader.py')

BASE = "https://api.cardtrader.com/api/v2"

def api(path):
    req = urllib.request.Request(BASE + path, headers={"Authorization": "Bearer " + TOKEN, "Accept": "application/json"})
    for _ in range(6):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 429:            # troppe richieste: aspetta e riprova
                time.sleep(6); continue
            if e.code in (401, 403):
                sys.exit("Token rifiutato (%d). Controlla di aver copiato il token giusto dalle impostazioni CardTrader." % e.code)
            raise
        except urllib.error.URLError:
            time.sleep(3); continue
    sys.exit("Troppi tentativi falliti su " + path)

# id Scryfall che ci servono: quelli delle carte in app/sets.json
data = json.loads((R / "app/sets.json").read_text(encoding="utf-8"))
need = {v["id"] for d in data for v in d["v"] if v.get("id")}
print(len(need), "carte da mappare")

api("/info")  # verifica che il token funzioni (esce con errore chiaro se no)

# il gioco "Magic" (di solito id 1)
games = api("/games")
magic = next((g["id"] for g in games if g.get("name") == "Magic" or "Magic" in (g.get("display_name") or "")), 1)

exps = [e for e in api("/expansions") if e.get("game_id") == magic]
print(len(exps), "espansioni Magic da scaricare")

mapa = {}
for i, e in enumerate(exps):
    for b in api("/blueprints/export?expansion_id=%d" % e["id"]):
        sid = b.get("scryfall_id")
        if sid and sid in need and sid not in mapa:
            mapa[sid] = b["id"]
    time.sleep(0.1)  # gentile coi limiti (200 richieste / 10 s)
    if i % 25 == 0:
        print("  ...", i + 1, "/", len(exps), "- mappate", len(mapa))

(R / "app/cardtrader.json").write_text(json.dumps(mapa, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
print("Fatto:", len(mapa), "carte mappate su", len(need), "- salvate in app/cardtrader.json")

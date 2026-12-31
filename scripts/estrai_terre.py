"""Estrae le terre base dai bulk di Scryfall in data/terre-base.jsonl.gz.
Uso: python3 scripts/estrai_terre.py default-cards.jsonl.gz all-cards.jsonl.gz
Servono entrambi: alcune terre (es. Jurassic World) mancavano da Default Cards."""
import gzip,json,sys
from pathlib import Path
OUT=Path(__file__).resolve().parent.parent/"data/terre-base.jsonl.gz"
N={"Plains","Island","Swamp","Mountain","Forest","Wastes"};N|={"Snow-Covered "+x for x in N}
K="id name lang released_at type_line oracle_id illustration_id promo digital set set_name set_type collector_number finishes full_art oversized layout border_color frame games variation scryfall_uri promo_types frame_effects".split()
def leggi(p):
    for l in gzip.open(p,"rt",encoding="utf-8"):
        if '"Basic' not in l:continue   # attenzione: le innevate sono "Basic Snow Land"
        d=json.loads(l)
        if d["name"] in N:yield {k:d.get(k) for k in K}
D=list(leggi(sys.argv[1]));have={(c["set"],c["collector_number"]) for c in D};ex={}
for c in leggi(sys.argv[2]):
    k=(c["set"],c["collector_number"])
    if k not in have and (k not in ex or c["lang"]=="en"):ex[k]=c
with gzip.open(OUT,"wt",encoding="utf-8") as f:
    for c in D+list(ex.values()):f.write(json.dumps(c,ensure_ascii=False)+"\n")
print(len(D),"+",len(ex),"terre in",OUT)

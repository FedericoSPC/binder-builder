"""Costruisce app/sets.json da data/terre-base.jsonl.gz.
Uso: python3 scripts/build_sets.py [data-limite AAAA-MM-GG]   (predefinita: 2026-12-30)"""
import collections as C,gzip,json,re,sys
from pathlib import Path
R=Path(__file__).resolve().parent.parent
LIMITE=sys.argv[1] if len(sys.argv)>1 else "2026-12-30"
P=[json.loads(l) for l in gzip.open(R/"data/terre-base.jsonl.gz","rt",encoding="utf-8")]
P=[c for c in P if not c["digital"] and c["released_at"]<=LIMITE]
sl=lambda c:c["set"] in("sld","slp","slc","slu") or c["set_name"].lower().startswith("secret lair")
rank={"core":0,"expansion":0,"draft_innovation":1,"masters":1,"funny":1,"starter":1}
o=lambda c:(c["released_at"],rank.get(c["set_type"],2)+(2 if c["promo"] else 0),c["set"])
# prima uscita cartacea di ogni illustrazione (promo e Secret Lair contano come provenienza)
first={}
for c in sorted(P,key=o):
    if c["illustration_id"]: first.setdefault(c["illustration_id"],c)
# carte ammesse nella lista
V=[c for c in P if not c["promo"] and not sl(c) and c["name"]!="Snow-Covered Wastes"]
num=lambda s:(int(re.search(r"\d+",s)[0]) if re.search(r"\d+",s) else 0,s)
# stessa illustrazione + stessa grafica = una sola terra; la nonfoil ha la precedenza
S=C.defaultdict(dict)
for c in sorted(V,key=lambda c:("nonfoil" not in c["finishes"],c["lang"]!="en",num(c["collector_number"]))):
    k=(c["name"],c["illustration_id"] or c["collector_number"],c["full_art"],c["frame"])
    S[c["set"]].setdefault(k,c)
order=["Plains","Island","Swamp","Mountain","Forest","Wastes"];order+=["Snow-Covered "+x for x in order[:5]]
g=C.defaultdict(set)
for s,m in S.items():
    for c in m.values():
        if c["illustration_id"]:g[c["illustration_id"]].add(s)
# illustrazioni presenti in piu' set: servono ai link Ristampa da / Ristampata in
shared={i:n for n,i in enumerate(sorted(i for i,x in g.items() if len(x)>1),1)}
out=[]
for s,m in S.items():
    cs=sorted(m.values(),key=lambda c:(order.index(c["name"]),c["full_art"],num(c["collector_number"])))
    seen=set();vs=[]
    for c in cs:
        i=c["illustration_id"];f=first.get(i);src=""
        if f and f["set"]!=s: src=[f["set"].upper(),f["set_name"],f["released_at"][:4]]
        kind="unknown" if not i else "variant" if i in seen else "reprint" if src else "new"
        seen.add(i)
        v=dict(n=order.index(c["name"]),c=c["collector_number"],k=kind,id=c["id"])
        if c["full_art"]:v["f"]=1
        if src:v["s"]=src
        if i in shared:v["a"]=shared[i]
        if "nonfoil" not in c["finishes"]:v["o"]=1
        if c["lang"]!="en" and s!="rex":v["l"]=c["lang"]
        vs.append(v)
    c=min(cs,key=lambda c:c["released_at"])
    out.append(dict(set=c["set_name"],code=s.upper(),date=c["released_at"],type=c["set_type"],big=int(all(x["oversized"] for x in cs)),v=vs))
out.sort(key=lambda d:(d["date"],d["set"]))
# simboli Keyrune; alcuni set usano quello del prodotto originale
G=json.loads((R/"data/keyrune-codici.json").read_text())
AL={"ps11":"psalvat11","sum":"psum","cst":"csp","dd1":"evg","dvd":"ddc","gvl":"ddd","jvc":"dd2",
    "fbb":"3ed","4bb":"4ed"}  # versioni in lingua di 3a/4a edizione: stesso simbolo
for d in out:
    c=d["code"].lower();h=G.get(c) or G.get(AL.get(c))
    if h:d["i"]=h
(R/"app/sets.json").write_text("[\n"+",\n".join(json.dumps(d,ensure_ascii=False,separators=(",",":")) for d in out)+"\n]",encoding="utf-8")
k=C.Counter(v["k"] for d in out for v in d["v"])
print(len(out),"set,",sum(k.values()),"terre,",dict(k),"| simboli:",sum("i" in d for d in out))

"""Controlli sui dati e sui totali attesi. Uso: python3 scripts/controlla.py"""
import json,math
from pathlib import Path
D=json.loads((Path(__file__).resolve().parent.parent/"app/sets.json").read_text(encoding="utf-8"))
V=[v for d in D for v in d["v"]];n=lambda k:sum(v["k"]==k for v in V)
B={d["code"]:d for d in D}
assert len(B)==len(D),"codici doppi"
assert any(v["n"]>5 for v in V),"mancano le innevate"
assert {"LEA","LEB","2ED","FBB","4BB","ICE","CSP","MH1","KHM","REX","LTR"}<=set(B),"manca un set noto"
def binder(X,K,N):
    b=[0]
    for d in X:
        f=math.ceil((len(d["v"])+1)/K);assert f<=N
        if b[-1]+f>N:b.append(0)
        b[-1]+=f
    return len(b)
X=[d for d in D if not d["big"]]
# valori del censimento al 30/12/2026: aggiornarli se cambiano i dati
assert (len(D),len(V),n("new"),n("reprint"),n("variant"))==(214,3311,1686,1554,71)
assert [binder(X,k,p) for k,p in((4,40),(9,40),(9,60),(12,40),(12,60))]==[26,13,9,10,7]
print("Tutto a posto:",len(D),"set,",len(V),"terre")

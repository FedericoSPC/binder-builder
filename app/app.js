{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),f=n=>n.toLocaleString('it-IT',{useGrouping:'always'});
const L=['Plains','Island','Swamp','Mountain','Forest','Wastes'].concat(['Plains','Island','Swamp','Mountain','Forest'].map(x=>'Snow-Covered '+x));
const LN={es:'spagnolo',it:'italiano',fr:'francese',de:'tedesco',ja:'giapponese',ph:'phyrexiano',zhs:'cinese'};
const IC=['M2 13q4-3 8 0t8 0M2 16.500q4-3 8 0t8 0M10 4v3M5.500 6l1.500 2M14.500 6L13 8','M4 11q2-6 6-6 5 1 6 6zM2 14.500q2-1.500 4 0t4 0 4 0 4 0','M10 17V7M10 12q-4-1-5-6M10 10q4-1 5-6M4 17h12','M2 16l6-11 4 7 2-3 4 7z','M10 17v-3M10 3l5 7h-3l4 4H4l4-4H5z','M5 16l1.500-9L10 9v7M12 16l1-12 3 3v9M2 16h16','M10 2v16M3 6l14 8M17 6L3 14M8 3.500l2 1.500 2-1.500M8 16.500l2-1.500 2 1.500'];
const ic=p=>`<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><path d="${p}"/></svg>`,mark=n=>`<span class="mk" role="img" aria-label="${L[n]}" title="${L[n]}">${n>5?ic(IC[6])+ic(IC[n-6]):ic(IC[n])}</span>`;
const src=s=>`${s[1]} (${s[0]}, ${s[2]})`;
const P=[['1993–1999',1993,1999],['2000–2004',2000,2004],['2005–2009',2005,2009],['2010–2014',2010,2014],['2015–2019',2015,2019],['2020–2026',2020,2026]];
const K={new:['Nuove',d=>d.nw,'M10 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z'],rep:['Ristampe',d=>d.rp,'M4 9a6 6 0 0 1 11-2M16 3v4h-4M16 11a6 6 0 0 1-11 2M4 17v-4h4'],only:['Senza novità',d=>!d.nw,'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14M5 5l10 10'],fa:['Full Art',d=>d.fa,'M5 3h10v14H5zM5 13l3-4 3 3 2-2 2 3']};
const S={'':['Tutti i set','M3 3h5v5H3zM12 3h5v5h-5zM3 12h5v5H3zM12 12h5v5h-5z'],1:['Tenuti','M4 10l4 4 8-9'],0:['Esclusi','M5 5l10 10M15 5L5 15']};
const F={s:'',l:new Set(),k:new Set(),t:new Set(),p:new Set()};
const inP=(d,i)=>{const y=+d.date.slice(0,4);return y>=P[i][1]&&y<=P[i][2]};
let D=[],st={},vis=[],prev=null,tm,ctMap={};
const open=new Set();let pin=null;
// Collezione: carte possedute (chiave = id Scryfall, o codice·numero), più la modalità on/off
let own=new Set(),coll=true;
const ckey=(d,v)=>v.id||d.code+'·'+v.c;
const loadOwn=()=>{try{own=new Set(JSON.parse(localStorage.getItem('mtg-collezione'))||[])}catch(e){own=new Set()}try{const o=localStorage.getItem('mtg-coll-on');if(o!=null)coll=o=='1'}catch(e){}};
const saveOwn=()=>{try{localStorage.setItem('mtg-collezione',JSON.stringify([...own]))}catch(e){}};
loadOwn();
const save=()=>{try{localStorage.setItem('mtg-sel',JSON.stringify(st))}catch(e){}};
let undoFn=null;
const selUndo=()=>{if(prev)st=prev;prev=null;save();stats();draw()};
const toast=(m,u)=>{$('toast').firstElementChild.textContent=m;undoFn=u===true?selUndo:(typeof u=='function'?u:null);$('undo').hidden=!undoFn;$('toast').hidden=false;clearTimeout(tm);tm=setTimeout(()=>$('toast').hidden=true,8000)};
const has=(d,l)=>d.v.some(v=>l==6?v.n>5:v.n==l);

const by=new Map(),art=new Map();
const go=(d,a)=>`<a class="go" href="#${esc(d.code)}" data-go="${esc(d.code)}"${a?` data-a="${a}"`:''}>${esc(d.set)} (${d.date.slice(0,4)})</a>`;
const orig=v=>{const d=v.s&&by.get(v.s[0]);return d&&d.v.some(x=>x.a==v.a)?d:null};
const later=(d,v)=>v.k=='new'&&v.a?art.get(v.a).filter(x=>x!=d):[];
const some=(a,n,fn)=>a.slice(0,n).map(fn).join(', ')+(a.length>n?`<span hidden>, ${a.slice(n).map(fn).join(', ')}</span> <button class="go rest">e altri ${a.length-n}</button>`:'');
const link=(d,v)=>`https://scryfall.com/card/${esc(d.code.toLowerCase())}/${encodeURIComponent(v.c)}${v.l?'/'+esc(v.l):''}`;
const img=v=>v.id?`https://cards.scryfall.io/small/front/${v.id[0]}/${v.id[1]}/${esc(v.id)}.jpg`:'';
const rows=d=>'<ul>'+d.v.map(v=>{
  const k=v.k=='new'?'Nuova':v.k=='reprint'?'Ristampa':'Altra versione',o=orig(v),z=later(d,v);
  const x=[v.f&&'Full Art',v.o&&'solo foil',v.l&&'in '+(LN[v.l]||v.l)].filter(Boolean).join(', ');
  const s=v.s?(v.k=='variant'?'Stessa illustrazione, da ':'Ristampa da ')+(o?go(o,v.a):esc(src(v.s))):v.k=='variant'?'Stessa illustrazione, altra grafica':'';
  return `<li data-a="${v.a||''}"><span class="lead">${img(v)?`<img class="thumb" loading="lazy" src="${img(v)}" alt="" onerror="this.remove()">`:''}${mark(v.n)}</span><div><a target="_blank" rel="noopener" href="${link(d,v)}" aria-label="${L[v.n]} ${esc(v.c)} su Scryfall">${esc(v.c)}</a>${x?`<small>${esc(x)}</small>`:''}${s?`<small class="${v.s?'from':''}">${s}</small>`:''}${z.length?`<small class="to">Ristampata in ${some(z,5,q=>go(q,v.a))}</small>`:''}</div><em class="tag${v.k=='new'?' y':''}" style="font-style:normal">${k}</em></li>`}).join('')+'</ul>';
const card=d=>{
  const on=st[d.code],o=open.has(d.code),m=new Map(),w=new Map(),c={};
  d.v.forEach(v=>{c[v.n]=(c[v.n]||0)+1;if(v.k=='reprint'){const s=v.s.join('|');m.set(s,(m.get(s)||0)+1)}later(d,v).forEach(x=>w.set(x,(w.get(x)||0)+1))});
  const so=[...m].sort((a,b)=>b[1]-a[1]),tt=[...w].sort((a,b)=>b[1]-a[1]);
  return `<article class="card${on?'':' off'}${pin&&pin.code==d.code?' pin':''}" data-c="${esc(d.code)}"><div class="ct"><div class="av" aria-hidden="true">${d.i?String.fromCodePoint(parseInt(d.i,16)):ic('M4 5h8v12H4zM8 5V3h8v12h-4')}</div><div><h3>${esc(d.set)}</h3><p><span class="cd">${esc(d.code)}</span> ${d.date.slice(0,4)}, ${esc(d.type)}</p></div><button class="sw" role="switch" aria-checked="${!!on}" aria-label="Tieni ${esc(d.set)}"><i></i><span>${on?'Tenuto':'Escluso'}</span></button></div>
<p class="lands">${Object.entries(c).map(([k,n])=>`<span class="nw">${mark(+k)}<strong>${n}</strong></span>`).join('')}</p>
${so.length?'<p class="from">Ristampe da '+some(so,4,([s,n])=>{const q=s.split('|'),o=by.get(q[0]);return (o?go(o):esc(src(q)))+' '+n})+'</p>':''}${tt.length?'<p class="to">Ristampate in '+some(tt,4,([x,n])=>go(x)+' '+n)+'</p>':''}${d.big?'<p><strong>Carte oversize: non entrano nelle tasche normali.</strong></p>':''}
<div class="tags"><span class="tag" style="font-weight:600">${d.v.length} ${d.v.length==1?'terra':'terre'}</span>${d.nw?`<span class="tag y">${d.nw} ${d.nw==1?'nuova':'nuove'}</span>`:''}${d.rp?`<span class="tag">${d.rp} ${d.rp==1?'ristampa':'ristampe'}</span>`:''}${d.vr?`<span class="tag">${d.vr} ${d.vr==1?'altra versione':'altre versioni'}</span>`:''}<button class="pill see" aria-expanded="${o}">${o?'Chiudi':'Vedi terre'}</button></div><div class="list">${o?rows(d):''}</div></article>`};

const stats=()=>{
  const k=D.filter(d=>st[d.code]),z=p=>k.reduce((a,d)=>a+d[p],0),n=z('nw'),r=z('rp'),v=z('vr'),t=n+r+v,c=k.filter(d=>!d.nw).length;
  [['s1',k.length],['s2',t],['s3',n],['s4',r],['s5',v],['s6',z('fa')]].forEach(([i,x])=>$(i).textContent=f(x));
  $('pct').textContent=(t?Math.round(n/t*100):0)+'%';
  $('hint').innerHTML=c?`<strong>${c} set senza novità</strong>Contengono solo illustrazioni già uscite.`:'<strong>Selezione pulita</strong>Ogni set tenuto porta una novità.';
  $('cut').textContent=c?'Escludili tutti':'Niente da escludere';$('cut').disabled=!c;
  const g=P.map((p,i)=>{const a=k.filter(d=>inP(d,i)),n=a.reduce((x,d)=>x+d.nw,0),t=a.reduce((x,d)=>x+d.v.length,0);return[n,t]}),mx=Math.max(1,...g.map(x=>x[1]));
  $('chart').innerHTML=g.map(([n,t],i)=>`<div><span class="tag">${P[i][0]}</span><span class="col">${t-n?`<i style="height:${(t-n)/mx*80}px"></i>`:''}${n?`<i class="a" style="height:${n/mx*80}px"></i>`:''}</span><span><b class="n">${f(t)}</b> <small>terre</small><br><small>${t?Math.round(n/t*100):0}% nuove</small></span></div>`).join('');
  $('gs').innerHTML=['','1','0'].map(x=>nav(x,S[x][0],S[x][1],x===''?D.length:x=='1'?k.length:D.length-k.length,F.s===x)).join('')};
const nav=(v,n,p,c,on)=>`<button class="nav" data-v="${v}" aria-pressed="${on}">${p?ic(p):''}${n}<em>${c}</em></button>`;
const draw=p=>{pin=p&&p.code?p:null;
  const q=$('q').value.trim().toLowerCase(),o=$('so').value;
  vis=D.filter(d=>(!q||(d.set+' '+d.code).toLowerCase().includes(q))&&(F.s===''||!!st[d.code]==(F.s=='1'))&&(!F.t.size||F.t.has(d.type))&&(!F.l.size||[...F.l].some(l=>has(d,l)))&&(!F.p.size||[...F.p].some(i=>inP(d,i)))&&[...F.k].every(k=>K[k][1](d)));
  const y=(a,b)=>a.date.localeCompare(b.date)||a.set.localeCompare(b.set);
  vis.sort(o=='y'?y:o=='yd'?(a,b)=>y(b,a):o=='a'?(a,b)=>a.set.localeCompare(b.set):o=='n'?(a,b)=>b.nw-a.nw||y(a,b):(a,b)=>b.v.length-a.v.length||y(a,b));
  [['s',F.s?1:0],...['l','k','t','p'].map(g=>[g,F[g].size])].forEach(([g,n])=>{$('n'+g).hidden=!n;$('n'+g).textContent=n});$('reset').hidden=!(q||F.s||F.l.size||F.k.size||F.t.size||F.p.size);$('cnt').textContent=vis.length+(vis.length==1?' set mostrato':' set mostrati');$('keep').disabled=$('drop').disabled=!vis.length;
  $('grid').innerHTML=vis.flatMap(d=>pin&&pin.after==d.code?[d,by.get(pin.code)]:[d]).map(card).join('')||'<p class="none">Nessun set corrisponde ai filtri. Prova a toglierne uno.</p>'};
const tiles=()=>{
  $('gl').innerHTML=[...L.slice(0,6),'Innevate'].map((n,l)=>nav(l,n,IC[l],D.filter(d=>has(d,l)).length,F.l.has(l))).join('');
  $('gk').innerHTML=Object.entries(K).map(([k,x])=>nav(k,x[0],x[2],D.filter(x[1]).length,F.k.has(k))).join('');
  const c={};D.forEach(d=>c[d.type]=(c[d.type]||0)+1);
  $('gt').innerHTML=Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([t,n])=>nav(esc(t),esc(t),'',n,F.t.has(t))).join('');
  $('gp').innerHTML=P.map((p,i)=>nav(i,p[0],'',D.filter(d=>inP(d,i)).length,F.p.has(i))).join('')};
const all=()=>{tiles();stats();draw()};
const bulk=(a,val,msg)=>{prev={...st};a.forEach(d=>st[d.code]=val);save();stats();draw();toast(msg,true)};

[['gl','l',1],['gk','k'],['gt','t'],['gp','p',1]].forEach(([i,g,num])=>$(i).onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=num?+b.dataset.v:b.dataset.v,on=!F[g].has(v);on?F[g].add(v):F[g].delete(v);b.setAttribute('aria-pressed',on);draw()});
$('gs').onclick=e=>{const b=e.target.closest('button');if(!b)return;F.s=b.dataset.v;$('gs').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x==b));draw()};
try{const o=JSON.parse(localStorage.getItem('mtg-gruppi'))||{};for(const k in o)if($(k))$(k).open=o[k]}catch(e){}
document.querySelectorAll('details').forEach(x=>x.ontoggle=()=>{try{localStorage.setItem('mtg-gruppi',JSON.stringify(Object.fromEntries([...document.querySelectorAll('details')].map(d=>[d.id,d.open]))))}catch(e){}});
$('q').oninput=$('so').onchange=()=>draw();
$('reset').onclick=()=>{$('q').value='';F.s='';['l','k','t','p'].forEach(g=>F[g].clear());all()};
$('more').onclick=()=>$('more').setAttribute('aria-expanded',$('side').classList.toggle('open'));
$('keep').onclick=()=>bulk(vis,true,vis.length+' set tenuti');
$('drop').onclick=()=>bulk(vis,false,vis.length+' set esclusi');
$('cut').onclick=()=>{const a=D.filter(d=>st[d.code]&&!d.nw);bulk(a,false,a.length+' set esclusi')};
$('undo').onclick=()=>{if(undoFn)undoFn();undoFn=null;$('toast').hidden=true};
const jump=(code,a,from)=>{
  const at=()=>document.querySelector(`.card[data-c="${CSS.escape(code)}"]`);
  open.add(code);
  if(!at()){draw({code,after:vis.some(d=>d.code==from)?from:vis[0]?.code});toast(by.get(code).set+' è fuori dai filtri: lo mostro solo ora')}
  const c=at();if(!c)return;
  const b=c.querySelector('.see');b.setAttribute('aria-expanded',true);b.textContent='Chiudi';c.querySelector('.list').innerHTML=rows(by.get(code));
  const t=(a&&c.querySelector(`li[data-a="${a}"]`))||c.querySelector('.ct'),s=()=>t.scrollIntoView({block:'center'});
  s();requestAnimationFrame(()=>{s();setTimeout(s,120)});t.classList.remove('hit');void t.offsetWidth;t.classList.add('hit');
  const l=t.querySelector('.go')||c.querySelector('.see');l.focus({preventScroll:true})};
$('grid').onclick=e=>{
  const c=e.target.closest('.card'),b=e.target.closest('button,.go');if(!c||!b)return;
  if(b.dataset.go)e.preventDefault();
  if(b.classList.contains('rest')){b.previousElementSibling.hidden=false;b.remove();return}
  if(b.dataset.go)return jump(b.dataset.go,b.dataset.a,c.dataset.c);
  const d=by.get(c.dataset.c);
  if(b.classList.contains('sw')){
    prev={...st};const on=st[d.code]=!st[d.code];save();stats();
    if(F.s!==''){draw();toast(d.set+(on?' tenuto':' escluso'),true);return}
    c.classList.toggle('off',!on);b.setAttribute('aria-checked',on);b.lastElementChild.textContent=on?'Tenuto':'Escluso';
  }else{
    const o=!open.has(d.code);o?open.add(d.code):open.delete(d.code);
    b.setAttribute('aria-expanded',o);b.textContent=o?'Chiudi':'Vedi terre';c.querySelector('.list').innerHTML=o?rows(d):'';
  }};
// ---- Binder builder: N facciate da K tasche per binder, sempre a pagine intere (2 facciate) ----
let K9=9,N=60,cut9='';
const MAXP=200,setCfg=(k,pages)=>{K9=k;N=2*Math.min(MAXP,Math.max(1,pages));bi=sp=0;
  Object.keys(EX).forEach(c=>{const d=by.get(c),cap=d?Math.max(0,N-Math.ceil((d.v.length+1)/K9)):0;if(!cap)delete EX[c];else if(EX[c]>cap)EX[c]=cap});saveEx();
  try{localStorage.setItem('mtg-binder',JSON.stringify({k:K9,n:N}))}catch(e){}};
const glyph=d=>d.i?String.fromCodePoint(parseInt(d.i,16)):'',sym=d=>d.i?`<i>${glyph(d)}</i>`:`<i class="tx">${esc(d.code)}</i>`;
const page=i=>`pagina ${Math.floor(i/2)+1} ${i%2?'retro':'fronte'}`;
// facciate extra per set (per allargare la disposizione): chiave mtg-facciate {codice: quante in più}
let EX={};
const loadEx=()=>{try{EX=JSON.parse(localStorage.getItem('mtg-facciate'))||{}}catch(e){EX={}}};
const saveEx=()=>{try{localStorage.setItem('mtg-facciate',JSON.stringify(EX))}catch(e){}};
const minFaces=d=>Math.ceil((d.v.length+1)/K9);
const faces=d=>minFaces(d)+(EX[d.code]||0);
loadEx();
const fits=d=>faces(d)<=N;
const plan=()=>{
  const X=D.filter(d=>st[d.code]&&!d.big&&fits(d)),B=[];
  X.forEach(d=>{const f=faces(d);let b=B[B.length-1];if(!b||b.used+f>N)B.push(b={sets:[],used:0});b.sets.push({d,f});b.used+=f});
  B.forEach((b,k)=>{
    const free=N-b.used,n=b.sets.length,last=k==B.length-1,extra=Array(n).fill(0);let head=0;b.f=[];
    if(!last&&free==1)head=1;
    else if(!last&&free>1){if(n<2)head=free;else for(let j=0;j<free;j++)extra[Math.floor((j+.5)*(n-1)/free)%(n-1)]++}
    const fill=()=>b.f.push({k:'fill',p:Array(K9).fill({k:'fill'})});
    for(let j=0;j<head;j++)fill();
    b.sets.forEach((x,j)=>{
      x.at=b.f.length;x.alt=j%2;
      const p=[{k:'intro',d:x.d},...x.d.v.map(v=>({k:'land',d:x.d,v}))];x.end=p.length;
      while(p.length<x.f*K9)p.push({k:'fill',d:x.d});
      for(let q=0;q<x.f;q++)b.f.push({k:'set',x,q,p:p.slice(q*K9,q*K9+K9)});
      for(let q=0;q<extra[j];q++)fill()});
    b.busy=b.f.length;while(b.f.length<N)b.f.push({k:'void',p:Array(K9).fill({k:'void'})})});
  return B};
let B=[],bi=0,sp=0; // sp: apertura 0..30, sinistra = 2*sp-1, destra = 2*sp
let firstBuild=true;
const firstSet=b=>{const i=b.f.findIndex(f=>f.k=='set');return i<0?0:i};
// strato manuale: base = contenuti nell'ordine del piano; order[slot]=indice in base da mostrare
let base=[],order=[];
const sigOf=()=>B.flatMap(b=>b.sets.map(x=>x.d.code+':'+x.f)).join(',')+'#'+K9+'#'+N;
const loadOrder=()=>{order=base.map((_,g)=>g);try{const o=JSON.parse(localStorage.getItem('mtg-ordine'));if(o&&o.sig===sigOf()&&Array.isArray(o.order)&&o.order.length===base.length)order=o.order.map(Number)}catch(e){}};
const saveOrder=()=>{try{localStorage.setItem('mtg-ordine',JSON.stringify({sig:sigOf(),order}))}catch(e){}};
const swapPk=(a,b)=>{const p=order.slice();[order[a],order[b]]=[order[b],order[a]];saveOrder();spread();toast('Carte scambiate',()=>{order=p;saveOrder();spread()})};
const dirty=()=>order.some((v,i)=>v!=i);
const curSlots=()=>{const b=B[bi];return [2*sp-1,2*sp].filter(i=>i>=0&&i<N&&b.f[i]).flatMap(i=>b.f[i].p.map(p=>p.g))};
const resetAll=()=>{const p=order.slice();order=base.map((_,g)=>g);saveOrder();spread();toast('Disposizione azzerata',()=>{order=p;saveOrder();spread()})};
const resetPage=()=>{const p=order.slice();curSlots().forEach(g=>{if(order[g]!=g){const h=order.indexOf(g);[order[g],order[h]]=[order[h],order[g]]}});saveOrder();spread();toast('Pagina azzerata',()=>{order=p;saveOrder();spread()})};
const confirmAsk=(m,fn,noFn)=>{const d=$('ask'),pf=document.activeElement;d.firstElementChild.textContent=m;d.hidden=false;const done=cb=>{d.hidden=true;document.removeEventListener('keydown',ok,true);if(pf&&pf.focus)pf.focus();if(cb)cb()};const ok=e=>{if(e.key=='Escape'){e.preventDefault();done(noFn)}else if(e.key=='Tab'){e.preventDefault();const b=[$('askno'),$('askyes')],i=b.indexOf(document.activeElement);b[(i+(e.shiftKey?-1:1)+2)%2].focus()}};document.addEventListener('keydown',ok,true);$('askyes').onclick=()=>done(fn);$('askno').onclick=()=>done(noFn);$('askno').focus()};
// id stabile del contenuto di una tasca: carte e introduttive sono uniche, i riempitivi/vuoti sono numerati nel loro contesto
const contentIds=()=>{const id=[];let per={},blk={};B.forEach((b,bi)=>{blk[bi]=0;b.f.forEach(f=>f.p.forEach(p=>{let k;if(p.k=='land')k='c'+p.d.code+'/'+p.v.c;else if(p.k=='intro')k='i'+p.d.code;else if(p.d){per[p.d.code]=(per[p.d.code]||0)+1;k='f'+p.d.code+'#'+per[p.d.code]}else k='b'+bi+'#'+(blk[bi]++);id.push(k)}))});return id};
// rimappa la disposizione manuale sul nuovo piano usando l'identità delle carte; null se non è conservabile
const remapOrder=(cidOld,ordOld,cidNew)=>{const sh={},idx={};cidOld.forEach((k,g)=>sh[k]=cidOld[ordOld[g]]);cidNew.forEach((k,i)=>idx[k]=i);const on=cidNew.map(H=>{const S=(H in sh)?sh[H]:H;return idx[S]});return(on.every(v=>v!=null)&&new Set(on).size===on.length)?on:null};
const pocket=(p,n,g)=>{
  if(p.k=='intro')return `<div class="pk in" title="Tasca ${n}: introduttiva">${sym(p.d)}<b>${esc(p.d.set)}</b></div>`;
  if(p.k=='land'){const key=ckey(p.d,p.v),has=own.has(key);
    return `<a class="pk drg c${p.v.n>5?p.v.n-6:p.v.n}${coll&&!has?' miss':''}" draggable="false" data-g="${g}" target="_blank" rel="noopener" href="${link(p.d,p.v)}" aria-label="Tasca ${n}: ${L[p.v.n]} ${esc(p.v.c)}${coll?has?', posseduta':', mancante':''}. Invio per spostarla, clic per aprirla su Scryfall o CardTrader" title="Tasca ${n}: ${L[p.v.n]} ${esc(p.v.c)}">${img(p.v)?`<img class="art" draggable="false" loading="lazy" src="${img(p.v)}" alt="" onerror="this.remove()">`:''}<b>${esc(p.v.c)}</b>${mark(p.v.n)}${sym(p.d)}${coll?`<button class="own${has?' has':''}" data-k="${esc(key)}" aria-pressed="${has}" aria-label="${has?'Posseduta':'Mancante'}: ${L[p.v.n]} ${esc(p.v.c)}, segna o togli" title="${has?'Ce l’hai — togli dalla collezione':'Ti manca — segna come posseduta'}">${ic('M4 10l3.5 3.5L16 5')}</button>`:''}</a>`;}
  if(p.k=='fill')return `<div class="pk fi hat" data-g="${g}" tabindex="-1" role="button" aria-label="Tasca ${n}: riempitivo" title="Tasca ${n}: riempitivo"></div>`;
  return `<div class="pk vu" data-g="${g}" tabindex="-1" role="button" aria-label="Tasca ${n}: vuota" title="Tasca ${n}: vuota"></div>`;};
const face=i=>{const b=B[bi],f=b.f[i];if(!f)return '<div class="face no" aria-hidden="true"><span>Binder '+(bi+1)+'</span></div>';
  const t=f.k=='set'?esc(f.x.d.set):f.k=='fill'?'riempitivi':'vuota',c=page(i);
  return `<div class="face"><h3>${c[0].toUpperCase()+c.slice(1)} <span>${t}</span></h3><div class="nine">${f.p.map((slot,n)=>pocket(base[order[slot.g]],n+1,slot.g)).join('')}</div></div>`};
const spread=()=>{
  $('book').className='book k'+K9;$('book').innerHTML=face(2*sp-1)+face(2*sp);
  $('st').textContent=`Binder ${bi+1}, `+[2*sp-1,2*sp].filter(i=>i>=0&&i<N).map(page).join(' e ');
  $('pv').disabled=!sp&&!bi;$('nx').disabled=sp==N/2&&bi==B.length-1;
  $('rall').disabled=!dirty();$('rpg').disabled=!curSlots().some(g=>order[g]!=g);
  $('map').querySelectorAll('button').forEach((x,i)=>{const on=i==2*sp-1||i==2*sp;x.classList.toggle('on',on);on?x.setAttribute('aria-current',true):x.removeAttribute('aria-current')})};
const binder=()=>{
  const b=B[bi],yr=x=>x.d.date.slice(0,4),z=b.sets;
  $('bs').innerHTML=B.map((b,i)=>{const a=yr(b.sets[0]),c=yr(b.sets[b.sets.length-1]);return `<button class="nav bk" data-i="${i}" aria-pressed="${i==bi}"><span>Binder ${i+1}<small>${a==c?a:a+'–'+c}</small></span><em>${b.sets.length} set<br>${b.busy}/${N}</em></button>`}).join('');
  $('mt').textContent=`Mappa del binder ${bi+1}`;
  $('map').innerHTML=b.f.map((f,i)=>{const t=page(i)+', '+(f.k=='set'?f.x.d.set:f.k=='fill'?'riempitivi':'vuota');
    return `<button data-i="${i}" data-name="${f.k=='set'?esc(f.x.d.set):''}" class="${f.k=='set'?(f.x.alt?'a ':'')+(f.q?'':'s ')+(f.q==f.x.f-1?'e':''):f.k=='fill'?'hat s e':'vuo'}" title="${esc(t)}" aria-label="${esc(t)}">${f.k=='set'&&!f.q?glyph(f.x.d)||ic('M4 5h8v12H4zM8 5V3h8v12h-4'):''}</button>`}).join('');
  $('it').textContent=`${z.length} set nel binder ${bi+1}`;
  $('idx').innerHTML=z.map(x=>{const e=x.at+Math.floor((x.end-1)/K9),r=x.f*K9-x.end,mn=minFaces(x.d);
    return `<div class="ix"><button class="ixj" data-i="${x.at}">${sym(x.d)}<span><b>${esc(x.d.set)}</b><small>Da ${page(x.at)}, tasca 1</small><small>a ${page(e)}, tasca ${(x.end-1)%K9+1}</small><small>${x.d.v.length} ${x.d.v.length==1?'terra':'terre'}, ${x.f} facciat${x.f==1?'a':'e'}, ${r} riempitiv${r==1?'o':'i'}</small></span></button><span class="fctl"><button class="fadd" data-code="${esc(x.d.code)}" aria-label="Aggiungi una facciata a ${esc(x.d.set)}"${x.f>=N?' disabled':''}>+</button><b title="Facciate del set">${x.f}</b><button class="fsub" data-code="${esc(x.d.code)}" aria-label="Togli una facciata a ${esc(x.d.set)}"${x.f<=mn?' disabled':''}>\u2212</button></span></div>`}).join('');
  spread()};
const ownStats=()=>{const ls=base.filter(p=>p&&p.k=='land'),tot=ls.length,o=ls.filter(p=>own.has(ckey(p.d,p.v))).length;
  $('b7').textContent=f(o);$('b7c').textContent=tot?`su ${f(tot)} · ${Math.round(o/tot*100)}%`:'';
  $('collhint').hidden=!(coll&&tot&&!o)};
const build=()=>{
  const no=D.filter(d=>st[d.code]&&!d.big&&!fits(d));
  $('ck').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==K9));
  $('ct').value=N/2;$('ct').step=1;$('ct').min=1;$('ct').max=MAXP;$('cm').disabled=N<=2;$('cp').disabled=N>=2*MAXP;$('cr').hidden=K9==9&&N==60;$('mn').textContent=N;
  $('ci').textContent=`${N/2} ${N==2?'pagina':'pagine'}, ${N} facciate, ${f(N*K9)} tasche. `+cut9;cut9='';
  $('cbig').hidden=!no.length;$('cbt').textContent=no.length?`${no.map(d=>d.set).join(', ')}: un set non si divide tra due binder, quindi ${no.length==1?'resta':'restano'} fuori dal conto. Aumenta le tasche totali.`:'';
  B=plan();bi=Math.min(bi,Math.max(0,B.length-1));
  base=[];let gi=0;B.forEach(b=>b.f.forEach(f=>f.p.forEach(p=>{p.g=gi;base[gi]=p;gi++})));loadOrder();
  $('coll').setAttribute('aria-pressed',coll);ownStats();
  const all=B.flatMap(b=>b.f.flatMap(f=>f.p)),c=k=>all.filter(p=>p.k==k).length,big=D.filter(d=>d.big&&st[d.code]);
  [B.length,B.reduce((a,b)=>a+b.busy,0),c('land'),c('intro'),c('fill'),c('void')].forEach((x,i)=>$('b'+(i+1)).textContent=f(x));
  $('bnone').hidden=!!B.length;$('bok').hidden=$('bcsv').hidden=!B.length;
  $('bn').textContent='Set in ordine di uscita.'+(B.length&&B[B.length-1].busy<N?' L’ultimo binder ha ancora spazio per i set futuri.':'')+(big.length?` Fuori dai binder: ${big.map(d=>d.set).join(', ')}, carte oversize.`:'');
  $('bl').innerHTML=B.flatMap(b=>b.sets).map(x=>`<option value="${esc(x.d.set)}">`).join('');
  if(B.length){binder();if(firstBuild){firstBuild=false;open2(firstSet(B[bi]))}}else{$('bs').innerHTML='';$('rall').disabled=$('rpg').disabled=true}};
const open2=(i,sc)=>{sp=Math.ceil(i/2);spread();if(sc)$('book').scrollIntoView({block:'center'})};
$('bs').onclick=e=>{const b=e.target.closest('button');if(b){bi=+b.dataset.i;binder();open2(firstSet(B[bi]))}};
$('map').onclick=e=>{const b=e.target.closest('button');if(b)open2(+b.dataset.i)};
$('idx').onclick=e=>{const fb=e.target.closest('.fadd,.fsub');if(fb){
  const c=fb.dataset.code,oldEX=EX[c]||0,n=oldEX+(fb.classList.contains('fadd')?1:-1);
  const cidOld=contentIds(),ordOld=order.slice(),hadManual=ordOld.some((v,i)=>v!=i);
  if(n>0)EX[c]=n;else delete EX[c];saveEx();build();
  if(hadManual){const on=remapOrder(cidOld,ordOld,contentIds());
    if(on){order=on;saveOrder();spread()}
    else confirmAsk('Cambiando le facciate di questo set non riesco a conservare la disposizione manuale delle carte (cambierebbe la struttura dei binder). Procedo azzerando la disposizione?',saveOrder,()=>{if(oldEX>0)EX[c]=oldEX;else delete EX[c];saveEx();build()});}
  return}
  const b=e.target.closest('.ixj');if(b)open2(+b.dataset.i,true)};
const step=n=>{sp+=n;if(sp<0){if(bi){bi--;sp=N/2;binder()}else sp=0}else if(sp>N/2){if(bi<B.length-1){bi++;sp=0;binder()}else sp=N/2}spread()};
$('pv').onclick=()=>step(-1);$('nx').onclick=()=>step(1);
$('rall').onclick=()=>confirmAsk('Vuoi azzerare tutta la disposizione manuale delle carte?',resetAll);
$('rpg').onclick=()=>confirmAsk('Vuoi azzerare la disposizione di questa pagina?',resetPage);
// Trascinamento (mouse e touch): una carta "fantasma" segue il puntatore; passare su Avanti/Indietro/mappa cambia pagina senza interrompere il trascinamento
let drag=null,dwellKey=null,dwellT=0,justDragged=false,pick=null;
const clearOver=()=>$('book').querySelectorAll('.pk.over').forEach(x=>x.classList.remove('over'));
const clearPick=()=>$('book').querySelectorAll('.pk.pick').forEach(x=>x.classList.remove('pick'));
const pkAt=(x,y)=>{const e=document.elementFromPoint(x,y);return e&&e.closest?e.closest('.pk[data-g]'):null};
const flipZone=el=>{if(!el||!el.closest)return null;if(el.closest('#nx')&&!$('nx').disabled)return['nx',()=>step(1)];if(el.closest('#pv')&&!$('pv').disabled)return['pv',()=>step(-1)];const mb=el.closest('#map button');if(mb)return['m'+mb.dataset.i,()=>open2(+mb.dataset.i)];return null};
const endDrag=(commit,x,y)=>{if(drag){if(drag.ghost)drag.ghost.remove();clearOver();const s=document.querySelector('.pk.drag');if(s)s.classList.remove('drag');if(commit){const t=pkAt(x,y);if(t&&+t.dataset.g!=drag.g)swapPk(drag.g,+t.dataset.g)}}drag=null;dwellKey=null;clearTimeout(dwellT);document.body.classList.remove('dragging')};
$('book').addEventListener('pointerdown',e=>{justDragged=false;if(e.button)return;if(e.target.closest('.own'))return;const pk=e.target.closest&&e.target.closest('.pk.drg[data-g]');if(!pk)return;drag={g:+pk.dataset.g,el:pk,x:e.clientX,y:e.clientY,started:false,touch:e.pointerType=='touch',hold:e.pointerType!='touch',ghost:null};if(drag.touch)drag.holdT=setTimeout(()=>{if(drag)drag.hold=true},250)});
addEventListener('pointermove',e=>{if(!drag)return;const far=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7;
  if(!drag.started){if(drag.touch&&!drag.hold){if(far){clearTimeout(drag.holdT);drag=null}return}if(!far)return;
    drag.started=true;document.body.classList.add('dragging');const g=drag.el.cloneNode(true);g.className='pk ghost';g.style.width=drag.el.offsetWidth+'px';document.body.appendChild(g);drag.ghost=g;drag.el.classList.add('drag')}
  e.preventDefault();drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
  const t=pkAt(e.clientX,e.clientY),fe=document.elementFromPoint(e.clientX,e.clientY);
  clearOver();if(t&&+t.dataset.g!=drag.g)t.classList.add('over');
  const fz=flipZone(fe),key=fz&&fz[0];if(key!=dwellKey){dwellKey=key;clearTimeout(dwellT);if(fz)dwellT=setTimeout(()=>{fz[1]();dwellKey=null},450)}},{passive:false});
addEventListener('pointerup',e=>{if(!drag)return;if(drag.touch)clearTimeout(drag.holdT);if(!drag.started){drag=null;return}justDragged=true;endDrag(true,e.clientX,e.clientY)});
addEventListener('pointercancel',()=>{if(drag){if(drag.touch)clearTimeout(drag.holdT);endDrag(false)}});
$('book').addEventListener('click',e=>{if(justDragged){justDragged=false;e.preventDefault();e.stopPropagation()}},true);
$('book').addEventListener('dragstart',e=>e.preventDefault());// mai avviare un drag nativo: userebbe gli eventi pointer
// Collezione: la spunta su una carta la segna come posseduta (a colori) o mancante (bianco e nero)
const toggleOwn=o=>{const k=o.dataset.k,has=!own.has(k);has?own.add(k):own.delete(k);saveOwn();const pk=o.closest('.pk');if(pk)pk.classList.toggle('miss',coll&&!has);o.classList.toggle('has',has);o.setAttribute('aria-pressed',has);o.title=has?'Ce l’hai — togli dalla collezione':'Ti manca — segna come posseduta';ownStats()};
$('book').addEventListener('click',e=>{const o=e.target.closest('.own');if(o){e.preventDefault();e.stopPropagation();toggleOwn(o);return}
  const a=e.target.closest('.pk.drg[data-g]');if(a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();cardLinks(a)}});
// Al clic su una carta: scegli se aprirla su Scryfall o su CardTrader (ricerca per nome)
const ctUrl=name=>'https://www.cardtrader.com/it-IT/games/magic/categories/magic-single-card/blueprints_search?blueprints_search[name_en_or_name_it_or_version_cont]='+encodeURIComponent(name);
const cardLinks=a=>{const p=base[order[+a.dataset.g]];if(!p||p.k!='land')return;
  $('lk').firstElementChild.textContent=`${L[p.v.n]} ${p.v.c} · ${p.d.set}`;$('lks').href=link(p.d,p.v);$('lkc').href=ctMap[p.v.id]?'https://www.cardtrader.com/it-IT/cards/'+ctMap[p.v.id]:ctUrl(L[p.v.n]);openLk()};
const openLk=()=>{const d=$('lk'),pf=document.activeElement;d.hidden=false;
  const close=()=>{d.hidden=true;document.removeEventListener('keydown',k,true);if(pf&&pf.focus)pf.focus()};
  const k=e=>{if(e.key=='Escape'){e.preventDefault();close()}else if(e.key=='Tab'){e.preventDefault();const b=[$('lks'),$('lkc'),$('lkx')],i=b.indexOf(document.activeElement);b[(i+(e.shiftKey?-1:1)+3)%3].focus()}else if(/^Arrow/.test(e.key)){e.preventDefault();e.stopPropagation()}};
  document.addEventListener('keydown',k,true);$('lkx').onclick=close;$('lks').onclick=close;$('lkc').onclick=close;$('lks').focus()};
$('coll').onclick=()=>{coll=!coll;try{localStorage.setItem('mtg-coll-on',coll?'1':'0')}catch(e){}$('coll').setAttribute('aria-pressed',coll);spread();ownStats()};
// Riordino da tastiera: Invio prende una carta, le frecce scelgono la tasca, Invio scambia, Esc annulla
$('book').addEventListener('keydown',e=>{if(e.target.closest('.own'))return;const pk=e.target.closest&&e.target.closest('.pk[data-g]');if(!pk)return;
  const g=+pk.dataset.g,ps=[...$('book').querySelectorAll('.pk[data-g]')],idx=ps.indexOf(pk);
  if(e.key=='Enter'||e.key==' '){e.preventDefault();justDragged=true;
    if(pick==null){if(!pk.classList.contains('drg'))return;pick=g;clearPick();pk.classList.add('pick');toast('Carta presa. Frecce per scegliere la tasca, Invio per scambiare, Esc per annullare.')}
    else if(g!=pick){const tg=g;swapPk(pick,g);pick=null;const n=$('book').querySelector('.pk[data-g="'+tg+'"]');if(n)n.focus()}
    else{pick=null;clearPick();toast('Spostamento annullato')}
    return}
  if(e.key=='Escape'){if(pick!=null){e.stopPropagation();pick=null;clearPick();toast('Spostamento annullato')}return}
  const dd={ArrowRight:1,ArrowLeft:-1,ArrowDown:K9,ArrowUp:-K9}[e.key];
  if(dd!=null){e.preventDefault();e.stopPropagation();const t=ps[idx+dd];if(t)t.focus()}});
addEventListener('keydown',e=>{if($('vb').hidden||!B.length||/INPUT|SELECT/.test(e.target.tagName))return;if(e.key=='ArrowLeft')step(-1);if(e.key=='ArrowRight')step(1)});
$('bq').oninput=()=>{const q=$('bq').value.trim().toLowerCase();if(q.length<2)return;
  const all=B.flatMap((b,i)=>b.sets.map(x=>({i,x}))),h=all.find(o=>o.x.d.set.toLowerCase()==q||o.x.d.code.toLowerCase()==q)||all.find(o=>o.x.d.set.toLowerCase().includes(q));
  if(h){bi=h.i;binder();open2(h.x.at)}};
try{const c=JSON.parse(localStorage.getItem('mtg-binder'));if(c&&[4,9,12].includes(c.k)&&c.n>=2&&c.n<=2*MAXP&&c.n%2==0){K9=c.k;N=c.n}}catch(e){}
$('ck').onclick=e=>{const b=e.target.closest('button');if(b){setCfg(+b.dataset.k,N/2);build()}};
$('cm').onclick=()=>{setCfg(K9,N/2-1);build()};$('cp').onclick=()=>{setCfg(K9,N/2+1);build()};
$('cr').onclick=()=>{setCfg(9,30);build()};
$('ct').onchange=()=>{const v=Math.floor(+$('ct').value)||0;if(v>0)setCfg(K9,v);build()};
const route=()=>{const b=location.hash=='#binder-builder';$('va').hidden=b;$('vb').hidden=!b;$(b?'tb':'ta').setAttribute('aria-current','page');$(b?'ta':'tb').removeAttribute('aria-current');if(b&&D.length)build()};
addEventListener('hashchange',()=>{route();scrollTo(0,0)});
const saveCsv=async(name,R)=>{
  const q=x=>'"'+String(x).replace(/"/g,'""')+'"',t='\ufeff'+R.map(r=>r.map(q).join(';')).join('\r\n');
  if(window.claude?.use){try{const w=await window.claude.use('downloads');if(w){await w.save({filename:name,data:t});return}}catch(e){return toast('File non salvato')}}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
// Legge un CSV esportato da "Selezione": usa solo le colonne Includi e Codice
const readCsv=t=>{t=t.replace(/^\ufeff/,'');const h=t.split(/\r?\n/)[0],s=h.includes(';')?';':',',R=[[]];let c='',q=false;
  for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=x}
    else if(x=='"')q=true;else if(x==s){R[R.length-1].push(c);c=''}else if(x=='\n'){R[R.length-1].push(c);c='';R.push([])}else if(x!='\r')c+=x}
  R[R.length-1].push(c);return R};
$('imp').onclick=()=>$('impf').click();
$('impf').onchange=async()=>{
  const fl=$('impf').files[0];$('impf').value='';if(!fl)return;
  const R=readCsv(await fl.text()),a=R[0].indexOf('Includi'),b=R[0].indexOf('Codice');
  if(a<0||b<0)return toast('CSV non riconosciuto: servono le colonne Includi e Codice');
  prev={...st};let n=0;R.slice(1).forEach(r=>{if(by.has(r[b])){st[r[b]]=/^s/i.test(r[a]);n++}});save();stats();draw();toast(n+' set importati',true)};
$('bcsv').onclick=()=>saveCsv('disposizione_binder_MTG.csv',[['Binder','Pagina','Facciata','Tasca','Contenuto','Set','Codice','Terra','Numero','Posseduta'],...B.flatMap((b,i)=>b.f.flatMap((f,j)=>f.p.map((slot,n)=>{const p=base[order[slot.g]];return [i+1,Math.floor(j/2)+1,j%2?'retro':'fronte',n+1,{intro:'Introduttiva',land:'Terra',fill:'Riempitivo',void:'Vuota'}[p.k],p.d?p.d.set:'',p.d?p.d.code:'',p.v?L[p.v.n]:'',p.v?p.v.c:'',p.k=='land'?(own.has(ckey(p.d,p.v))?'Sì':'No'):'']})))]);

$('csv').onclick=()=>saveCsv('selezione_terre_MTG.csv',[['Includi','Set','Codice','Data','set_type','Terre','Nuove','Ristampe','Altre versioni',...L,'Provenienza ristampe','Ristampate in'],...D.map(d=>[st[d.code]?'Sì':'No',d.set,d.code,d.date,d.type,d.v.length,d.nw,d.rp,d.vr,...L.map((_,i)=>d.v.filter(v=>v.n==i).length),[...new Set(d.v.filter(v=>v.k=='reprint').map(v=>src(v.s)))].join(', '),[...new Set(d.v.flatMap(v=>later(d,v)))].map(x=>`${x.set} (${x.code}, ${x.date.slice(0,4)})`).join(', ')])]);

(async()=>{
  try{D=await (await fetch('sets.json')).json()}catch(e){$('cnt').textContent='I set non si sono caricati. Ricarica la pagina.';return}
  try{const r=await fetch('cardtrader.json');if(r.ok)ctMap=await r.json()}catch(e){}// mappa id Scryfall -> id CardTrader (facoltativa)
  try{st=JSON.parse(localStorage.getItem('mtg-sel'))||{}}catch(e){}
  D.forEach(d=>{by.set(d.code,d);d.v.forEach(v=>{if(v.a){const x=art.get(v.a)||[];if(!x.includes(d))x.push(d);art.set(v.a,x)}});const c=k=>d.v.filter(v=>v.k==k).length;d.nw=c('new');d.rp=c('reprint');d.vr=c('variant');d.fa=d.v.filter(v=>v.f).length;if(!(d.code in st))st[d.code]=true});
  all();route();
})();
}

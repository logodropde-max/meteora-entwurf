(()=>{
const $=(s,w=document)=>w.querySelector(s),$$=(s,w=document)=>[...w.querySelectorAll(s)],K=document.body;
const ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches,klemm=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

/* ---------- Oeffnungszeiten und Regeln wie in Entwurf A, immer nach Uhr in Deutschland. Minuten ab 0 Uhr, ueber 1440 = nach Mitternacht */
const ORTE={
 meteora:{name:'Restaurant Meteora',tel:'04121 750205',zeit:{0:[720,1320],1:[1020,1380],2:[1020,1380],3:[1020,1380],4:[1020,1380],5:[1020,1380],6:[1020,1380]}},
 hinterhof:{name:'Bar Hinterhof',tel:'04121 464541',zeit:{1:[1020,1380],2:[1020,1380],3:[1020,1380],4:[1020,1380],5:[1020,1560],6:[1020,1560]}}};
const MAIL='meteora.ug@outlook.de',LETZTE=60; /* letzte Reservierung: Minuten vor Schluss (Annahme) */
const TAGE=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
function jetzt(){const t={};for(const p of new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()))t[p.type]=+p.value;return{tag:new Date(Date.UTC(t.year,t.month-1,t.day)),min:t.hour*60+t.minute}}
const plus=(d,n)=>new Date(d.getTime()+n*864e5),iso=d=>d.toISOString().slice(0,10),uhr=m=>{m%=1440;return m%60?`${m/60|0}:${String(m%60).padStart(2,'0')}`:`${m/60}`},hhmm=m=>`${String((m/60|0)%24).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
function lage(ort){
 const z=ORTE[ort].zeit,{tag,min}=jetzt(),w=tag.getUTCDay(),gestern=z[(w+6)%7],heute=z[w];
 if(gestern&&gestern[1]>1440&&min<gestern[1]-1440)return[true,`Jetzt geöffnet, bis ${uhr(gestern[1])} Uhr`];
 if(heute&&min>=heute[0]&&min<heute[1])return[true,`Jetzt geöffnet, bis ${uhr(heute[1])} Uhr`];
 if(heute&&min<heute[0])return[false,`Heute ab ${uhr(heute[0])} Uhr geöffnet`];
 for(let i=1;i<8;i++){const n=z[(w+i)%7];if(n)return[false,`Öffnet ${i===1?'morgen':'am '+TAGE[(w+i)%7]} um ${uhr(n[0])} Uhr`]}
}
function zustand(){for(const s of $$('[data-status]')){const[o,t]=lage(s.dataset.status);s.textContent=t;s.classList.toggle('offen',o)}}
zustand();setInterval(zustand,3e4);

/* ---------- Menue: eine kleine Karte, die auf den Tisch gelegt wird */
const hand=$('.hand'),mk=$('.inhaltknopf'),nav=$('#menue');
const menue=auf=>{nav.classList.toggle('auf',auf);mk.setAttribute('aria-expanded',auf);mk.textContent=auf?'Schließen':'Menü'};
mk.onclick=()=>menue(!nav.classList.contains('auf'));
document.addEventListener('click',e=>{if(nav.classList.contains('auf')&&!e.target.closest('.inhaltknopf')&&(!e.target.closest('#menue')||e.target.closest('a')))menue(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('auf')){menue(false);mk.focus()}});

/* ---------- Hinlegen: jedes Foto wird abgelegt, sobald es ins Bild kommt */
const lose=$$('.abzug').filter(a=>!a.closest('.buehne,.einstieg')),legen=$$('.abzug:not(.liegt),[data-leg]');
if(ruhig)$$('.abzug,[data-leg]').forEach(a=>a.classList.add('liegt'));
else{const io=new IntersectionObserver(x=>x.forEach(i=>{if(i.isIntersecting){const t=i.target;t.classList.add('liegt');setTimeout(()=>t.classList.add('da'),1600);io.unobserve(t)}}),{rootMargin:'0px 0px -7% 0px'});legen.forEach(a=>io.observe(a))}

/* ---------- Zum Anfassen: Fotos verschieben und drehen. Am Handy: seitlich ziehen oder kurz halten, senkrecht wischen scrollt weiter */
let zieh=null,oben=10,sperre=0;
const lageVon=a=>a._l??={x:0,y:0,r:0},stell=a=>{const l=a._l;a.style.setProperty('--zx',l.x.toFixed(1)+'px');a.style.setProperty('--zy',l.y.toFixed(1)+'px');a.style.setProperty('--zr',l.r.toFixed(2)+'deg')};
function begrenzt(a,z){const l=a._l;l.x=klemm(l.x,z.x0,z.x1);l.y=klemm(l.y,z.y0,z.y1);l.r=klemm(l.r,-24,24)}
function nimm(){const z=zieh,a=z.a,l=lageVon(a),r=a.getBoundingClientRect(),g=(a.closest('.buehne,section')||K).getBoundingClientRect(),mx=r.left+r.width/2,my=r.top+r.height/2;
 cancelAnimationFrame(a._f);z.hat=true;Object.assign(z,{gx:z.x-mx,gy:z.y-my,x0:l.x+g.left-mx+20,x1:l.x+g.right-mx-20,y0:l.y+g.top-my+40,y1:l.y+g.bottom-my-40,R:(a.offsetWidth**2+a.offsetHeight**2)/4,vx:0,vy:0,vr:0});
 a.classList.add('hoch','liegt','da');if(!a.closest('.stapel,.buehne')||oben>10)oben=Math.min(oben+1,55);else oben++;a.style.setProperty('z-index',oben,'important');try{a.setPointerCapture(z.id)}catch{}}
document.addEventListener('pointerdown',e=>{const a=e.target.closest?.('.abzug');if(!a||!e.isPrimary||e.button||hand.open)return;zieh={a,id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:e.timeStamp,touch:e.pointerType==='touch'};if(zieh.touch)zieh.uhr=setTimeout(()=>{if(zieh&&!zieh.hat){nimm();zieh.gehalten=true}},230)});
document.addEventListener('pointermove',e=>{const z=zieh;if(!z||e.pointerId!==z.id)return;
 if(!z.hat){const dx=Math.abs(e.clientX-z.sx),dy=Math.abs(e.clientY-z.sy);if(z.touch?dx>7&&dx>dy:dx+dy>5){clearTimeout(z.uhr);nimm()}else{if(z.touch&&dy>9)clearTimeout(z.uhr);return}}
 const dx=e.clientX-z.x,dy=e.clientY-z.y,dt=Math.max(4,e.timeStamp-z.t),l=z.a._l,dr=klemm((z.gx*dy-z.gy*dx)/z.R*34,-5,5);z.x=e.clientX;z.y=e.clientY;z.t=e.timeStamp;z.weit=(z.weit||0)+Math.abs(dx)+Math.abs(dy);
 l.x+=dx;l.y+=dy;l.r+=dr;z.vx=z.vx*.6+dx/dt*.4;z.vy=z.vy*.6+dy/dt*.4;z.vr=z.vr*.6+dr/dt*.4;begrenzt(z.a,z);stell(z.a)});
function loslassen(e){const z=zieh;if(!z||e.pointerId!==z.id)return;zieh=null;clearTimeout(z.uhr);if(!z.hat)return;if(z.weit>4||z.gehalten)sperre=e.timeStamp+350;z.a.classList.remove('hoch');
 if(ruhig||e.timeStamp-z.t>90)return;let t0=performance.now();const l=z.a._l,lauf=t=>{const dt=Math.min(32,t-t0);t0=t;l.x+=z.vx*dt;l.y+=z.vy*dt;l.r+=z.vr*dt;const f=Math.exp(-dt/170);z.vx*=f;z.vy*=f;z.vr*=f;begrenzt(z.a,z);stell(z.a);if(Math.abs(z.vx)+Math.abs(z.vy)>.015)z.a._f=requestAnimationFrame(lauf)};z.a._f=requestAnimationFrame(lauf)}
addEventListener('pointerup',loslassen);addEventListener('pointercancel',loslassen);
$$('.abzug').forEach(a=>{a.addEventListener('touchmove',e=>{if(zieh?.hat&&e.cancelable)e.preventDefault()},{passive:false});a.addEventListener('contextmenu',e=>{if(e.pointerType!=='mouse')e.preventDefault()});a.addEventListener('dragstart',e=>e.preventDefault())});

/* ---------- Der Tuchzug: 36 gerenderte Bilder einer Stoffsimulation, gefuehrt vom Scrollweg */
const tzug=$('.zug');
if(tzug&&!ruhig){
 const c=$('.tuchbild'),x=c.getContext('2d'),ob=$('.buehne>.oben'),un=$('.buehne>.unten'),N=36;let satz='',bilder=[],p=0,soll=0,lauf=0,zuletzt=-1,nah=false;
 const lade=()=>{const s=innerWidth<900&&innerWidth<innerHeight?'hoch':'quer';if(s===satz)return;satz=s;zuletzt=-1;const b=bilder=[];for(let i=0;i<N;i++){const m=new Image;m.decoding='async';m.onload=()=>{if(b===bilder){m.da=true;zuletzt=-1;los()}};m.src=`bilder/zug-${s}-${String(i).padStart(2,'0')}.webp`;b.push(m)}};
 const gross=()=>{const d=Math.min(devicePixelRatio||1,1.6);c.width=Math.round(c.clientWidth*d);c.height=Math.round(c.clientHeight*d);zuletzt=-1};
 function malt(){lauf=0;p+=(soll-p)*.24;if(Math.abs(soll-p)<.0008)p=soll;let i=Math.round(p*(N-1));while(i>0&&!bilder[i]?.da)i--;
  if(i!==zuletzt&&bilder[i]?.da){zuletzt=i;const m=bilder[i],W=c.width,H=c.height,k=Math.max(W/m.naturalWidth,H/m.naturalHeight),w=m.naturalWidth*k,h=m.naturalHeight*k;x.clearRect(0,0,W,H);x.imageSmoothingQuality='high';x.drawImage(m,(W-w)/2,(H-h)/2,w,h);c.classList.add('malt')}
  const q=1-Math.cos(p*Math.PI/2);ob.style.transform=p?`translate3d(${(-q*165).toFixed(2)}vw,${(-q*6).toFixed(2)}vh,0) rotate(${(-q*7).toFixed(2)}deg)`:'';ob.style.visibility=p>.93?'hidden':'';c.style.visibility=p>.995?'hidden':'';ob.inert=p>.5;un.inert=p<.4;
  if(p!==soll)los()}
 const los=()=>{if(!lauf)lauf=requestAnimationFrame(malt)};
 const messen=()=>{const r=tzug.getBoundingClientRect(),v=innerHeight;if(!nah&&r.top<v*2.6){nah=true;lade();gross()}if(!nah)return;soll=klemm((-r.top+v*.015)/(r.height-v-v*.03));if(soll!==p)los()};
 addEventListener('scroll',messen,{passive:true});addEventListener('resize',()=>{if(nah&&Math.abs(c.clientWidth*Math.min(devicePixelRatio||1,1.6)-c.width)>2){lade();gross()}messen();los()});un.inert=true;messen();
 if(location.hash==='#hinterhof')requestAnimationFrame(()=>scrollTo({top:tzug.offsetTop+tzug.offsetHeight-innerHeight,behavior:'instant'}));
}
const griff=$('.griff'),holz=$('.start .zug'),lt=$('[data-l=tel]'),lk=$('[data-l=karte]'),lr=$('[data-l=res]'),form=$('[data-res]'),kopfteil=$('.einstieg,.hofkopf');
let dran=false,ganz=1;const mass=()=>{ganz=document.documentElement.scrollHeight-innerHeight||1};
function bar(d){lt.href='tel:'+(d?'04121464541':'04121750205');lt.textContent=d?'Bar anrufen':'Anrufen';lk.href=d?'hinterhof.html#karte':'speisekarte.html';lk.textContent=d?'Cocktailkarte':'Speisekarte';lr.href='reservieren.html'+(d?'#hinterhof':'')}
function malen(){
 dran=false;const vh=innerHeight;
 if(!ruhig){
  K.style.setProperty('--s',klemm(scrollY/ganz).toFixed(4));
  for(const e of lose){const r=e.getBoundingClientRect();if(r.top<vh+100&&r.bottom>-100){const p=klemm((vh-r.top)/(vh+r.height))-.5;e.style.setProperty('--ty',(p*-34).toFixed(1)+'px');e.style.setProperty('--dreh',(p*1.7).toFixed(2)+'deg')}}
  }
 const f=form&&form.getBoundingClientRect();
 griff.classList.toggle('weg',!!(kopfteil&&kopfteil.getBoundingClientRect().bottom>vh*.55)||!!(f&&f.top<vh*.72&&f.bottom>vh*.3));
 if(holz){const d=holz.getBoundingClientRect().top<-vh*.2;if(d!==K.classList.contains('amholz')){K.classList.toggle('amholz',d);bar(d)}}
}
const anstoss=()=>{if(!dran){dran=true;requestAnimationFrame(malen)}};
addEventListener('scroll',anstoss,{passive:true});addEventListener('resize',()=>{mass();anstoss()});addEventListener('load',()=>{mass();anstoss()});new ResizeObserver(()=>{mass();anstoss()}).observe(K);mass();malen();

/* ---------- Ein Bild in die Hand nehmen: es hebt vom Tisch ab, wird weitergereicht und wieder hingelegt */
const blatt=$('.blatt'),BEZ='cubic-bezier(.2,.72,.22,1)';let stapel=[],stelle=0,kopie=null,herkunft=null;
const winkel=a=>{const m=new DOMMatrix(getComputedStyle(a).transform);return Math.atan2(m.b,m.a)*180/Math.PI};
function auflegen(a){
 const d=document.createElement('div'),i=new Image,v=a.dataset.b/a.dataset.h,rand=innerWidth>899?32:16,B=blatt.clientWidth,H=blatt.clientHeight;
 const b=Math.min(+a.dataset.b,B-28-rand,(H-44-rand)*v);d.style.width=b+rand+'px';d.style.height=b/v+rand+'px';d.style.margin=`${-(b/v+rand)/2}px 0 0 ${-(b+rand)/2}px`;d.dataset.w=b+rand;
 i.src=`bilder/${a.dataset.foto}.webp`;i.alt=a.dataset.text;i.draggable=false;i.style.background=`url("${$('img',a).currentSrc}") 0 0/100% 100%`;d.append(i);blatt.append(d);
 $('.bildtext').textContent=a.dataset.text;hand.classList.toggle('dunkel',!!a.closest('.holz,.hof,.unten')||(K.classList.contains('beihof')));return d}
function vonTisch(a,d){const r=a.getBoundingClientRect(),t=blatt.getBoundingClientRect(),w=a.offsetWidth;return`translate(${r.left+r.width/2-t.left-t.width/2}px,${r.top+r.height/2-t.top-t.height/2}px) rotate(${winkel(a)}deg) scale(${w/d.dataset.w})`}
document.addEventListener('click',e=>{const a=e.target.closest('[data-foto]');if(!a||hand.open||e.timeStamp<sperre)return;
 const gesehen=new Set;stapel=$$('[data-foto]').filter(x=>x===a||x.offsetWidth&&x.dataset.foto!==a.dataset.foto&&!gesehen.has(x.dataset.foto)&&gesehen.add(x.dataset.foto));
 stelle=stapel.indexOf(a);hand.showModal();document.documentElement.style.overflow='hidden';kopie=auflegen(a);$('.vor').hidden=$('.nach').hidden=stapel.length<2;nehmen(a);
 if(!ruhig)kopie.animate([{transform:vonTisch(a,kopie)},{transform:'none'}],{duration:520,easing:BEZ});$('.zu').focus()});
function nehmen(a){herkunft?.classList.remove('inhand');herkunft=a;a.classList.add('inhand')}
function weiter(n,von=0){if(stapel.length<2)return;stelle=(stelle+n+stapel.length)%stapel.length;const alt=kopie,a=stapel[stelle];kopie=auflegen(a);nehmen(a);
 if(ruhig){alt.remove();return}
 alt.animate([{transform:`translate(${von}px) rotate(${von/50}deg)`},{transform:`translate(${-n*(innerWidth*.6+500)}px,30px) rotate(${-n*13}deg)`}],{duration:430,easing:'cubic-bezier(.5,.1,.8,.6)'}).onfinish=()=>alt.remove();
 kopie.animate([{transform:`translate(${n*(innerWidth*.6+400)}px,50px) rotate(${n*11}deg)`},{transform:'none'}],{duration:560,easing:BEZ})}
let zumacht=false;function hinlegen(){if(zumacht||!hand.open)return;zumacht=true;const a=herkunft,r=a.getBoundingClientRect(),da=r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;
 const ende=()=>{hand.close();blatt.replaceChildren();a.classList.remove('inhand');herkunft=null;document.documentElement.style.overflow='';zumacht=false;a.focus({preventScroll:true})};
 if(ruhig)return ende();const an=kopie.animate(da?[{transform:kopie.style.transform||'none'},{transform:vonTisch(a,kopie)}]:[{transform:'none',opacity:1},{transform:'translateY(60px) scale(.9)',opacity:0}],{duration:da?400:220,easing:BEZ,fill:'forwards'});an.onfinish=ende}
$('.zu').onclick=hinlegen;$('.vor').onclick=()=>weiter(-1);$('.nach').onclick=()=>weiter(1);
hand.addEventListener('cancel',e=>{e.preventDefault();hinlegen()});hand.addEventListener('keydown',e=>{if(e.key==='ArrowRight')weiter(1);if(e.key==='ArrowLeft')weiter(-1)});
let zug=null;blatt.addEventListener('pointerdown',e=>{if(e.isPrimary){zug={x:e.clientX,y:e.clientY,d:0};blatt.setPointerCapture(e.pointerId)}});
blatt.addEventListener('pointermove',e=>{if(!zug)return;zug.d=e.clientX-zug.x;kopie.style.transform=`translate(${zug.d}px) rotate(${zug.d/50}deg)`});
const los=e=>{if(!zug)return;const d=zug.d,daneben=Math.abs(d)<6&&Math.abs(e.clientY-zug.y)<6;zug=null;
 if(e.type==='pointerup'&&daneben){kopie.style.transform='';const r=kopie.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hinlegen();return}
 if(Math.abs(d)>55&&stapel.length>1)weiter(d<0?1:-1,d);else{const k=kopie,t=k.style.transform;k.style.transform='';if(!ruhig)k.animate([{transform:t},{transform:'none'}],{duration:300,easing:BEZ})}};
blatt.addEventListener('pointerup',los);blatt.addEventListener('pointercancel',los);

/* ---------- Karte mit Register: ein Bogen liegt oben, Reiter und Blaettern legen den naechsten darauf */
$$('.mappe').forEach(m=>{
 const reiter=$$('.reiter a',m),bogen=$$('.bogen',m),karton=$('.karton',m),leiste=$('.reiter',m),klein=m.classList.contains('klein'),suche=$('.suche',m);
 function zeige(id,sanft){const n=bogen.findIndex(b=>b.id===id);if(n<0)return false;
  if(suche?.value){suche.value='';suchen()}
  bogen.forEach((b,i)=>{b.classList.toggle('offen',i===n);b.classList.toggle('neu',sanft&&i===n)});reiter.forEach((a,i)=>{a.classList.toggle('ist',i===n);i===n?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});
  const a=reiter[n];leiste.scrollTo({left:a.offsetLeft-leiste.clientWidth/2+a.offsetWidth/2,behavior:sanft&&!ruhig?'smooth':'instant'});return true}
 const hoch=()=>{const o=karton.getBoundingClientRect().top-leiste.offsetHeight;if(!klein&&o<0)scrollBy({top:o,behavior:'instant'})};
 m.addEventListener('click',e=>{const a=e.target.closest('.reiter a,.blaettern a');if(!a)return;e.preventDefault();zeige(a.hash.slice(1),true);hoch();if(!klein)history.replaceState(null,'',a.hash);if(a.closest('.blaettern')){const h=$('.offen h2',m);h.tabIndex=-1;h.style.outline='0';h.focus({preventScroll:true})}});
 const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/tzaziki/g,'zaziki').replace(/ß/g,'ss');let index;
 function suchen(){const w=norm(suche.value.trim()).split(/\s+/).filter(Boolean);m.classList.toggle('sucht',w.length>0);let n=0;
  index??=bogen.map(b=>({b,k:$$('.kat',b).map(k=>({k,t:norm($('h3',k).textContent),li:$$('li',k).map(l=>{const c=l.cloneNode(true);$$('sup,.preise,.klar',c).forEach(x=>x.remove());return[l,norm(c.textContent)]})}))}));
  for(const{b,k}of index){let hier=0;for(const{k:kat,t,li}of k){let da=0;for(const[l,x]of li){const ok=w.every(q=>x.includes(q)||t.includes(q));l.hidden=!ok;da+=ok}kat.classList.toggle('leer',!da);hier+=da}b.classList.toggle('leer',!hier);n+=hier}
  $('.treffer',m).textContent=w.length?(n?`${n} Treffer für „${suche.value.trim()}“`:`Nichts gefunden für „${suche.value.trim()}“`):'';if(w.length)hoch()}
 suche?.addEventListener('input',suchen);
 const stoff=Object.fromEntries($$('.legende dl div',m).map(d=>[$('dt',d).textContent,$('dd',d).textContent.replace(/ \(.*/,'')]));
 $('.klartext',m)?.addEventListener('change',e=>{$$('.klar',m).forEach(k=>k.remove());if(e.target.checked)$$('.kat li',m).forEach(l=>{const k=[...new Set($$('sup',l).flatMap(s=>s.textContent.split(',')))];if(k.length){const s=document.createElement('span');s.className='klar';s.textContent=k.map(x=>stoff[x]).join(', ');l.append(s)}})});
 const anker=()=>{const h=decodeURIComponent(location.hash.slice(1));if(h==='kennzeichnung'){const l=$('.legende',m);if(l){l.open=true;l.scrollIntoView()}}else if(!klein&&h&&zeige(h,false))m.scrollIntoView({behavior:'instant'})};
 zeige(bogen[klein?1:0].id,false);anker();addEventListener('hashchange',anker);
});

/* ---------- Tischkarte ausfuellen. Es wird nichts automatisch gesendet. */
$$('[data-res]').forEach(f=>{
 const st={ort:'meteora',p:2,tag:null,zeit:null},allein=K.classList.contains('resseite'),tagw=$('.tag',f),zeitw=$('.zeit',f),datum=$('.datum',f);
 const slots=t=>{const z=t&&ORTE[st.ort].zeit[new Date(t+'T00:00Z').getUTCDay()];if(!z)return[];const j=jetzt(),r=[];for(let m=z[0];m<=z[1]-LETZTE;m+=30)if(t>iso(j.tag)||(t===iso(j.tag)&&m>j.min))r.push(m);return r};
 const tagtext=(t,lang)=>new Date(t+'T00:00Z').toLocaleDateString('de-DE',{timeZone:'UTC',weekday:lang?'long':'short',day:'numeric',month:lang?'long':'numeric',...(lang?{year:'numeric'}:{})});
 const zeittext=()=>hhmm(st.zeit)+' Uhr'+(st.zeit>=1440?` (Nacht auf ${TAGE[(new Date(st.tag+'T00:00Z').getUTCDay()+1)%7]})`:'');
 const wahl=(t,w,aus,an)=>{const o=new Option(t,w,false,an);o.disabled=!!aus;return o};
 function tage(){const j=jetzt(),l=[];for(let i=0;i<30;i++)l.push(iso(plus(j.tag,i)));datum.min=l[0];
  const eigen=st.tag==='anders'||st.tag&&!l.includes(st.tag);if(!st.tag||!eigen&&!slots(st.tag).length)st.tag=l.find(t=>slots(t).length);
  tagw.replaceChildren(...l.map((t,i)=>{const frei=slots(t).length;return wahl((i===0?'Heute, ':i===1?'Morgen, ':'')+tagtext(t).replace(/\.,/,'')+(frei?'':new Date(t+'T00:00Z').getUTCDay()===0&&st.ort==='hinterhof'?' (bitte anrufen)':' (vorbei)'),t,!frei,t===st.tag)}),wahl('Späterer Tag','anders',false,eigen));$('.spaeter',f).hidden=!eigen;zeiten()}
 function zeiten(){const t=st.tag==='anders'?null:st.tag,s=slots(t);if(!s.includes(st.zeit))st.zeit=null;zeitw.replaceChildren(wahl('Uhrzeit','',true,st.zeit===null),...s.map(m=>wahl(hhmm(m)+' Uhr',m,false,m===st.zeit)));zeitw.disabled=!s.length;
  const z=$('.zu-tag',f);z.hidden=!t||s.length>0;z.textContent=st.ort==='hinterhof'?'Für Sonntage fragen Sie bitte telefonisch nach: '+ORTE.hinterhof.tel:'An diesem Tag ist keine Zeit mehr wählbar.'}
 function personen(){$('output',f).textContent=st.p>8?'9+':st.p;$('.pers',f).textContent=st.p===1?'Person':'Personen';$('.minus',f).disabled=st.p<2;$('.plus',f).disabled=st.p>8;$('.viele',f).hidden=st.p<9;$('.rest',f).hidden=st.p>8}
 function ort(o){st.ort=o;$(`[value=${o}]`,f).checked=true;const t=ORTE[o].tel;$$('[data-anruf]',f).forEach(a=>{a.href='tel:'+t.replace(' ','');a.textContent=(a.hasAttribute('data-lang')?'oder anrufen: ':'')+t});if(allein){K.classList.toggle('beihof',o==='hinterhof');bar(o==='hinterhof')}tage()}
 $$('[name=ort]',f).forEach(r=>r.onchange=()=>ort(r.value));$('.minus',f).onclick=()=>{st.p--;personen()};$('.plus',f).onclick=()=>{st.p++;personen()};
 tagw.onchange=()=>{st.tag=tagw.value;$('.spaeter',f).hidden=st.tag!=='anders';if(st.tag==='anders'){datum.value='';datum.focus()}zeiten()};datum.onchange=()=>{if(datum.value&&datum.value>=datum.min){st.tag=datum.value;zeiten()}};zeitw.onchange=()=>{st.zeit=+zeitw.value;zeitw.removeAttribute('aria-invalid')};
 const w=k=>$('.'+k,f).value.trim();
 const pk=$('.platzkarte',f),karte=()=>{const n=w('name');$('b',pk).textContent=n||'Ihr Name';pk.classList.toggle('voll',!!n);$('small',pk).textContent='Tischanfrage '+(st.ort==='meteora'?'Meteora':'Hinterhof');$('span',pk).textContent=[st.tag&&st.tag!=='anders'?tagtext(st.tag).replace('.,',''):'',st.zeit!==null?hhmm(st.zeit)+' Uhr':'',st.p>8?'ab 9 Personen':st.p+(st.p===1?' Person':' Personen')].filter(Boolean).join(', ')};f.addEventListener('input',karte);f.addEventListener('change',karte);f.addEventListener('click',()=>setTimeout(karte));setTimeout(karte);
 const text=()=>[`Guten Tag,`,``,`ich möchte einen Tisch anfragen:`,``,`Ort: ${ORTE[st.ort].name}`,`Tag: ${tagtext(st.tag,true)}`,`Uhrzeit: ${zeittext()}`,`Personen: ${st.p}`,`Name: ${w('name')}`,`Telefon: ${$('input.tel',f).value.trim()}`,...(w('wunsch')?[`Wunsch: ${w('wunsch')}`]:[]),``,`Bitte bestätigen Sie mir den Tisch kurz. Vielen Dank!`].join('\r\n');
 f.addEventListener('submit',e=>{e.preventDefault();if(st.p>8)return;const n=$('.name',f),t=$('input.tel',f),x=$('.fehler',f);
  const falsch=st.tag==='anders'?[datum,'Bitte wählen Sie einen Tag.']:st.zeit===null||!slots(st.tag).includes(st.zeit)?[zeitw,'Bitte wählen Sie eine Uhrzeit.']:!n.value.trim()?[n,'Bitte tragen Sie Ihren Namen ein.']:t.value.replace(/\D/g,'').length<6?[t,'Bitte tragen Sie eine Telefonnummer für die Bestätigung ein.']:null;
  $$('[aria-invalid]',f).forEach(i=>i.removeAttribute('aria-invalid'));if(falsch){x.textContent=falsch[1];falsch[0].setAttribute('aria-invalid','true');falsch[0].focus();return}x.textContent='';
  $('.text',f).textContent=text();$('.ausfuellen',f).hidden=true;$('.fertig',f).hidden=false;$('.fertig h3',f).focus({preventScroll:true});if(f.getBoundingClientRect().top<0)f.scrollIntoView({behavior:ruhig?'instant':'smooth'});
  location.href=`mailto:${MAIL}?subject=${encodeURIComponent(`Tischanfrage ${st.ort==='meteora'?'Meteora':'Hinterhof'}, ${tagtext(st.tag)}, ${hhmm(st.zeit)} Uhr, ${st.p} Pers.`)}&body=${encodeURIComponent(text())}`});
 $('.aendern',f).onclick=()=>{$('.fertig',f).hidden=true;$('.ausfuellen',f).hidden=false;tage()};
 $('.kopieren',f).onclick=async e=>{const k=e.currentTarget;try{await navigator.clipboard.writeText($('.text',f).textContent);k.textContent='Kopiert'}catch{getSelection().selectAllChildren($('.text',f));k.textContent='Text ist markiert'}};
 const vorwahl=()=>{const o=location.hash.slice(1);ort(allein&&ORTE[o]?o:st.ort)};personen();vorwahl();addEventListener('hashchange',vorwahl);
});
})();

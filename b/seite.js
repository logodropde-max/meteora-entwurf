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
const mk=$('.inhaltknopf'),nav=$('#menue');
const menue=auf=>{nav.classList.toggle('auf',auf);mk.setAttribute('aria-expanded',auf);mk.textContent=auf?'Schließen':'Menü'};
mk.onclick=()=>menue(!nav.classList.contains('auf'));
document.addEventListener('click',e=>{if(nav.classList.contains('auf')&&!e.target.closest('.inhaltknopf')&&(!e.target.closest('#menue')||e.target.closest('a')))menue(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('auf')){menue(false);mk.focus()}});

/* ---------- Hinlegen. Fotos auf der Tafel kommen nacheinander, sobald ihr Punkt im Scrollweg erreicht ist, alle anderen beim Hineinscrollen */
const tafel=$('.tafel'),wurf=$$('.wurf'),lose=$$('.abzug:not(.wurf)'),legen=$$('.abzug:not(.wurf):not(.liegt),[data-leg]');
if(ruhig)$$('.abzug,[data-leg]').forEach(a=>a.classList.add('liegt'));
else{
 const io=new IntersectionObserver(x=>x.forEach(i=>{if(i.isIntersecting){i.target.classList.add('liegt');io.unobserve(i.target)}}),{rootMargin:'0px 0px -7% 0px'});legen.forEach(a=>io.observe(a));
 tafel?.addEventListener('focusin',()=>wurf.forEach(a=>a.classList.add('liegt')));
}
const griff=$('.griff'),holz=$('.start .holz'),lt=$('[data-l=tel]'),lk=$('[data-l=karte]'),lr=$('[data-l=res]'),form=$('[data-res]'),kopfteil=$('.einstieg,.hofkopf');
let dran=false,ganz=1;const mass=()=>{ganz=document.documentElement.scrollHeight-innerHeight||1};
function bar(d){lt.href='tel:'+(d?'04121464541':'04121750205');lt.textContent=d?'Bar anrufen':'Anrufen';lk.href=d?'hinterhof.html#karte':'speisekarte.html';lk.textContent=d?'Cocktailkarte':'Speisekarte';lr.href='reservieren.html'+(d?'#hinterhof':'')}
function malen(){
 dran=false;const vh=innerHeight;
 if(!ruhig){
  K.style.setProperty('--s',klemm(scrollY/ganz).toFixed(4));
  for(const e of lose){const r=e.getBoundingClientRect();if(r.top<vh+100&&r.bottom>-100){const p=klemm((vh-r.top)/(vh+r.height))-.5;e.style.setProperty('--ty',(p*-34).toFixed(1)+'px');e.style.setProperty('--dreh',(p*1.7).toFixed(2)+'deg')}}
  if(tafel){const r=tafel.getBoundingClientRect(),sicht=wurf.filter(a=>a.offsetWidth),q=(vh-r.top)/r.height;sicht.forEach((a,i)=>a.classList.toggle('liegt',q>.2+i*(.62/sicht.length)))}
  if(holz){const r=holz.getBoundingClientRect();if(r.top<vh&&r.bottom>0)holz.style.setProperty('--h',klemm((vh-r.top)/(vh+r.height)).toFixed(4))}
 }
 const f=form&&form.getBoundingClientRect();
 griff.classList.toggle('weg',!!(kopfteil&&kopfteil.getBoundingClientRect().bottom>vh*.55)||!!(f&&f.top<vh*.72&&f.bottom>vh*.3));
 if(holz){const d=holz.getBoundingClientRect().top<vh*.2;if(d!==K.classList.contains('amholz')){K.classList.toggle('amholz',d);bar(d)}}
}
const anstoss=()=>{if(!dran){dran=true;requestAnimationFrame(malen)}};
addEventListener('scroll',anstoss,{passive:true});addEventListener('resize',()=>{mass();anstoss()});addEventListener('load',()=>{mass();anstoss()});new ResizeObserver(()=>{mass();anstoss()}).observe(K);mass();malen();

/* ---------- Ein Bild in die Hand nehmen: es hebt vom Tisch ab, wird weitergereicht und wieder hingelegt */
const hand=$('.hand'),blatt=$('.blatt'),BEZ='cubic-bezier(.2,.72,.22,1)';let stapel=[],stelle=0,kopie=null,herkunft=null;
const winkel=a=>{const m=new DOMMatrix(getComputedStyle(a).transform);return Math.atan2(m.b,m.a)*180/Math.PI};
function auflegen(a){
 const d=document.createElement('div'),i=new Image,v=a.dataset.b/a.dataset.h,rand=innerWidth>899?32:16,B=blatt.clientWidth,H=blatt.clientHeight;
 const b=Math.min(+a.dataset.b,B-28-rand,(H-44-rand)*v);d.style.width=b+rand+'px';d.style.height=b/v+rand+'px';d.style.margin=`${-(b/v+rand)/2}px 0 0 ${-(b+rand)/2}px`;d.dataset.w=b+rand;
 i.src=`bilder/${a.dataset.foto}.webp`;i.alt=a.dataset.text;i.draggable=false;i.style.background=`url("${$('img',a).currentSrc}") 0 0/100% 100%`;d.append(i);blatt.append(d);
 $('.bildtext').textContent=a.dataset.text;hand.classList.toggle('dunkel',!!a.closest('.holz,.hof')||(K.classList.contains('beihof')));return d}
function vonTisch(a,d){const r=a.getBoundingClientRect(),t=blatt.getBoundingClientRect(),w=a.offsetWidth;return`translate(${r.left+r.width/2-t.left-t.width/2}px,${r.top+r.height/2-t.top-t.height/2}px) rotate(${winkel(a)}deg) scale(${w/d.dataset.w})`}
document.addEventListener('click',e=>{const a=e.target.closest('[data-foto]');if(!a||hand.open)return;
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

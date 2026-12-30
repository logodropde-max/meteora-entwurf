(()=>{
const $=(s,w=document)=>w.querySelector(s),$$=(s,w=document)=>[...w.querySelectorAll(s)],K=document.body;
const ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches;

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

/* ---------- Menue */
const mk=$('.inhaltknopf'),nav=$('#menue');
const menue=auf=>{nav.classList.toggle('auf',auf);mk.setAttribute('aria-expanded',auf);mk.textContent=auf?'Schließen':'Menü'};
mk.onclick=()=>menue(!nav.classList.contains('auf'));
document.addEventListener('click',e=>{if(nav.classList.contains('auf')&&!e.target.closest('.inhaltknopf')&&(!e.target.closest('#menue')||e.target.closest('a')))menue(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('auf')){menue(false);mk.focus()}});

/* ---------- Kein Bild laesst sich mit Maus oder Finger wegziehen */
document.addEventListener('dragstart',e=>{if(e.target.closest?.('img,.foto,.riese'))e.preventDefault()});

/* ---------- Fotos und Karten erscheinen einmal sanft */
if(ruhig)$$('[data-leg]').forEach(a=>a.classList.add('da'));
else{const io=new IntersectionObserver(x=>x.forEach(i=>{if(i.isIntersecting){i.target.classList.add('da');io.unobserve(i.target)}}),{rootMargin:'0px 0px -8% 0px'});$$('[data-leg]').forEach(a=>io.observe(a))}

/* ---------- Uebergang zum Hinterhof: macht allein stil.css (sticky und Scroll-Zeitachse). Hier werden nur die Bilder darunter rechtzeitig geladen und entpackt */
const hof=$('.hofbuehne');
if(hof){$$('img',hof).forEach(i=>i.decode?.().catch(()=>{}));
 hof.addEventListener('focusin',e=>{const f=$('.familie');if(e.target.matches(':focus-visible')&&f.getBoundingClientRect().bottom>innerHeight*.2)$('#hinterhof').scrollIntoView({behavior:'instant'})})}

/* ---------- Griffleiste: blendet sich ueber Einstieg und Formular aus, am Holz fuehrt sie zur Bar. Ohne Messen beim Scrollen */
const griff=$('.griff'),lt=$('[data-l=tel]'),lk=$('[data-l=karte]'),lr=$('[data-l=res]'),weg=new Set;
function bar(d){lt.href='tel:'+(d?'04121464541':'04121750205');lt.textContent=d?'Bar anrufen':'Anrufen';lk.href=d?'hinterhof.html#karte':'speisekarte.html';lk.textContent=d?'Cocktailkarte':'Speisekarte';lr.href='reservieren.html'+(d?'#hinterhof':'')}
const wacht=(el,rand,tu)=>el&&new IntersectionObserver(x=>tu(x.at(-1).isIntersecting),{rootMargin:rand}).observe(el);
const verdeckt=n=>da=>{da?weg.add(n):weg.delete(n);griff.classList.toggle('weg',weg.size>0)};
wacht($('.einstieg,.hofkopf'),'-55% 0px 0px 0px',verdeckt('kopf'));wacht($('[data-res]'),'-30% 0px -28% 0px',verdeckt('form'));wacht($('.start .holz'),'25% 0px -124% 0px',bar);

/* ---------- Foto in gross: ruhig einblenden, blaettern mit Knopf, Pfeiltaste oder Wischen */
const gross=$('.gross'),flaeche=$('.flaeche');let reihe=[],stelle=0,herkunft=null;
function zeigeFoto(a,richtung=0){
 const d=document.createElement('div'),i=new Image,v=a.dataset.b/a.dataset.h,r=innerWidth>899?28:16,b=Math.min(+a.dataset.b,flaeche.clientWidth-28-r,(flaeche.clientHeight-36-r)*v),alt=flaeche.lastElementChild;
 d.style.width=b+r+'px';d.style.height=b/v+r+'px';i.src=`bilder/${a.dataset.foto}.webp`;i.alt=a.dataset.text;i.draggable=false;i.style.background=`url("${$('img',a).currentSrc}") 0 0/100% 100%`;d.append(i);flaeche.append(d);
 $('.bildtext').textContent=a.dataset.text;gross.classList.toggle('dunkel',!!a.closest('.holz,.hof')||K.classList.contains('beihof'));
 if(ruhig)alt?.remove();else{d.animate([{opacity:0,transform:richtung?`translateX(${richtung*28}px)`:'scale(.975)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.2,.7,.2,1)'});if(alt)alt.animate([{opacity:1},{opacity:0}],{duration:240,fill:'forwards'}).onfinish=()=>alt.remove()}
 for(const n of[1,-1]){const x=reihe[(stelle+n+reihe.length)%reihe.length];if(x!==a)new Image().src=`bilder/${x.dataset.foto}.webp`}}
document.addEventListener('click',e=>{const a=e.target.closest('[data-foto]');if(!a||gross.open)return;
 const gesehen=new Set([a.dataset.foto]);reihe=$$('[data-foto]').filter(x=>x===a||x.offsetWidth&&!gesehen.has(x.dataset.foto)&&gesehen.add(x.dataset.foto));stelle=reihe.indexOf(a);herkunft=a;
 const leiste=innerWidth-document.documentElement.clientWidth;document.documentElement.style.overflow='hidden';K.style.paddingRight=leiste+'px';gross.showModal();$('.vor').hidden=$('.nach').hidden=reihe.length<2;zeigeFoto(a);$('.zu').focus()});
const weiter=n=>{if(reihe.length<2)return;stelle=(stelle+n+reihe.length)%reihe.length;zeigeFoto(reihe[stelle],n)};
gross.addEventListener('close',()=>{flaeche.replaceChildren();document.documentElement.style.overflow='';K.style.paddingRight='';herkunft?.focus({preventScroll:true})});
$('.zu').onclick=()=>gross.close();$('.vor').onclick=()=>weiter(-1);$('.nach').onclick=()=>weiter(1);
gross.addEventListener('keydown',e=>{if(e.key==='ArrowRight')weiter(1);if(e.key==='ArrowLeft')weiter(-1)});
let start=null;flaeche.addEventListener('pointerdown',e=>{start=e.isPrimary?[e.clientX,e.clientY]:null});flaeche.addEventListener('pointercancel',()=>{start=null});
flaeche.addEventListener('pointerup',e=>{if(!start)return;const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)weiter(dx<0?1:-1);else if(Math.abs(dx)+Math.abs(dy)<10&&e.target===flaeche)gross.close()});

/* ---------- Karte mit Register: ein Bogen ist offen, Reiter und Blaettern zeigen den naechsten */
$$('.mappe').forEach(m=>{
 const reiter=$$('.reiter a',m),bogen=$$('.bogen',m),karton=$('.karton',m),leiste=$('.reiter',m),klein=m.classList.contains('klein'),suche=$('.suche',m);
 function zeige(id,sanft){const n=bogen.findIndex(b=>b.id===id);if(n<0)return false;
  if(suche?.value){suche.value='';suchen()}
  bogen.forEach((b,i)=>{b.classList.toggle('offen',i===n);b.classList.toggle('neu',sanft&&i===n)});reiter.forEach((a,i)=>{a.classList.toggle('ist',i===n);i===n?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});
  const a=reiter[n];leiste.scrollTo({left:a.offsetLeft-leiste.clientWidth/2+a.offsetWidth/2,behavior:sanft&&!ruhig?'smooth':'instant'});return true}
 const hoch=()=>{const o=karton.getBoundingClientRect().top-leiste.offsetHeight;if(!klein&&o<0)scrollBy({top:o,behavior:'instant'})};
 m.addEventListener('click',e=>{const a=e.target.closest('.reiter a,.blaettern a');if(!a)return;e.preventDefault();zeige(a.hash.slice(1),true);hoch();if(!klein)history.replaceState(null,'',a.hash);if(a.closest('.blaettern')){const h=$('.offen h2',m);h.tabIndex=-1;h.style.outline='0';h.focus({preventScroll:true})}});
 const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u00ad]/g,'').replace(/tzaziki/g,'zaziki').replace(/ß/g,'ss');let index;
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

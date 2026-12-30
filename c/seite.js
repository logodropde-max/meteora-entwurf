(()=>{
const $=(s,w=document)=>w.querySelector(s),$$=(s,w=document)=>[...w.querySelectorAll(s)];
const ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches,klemm=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

/* ---------- Oeffnungszeiten, immer nach Uhr in Deutschland. Minuten ab 0 Uhr, ueber 1440 = nach Mitternacht */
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
const mk=$('.menueknopf'),nav=$('#menue');
function menue(auf){nav.classList.toggle('auf',auf);mk.setAttribute('aria-expanded',auf);mk.textContent=auf?'Schließen':'Menü'}
mk.addEventListener('click',()=>menue(!nav.classList.contains('auf')));
nav.addEventListener('click',()=>menue(false));addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('auf')){menue(false);mk.focus()}});

/* ---------- Einstieg: Die Teller haengen an einer grossen Kreisbahn (Prinzip: 21st „Food Menu Scroll Carousel“, MIT).
   Der Scrollweg sagt nur, welcher Teller dran ist. Die Bewegung laeuft nach Zeit, immer ein Teller nach dem anderen,
   und holt schnelles Wischen in Ruhe auf. Nichts rastet ein, nichts wird abgefangen. */
const akt=$('.akt');
if(akt){
 const WECHSEL=1150,HALT=620,WINKEL=50,ruhe='cubic-bezier(.5,.04,.2,1)';
 const fest=$('.fest',akt),bahn=$('.bahn',akt),T=$$('.teller',akt),G=$$('.g',akt),P=$$('[data-zu]',akt),N=T.length;
 let pos=0,ziel=0,laeuft=false,da=true,einfach=ruhig,stufe=0,winkel=0,takt=0;
 const hoch=matchMedia('(max-aspect-ratio:1/1),(max-width:799px)'),vz=()=>hoch.matches?-1:1; /* Handy: von rechts, PC: von unten */
 const dreh=w=>`rotate(${w}deg)`,R=()=>T[0].offsetWidth*.774*2.65;
 const VOLL='inset(-20% -4% -25% -4%)',ZU=['inset(-20% -4% -25% 100%)','inset(-20% 100% -25% -4%)'];
 function marken(){T.forEach((t,i)=>{t.style.visibility=i===pos?'visible':'hidden';t.style.transform=i===pos?dreh(winkel):'';t.tabIndex=i===pos?0:-1});
  G.forEach((g,i)=>{g.classList.toggle('da',i===pos);g.inert=i!==pos})}
 const punkte=()=>P.forEach(b=>+b.dataset.zu===pos?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
 const lauf=(e,k,o)=>e.animate(k,{fill:'both',easing:ruhe,...o});
 function wechsel(n){
  const alt=pos,s=(n>alt?1:-1)*vz(),A=T[alt],B=T[n],a=G[alt],b=G[n],an=[];laeuft=true;pos=n;punkte();
  B.style.visibility='visible';b.classList.add('da');
  if(einfach){an.push(lauf(A,{opacity:[1,0]},{duration:420}),lauf(B,{opacity:[0,1]},{duration:420}),lauf(a,{opacity:[1,0]},{duration:220}),lauf(b,{opacity:[0,1]},{duration:320,delay:140}))}
  else{
   an.push(lauf(A,{transform:[dreh(winkel),dreh(-s*WINKEL)]},{duration:WECHSEL}),lauf(B,{transform:[dreh(winkel+s*WINKEL),dreh(0)]},{duration:WECHSEL}));
   const x=e=>[$('.t1',e),$('.t2',e),$('p',e)],[a1,a2,a3]=x(a),[b1,b2,b3]=x(b);
   an.push(lauf(a1,{clipPath:[VOLL,ZU[0]]},{duration:380,easing:'ease-in'}),lauf(a2,{clipPath:[VOLL,ZU[1]]},{duration:380,delay:40,easing:'ease-in'}),lauf(a3,{opacity:[1,0]},{duration:240}),
    lauf(b1,{clipPath:[ZU[0],VOLL]},{duration:620,delay:400}),lauf(b2,{clipPath:[ZU[1],VOLL]},{duration:620,delay:450}),lauf(b3,{opacity:[0,1]},{duration:380,delay:620}));
   /* reicht die Leistung nicht, laeuft derselbe Ablauf als einfache Blende weiter */
   let bilder=0,t0=performance.now();const zaehl=()=>{bilder++;if(performance.now()-t0<700)requestAnimationFrame(zaehl);else if(da&&!document.hidden&&bilder<17&&++takt>1)einfach=true};requestAnimationFrame(zaehl);
  }
  winkel=0;const wartet=an.map(x=>x.finished.catch(()=>{}));
  Promise.all(wartet).then(()=>{marken();an.forEach(x=>x.cancel());setTimeout(()=>{laeuft=false;weiter()},ziel===pos?400:HALT)});
 }
 function weiter(){if(laeuft||zieht)return;if(ziel===pos)return;if(!da){pos=ziel;winkel=0;marken();punkte();return}wechsel(pos+Math.sign(ziel-pos))}
 const setz=n=>{ziel=klemm(n,0,N-1);weiter()};
 /* Scrollweg: 0,5 Bildschirmhoehen, danach kommt sofort die Speisekarte */
 function scrollen(){const p=klemm(-akt.getBoundingClientRect().top/(akt.offsetHeight-fest.offsetHeight))*N;let n=stufe;
  while(n<N-1&&p>n+1.04)n++;while(n>0&&p<n-.04)n--;if(n!==stufe){const d=n-stufe;stufe=n;setz(ziel+d)}}
 addEventListener('scroll',scrollen,{passive:true});
 new IntersectionObserver(([x])=>{da=x.isIntersecting;if(!da)weiter()}).observe(fest);
 P.forEach(b=>b.addEventListener('click',()=>setz(+b.dataset.zu)));
 /* antippen: naechster Teller; seitlich wischen: der Teller folgt dem Finger */
 let zieht=false,x0=0,y0=0,dx=0,gezogen=false,t0=0,id=null;
 bahn.addEventListener('pointerdown',e=>{if(e.button)return;id=e.pointerId;x0=e.clientX;y0=e.clientY;dx=0;gezogen=false;t0=e.timeStamp});
 addEventListener('pointermove',e=>{if(e.pointerId!==id)return;dx=e.clientX-x0;
  if(!gezogen&&Math.abs(dx)>8&&Math.abs(dx)>Math.abs(e.clientY-y0)){gezogen=true;if(!laeuft&&!einfach)zieht=true}
  if(zieht){const n=pos-Math.sign(dx),frei=n>=0&&n<N;winkel=vz()*dx/R()*57.3*(frei?1:.3);
   T.forEach((t,i)=>{const k=i-pos;t.style.visibility=i===pos||(frei&&i===n)?'visible':'hidden';t.style.transform=dreh(winkel+k*vz()*WINKEL)})}});
 const los=e=>{if(e.pointerId!==id)return;id=null;const schnell=Math.abs(dx)/Math.max(1,e.timeStamp-t0)>.35,n=gezogen&&e.type==='pointerup'&&(Math.abs(dx)>70||schnell&&Math.abs(dx)>24)?-Math.sign(dx):0;
  const war=zieht;zieht=false;if(n&&ziel+n>=0&&ziel+n<N){setz(ziel+n);return}
  if(war){const s=T[pos],w=winkel,nach=pos-Math.sign(dx),m=T[nach];laeuft=true;winkel=0;const an=[lauf(s,{transform:[dreh(w),dreh(0)]},{duration:480})];
   if(m){const k=(nach-pos)*vz()*WINKEL;an.push(lauf(m,{transform:[dreh(w+k),dreh(k)]},{duration:480}))}
   Promise.all(an.map(x=>x.finished.catch(()=>{}))).then(()=>{marken();an.forEach(x=>x.cancel());laeuft=false;weiter()})}};
 addEventListener('pointerup',los);addEventListener('pointercancel',los);
 T.forEach(t=>t.addEventListener('click',e=>{if(gezogen){e.preventDefault();return}setz(ziel===N-1?0:ziel+1)}));
 bahn.addEventListener('dragstart',e=>e.preventDefault());
 marken();scrollen();
 window.__teller=()=>({pos,ziel,laeuft,einfach});
}

/* ---------- Sanftes Einblenden und die feste Leiste */
if(!ruhig&&'IntersectionObserver'in window){const io=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){x.target.classList.add('sichtbar');io.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px'});
 $$('[data-ein]').forEach(e=>{if(e.getBoundingClientRect().top>innerHeight){e.classList.add('wartet');io.observe(e)}})}
const hofteil=$('.start .hinterhof'),lt=$('[data-l=tel]'),lk=$('[data-l=karte]'),lr=$('[data-l=res]');
if(hofteil)new IntersectionObserver(([x])=>{const d=x.isIntersecting;document.body.classList.toggle('beihof',d);
 lt.href='tel:'+(d?'04121464541':'04121750205');lt.textContent=d?'Bar anrufen':'Anrufen';lk.href=d?'hinterhof.html#karte':'speisekarte.html';lk.textContent=d?'Cocktailkarte':'Speisekarte';lr.href='reservieren.html'+(d?'#hinterhof':'')},{rootMargin:'-50% 0px -50% 0px'}).observe(hofteil);

/* ---------- Der Tisch waechst mit den Gaesten (aus der Vorlage „Dritter Gang“) */
function tafel(el,n){
 const viele=n>8;el.hidden=viele;if(viele)return;
 const kopf=n%2?1:0,paar=n>>1,h=Math.max(92,paar*74+(kopf?34:14)),oben=-h/2,p=[];
 for(let i=0;i<8;i++){const l=i%2?1:-1,r=i>>1;
  if(i<paar*2){const y=oben+(kopf?34:7)+37+r*74;p.push([l*84,y,l*90,l*33,y])}
  else if(i===n-1&&kopf)p.push([0,oben-30,0,0,paar?oben+27:0]);
  else p.push([l*230,oben+44+r*60,l*90,l*210,oben+44+r*60])}
 if(!el.firstChild)el.innerHTML='<svg viewBox="-215 -170 430 340"><g class="zoom">'+p.map(()=>'<g class="stuhl"><rect x="-22" y="-17" width="44" height="37" rx="9"/><path d="M-24 -21Q0 -33 24 -21"/></g>').join('')+'<rect class="platte" x="-62" width="124" rx="12"/>'+p.map(()=>'<g class="gedeck"><image href="bilder/rund-leer.webp" x="-28" y="-28" width="56" height="56"/></g>').join('')+'</g></svg>';
 const z=$('.zoom',el);z.style.transform=`rotate(90deg) scale(${Math.min(1.25,400/(h+(kopf?120:30)))})`;
 $$('.stuhl',el).forEach((s,i)=>{s.style.transform=`translate(${p[i][0]}px,${p[i][1]}px) rotate(${p[i][2]}deg)`;s.style.opacity=i<n?1:0});
 $$('.gedeck',el).forEach((s,i)=>{s.style.transform=`translate(${p[i][3]}px,${p[i][4]}px) rotate(-90deg)`;s.style.opacity=i<n?1:0});
 const t=$('.platte',el);t.setAttribute('y',oben);t.setAttribute('height',h);t.style.y=oben+'px';t.style.height=h+'px';
}

/* ---------- Grossansicht */
const li=$('.licht'),spur=$('.spur');let reihe=[],von=null;
const stelle=()=>Math.round(spur.scrollLeft/spur.clientWidth);
const zeig=()=>{const b=reihe[stelle()];if(b)$('.untertitel').textContent=$('img',b).alt};
function geh(n,sanft=true){n=klemm(n,0,reihe.length-1);spur.scrollTo({left:n*spur.clientWidth,behavior:sanft&&!ruhig?'smooth':'instant'})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-gross]');if(!b)return;von=b;
 reihe=$$(`[data-gruppe="${b.dataset.gruppe}"]`);if(reihe.length<2)reihe=$$('[data-gross]');
 spur.replaceChildren(...reihe.map(x=>{const d=document.createElement('div'),i=new Image;i.src=`bilder/${x.dataset.gross}.webp`;i.alt=$('img',x).alt;i.decoding='async';d.append(i);return d}));
 li.showModal();geh(reihe.indexOf(b),false);zeig();spur.focus()});
spur.addEventListener('scroll',zeig,{passive:true});$('.zu').onclick=()=>li.close();$('.vor').onclick=()=>geh(stelle()-1);$('.nach').onclick=()=>geh(stelle()+1);
li.addEventListener('close',()=>{spur.replaceChildren();von?.focus({preventScroll:true})});
li.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();geh(stelle()+1)}if(e.key==='ArrowLeft'){e.preventDefault();geh(stelle()-1)}});

/* ---------- Karte: Suche, Kategorien, Kennzeichnung */
const suche=$('#suche');
if(suche){
 const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u00ad]/g,'').replace(/tzaziki/g,'zaziki').replace(/ß/g,'ss');
 const kats=$$('.kat').map(k=>({k,li:$$('li',k).map(l=>[l,norm(($('.nr',l).textContent)+' '+$('h3',l).cloneNode(true).textContent+' '+($('p',l)?.textContent||''))]),t:norm($('h2',k).textContent)}));
 suche.addEventListener('input',()=>{const w=norm(suche.value.trim()).split(/\s+/).filter(Boolean);let n=0;
  for(const{k,li,t}of kats){let da=0;for(const[l,x]of li){const ok=w.every(q=>x.includes(q)||t.includes(q));l.hidden=!ok;da+=ok}k.hidden=!da;n+=da}
  $$('.gross').forEach(g=>g.hidden=w.length>0);$('.treffer').textContent=w.length?(n?`${n} ${n===1?'Treffer':'Treffer'} für „${suche.value.trim()}“`:`Nichts gefunden für „${suche.value.trim()}“`):'';
  const oben=$('.kartenblatt').getBoundingClientRect().top;if(w.length&&oben<0)scrollBy({top:oben,behavior:'instant'})});
 const ch=$$('.chips a'),ziele=ch.map(a=>document.getElementById(a.hash.slice(1)));
 ch.forEach(a=>a.addEventListener('click',()=>{if(suche.value){suche.value='';suche.dispatchEvent(new Event('input'))}}));
 let letzter;const wo=()=>{let i=-1;ziele.forEach((z,n)=>{if(z&&!z.hidden&&z.getBoundingClientRect().top<260)i=n});if(i!==letzter){ch.forEach((a,n)=>a.classList.toggle('ist',n===i));letzter=i;if(i>=0){const c=$('.chips'),a=ch[i];c.scrollTo({left:a.offsetLeft-c.clientWidth/2+a.offsetWidth/2,behavior:ruhig?'instant':'smooth'})}}};
 addEventListener('scroll',wo,{passive:true});wo();
 const stoff=Object.fromEntries($$('.legende dl div').map(d=>[$('dt',d).textContent,$('dd',d).textContent.replace(/ \(.*/,'')]));
 $('#klartext')?.addEventListener('change',e=>{$$('.klar').forEach(k=>k.remove());if(e.target.checked)$$('.kat li').forEach(l=>{const k=[...new Set($$('sup',l).flatMap(s=>s.textContent.split(',')))];if(k.length){const s=document.createElement('span');s.className='klar';s.textContent=k.map(x=>stoff[x]).join(', ');$('div',l).append(s)}})});
}

/* ---------- Tischanfrage. Es wird nichts automatisch gesendet. */
$$('[data-res]').forEach(f=>{
 const st={s:1,ort:null,p:2,tag:null,zeit:null};
 const fs=$$('fieldset',f),knopf=(t,an,klick,aus)=>{const b=document.createElement('button');b.type='button';b.innerHTML=t;b.setAttribute('aria-pressed',an);b.disabled=!!aus;b.onclick=klick;return b};
 const slots=()=>{const d=st.tag&&new Date(st.tag+'T00:00Z'),z=d&&ORTE[st.ort].zeit[d.getUTCDay()];if(!z)return[];const j=jetzt(),r=[];for(let m=z[0];m<=z[1]-LETZTE;m+=30)r.push([m,st.tag<iso(j.tag)||(st.tag===iso(j.tag)&&m<=j.min)]);return r};
 const tagtext=(t,lang)=>new Date(t+'T00:00Z').toLocaleDateString('de-DE',{timeZone:'UTC',weekday:lang?'long':'short',day:'numeric',month:lang?'long':'numeric',...(lang?{year:'numeric'}:{})});
 const zeittext=()=>hhmm(st.zeit)+' Uhr'+(st.zeit>=1440?` (Nacht auf ${TAGE[(new Date(st.tag+'T00:00Z').getUTCDay()+1)%7]})`:'');
 function malen(fokus){
  fs.forEach(x=>x.hidden=+x.dataset.s!==st.s);$$('.schritte li',f).forEach((l,i)=>l.classList.toggle('ist',i<Math.min(st.s,3)));
  if(document.body.classList.contains('resseite')&&st.ort){lt.href='tel:'+ORTE[st.ort].tel.replace(' ','');lt.textContent=st.ort==='hinterhof'?'Bar anrufen':'Anrufen'}
  f.classList.toggle('nacht',st.ort==='hinterhof'&&st.s>1);
  if(st.ort){const o=ORTE[st.ort];$$('[data-anruf]',f).forEach(a=>{a.href='tel:'+o.tel.replace(' ','');a.textContent=a.classList.contains('knopf')?o.tel+' anrufen':'Lieber anrufen: '+o.tel})}
  if(st.s>1&&st.s<4)tafel($('.tafel',f),st.p);
  if(st.s===2){
   $('.personen',f).replaceChildren(...[1,2,3,4,5,6,7,8,9].map(n=>knopf(n<9?n:'9+',st.p===n,()=>{st.p=n;malen()})));
   const viele=st.p>8;$('.viele',f).hidden=!viele;$('.rest',f).hidden=viele;
   const j=jetzt(),tage=[];for(let i=0;i<8;i++)tage.push(iso(plus(j.tag,i)));
   const frei=t=>{const m=st.tag;st.tag=t;const r=slots().some(s=>!s[1]);st.tag=m;return r};
   if(!st.tag)st.tag=tage.find(frei);
   const links=$('.tage',f).scrollLeft;
   $('.tage',f).replaceChildren(...tage.map((t,i)=>knopf(`${i<2?['Heute','Morgen'][i]:TAGE[plus(j.tag,i).getUTCDay()].slice(0,2)}<small>${+t.slice(8)}.${+t.slice(5,7)}.</small>`,st.tag===t,()=>{st.tag=t;$('#datum',f).value='';malen()},!frei(t))));$('.tage',f).scrollLeft=links;
   $('#datum',f).min=tage[0];
   const sl=slots();if(!sl.some(s=>s[0]===st.zeit&&!s[1]))st.zeit=null;
   $('.zeiten',f).replaceChildren(...sl.filter(s=>!s[1]).map(([m])=>knopf(hhmm(m),st.zeit===m,()=>{st.zeit=m;malen()})));
   if(!sl.some(s=>!s[1])){const p=document.createElement('p');p.textContent=st.ort==='hinterhof'&&new Date(st.tag+'T00:00Z').getUTCDay()===0?'Für Sonntage fragen Sie bitte telefonisch nach: '+ORTE.hinterhof.tel:'An diesem Tag ist keine Zeit mehr frei wählbar.';$('.zeiten',f).append(p)}
   $('.weiter',f).disabled=viele||st.zeit===null;$('.weiter',f).hidden=viele;
  }
  if(st.s===3)$('.kurz',f).textContent=`${ORTE[st.ort].name}, ${st.p} ${st.p===1?'Person':'Personen'}, ${tagtext(st.tag,true)}, ${zeittext()}`;
  if(fokus){const l=$(`[data-s="${st.s}"] legend`,f);l.focus({preventScroll:true});const o=f.getBoundingClientRect().top;if(o<0||o>innerHeight*.6)f.scrollIntoView({block:'start',behavior:ruhig?'instant':'smooth'})}
 }
 /* nach dem Neuzeichnen bleibt der Tastaturfokus auf der gewaehlten Taste */
 f.addEventListener('click',e=>{const w=e.target.closest('.wahl');if(w)requestAnimationFrame(()=>$('[aria-pressed=true]',w)?.focus({preventScroll:true}))});
 const ortwahl=(o,fokus)=>{if(st.ort!==o){st.ort=o;st.tag=st.zeit=null}st.s=2;malen(fokus)};
 $$('[data-ort]',f).forEach(b=>b.onclick=()=>ortwahl(b.dataset.ort,true));
 $('#datum',f).onchange=e=>{if(e.target.value&&e.target.value>=iso(jetzt().tag)){st.tag=e.target.value;malen()}};
 $('.weiter',f).onclick=()=>{st.s=3;malen(true)};$$('.zurueck',f).forEach(b=>b.onclick=()=>{st.s--;malen(true)});
 const text=()=>[`Guten Tag,`,``,`ich möchte einen Tisch anfragen:`,``,`Ort: ${ORTE[st.ort].name}`,`Tag: ${tagtext(st.tag,true)}`,`Uhrzeit: ${zeittext()}`,`Personen: ${st.p}`,`Name: ${$('#r-name',f).value.trim()}`,`Telefon: ${$('#r-tel',f).value.trim()}`,...($('#r-wunsch',f).value.trim()?[`Wunsch: ${$('#r-wunsch',f).value.trim()}`]:[]),``,`Bitte bestätigen Sie mir den Tisch kurz. Vielen Dank!`].join('\r\n');
 f.addEventListener('submit',e=>{e.preventDefault();if(st.s!==3)return;const n=$('#r-name',f),t=$('#r-tel',f),x=$('.fehler',f);
  const falsch=!n.value.trim()?[n,'Bitte tragen Sie Ihren Namen ein.']:t.value.replace(/\D/g,'').length<6?[t,'Bitte tragen Sie eine Telefonnummer für die Bestätigung ein.']:null;
  $$('[aria-invalid]',f).forEach(i=>i.removeAttribute('aria-invalid'));if(falsch){x.textContent=falsch[1];falsch[0].setAttribute('aria-invalid','true');falsch[0].focus();return}x.textContent='';
  if(!slots().some(s=>s[0]===st.zeit&&!s[1])){st.s=2;malen(true);return}
  $('.text',f).textContent=text();st.s=4;malen(true);
  location.href=`mailto:${MAIL}?subject=${encodeURIComponent(`Tischanfrage ${st.ort==='meteora'?'Meteora':'Hinterhof'}, ${tagtext(st.tag)}, ${hhmm(st.zeit)} Uhr, ${st.p} Pers.`)}&body=${encodeURIComponent(text())}`});
 $('.kopieren',f).onclick=async e=>{const k=e.currentTarget;try{await navigator.clipboard.writeText($('.text',f).textContent);k.textContent='Kopiert'}catch{getSelection().selectAllChildren($('.text',f));k.textContent='Text ist markiert'}};
 const vorwahl=()=>{const o=location.hash.slice(1);if(document.body.classList.contains('resseite')&&ORTE[o])ortwahl(o)};
 malen();vorwahl();addEventListener('hashchange',vorwahl);
});
})();

(()=>{
const $=(s,w=document)=>w.querySelector(s),$$=(s,w=document)=>[...w.querySelectorAll(s)];
const ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches,klemm=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),abb=(v,a,b)=>klemm((v-a)/(b-a)),weich=x=>x*x*(3-2*x);

/* ---------- Oeffnungszeiten (Logik aus Entwurf A). Minuten ab 0 Uhr, ueber 1440 = nach Mitternacht */
const ORTE={
 meteora:{name:'Restaurant Meteora',kurz:'Vorne, Meteora',tel:'04121 750205',zeit:{0:[720,1320],1:[1020,1380],2:[1020,1380],3:[1020,1380],4:[1020,1380],5:[1020,1380],6:[1020,1380]}},
 hinterhof:{name:'Bar Hinterhof',kurz:'Hinten, Hinterhof',tel:'04121 464541',zeit:{1:[1020,1380],2:[1020,1380],3:[1020,1380],4:[1020,1380],5:[1020,1560],6:[1020,1560]}}};
const MAIL='meteora.ug@outlook.de',LETZTE=60; /* letzte Reservierung: Minuten vor Schluss (Annahme) */
const TAGE=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
function jetzt(){const t={};for(const p of new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()))t[p.type]=+p.value;return{tag:new Date(Date.UTC(t.year,t.month-1,t.day)),min:t.hour*60+t.minute}}
const plus=(d,n)=>new Date(d.getTime()+n*864e5),iso=d=>d.toISOString().slice(0,10),uhr=m=>{m%=1440;return m%60?`${m/60|0}:${String(m%60).padStart(2,'0')}`:`${m/60}`},hhmm=m=>`${String((m/60|0)%24).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
function lage(ort){
 const z=ORTE[ort].zeit,{tag,min}=jetzt(),w=tag.getUTCDay(),gestern=z[(w+6)%7],heute=z[w];
 if(gestern&&gestern[1]>1440&&min<gestern[1]-1440)return`Jetzt geöffnet, bis ${uhr(gestern[1])} Uhr`;
 if(heute&&min>=heute[0]&&min<heute[1])return`Jetzt geöffnet, bis ${uhr(heute[1])} Uhr`;
 if(heute&&min<heute[0])return`Heute ab ${uhr(heute[0])} Uhr geöffnet`;
 for(let i=1;i<8;i++){const n=z[(w+i)%7];if(n)return`Öffnet ${i===1?'morgen':'am '+TAGE[(w+i)%7]} um ${uhr(n[0])} Uhr`}
}
const zustand=()=>$$('[data-status]').forEach(s=>s.textContent=lage(s.dataset.status));zustand();setInterval(zustand,3e4);

/* ---------- Menue */
const menue=$('.menue');$('.menueknopf').onclick=()=>menue.showModal();$('.zu',menue).onclick=()=>menue.close();menue.addEventListener('click',e=>{if(e.target.closest('a'))menue.close()});

/* ---------- Der Gang durch das Haus. Echte Perspektive: Groesse = Abstand / (Abstand - Weg) */
const gang=$('.gang'),durch=$('.durchgang');
if(gang){
 const nah=$('.nah'),mitte=$('.mitte'),fern=$('.fern'),tresen=$('.tresen'),dunkel=$('.dunkel'),an=$('.ankommen'),am=$('.amtresen'),wand=$('.wand'),barimg=$('.barraum img',durch),hinten=$('.hinten'),titel=$('.bartitel');
 const setz=(e,t,o)=>{if(t)e.style.transform=t;if(o!==undefined){e.style.opacity=o.toFixed(3);e.style.visibility=o<.01?'hidden':'visible'}},gr=s=>`scale(${s.toFixed(4)})`;
 let p=-1,q=-1,laeuft=false,dran=false,hoch=innerHeight;
 const ziel=e=>{const r=e.getBoundingClientRect();return klemm(-r.top/(r.height-$('.buehne',e).offsetHeight))};
 function malGang(p){
  const c=1.58*weich(p)*.72+1.58*p*.28;
  setz(nah,gr(1/Math.max(.12,1-c)),1-abb(c,.66,.86));setz(mitte,gr(1.9/(1.9-c)),1-weich(abb(c,1.12,1.5)));setz(fern,gr(4/(4-c)));
  setz(tresen,gr(1+.07*weich(abb(c,.6,1.58))),weich(abb(c,.72,1.2)));
  setz(dunkel,'',1-abb(c,.5,.95));setz(an,`translateY(${-c*70}px)`,1-abb(c,.1,.42));setz(am,`translateY(${(1-abb(c,1.25,1.58))*26}px)`,abb(c,1.25,1.55));
 }
 function malDurch(q){
  const w=durch.clientWidth,h=$('.buehne',durch).offsetHeight,m=Math.min(w/900,h/1500),k=(w<900?1.5:1.08)*Math.exp(weich(q)*2.75);
  wand.style.transformOrigin=`50% ${((h-1500*m)/2+861*m).toFixed(1)}px`;setz(wand,gr(k),1-abb(q,.84,.97));
  durch.style.setProperty('--q',abb(q,.55,.95).toFixed(3));barimg.style.transform=gr(1.16-.16*weich(q));setz(hinten,`translateY(${-q*160}px)`,1-abb(q,.03,.2));setz(titel,`translateY(${(1-abb(q,.7,1))*30}px)`,abb(q,.7,.95));
 }
 function tick(){
  const zp=ziel(gang),zq=ziel(durch);let ruhe=true;
  if(p<0){p=zp;q=zq}else{p+=(zp-p)*.16;q+=(zq-q)*.16;if(Math.abs(zp-p)>.0006||Math.abs(zq-q)>.0006)ruhe=false;else{p=zp;q=zq}}
  malGang(p);malDurch(q);if(ruhe)laeuft=false;else requestAnimationFrame(tick);
 }
 const los=()=>{if(!laeuft&&!ruhig){laeuft=true;requestAnimationFrame(tick)}};
 addEventListener('scroll',los,{passive:true});addEventListener('resize',los);addEventListener('load',los);los();
 /* Leiste unten: erst, wenn die Knoepfe im ersten Bild weg sind. In der Bar zeigt sie auf die Bar. */
 const lt=$('[data-l=tel]'),lk=$('[data-l=karte]'),lr=$('[data-l=res]'),hofende=$('.trinken');let bar=false;
 const leiste=()=>{document.body.classList.toggle('oben',scrollY<innerHeight*.22);
  const d=durch.getBoundingClientRect().top<innerHeight*.3&&hofende.getBoundingClientRect().bottom>innerHeight*.5;if(d===bar)return;bar=d;
  lt.href='tel:'+(d?'04121464541':'04121750205');lt.textContent=d?'Bar anrufen':'Anrufen';lk.href=d?'hinterhof.html#cocktails':'speisekarte.html';lk.textContent=d?'Cocktailkarte':'Speisekarte';lr.href='reservieren.html#'+(d?'hinterhof':'meteora')};
 addEventListener('scroll',leiste,{passive:true});leiste();
}

/* ---------- Seitlich blaettern: Gaenge */
const folge=$('.folge');
if(folge){
 const li=$$(':scope>li',folge),na=$$('.essenkopf nav a');
 const geh=n=>folge.scrollTo({left:li[klemm(n,0,li.length-1)].offsetLeft-li[0].offsetLeft,behavior:ruhig?'instant':'smooth'});
 let nun=0;const wo=()=>{const m=folge.scrollLeft;let b=0;li.forEach((l,i)=>{if(Math.abs(l.offsetLeft-li[0].offsetLeft-m)<Math.abs(li[b].offsetLeft-li[0].offsetLeft-m))b=i});if(folge.scrollLeft+folge.clientWidth>=folge.scrollWidth-4)b=li.length-1;nun=b;na.forEach((a,i)=>a.classList.toggle('ist',i===b))};
 na.forEach((a,i)=>a.onclick=e=>{e.preventDefault();geh(i)});folge.addEventListener('scroll',wo,{passive:true});wo();
 folge.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();geh(nun+d)}});
}

/* ---------- Karte: ein Gang pro Ansicht, die Suche geht durch alle */
const karte=$('[data-karte]');
if(karte){
 const blatt=$$('.gangblatt',karte),tabs=$$('.gaenge a',karte),suche=$('#suche'),treffer=$('.treffer');
 const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u00ad]/g,'').replace(/tzaziki/g,'zaziki').replace(/ß/g,'ss');
 let ist=blatt[0].id;
 const zeig=()=>{blatt.forEach(b=>{b.hidden=b.id!==ist;$$('[hidden]',b).forEach(x=>x.hidden=false)});tabs.forEach(a=>{const j=a.hash==='#'+ist;a.classList.toggle('ist',j);j?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current');if(j){const n=a.parentNode;n.scrollTo({left:a.offsetLeft-n.clientWidth/2+a.offsetWidth/2,behavior:ruhig?'instant':'smooth'})}});treffer.textContent=''};
 const ausHash=()=>{const h=location.hash.slice(1),b=blatt.find(x=>x.id===h);if(b){suche.value='';ist=h}zeig();if(b){b.scrollIntoView({behavior:'instant'});$('h2',b).focus({preventScroll:true})}else if(h)document.getElementById(h)?.scrollIntoView({behavior:'instant'})};
 karte.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.hash===location.hash){e.preventDefault();ausHash()}});
 addEventListener('hashchange',ausHash);ausHash();
 const kats=$$('.kat',karte).map(k=>({k,b:k.closest('.gangblatt'),t:norm($('h3',k).textContent),li:$$('li',k).map(l=>[l,norm([$('.nr',l),$('h4',l),...$$('p',l)].map(x=>x?.textContent||'').join(' '))])}));
 suche.addEventListener('input',()=>{const w=norm(suche.value.trim()).split(/\s+/).filter(Boolean);if(!w.length){zeig();return}
  let n=0;const da=new Set;for(const{k,b,t,li}of kats){let m=0;for(const[l,x]of li){const ok=w.every(q=>x.includes(q)||t.includes(q));l.hidden=!ok;m+=ok}k.hidden=!m;n+=m;if(m)da.add(b)}
  blatt.forEach(b=>{b.hidden=!da.has(b);$$('.blattbild,.weiterzu',b).forEach(x=>x.hidden=true)});tabs.forEach(a=>a.classList.remove('ist'));
  treffer.textContent=n?`${n} Treffer für „${suche.value.trim()}“`:`Nichts gefunden für „${suche.value.trim()}“`;
  const o=karte.getBoundingClientRect().top;if(o<0)scrollBy({top:o,behavior:'instant'})});
 const stoff=Object.fromEntries($$('.legende dl div').map(d=>[$('dt',d).textContent,$('dd',d).textContent.replace(/ \(.*/,'')]));
 $('#klartext')?.addEventListener('change',e=>{$$('.klar').forEach(k=>k.remove());if(e.target.checked)$$('.kat li').forEach(l=>{const k=[...new Set($$('sup',l).flatMap(s=>s.textContent.split(',')))];if(k.length){const s=document.createElement('span');s.className='klar';s.textContent=k.map(x=>stoff[x]).join(', ');$('div',l).append(s)}})});
}

/* ---------- Bilder gross */
const gross=$('.gross');
if(gross){
 const alle=$$('[data-gross]'),spur=$('.spur'),satz=$('p',gross);let von;
 spur.append(...alle.map(b=>{const l=document.createElement('li'),i=new Image;i.loading='lazy';i.src=`bilder/${b.dataset.gross}.webp`;i.alt=$('img',b).alt;l.append(i);return l}));
 const st=()=>Math.round(spur.scrollLeft/spur.clientWidth),zeig=()=>satz.textContent=$('img',alle[klemm(st(),0,alle.length-1)]).alt;
 const geh=(n,s)=>spur.scrollTo({left:klemm(n,0,alle.length-1)*spur.clientWidth,behavior:s&&!ruhig?'smooth':'instant'});
 alle.forEach((b,n)=>b.onclick=()=>{von=b;gross.showModal();geh(n);zeig();spur.focus()});
 spur.addEventListener('scroll',zeig,{passive:true});$('.vor',gross).onclick=()=>geh(st()-1,1);$('.nach',gross).onclick=()=>geh(st()+1,1);$('.zu',gross).onclick=()=>gross.close();
 gross.addEventListener('close',()=>von?.focus({preventScroll:true}));gross.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();geh(st()+d,1)}});
}

/* ---------- Tischanfrage: ein Schritt pro Bildschirm. Es wird nichts automatisch gesendet. */
const f=$('[data-res]');
if(f){
 const st={s:1,ort:null,p:null,tag:null,zeit:null},fs=$$('fieldset',f),datum=$('#datum');
 const knopf=(t,an,klick,aus)=>{const b=document.createElement('button');b.type='button';b.innerHTML=t;b.setAttribute('aria-pressed',an);b.disabled=!!aus;b.onclick=klick;return b};
 const slots=t=>{const z=ORTE[st.ort].zeit[new Date(t+'T00:00Z').getUTCDay()];if(!z)return[];const j=jetzt(),r=[];if(t<iso(j.tag))return r;for(let m=z[0];m<=z[1]-LETZTE;m+=30)if(t!==iso(j.tag)||m>j.min)r.push(m);return r};
 const tagtext=(t,lang)=>new Date(t+'T00:00Z').toLocaleDateString('de-DE',{timeZone:'UTC',weekday:lang?'long':'short',day:'numeric',month:lang?'long':'numeric',...(lang?{year:'numeric'}:{})});
 const pers=()=>`${st.p} ${st.p===1?'Person':'Personen'}`,zeittext=()=>hhmm(st.zeit)+' Uhr'+(st.zeit>=1440?` (Nacht auf ${TAGE[(new Date(st.tag+'T00:00Z').getUTCDay()+1)%7]})`:'');
 const geh=s=>{st.s=s;malen(true)};
 const nimmTag=t=>{if(slots(t).length){st.tag=t;if(!slots(t).includes(st.zeit))st.zeit=null;geh(4)}else $('.hinweis',f).textContent=st.ort==='hinterhof'&&new Date(t+'T00:00Z').getUTCDay()===0?'Für Sonntage fragen Sie bitte telefonisch nach: '+ORTE.hinterhof.tel:'An diesem Tag ist keine Zeit mehr frei wählbar.'};
 function malen(fokus){
  fs.forEach(x=>x.hidden=+x.dataset.s!==st.s);$('.zurueck',f).hidden=st.s===1;f.dataset.kulisse=st.s>1?st.ort:'';
  const w=[[1,st.ort&&ORTE[st.ort].kurz],[2,st.p&&pers()],[3,st.tag&&tagtext(st.tag)],[4,st.zeit!==null&&hhmm(st.zeit)+' Uhr']];
  $('.bisher',f).replaceChildren(...w.filter(([n,t])=>n<st.s&&t).map(([n,t])=>{const b=knopf(t,false,()=>geh(n));b.removeAttribute('aria-pressed');b.setAttribute('aria-label',t+', ändern');return b}));
  if(st.ort){const o=ORTE[st.ort];$$('[data-anruf]',f).forEach(a=>{a.href='tel:'+o.tel.replace(' ','');a.textContent=a.classList.contains('knopf')?o.tel+' anrufen':'Lieber anrufen: '+o.tel})}
  if(st.s===2){$('.personen',f).replaceChildren(...[1,2,3,4,5,6,7,8,9].map(n=>knopf(n<9?n:'9+',st.p===n,()=>{if(n>8){$('.viele',f).hidden=false;$('.viele',f).scrollIntoView({block:'nearest'});return}st.p=n;geh(3)})));$('.viele',f).hidden=true}
  if(st.s===3){const j=jetzt();$('.hinweis',f).textContent='';datum.min=iso(j.tag);
   $('.tage',f).replaceChildren(...[0,1,2,3,4,5,6,7].map(i=>{const t=iso(plus(j.tag,i)),z=slots(t);return knopf(`${i<2?['Heute','Morgen'][i]:TAGE[plus(j.tag,i).getUTCDay()]} <small>${+t.slice(8)}.${+t.slice(5,7)}.</small>`,st.tag===t,()=>nimmTag(t),!z.length)}));
   if(st.ort==='hinterhof')$('.hinweis',f).textContent='Sonntags bitte anrufen: '+ORTE.hinterhof.tel}
  if(st.s===4)$('.zeitwahl',f).replaceChildren(...slots(st.tag).map(m=>knopf(hhmm(m),st.zeit===m,()=>{st.zeit=m;geh(5)})));
  if(fokus){$(`[data-s="${st.s}"] legend`,f).focus({preventScroll:true});scrollTo({top:0,behavior:'instant'})}
 }
 const nimmOrt=(o,fokus)=>{if(st.ort!==o){st.ort=o;st.tag=st.zeit=null}st.s=2;malen(fokus)};
 $$('button[data-ort]',f).forEach(b=>b.onclick=()=>nimmOrt(b.dataset.ort,true));
 datum.onchange=()=>{if(datum.value)nimmTag(datum.value)};$('.zurueck',f).onclick=()=>geh(st.s-1);
 const wert=i=>$(i).value.trim();
 const text=()=>['Guten Tag,','','ich möchte einen Tisch anfragen:','',`Ort: ${ORTE[st.ort].name}`,`Tag: ${tagtext(st.tag,true)}`,`Uhrzeit: ${zeittext()}`,`Personen: ${st.p}`,`Name: ${wert('#r-name')}`,`Telefon: ${wert('#r-tel')}`,...(wert('#r-wunsch')?[`Wunsch: ${wert('#r-wunsch')}`]:[]),'','Bitte bestätigen Sie mir den Tisch kurz. Vielen Dank!'].join('\r\n');
 f.addEventListener('submit',e=>{e.preventDefault();if(st.s!==5)return;const n=$('#r-name'),t=$('#r-tel'),x=$('.fehler',f);
  const falsch=!n.value.trim()?[n,'Bitte tragen Sie Ihren Namen ein.']:t.value.replace(/\D/g,'').length<6?[t,'Bitte tragen Sie eine Telefonnummer für die Bestätigung ein.']:null;
  $$('[aria-invalid]',f).forEach(i=>i.removeAttribute('aria-invalid'));if(falsch){x.textContent=falsch[1];falsch[0].setAttribute('aria-invalid','true');falsch[0].focus();return}x.textContent='';
  if(!slots(st.tag).includes(st.zeit)){st.zeit=null;geh(slots(st.tag).length?4:3);return}
  $('.text',f).textContent=text();geh(6);
  location.href=`mailto:${MAIL}?subject=${encodeURIComponent(`Tischanfrage ${st.ort==='meteora'?'Meteora':'Hinterhof'}, ${tagtext(st.tag)}, ${hhmm(st.zeit)} Uhr, ${st.p} Pers.`)}&body=${encodeURIComponent(text())}`});
 f.addEventListener('input',()=>{$('.fehler',f).textContent='';$$('[aria-invalid]',f).forEach(i=>i.removeAttribute('aria-invalid'))});
 $('.kopieren',f).onclick=async e=>{const k=e.currentTarget;try{await navigator.clipboard.writeText($('.text',f).textContent);k.textContent='Kopiert'}catch{getSelection().selectAllChildren($('.text',f));k.textContent='Text ist markiert'}};
 const vorwahl=()=>{const o=location.hash.slice(1);if(ORTE[o])nimmOrt(o)};malen();vorwahl();addEventListener('hashchange',vorwahl);
}
})();

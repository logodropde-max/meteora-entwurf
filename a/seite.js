(()=>{
const $=(s,w=document)=>w.querySelector(s),$$=(s,w=document)=>[...w.querySelectorAll(s)];
const ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches,klemm=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),abb=(v,a,b)=>klemm((v-a)/(b-a));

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

/* ---------- Bilder erscheinen einmal kurz. Im Hinterhof gehen die Lampen von allein nacheinander an und bleiben an. */
if('IntersectionObserver'in window&&!ruhig){
 const einmal=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting||x.boundingClientRect.top<0){x.target.classList.add('da');einmal.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px'});
 $$('[data-lauf]').forEach(e=>einmal.observe(e));
 const lampen=$('.lampen');
 if(lampen){const los=new IntersectionObserver(async l=>{if(!l.some(x=>x.isIntersecting))return;los.disconnect();
   await Promise.race([Promise.all($$('img',lampen).map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,2500))]);lampen.classList.add('an')},{threshold:.45});los.observe(lampen)}
}else document.documentElement.classList.remove('js');
const held=$('.held .knoepfe'),leiste=$('.leiste'),hofteil=$('.start .hinterhof'),lt=$('[data-l=tel]'),lk=$('[data-l=karte]'),lr=$('[data-l=res]');
function malen(){
 dran=false;const vh=innerHeight;if(held)leiste.classList.toggle('weg',held.getBoundingClientRect().bottom>0);
 if(hofteil){const r=hofteil.getBoundingClientRect(),d=r.top<vh*.5&&r.bottom>vh*.5;if(d!==document.body.classList.contains('beihof')){document.body.classList.toggle('beihof',d);
  lt.href='tel:'+(d?'04121464541':'04121750205');lt.textContent=d?'Bar anrufen':'Anrufen';lk.href=d?'hinterhof.html#karte':'speisekarte.html';lk.textContent=d?'Cocktailkarte':'Speisekarte';lr.href='reservieren.html'+(d?'#hinterhof':'')}}
}
let dran=false;const anstoss=()=>{if(!dran){dran=true;requestAnimationFrame(malen)}};
addEventListener('scroll',anstoss,{passive:true});addEventListener('resize',anstoss);addEventListener('load',anstoss);malen();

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
 const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/tzaziki/g,'zaziki').replace(/ß/g,'ss');
 const kats=$$('.kat').map(k=>({k,li:$$('li',k).map(l=>[l,norm(($('.nr',l).textContent)+' '+$('h3',l).cloneNode(true).textContent+' '+($('p',l)?.textContent||''))]),t:norm($('h2',k).textContent)}));
 suche.addEventListener('input',()=>{const w=norm(suche.value.trim()).split(/\s+/).filter(Boolean);let n=0;
  for(const{k,li,t}of kats){let da=0;for(const[l,x]of li){const ok=w.every(q=>x.includes(q)||t.includes(q));l.hidden=!ok;da+=ok}k.hidden=!da;n+=da}
  $$('.gross').forEach(g=>g.hidden=w.length>0);$('.treffer').textContent=w.length?(n?`${n} ${'Treffer'} für „${suche.value.trim()}“`:`Nichts gefunden für „${suche.value.trim()}“`):'';
  const oben=$('.kartenblatt').getBoundingClientRect().top;if(w.length&&oben<0)scrollBy({top:oben,behavior:'instant'})});
 const ch=$$('.chips a'),ziele=ch.map(a=>document.getElementById(a.hash.slice(1)));
 ch.forEach(a=>a.addEventListener('click',()=>{if(suche.value){suche.value='';suche.dispatchEvent(new Event('input'))}}));
 let letzter;const wo=()=>{let i=-1;ziele.forEach((z,n)=>{if(z&&!z.hidden&&z.getBoundingClientRect().top<260)i=n});if(i!==letzter){ch.forEach((a,n)=>a.classList.toggle('ist',n===i));letzter=i;if(i>=0){const c=$('.chips'),a=ch[i];c.scrollTo({left:a.offsetLeft-c.clientWidth/2+a.offsetWidth/2,top:a.offsetTop-c.clientHeight/2,behavior:ruhig?'instant':'smooth'})}}};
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

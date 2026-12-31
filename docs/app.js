const K='mon2027',$=s=>document.querySelector(s);
const C=['obj','rout','tache','ep','mv','budget','dette','proj','idee','bilan','rappel'];
let D={};try{D=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
const fix=()=>C.forEach(c=>D[c]=D[c]||[]);fix();
// Corrige les espaces en trop (le clavier en ajoutait, l'épargne restait à 0).
const net=o=>{for(const k in o)if(typeof o[k]=='string')o[k]=['nom','ep','projet'].includes(k)?o[k].trim().replace(/\s+/g,' '):o[k];return o};
C.forEach(c=>D[c].forEach(net));
const jour=s=>s?new Date(s+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}):'';
const save=()=>{try{localStorage.setItem(K,JSON.stringify(D))}catch(e){alert('Enregistrement impossible')}window.planifier?.()};
const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10),today=()=>iso(new Date());
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const f=n=>Math.round(+n||0).toLocaleString('fr-FR')+' FCFA';
const names=c=>['',...D[c].map(x=>x.nom)];
const S={ // [clé, libellé, type, choix]
rappel:['Rappel',[['nom','Me rappeler de…'],['heure','Heure','time'],['jours','Jours','s',['Tous les jours','Lundi à vendredi','Week-end','Dimanche']]]],
obj:['Objectif',[['nom','Objectif'],['dom','Domaine','s',['Travail','Argent','Santé','Famille','Spiritualité','Apprentissage','Autre']],['date','Échéance','date'],['etapes','Étapes (une par ligne)','a']]],
rout:['Routine',[['nom','Routine'],['mom','Moment','s',['Matin','Journée','Soir']],['jours','Jours','s',['Tous les jours','Lundi à vendredi','Week-end','Dimanche']]]],
tache:['Tâche',[['nom','Tâche'],['date','Date','date'],['prio','Priorité','s',['Urgent et important','Important','Urgent','Plus tard']],['projet','Projet','s',()=>names('proj')]]],
ep:['Épargne',[['nom','Nom (urgence, tontine…)'],['cible','Cible (FCFA)','number'],['date','Date visée','date']]],
mv:['Opération',[['type','Type','s',['Revenu','Dépense','Versement épargne','Retrait épargne']],['montant','Montant (FCFA)','number'],['date','Date','date'],['nom','Catégorie ou libellé'],['ep','Épargne concernée','s',()=>names('ep')],['projet','Projet','s',()=>names('proj')]]],
budget:['Budget mensuel',[['nom','Catégorie'],['cible','Plafond par mois','number']]],
dette:['Dette ou créance',[['nom','Personne'],['sens','Sens','s',['Je dois','On me doit']],['montant','Reste (FCFA)','number'],['date','Échéance','date']]],
proj:['Projet',[['nom','Nom'],['statut','Statut','s',['Idée','En cours','En pause','Terminé']],['cible','Budget (FCFA)','number'],['date','Échéance','date'],['note','Notes','a']]],
idee:['Idée',[['nom','Idée','a']]],
bilan:['Bilan',[['nom','Période (semaine, mois)'],['ok','Ce qui a marché','a'],['ko','Ce qui a bloqué','a'],['next','Ce que je change','a']]]};
function edit(c,i,pre){
 const o=i<0?{date:['mv','tache'].includes(c)?today():''}:D[c][i];if(i<0)Object.assign(o,pre);
 if(c=='mv'&&i<0)o.date=today();
 $('#d').innerHTML=`<form method="dialog"><h2>${S[c][0]}</h2>`+S[c][1].map(([k,l,t,ch])=>{const v=esc(o[k]);
  return `<label>${l}`+(t=='s'?`<select name="${k}">${(typeof ch=='function'?ch():ch).map(x=>`<option ${x==o[k]?'selected':''}>${esc(x)}</option>`).join('')}</select>`:t=='a'?`<textarea name="${k}" rows="3">${v}</textarea>`:`<input name="${k}" type="${t||'text'}" ${['nom','montant','heure'].includes(k)?'required':''} ${t=='number'?'min="0" inputmode="numeric"':''} value="${v}">`)+'</label>'}).join('')+
 `<button class="p" value="ok">Enregistrer</button> <button value="x" formnovalidate>Annuler</button> ${i<0?'':'<button value="del" formnovalidate>Supprimer</button>'}</form>`;
 const d=$('#d');d.returnValue='';
 d.onclose=()=>{const r=d.returnValue;if(r=='ok'){const n=net({...o,...Object.fromEntries(new FormData(d.firstChild))});
  if(c=='mv'&&n.type?.includes('épargne')&&!n.ep){alert('Choisissez l’épargne concernée.');return edit(c,i,n)}
  const k={ep:'ep',proj:'projet'}[c];if(k&&D[c].some((x,j)=>j!=i&&cle(x.nom)==cle(n.nom))){alert('Ce nom existe déjà. Choisissez-en un autre.');return edit(c,i,n)}
  if(k&&i>=0&&o.nom!=n.nom)[...D.mv,...D.tache].forEach(x=>{if(x[k]==o.nom)x[k]=n.nom});
  if(c=='rout')n.debut=n.debut||today();
  i<0?D[c].push(n):D[c][i]=n}else if(r=='del'&&confirm('Supprimer ?'))D[c].splice(i,1);else return;save();draw()};
 d.showModal()}
const card=(c,i,h,left='')=>`<div class="it">${left}<div>${h}</div><button data-e="${c},${i}">Modifier</button></div>`;
const sec=(t,c,html)=>`<h2>${t}</h2>${html||'<small>Rien pour le moment.</small>'}<p><button class="p" data-e="${c},-1">Ajouter : ${S[c][0].toLowerCase()}</button></p>`;
const list=(c,fn,filter=()=>1)=>D[c].map((x,i)=>filter(x)?card(c,i,fn(x),c=='tache'?`<input type="checkbox" data-t="${i}" ${x.fait?'checked':''}>`:''):'').join('');
const bar=(v,max)=>`<progress max="${max||1}" value="${Math.max(0,v)}"></progress>`;
const sum=(a,fn)=>a.filter(fn).reduce((s,x)=>s+(+x.montant||0),0);
// Comparaison tolérante : ignore accents, majuscules, espaces et caractères invisibles.
const cle=s=>String(s??'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]/gu,'')||String(s??'').trim();
function relier(){D.mv.forEach(m=>{if(!cle(m.type).includes('epargne'))return;
 const e=D.ep.find(x=>cle(x.nom)==cle(m.ep))||(!D.relie&&D.ep.length==1?D.ep[0]:null);if(e)m.ep=e.nom});
 if(!D.relie&&D.ep.length){D.relie=1;try{localStorage.setItem(K,JSON.stringify(D))}catch(e){}}}
const mvs=n=>D.mv.filter(m=>cle(m.type).includes('epargne')&&cle(m.ep)==cle(n));
const montant=m=>+String(m.montant??'').replace(/[^0-9.-]/g,'')||0;
const solde=n=>mvs(n).reduce((s,m)=>s+(cle(m.type).startsWith('retrait')?-1:1)*montant(m),0);
const due=(r,d)=>{const j=d.getDay();return r.jours=='Lundi à vendredi'?j>0&&j<6:r.jours=='Week-end'?j==0||j==6:r.jours=='Dimanche'?j==0:true};
function streak(r){let n=0,d=new Date();for(let k=0;k<400;k++,d.setDate(d.getDate()-1)){if(!due(r,d))continue;if(r.ok?.[iso(d)])n++;else if(k)break}return n}
function rate(days){let a=0,b=0,d=new Date();for(let k=0;k<days;k++,d.setDate(d.getDate()-1))D.rout.forEach(r=>{if(due(r,d)&&(!r.debut||iso(d)>=r.debut)){a++;if(r.ok?.[iso(d)])b++}});return a?Math.round(100*b/a):0}
const steps=o=>(o.etapes||'').split('\n').filter(s=>s.trim());
const pct=o=>{const s=steps(o);return s.length?Math.round(100*s.filter(x=>o.faits?.[x]).length/s.length):0};
const task=t=>`${esc(t.nom)}<small>${esc(t.date)} ${esc(t.prio)} ${esc(t.projet)}</small>`;
const V={
Accueil(){const t=today(),total=D.ep.reduce((s,e)=>s+solde(e.nom),0);
 D.rout.forEach(r=>r.debut=r.debut||t);
 const r=D.rout.map((r,i)=>due(r,new Date())?`<label class="it"><input style="width:22px" type="checkbox" data-r="${i}" ${r.ok?.[t]?'checked':''}><span>${esc(r.nom)}<small>${esc(r.mom)}, série : ${streak(r)}</small></span></label>`:'').join('');
 const due_=D.rout.filter(x=>due(x,new Date())),ok=due_.filter(x=>x.ok?.[t]).length,p=due_.length?Math.round(100*ok/due_.length):0,best=Math.max(0,...D.rout.map(streak));
 return `<div class="hero"><div class="ring" style="--p:${p}"><span>${p<1?'🌱':p<50?'🌿':p<100?'🌳':'🏆'}</span></div><div><b>${p} %</b>${p==100?'Journée gagnée, bravo !':p?'Votre arbre pousse, continuez.':'Cochez une routine pour faire pousser.'}</div></div>
 <div class="tiles">${[['🔥',best,'jours de série','Objectifs'],['💰',f(total),'épargnés','Argent'],['🎯',D.obj.length,'objectifs','Objectifs'],['🚀',D.proj.length,'projets','Projets']].map(([i,v,l,g])=>`<button data-v="${g}"><i>${i}</i><b>${v}</b>${l}</button>`).join('')}</div><h2>Routines du jour</h2>${r||'<small>Ajoutez vos routines dans Objectifs.</small>'}`+
 sec('À faire (aujourd’hui et en retard)','tache',list('tache',task,x=>!x.fait&&x.date<=t))},
Objectifs(){return sec('Mes objectifs','obj',list('obj',o=>`<b>${esc(o.nom)}</b><small>${esc(o.dom)} ${esc(o.date)}, ${pct(o)} %</small>${bar(pct(o),100)}`+steps(o).map((s,k)=>`<span style="display:block"><input type="checkbox" data-s="${D.obj.indexOf(o)},${k}" ${o.faits?.[s]?'checked':''}> ${esc(s)}</span>`).join('')))+
 sec('Mes routines','rout',list('rout',r=>`${esc(r.nom)}<small>${esc(r.mom)}, ${esc(r.jours)}</small>`))},
Argent(){const m=today().slice(0,7),mo=x=>x.date?.startsWith(m),r=sum(D.mv,x=>mo(x)&&x.type=='Revenu'),d=sum(D.mv,x=>mo(x)&&x.type=='Dépense');
 return `<h2>Ce mois</h2><small>Revenus ${f(r)}, dépenses ${f(d)}, écart ${f(r-d)}</small>`+
 sec('Épargnes','ep',list('ep',e=>`<b>${esc(e.nom)}</b><small>${f(solde(e.nom))} sur ${f(e.cible)}${e.date?', avant le '+jour(e.date):''}</small>${bar(solde(e.nom),+e.cible)}<button class="p" data-q="${D.ep.indexOf(e)}">+ Verser</button><small>${mvs(e.nom).length} opération(s) reliée(s), version 5</small>`))+
 sec('Budget du mois','budget',list('budget',b=>{const u=sum(D.mv,x=>mo(x)&&x.type=='Dépense'&&cle(x.nom)==cle(b.nom));return `${esc(b.nom)}<small>${f(u)} sur ${f(b.cible)}${u>b.cible?' (dépassé)':''}</small>${bar(u,+b.cible)}`}))+
 sec('Dettes et créances','dette',list('dette',x=>`${esc(x.nom)}<small>${esc(x.sens)} ${f(x.montant)} ${jour(x.date)}</small>`))+
 sec('Opérations','mv',list('mv',x=>`${esc(x.type)} : ${f(x.montant)}<small>${jour(x.date)} ${esc(x.nom)} ${esc(x.ep)}</small>`))},
Projets(){return sec('Mes projets','proj',list('proj',p=>{const rev=sum(D.mv,x=>x.projet==p.nom&&x.type=='Revenu'),dep=sum(D.mv,x=>x.projet==p.nom&&x.type=='Dépense'),ts=D.tache.filter(t=>t.projet==p.nom);
 return `<b>${esc(p.nom)}</b><small>${esc(p.statut)} ${esc(p.date)}<br>Budget ${f(p.cible)}, dépensé ${f(dep)}, revenus ${f(rev)}, bénéfice ${f(rev-dep)}<br>${ts.filter(t=>t.fait).length}/${ts.length} tâches faites</small>${esc(p.note)}`}))+sec('Boîte à idées','idee',list('idee',x=>esc(x.nom)))},
Agenda(){const s=[...D.tache].sort((a,b)=>(a.date||'9').localeCompare(b.date||'9'));
 return sec('Mes rappels','rappel',list('rappel',r=>`${esc(r.nom)}<small>${esc(r.heure)}, ${esc(r.jours)}</small>`))+sec('Toutes les tâches','tache',s.map(t=>{const i=D.tache.indexOf(t);return card('tache',i,task(t),`<input type="checkbox" data-t="${i}" ${t.fait?'checked':''}>`)}).join(''))},
Bilan(){const moy=D.obj.length?Math.round(D.obj.reduce((s,o)=>s+pct(o),0)/D.obj.length):0;
 return `<h2>Évolution</h2>`+[['Routines, 7 jours',rate(7)],['Routines, 30 jours',rate(30)],['Objectifs',moy]].map(([l,v])=>`<small>${l} : ${v} %</small>${bar(v,100)}`).join('')+
 sec('Mes bilans','bilan',list('bilan',b=>`<b>${esc(b.nom)}</b><small>Réussi : ${esc(b.ok)}<br>Bloqué : ${esc(b.ko)}<br>Je change : ${esc(b.next)}</small>`))+
 `<h2>Notifications</h2><p><select id="niv">${['Harcèlement','Insistant','Doux','Aucun'].map(x=>`<option ${x==(D.niveau||'Harcèlement')?'selected':''}>${x}</option>`).join('')}</select> <button data-a="test">Tester</button></p>`+
 `<h2>Sauvegarde et PIN</h2><p><button data-a="copy">Copier la sauvegarde</button> <button data-a="load">Restaurer</button> <button data-a="pin">Code PIN</button></p><textarea id="bk" rows="4" style="width:100%" placeholder="Collez ici une sauvegarde à restaurer"></textarea>`}};
let tab='Accueil';
function draw(){relier();document.body.dataset.tab=tab;$('#m').innerHTML=V[tab]();
 $('#n').innerHTML=Object.keys(V).map(k=>`<button data-v="${k}" aria-label="${k}" class="${k==tab?'on':''}">${k}</button>`).join('');
 const now=new Date();$('#sub').textContent=now.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 $('#year').innerHTML=[...Array(12)].map((_,m)=>{const a=new Date(2027,m,1),b=new Date(2027,m+1,1);return `<i><b style="width:${Math.min(1,Math.max(0,(now-a)/(b-a)))*100}%"></b></i>`}).join('')}
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const{v,e:ed,a,q}=b.dataset;
 if(q!=null)edit('mv',-1,{type:'Versement épargne',ep:D.ep[q].nom,nom:'Versement',date:today()});
 if(a=='test')testNotif();
 if(v){tab=v;draw()}if(ed){const[c,i]=ed.split(',');edit(c,+i)}
 if(a=='copy'){const t=JSON.stringify(D);$('#bk').value=t;$('#bk').select();try{await navigator.clipboard.writeText(t)}catch(x){document.execCommand('copy')}alert('Sauvegarde copiée. Collez-la dans un message à vous-même.')}
 if(a=='load'){try{const n=JSON.parse($('#bk').value);if(!Array.isArray(n.obj))throw 0;if(confirm('Remplacer toutes les données actuelles ?')){D=n;fix();save();draw()}}catch(x){alert('Sauvegarde non valide : collez le texte complet.')}}
 if(a=='pin'){const p=prompt('Nouveau code PIN (vide pour désactiver)',D.pin||'');if(p!==null){D.pin=p;save()}}});
document.addEventListener('change',e=>{if(e.target.id=='niv'){D.niveau=e.target.value;save();return}const{r,t,s}=e.target.dataset,c=e.target.checked;
 if(r!=null){const o=D.rout[r];(o.ok=o.ok||{})[today()]=c}else if(t!=null)D.tache[t].fait=c;else if(s){const[i,k]=s.split(','),o=D.obj[i];(o.faits=o.faits||{})[steps(o)[k]]=c}else return;save();draw()});
function start(){if(D.pin&&prompt('Code PIN')!==D.pin){$('#m').innerHTML='<p>Code incorrect.</p><button class="p" onclick="start()">Réessayer</button>';return}draw()}
start();
// Nouveau jour : rafraîchir quand on revient dans l'application.
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&$('#n').innerHTML&&!$('#d').open)draw()});
if('serviceWorker'in navigator&&!window.Capacitor)navigator.serviceWorker.register('sw.js');

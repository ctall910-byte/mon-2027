// Rappels locaux (APK uniquement), recalculés sur 7 jours à chaque changement.
const LN=window.Capacitor?.Plugins?.LocalNotifications;
const HEURES={Matin:7,'Journée':13,Soir:20};
function rappels(now=new Date()){const L=[],niveau=D.niveau||'Harcèlement';if(niveau=='Aucun')return L;
 for(let k=0;k<7;k++){const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+k),j=iso(d);
  const add=(h,m,title,body)=>{const at=new Date(d);at.setHours(h,m,0,0);if(at>now)L.push({at,title,body})};
  const rs=D.rout.filter(r=>due(r,d)&&!r.ok?.[j]),ts=D.tache.filter(t=>!t.fait&&t.date&&t.date<=j);
  add(6,45,'☀️ Debout, 2027 vous attend',`${rs.length} routine(s) et ${ts.length} tâche(s) aujourd’hui.`);
  rs.forEach((r,i)=>add(HEURES[r.mom]||9,i%60,'⏰ '+r.nom,'C’est l’heure. Cochez-la dès que c’est fait.'));
  ts.slice(0,5).forEach((t,i)=>add(9,30+i,'✅ '+t.nom,t.date<j?'En retard. On s’y met ?':'À faire aujourd’hui.'));
  if(D.ep.length)add(19,0,'💰 Épargne du jour','Même 100 FCFA comptent. Versez puis notez-le.');
  if(D.budget.length)add(21,0,'🧾 Vos dépenses','Notez les dépenses du jour.');
  D.dette.filter(x=>x.date&&+x.montant>0&&(x.date==j||x.date==iso(new Date(d.getTime()+864e5)))).forEach(x=>add(10,0,`💳 ${x.sens} : ${x.nom}`,`${f(x.montant)}, échéance ${jour(x.date)}.`));
  if(d.getDay()==1)D.proj.filter(p=>p.statut=='En cours').slice(0,5).forEach((p,i)=>add(8,i,'🚀 '+p.nom,'Quelle est la prochaine action cette semaine ?'));
  if(d.getDay()==0)add(18,0,'📈 Bilan de la semaine','5 minutes pour faire le point.');
  D.rappel.filter(r=>r.heure&&due(r,d)).forEach(r=>{const[h,m]=r.heure.split(':');add(+h,+m,'🔔 '+r.nom,'Votre rappel.')});
  const reste=rs.length+ts.length;
  if(reste&&niveau!='Doux')(niveau=='Harcèlement'?[8,10,11,12,14,15,16,17,18,19,21]:[12,17,21]).forEach((h,i)=>add(h,15,['👀 Toujours pas ?','🔥 Votre série est en jeu','😤 On ne lâche pas','🌱 Votre arbre a soif'][i%4],`Il reste ${reste} chose(s) : ${(rs[0]||ts[0]).nom}`));
 }
 return L.sort((a,b)=>a.at-b.at).slice(0,200).map((n,i)=>({id:i+1,title:n.title,body:n.body,schedule:{at:n.at,allowWhileIdle:true}}))}
let minuteur,file=Promise.resolve();
function planifier(){if(!LN)return;clearTimeout(minuteur);minuteur=setTimeout(()=>{file=file.then(async()=>{
 let p=await LN.checkPermissions();if(p.display!='granted')p=await LN.requestPermissions();if(p.display!='granted')return;
 const old=await LN.getPending();if(old.notifications.length)await LN.cancel({notifications:old.notifications.map(n=>({id:n.id}))});
 const n=rappels();if(n.length)await LN.schedule({notifications:n})}).catch(e=>console.error(e))},800)}
async function testNotif(){if(!LN)return alert('Les notifications fonctionnent dans l’APK, pas dans la PWA.');
 const p=await LN.requestPermissions();if(p.display!='granted')return alert('Autorisez les notifications dans les réglages du téléphone.');
 await LN.schedule({notifications:[{id:999,title:'🔔 Mon 2027',body:'Les notifications fonctionnent.',schedule:{at:new Date(Date.now()+5000),allowWhileIdle:true}}]});alert('Notification de test dans quelques secondes.')}
document.addEventListener('visibilitychange',planifier);planifier();

// Couche « jeu » : XP, niveaux, sons, confettis, trophées, coffre du jour.
let px=innerWidth/2,py=innerHeight/2,ac,mute=false;try{mute=localStorage.getItem('m27mute')=='1'}catch(e){}
addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY;try{ac=ac||new AudioContext();ac.resume()}catch(x){}},true);
function note(f,t=0,d=.18,type='triangle',v=.18){if(mute||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+d)}
const son={ok(){note(660);note(990,.08);note(1320,.16,.3)},niveau(){[523,659,784,1047,1319].forEach((f,i)=>note(f,i*.11,.35,'square',.09))},clic(){note(420,0,.05,'sine',.08)}};
function fete(n=36,x=px,y=py){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 for(let i=0;i<n;i++){const p=document.createElement('i');p.style.cssText=`position:fixed;left:${x}px;top:${y}px;width:${6+Math.random()*8}px;height:10px;z-index:20;pointer-events:none;background:hsl(${Math.random()*360} 95% 60%);border-radius:${Math.random()>.5?'50%':'2px'}`;document.body.append(p);
 const a=Math.random()*6.28,r=60+Math.random()*150;p.animate([{transform:'none',opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r-80}px) rotate(400deg)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r+180}px) rotate(800deg)`,opacity:0}],{duration:900+Math.random()*600,easing:'ease-out'}).onfinish=()=>p.remove()}}
function bulle(txt){const p=document.createElement('div');p.textContent=txt;p.className='pop';p.setAttribute('role','status');document.body.append(p);setTimeout(()=>p.remove(),1900)}
const count=o=>Object.values(o||{}).filter(Boolean).length;
const stats=()=>({r:D.rout.reduce((s,x)=>s+count(x.ok),0),t:D.tache.filter(x=>x.fait).length,e:D.obj.reduce((s,x)=>s+count(x.faits),0),v:D.mv.filter(x=>x.type=='Versement épargne').length,s:Math.max(0,...D.rout.map(streak))});
const xp=()=>{const s=stats();return s.r*10+s.t*15+s.e*25+s.v*20};
const RANGS=['Graine','Pousse','Arbuste','Arbre','Baobab','Légende'];
const niv=()=>Math.floor(xp()/100)+1,rang=()=>RANGS[Math.min(5,Math.floor((niv()-1)/3))];
const TROPHEES=[['👟','Premier pas',s=>s.r>=1],['🔥','3 jours de suite',s=>s.s>=3],['⚡','7 jours de suite',s=>s.s>=7],['👑','30 jours de suite',s=>s.s>=30],['✅','10 tâches',s=>s.t>=10],['🎯','5 étapes franchies',s=>s.e>=5],['🐷','1er versement',s=>s.v>=1],['💎','10 versements',s=>s.v>=10],['💯','100 routines',s=>s.r>=100]];
let avantXP=xp(),avantN=niv();
function hud(){const h=document.querySelector('header');let b=document.querySelector('#hud');if(!b){b=document.createElement('div');b.id='hud';h.append(b)}
 b.innerHTML=`<b>Niv. ${niv()} · ${rang()}</b><span><i style="width:${xp()%100}%"></i></span><small>${xp()%100}/100</small><button aria-label="Son">${mute?'🔇':'🔊'}</button>`;
 b.querySelector('button').onclick=()=>{mute=!mute;try{localStorage.setItem('m27mute',mute?'1':'0')}catch(e){}hud()}}
function extras(){const m=document.querySelector('#m');m.querySelector('#plus')?.remove();if(tab!='Accueil'&&tab!='Bilan')return;
 const d=document.createElement('div');d.id='plus';const s=stats();
 if(tab=='Bilan')d.innerHTML='<h2>Trophées</h2><div class="tr">'+TROPHEES.map(([i,n,ok])=>`<div class="${ok(s)?'':'non'}"><em>${i}</em>${n}</div>`).join('')+'</div>';
 else{const du=D.rout.filter(r=>due(r,new Date())),reste=du.filter(r=>!r.ok?.[today()]).length;
  d.innerHTML=du.length?`<button id="coffre" class="${reste?'':'pret'}"><em>${D.cadeau==today()?'✨':'🎁'}</em>${D.cadeau==today()?'Coffre ouvert. Revenez demain.':reste?`Coffre du jour : encore ${reste} routine(s)`:'Coffre du jour : touchez pour ouvrir !'}</button>`:'';}
 m.querySelector('.tiles')?m.querySelector('.tiles').before(d):m.prepend(d);
 const c=d.querySelector('#coffre');if(c)c.onclick=()=>{if(!c.classList.contains('pret')||D.cadeau==today())return;D.cadeau=today();save();son.niveau();fete(90);
  const M=['Vous tenez parole envers vous-même.','Un jour de plus vers votre 2027.','La régularité bat le talent.','Offrez-vous une petite pause méritée.','Votre futur vous dit merci.'];bulle(M[Math.random()*M.length|0]);extras()}}
new MutationObserver(l=>{if(l.some(x=>[...x.addedNodes].some(n=>n.id!='plus')))extras();hud()}).observe(document.querySelector('#m'),{childList:true});
function gain(){const x=xp(),n=niv();if(x>avantXP){son.ok();fete();navigator.vibrate?.(40);bulle(`+${x-avantXP} XP`)}if(n>avantN){setTimeout(()=>{son.niveau();fete(120,innerWidth/2,innerHeight/3);bulle(`Niveau ${n} : ${rang()} !`)},500)}avantXP=x;avantN=n;hud()}
document.addEventListener('change',e=>{if(e.target.type=='checkbox')gain()});
document.addEventListener('click',e=>{if(e.target.closest('button'))son.clic()});
document.querySelector('#d').addEventListener('close',()=>setTimeout(gain,50));
hud();extras();

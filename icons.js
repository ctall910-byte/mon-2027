// Remplace l'icône Android par défaut (lancé automatiquement après « cap sync »).
const fs=require('fs'),res='android/app/src/main/res';
fs.rmSync(res+'/mipmap-anydpi-v26',{recursive:true,force:true});
for(const d of fs.readdirSync(res).filter(d=>d.startsWith('mipmap-')))
  for(const n of ['ic_launcher','ic_launcher_round','ic_launcher_foreground'])fs.copyFileSync('docs/icon-512.png',`${res}/${d}/${n}.png`);

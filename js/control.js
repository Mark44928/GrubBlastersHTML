/* Grub Blasters v3.0.0 — control, custom schemes, AI, extracted verbatim. */
/* ---------- control ---------- */
const humanTurn=()=>!aiOn[turnTeam];
function control(dt){
  const w=cur;if(!w||!w.alive||(w.frozen||0)>0||readyT>0)return;
  if(!w.air){
    if(inp.left){w.dir=-1;walk(w,-1,dt)}
    if(inp.right){w.dir=1;walk(w,1,dt)}
  }
  if(state==='aim'){
    if(!AIMLESS.includes(wpn)){
      if(inp.up)w.aim=Math.min(1.45,w.aim+1.2*dt);
      if(inp.down)w.aim=Math.max(-1.2,w.aim-1.2*dt);
    }
    if(charging){power=Math.min(1,power+dt*.75);if(power>=1)releaseFire(chargeSrc)}
  }
}
function startCharge(src){
  if(paused||readyT>0)return;
  if(state==='replay'){if(rep){rep.speed=rep.speed>=3?0:rep.speed>=1?3:1;tip(rep.speed===0?'⏸ Paused':rep.speed>=3?'⏩ 3× speed':'▶ Play',1.2)}return}
  if(state==='settle'&&humanTurn()){initAudio();camManual=false;if(cur&&cur.sau>0){cur.sau=0;cur.vy=0;cur.para=true;cur.chute=false;cur.air=true;tip('🛸 Saucer landed',1.5);return}if(curBouncer){detonateBouncer();return}if(curDet){detonateProj();return}if(retreat>0){retreat=0;return}}
  if(!humanTurn()||state!=='aim'||charging||!cur||!cur.alive)return;
  if((cur.frozen||0)>0)return;
  chargeHuman=true;chargeSrc=src;
  if(curBouncer&&humanTurn()){detonateBouncer();return}
  if(curDet&&humanTurn()){detonateProj();return}
  initAudio();camManual=false;
  if(!CHARGE.includes(wpn)){fire();return}
  charging=true;power=0;chargeSrc=src;
}
function releaseFire(src){
  if(!charging||!chargeHuman)return;
  if(src&&chargeSrc&&src!==chargeSrc)return;
  charging=false;
  if(power<.05)power=.05;
  fire();
}
function detonateBouncer(){
  const i=proj.indexOf(curBouncer);const p=curBouncer;curBouncer=null;
  if(i>=0){explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null);proj.splice(i,1)}
}
function detonateProj(){
  const p=curDet;if(!p)return;
  const i=proj.indexOf(p);
  if(p.type==='stinkbug'&&i>=0){
    if(p.stage===0)stinkbugGas(p);
    else{curDet=null;explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null);proj.splice(i,1)}
    return;
  }
  curDet=null;
  if(i>=0){explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null,p.kb);proj.splice(i,1)}
}
function splitMelon(p){
  explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null);
  const by=p.shooter?p.shooter.team:null;
  for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.42+(Math.random()-.5)*.2,v=150+Math.random()*150;
    proj.push({type:'bomb',x:p.x,y:p.y-6,vx:Math.cos(a)*v,vy:Math.sin(a)*v,age:0,shooter:by!=null?{team:by}:null,r:32,dmg:35,hr:6});}
  SFX.small();
}
function splitCluster(p){
  explode(p.x,p.y,p.r||28,p.dmg?Math.floor(p.dmg/2):10,p.shooter?p.shooter.team:null);
  for(let i=0;i<5;i++){const a=-Math.PI/2+i*.34+(Math.random()-.5)*.3,v=170+Math.random()*130;
    proj.push({type:'bomblet',x:p.x,y:p.y,vx:Math.cos(a)*v+p.vx*.3,vy:Math.sin(a)*v,age:0,r:24,dmg:30,bn:.3,fr:.5,fuse:.9+Math.random()*.4,shooter:p.shooter})}
  SFX.small();
}
function ignite(x,y,r,by){
  for(let i=0;i<16&&fires.length<26;i++){
    const fx=x+(Math.random()-.5)*2*r*.95;
    let fy=y+Math.random()*r*.5,g=0;
    while(fy<WATER-8&&!solid(fx,fy+2)&&g++<140)fy+=2;
    if(!solid(fx,fy+2)||fy>=WATER-8)continue;
    fires.push({x:fx,y:fy+2,r:11+Math.random()*11,life:4+Math.random()*2.5,t:0,by});
  }
}
function splitSplitter(p){
  explode(p.x,p.y,18,10,p.shooter?p.shooter.team:null);
  for(let i=0;i<3;i++){const a=-Math.PI/2+i*2.094+(Math.random()-.5)*.28,v=110+Math.random()*160;
    proj.push({type:'splitlet',x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,age:0,r:22,dmg:18,bn:.4,fr:.6,fuse:.7+Math.random()*.4,shooter:p.shooter})}
  SFX.small();tip('💫 Splitter splits!',1.2);
}
function splitBundle(p){
  explode(p.x,p.y,26,16,p.shooter?p.shooter.team:null);
  for(let k=0;k<3;k++){const a=-1.5708+(Math.random()-.5)*1.7,v=120+Math.random()*170;
    proj.push({type:'dynamite',x:p.x+(Math.random()-.5)*16,y:p.y-6,vx:Math.cos(a)*v,vy:Math.sin(a)*v,age:0,fuse:1.1+Math.random()*1.3,r:64,dmg:75,bn:.1,fr:.3,hr:8,shooter:p.shooter})}
  SFX.thud();tip('🧨 The bundle splits!',1.2);
}
function rebornPhoenix(p){
  if(p.reborn>0){
    p.reborn--;
    p.fuse=4;p.age=0;p.vx=(Math.random()-0.5)*200;p.vy=-400;p.stuck=false;p.rest=false;boomFx(p.x,p.y,60);SFX.boom(90);tip('🐦 Phoenix reborn! ('+p.reborn+' left)',2);
    return;
  }
  explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null,p.kb);SFX.boom(90);
}
function nukeBlast(x,y,by){
  parts.push({x,y,vx:0,vy:0,life:.55,max:.55,c:'#fff',s:430,g:0,d:0});
  slowT=Math.max(slowT,1.25);buzz(140);
  explode(x,y,190,140,by);explode(x-64,y-44,88,30,by);explode(x+72,y-36,88,30,by);
  for(let k=0;k<10;k++)setTimeout(()=>{parts.push({x:x+(Math.random()-.5)*240,y:y+10+Math.random()*70,vx:(Math.random()-.5)*36,vy:-50-Math.random()*90,life:1.6+Math.random(),max:2.6,c:'#5a5a5a',s:13+Math.random()*15,g:-70,d:1.5})},k*100);
  SFX.nuke();
}
function stinkbugGas(p){
  p.stage=1;p.fuse=2.6;
  gas.push({x:p.x,y:p.y-40,life:4.5+Math.random(),t:0,by:p.shooter?p.shooter.team:null});
  SFX.hiss();tip('🪳 Poison gas!',1.6);
  for(let k=0;k<12;k++)parts.push({x:p.x+(Math.random()-.5)*24,y:p.y-10-Math.random()*30,vx:(Math.random()-.5)*40,vy:-20,life:.8+Math.random()*.6,max:1.4,c:'rgba(150,210,60,.5)',s:4+Math.random()*5,g:-10,d:1});
}
function splitMango(p){
  explode(p.x,p.y,p.r,p.dmg?Math.floor(p.dmg/7.5):10,p.shooter?p.shooter.team:null);
  for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*.42+(Math.random()-.5)*.25,v=120+Math.random()*160;
    proj.push({type:'bomblet',ban:true,x:p.x,y:p.y-4,vx:Math.cos(a)*v,vy:Math.sin(a)*v,age:0,r:30,dmg:30,bn:.3,fr:.5,fuse:.45+i*.22+Math.random()*.15,shooter:p.shooter})}
}
function torchCut(w,dx,dy){
  const a=Math.atan2(dy,dx),burned=new Set();let lx=w.x+Math.cos(a)*10,ly=w.y-2+Math.sin(a)*10;
  for(let d=10;d<120;d+=6){
    const px=w.x+Math.cos(a)*d,py=w.y-2+Math.sin(a)*d;
    if(py>WATER)break;
    tunnelSeg(lx,ly,px,py,9);lx=px;ly=py;
    for(let k=0;k<(low?2:4);k++){const a2=a+(Math.random()-.5)*.9,s=60+Math.random()*160;parts.push({x:px,y:py,vx:Math.cos(a2)*s,vy:Math.sin(a2)*s,life:.3+Math.random()*.3,max:.6,c:k%2?'#ffb300':'#ff5722',s:2+Math.random()*2,g:200,d:1.5})}
    for(const e of worms)if(e.alive&&e!==w&&e.team!==w.team&&!burned.has(e)&&Math.hypot(e.x-px,e.y-py)<12){burned.add(e);damageWorm(e,15,w.team)}
  }
  SFX.torch();shake=Math.max(shake,3);
}
const wepList=()=>schIdx===3?WEP.filter(w=>w.id==='bazooka'):WEP;
function wMode(id){
  if(TARGETED.includes(id))return ['TAP MAP','#62d8ff'];
  if(AIMLESS.includes(id))return ['DIRECT','#c79bff'];
  return ['AIM','#ffb35c'];
}
function setWpn(i){
  if(paused||readyT>0||state!=='aim'||charging||!humanTurn())return false;
  const L=wepList();if(i<0||i>=L.length)return false;
  const w=L[i];if(!w)return false;
  if(ammoOf(w.id)===0){tip('Out of ammo',1.5);return false}
  wpn=w.id;target=null;lastWpn[turnTeam]=wpn;tipT=0;updateWeps();return true;
}
/* ---------- custom schemes ---------- */
let sed={idx:0};
function schAll(){return SCH.concat(customs.map(c=>({n:c.n,custom:true,ammo:()=>{const o={};for(const k in c.a){const v=c.a[k];if(typeof v==='number'&&v>=0)o[k]=v}return o}})))}
function buildSchSel(){const s=$('#sch');if(!s)return;const L=schAll();schIdx=Math.max(0,Math.min(L.length-1,schIdx));s.innerHTML=L.map((x,i)=>'<option value="'+i+'">'+esc(x.n)+'</option>').join('');s.value=schIdx}
function persistCustoms(){save('gb_csch',JSON.stringify(customs))}
function refreshSchemeList(){const s=$('#slist');if(!s)return;s.innerHTML=customs.length?customs.map((c,i)=>'<option value="'+i+'">'+esc(c.n)+'</option>').join(''):'<option value="-1">— no schemes —</option>';s.value=customs.length?Math.max(0,Math.min(customs.length-1,sed.idx)):-1}
function buildSchemeWeapons(){const box=$('#sweapons'),c=customs[sed.idx];if(!box||!c)return;const st=box.scrollTop;box.innerHTML='';for(const wp of WEP){const v=wp.id in c.a?c.a[wp.id]:-1;const row=document.createElement('div');row.className='crow';row.innerHTML='<span class="swn">'+wIcon(wp.id)+'<span>'+wp.n+'</span></span><span class="sbtns"><button type="button" data-d="-1">−</button><b class="sv">'+(v<0?'∞':v)+'</b><button type="button" data-d="1">+</button></span>';row.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>cycleAmmo(wp.id,+b.dataset.d)));box.appendChild(row)}box.scrollTop=st}
function cycleAmmo(id,dir){const c=customs[sed.idx];if(!c)return;let v=id in c.a?c.a[id]:-1;if(v<0&&dir>0)v=1;else{let i=VALS.indexOf(v);if(i<0)i=snapIdx(v);i=Math.max(0,Math.min(VALS.length-1,i+dir));v=VALS[i]}if(v<0)delete c.a[id];else c.a[id]=v;persistCustoms();buildSchemeWeapons()}
function stashScheme(){const c=customs[sed.idx];if(!c)return;const nm=($('#sname').value||'').trim().slice(0,14);c.n=nm||'Scheme '+(sed.idx+1)}
function loadSchemeEditor(){refreshSchemeList();const c=customs[sed.idx];$('#sname').value=c?c.n:'';$('#sweapons').innerHTML=c?'':'<p class="hint">No custom schemes — press ＋ to create one.</p>';if(c)buildSchemeWeapons()}
function openScheme(){$('#custom').classList.add('hide');sed.idx=schIdx>=SCH.length?Math.max(0,Math.min(customs.length-1,schIdx-SCH.length)):0;loadSchemeEditor();$('#schemedit').classList.remove('hide')}
function closeScheme(){stashScheme();persistCustoms();buildSchSel();$('#schemedit').classList.add('hide');$('#custom').classList.remove('hide')}
function saveScheme(){const c=customs[sed.idx];if(!c){tip('＋ Create a scheme first',1.8);return}stashScheme();persistCustoms();buildSchSel();schIdx=SCH.length+sed.idx;save('gb_sch',schIdx);$('#sch').value=schIdx;refreshSchemeList();tip('💾 '+c.n+' saved',1.6)}
function newScheme(){if(customs.length>=24){tip('Max 24 schemes',1.8);return}stashScheme();persistCustoms();let k=1;while(customs.some(c=>c.n==='Scheme '+k))k++;customs.push({n:'Scheme '+k,a:{}});sed.idx=customs.length-1;persistCustoms();loadSchemeEditor();tip('＋ New scheme',1.4)}
function delScheme(){const c=customs[sed.idx];if(!c)return;if(!confirm('Delete "'+c.n+'"?'))return;const sel=schIdx-SCH.length;customs.splice(sed.idx,1);if(sel>=0){if(sel===sed.idx)schIdx=0;else if(sel>sed.idx)schIdx=SCH.length+sel-1;else schIdx=SCH.length+sel}save('gb_sch',schIdx);sed.idx=Math.max(0,Math.min(customs.length-1,sed.idx));persistCustoms();buildSchSel();loadSchemeEditor();$('#sch').value=schIdx}
function dlSchemes(){stashScheme();persistCustoms();const blob=new Blob([JSON.stringify(customs,null,1)],{type:'application/json'});const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='grub-schemes.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);tip('⬇️ Schemes downloaded',2)}
function importSchemes(file){const rd=new FileReader();rd.onload=()=>{try{const j=JSON.parse(rd.result),arr=Array.isArray(j)?j:Array.isArray(j&&j.schemes)?j.schemes:null;if(!arr)throw 0;const ok=arr.filter(x=>x&&typeof x.n==='string'&&x.a&&typeof x.a==='object').slice(0,500).map(x=>({n:String(x.n).slice(0,14)||'Imported',a:sanitizeAmmo(x.a)}));if(!ok.length)throw 0;const add=ok.slice(0,24-customs.length);if(!add.length){tip('Max 24 schemes',2.2);return}const drop=ok.length-add.length;customs=customs.concat(add);sed.idx=customs.length-add.length;persistCustoms();buildSchSel();loadSchemeEditor();tip('📂 Imported '+add.length+' scheme'+(add.length>1?'s':'')+(drop?' — '+drop+' dropped (max 24)':''),2.2)}catch(e){tip('Import failed — not a schemes JSON',2.4)}};rd.readAsText(file)}
/* ---------- AI ---------- */
function simBaz(sx,sy,vx,vy,wpn='bazooka'){
  let x=sx,y=sy;const dt=1/60,wf=windFactor(wpn),wa=wind*WIND_ACC*wf;
  for(let i=0;i<420;i++){
    if(wf)vx+=wa*dt;vy+=GV*dt;x+=vx*dt;y+=vy*dt;
    if(x<-50||x>W+50||y>WATER)return{x,y:WATER};
    if(solid(x,y))return{x,y};
  }
  return{x,y};
}
const GUIDE_META={
  bazooka:{rocket:1},bunker:{rocket:1},mortar:{rocket:1,fuse:2.5},burrow:{rocket:1,fuse:5,burrow:1},
  grenade:{fuse:3,bn:.5,fr:.75,hr:6.5},halo:{fuse:3,bn:.45,fr:.7,hr:8},cluster:{fuse:1.4,bn:.4,fr:.6,hr:6},
  mango:{fuse:3,bn:.35,fr:.6,hr:6},napalm:{fuse:2.2,bn:.35,fr:.55,hr:6},bundle:{fuse:2.6,bn:.22,fr:.4,hr:5},
  comet:{fuse:12,bn:.82,fr:.94},sticky:{fuse:3.5,sticky:1},rubber:{fuse:4,bn:.92,fr:.96,hr:6},
  splitter:{fuse:1.6,bn:.55,fr:.7,hr:6},melon:{fuse:2.8,bn:.4,fr:.6,hr:6},baguette:{fuse:3,bn:.45,fr:.65,hr:6},
  molotov:{early:1,cap:760},meatball:{early:1,cap:MAX_FALL_VY,ageMax:12},lammie:{early:1,cap:760,fuse:8},
  confetti:{early:1,cap:760,fuse:1.8},landspray:{early:1,cap:MAX_FALL_VY,ageMax:10}
};
function traceBallistic(w,sx,sy,vx,vy,wpn,meta){
  const pts=[],dt=1/60,wf=windFactor(wpn),wa=wind*WIND_ACC*wf;
  let x=sx,y=sy,age=0,fuse=meta.fuse,dead=false,rest=false,burrowed=false,dux=0,duy=0,taps=0,skipped=false;
  for(let i=0;i<720&&!dead;i++){
    age+=dt;
    if(meta.early){
      if(wf)vx+=wa*dt;
      vy=Math.min(vy+GV*dt,meta.cap||MAX_FALL_VY);
      const nx=x+vx*dt,ny=y+vy*dt;
      let bang=false;
      if(wpn==='landspray'){bang=solid(nx,ny)||ny>WATER-6;}
      else if(wpn==='molotov'){bang=solid(nx,ny)||barrelAt(nx,ny);if(!bang)for(const e of worms)if(e.alive&&wormHit(e,nx,ny,3)){bang=true;break}}
      else if(wpn==='meatball'){bang=solid(nx,ny)||barrelAt(nx,ny);if(!bang)for(const e of worms)if(e.alive&&e!==w&&!e.invuln&&wormHit(e,nx,ny,4)){bang=true;break}}
      else{bang=solid(nx,ny)||barrelAt(nx,ny);if(!bang)for(const e of worms)if(e.alive&&(e!==w||age>(wpn==='lammie'?.4:.3))&&wormHit(e,nx,ny,3)){bang=true;break}}
      if(bang){
        if(wpn==='lammie'){x=nx;y=ny}
        if(i%4!==0)pts.push([x,y]);
        break;
      }
      x=nx;y=ny;
      if(y>WATER||x<-120||x>W+120||y<-120){if(i%4!==0)pts.push([x,y]);break}
      if(i%4===0)pts.push([x,y]);
      if(meta.fuse!==undefined){fuse-=dt;if(fuse<=0){if(i%4!==0)pts.push([x,y]);break}}
      if(meta.ageMax!==undefined&&age>meta.ageMax){if(i%4!==0)pts.push([x,y]);break}
      continue;
    }
    if(rest)break;
    if(wf)vx+=wa*dt;
    if(!(meta.burrow&&burrowed))vy+=GV*dt;
    const sp=Math.hypot(vx,vy)*dt,n=Math.max(1,Math.ceil(sp/2));
    let stop=false;
    for(let k=0;k<n&&!dead&&!stop;k++){
      const nx=x+vx*dt/n,ny=y+vy*dt/n;
      if(meta.rocket){
        let hw=false;
        for(const e of worms)if(e.alive&&(e!==w||age>.25)&&wormHit(e,nx,ny,3)){hw=true;break}
        const bb=wpn==='burrow'?null:barrelAt(nx,ny);
        if(solid(nx,ny)||hw||bb){
          if(meta.burrow&&burrowed&&!hw&&!bb){x=nx;y=ny;continue}
          if(meta.burrow&&!hw&&!burrowed){x=nx;y=ny;burrowed=true;const s=Math.hypot(vx,vy)||1;dux=vx/s;duy=vy/s;stop=true;break}
          x=nx;y=ny;dead=true;break;
        }
        x=nx;y=ny;
      }else{
        const bb=barrelAt(nx,ny);let bw=null;
        for(const e of worms)if(e.alive&&(e!==w||age>.25)&&wormHit(e,nx,ny,3)){bw=e;break}
        if(solid(nx,ny)||bb||bw){
          if(meta.sticky){x=nx;y=ny;dead=true;break}
          const nm=bw?boxNorm(bw,nx,ny,4.5,8):bb?boxNorm(bb,nx,ny,9,11):normalAt(nx,ny);
          const vn=vx*nm.x+vy*nm.y;
          if(vn<0){
            const tx=vx-vn*nm.x,ty=vy-vn*nm.y;vx=tx*meta.fr-meta.bn*vn*nm.x;vy=ty*meta.fr-meta.bn*vn*nm.y;
            if(wpn==='comet'&&++taps>=6){dead=true;break}
          }
          if(wpn!=='comet'&&Math.hypot(vx,vy)<45){vx=vy=0;rest=true}
          stop=true;break;
        }
        x=nx;y=ny;
      }
    }
    if(dead){if(i%4!==0)pts.push([x,y]);break}
    if(rest){if(i%4!==0)pts.push([x,y]);break}
    const skipW=wpn==='bazooka'||wpn==='grenade'||wpn==='cluster'||wpn==='mango'||wpn==='halo';
    if(skipW&&!skipped&&vy<260&&Math.abs(vx)>120&&y+1>WATER&&y<=WATER){skipped=true;vx*=.7;vy*=-vy*.45}
    if(y>WATER||y>H+120||x<-120||x>W+120||y<-120){if(i%4!==0)pts.push([x,y]);break}
    if(burrowed)vy=duy*150,vx=dux*150;
    if(i%4===0)pts.push([x,y]);
    if(meta.fuse!==undefined){fuse-=dt;if(fuse<=0){if(i%4!==0)pts.push([x,y]);break}}
    if(burrowed&&((!solid(x,y)&&!solid(x,y+2))||y>WATER-6)){if(i%4!==0)pts.push([x,y]);break}
  }
  return pts;
}
function arcPoints(w,dx,dy,v,wpn){
  const meta=GUIDE_META[wpn];if(!meta)return [];
  return traceBallistic(w,w.x+dx*14,w.y-2+dy*14,dx*v,dy*v,wpn,meta);
}
function guideHoming(w,dx,dy,v,wpn,tx,ty){
  const pts=[],dt=1/60;let x=w.x+dx*14,y=w.y-2+dy*14,vx=dx*v,vy=dy*v,fly=0,t=0;
  const isSeeker=wpn==='seeker',isDrone=wpn==='drone',rate=isSeeker?4.5:3,flyMin=isSeeker?80:150,hr=isSeeker?20:14;
  if(isDrone){x=w.x;y=w.y-14}
  for(let i=0;i<900;i++){
    t+=dt;
    if(isDrone){
      x+=vx*dt;y+=vy*dt;
      if(solid(x,y)||x<-120||x>W+120||y>WATER){if(i%4!==0)pts.push([x,y]);break}
      if(i%4===0)pts.push([x,y]);
      if(Math.hypot(tx-x,ty-y)<14||t>6){if(i%4!==0)pts.push([x,y]);break}
      const sp=Math.hypot(vx,vy)||1,ca=Math.atan2(vy,vx),wa=Math.atan2(ty-y,tx-x);
      let da=wa-ca;while(da>3.1416)da-=6.2832;while(da<-3.1416)da+=6.2832;
      const na=ca+Math.max(-3*dt,Math.min(3*dt,da));vx=Math.cos(na)*sp;vy=Math.sin(na)*sp;
      continue;
    }
    if(isSeeker&&t>=9){if(i%4!==0)pts.push([x,y]);break}
    if(Math.hypot(tx-x,ty-y)<hr){if(i%4!==0)pts.push([x,y]);break}
    const sp=Math.hypot(vx,vy)||1;fly+=sp*dt;
    const canTurn=isSeeker?t<9:t<5.5;
    if(canTurn&&fly>flyMin){
      const ca=Math.atan2(vy,vx),wa=Math.atan2(ty-y,tx-x);
      let da=wa-ca;while(da>3.1416)da-=6.2832;while(da<-3.1416)da+=6.2832;
      const na=ca+Math.max(-rate*dt,Math.min(rate*dt,da));vx=Math.cos(na)*sp;vy=Math.sin(na)*sp;
    }
    if(!isSeeker&&t>=5.5)vy+=GV*dt;
    x+=vx*dt;y+=vy*dt;
    if(solid(x,y)||x<-120||x>W+120||y>WATER){if(i%4!==0)pts.push([x,y]);break}
    if(i%4===0)pts.push([x,y]);
  }
  return pts;
}
function guideRope(w,dx,dy){
  const pts=[],gx=w.x+dx*14,gy=w.y-2+dy*14;
  for(let d=14;d<420;d+=6){
    const px=gx+dx*d,py=gy+dy*d;
    if(solid(px,py)||barrelAt(px,py)){pts.push([px,py]);return pts}
    if((d-14)%24<6)pts.push([px,py]);
  }
  pts.push([gx+dx*414,gy+dy*414]);return pts;
}
function guideLaser(w,dx,dy){
  const pts=[],sx=w.x+dx*14,sy=w.y-2+dy*14;
  for(let d=4;d<800;d+=4){
    const x=sx+dx*d,y=sy+dy*d;
    if(solid(x,y)){pts.push([x,y]);break}
    if(d%24===0)pts.push([x,y]);
  }
  return pts;
}
function guideDrill(w,dx,dy,v){
  const pts=[],dt=1/60,sx=w.x+dx*14,sy=w.y-2+dy*14,tx=sx+dx*260,ty=sy+dy*260;
  let x=sx,y=sy,vx=dx*v,vy=dy*v,t=0;
  for(let i=0;i<240;i++){
    t+=dt;
    const sp=Math.hypot(vx,vy)||1,ca=Math.atan2(vy,vx),wa=Math.atan2(ty-y,tx-x);
    let da=wa-ca;while(da>3.1416)da-=6.2832;while(da<-3.1416)da+=6.2832;
    const na=ca+Math.max(-2*dt,Math.min(2*dt,da));vx=Math.cos(na)*sp;vy=Math.sin(na)*sp;
    x+=vx*dt;y+=vy*dt;
    if(i%4===0)pts.push([x,y]);
    if(t>3.5||y>WATER-4||Math.hypot(tx-x,ty-y)<18){if(i%4!==0)pts.push([x,y]);break}
  }
  return pts;
}
function aimPaths(w,dx,dy,wpn,power,target){
  if(!GUIDE_V[wpn])return [];
  if(wpn==='rrampage')return [];
  if(wpn==='rope')return [guideRope(w,dx,dy)];
  if(wpn==='laser')return [guideLaser(w,dx,dy)];
  if(wpn==='drill')return [guideDrill(w,dx,dy,GUIDE_V.drill(power))];
  if(wpn==='homing'||wpn==='seeker'||wpn==='drone'){
    return target?[guideHoming(w,dx,dy,GUIDE_V[wpn](power),wpn,target.x,target.y)]:[];
  }
  const v=GUIDE_V[wpn](power),meta=GUIDE_META[wpn];if(!meta)return [];
  const sx=w.x+dx*14,sy=w.y-2+dy*14;
  if(wpn==='meatball'){
    const base=Math.atan2(dy,dx),px=-dy,py=dx,offs=[-7,0,7],spr=[-0.085,0,0.085],vs=[0.95,1,0.95],paths=[];
    for(let k=0;k<3;k++){const a=base+spr[k],sp=v*vs[k];paths.push(traceBallistic(w,sx+px*offs[k],sy+py*offs[k],Math.cos(a)*sp,Math.sin(a)*sp,wpn,meta))}
    return paths;
  }
  return [traceBallistic(w,sx,sy,dx*v,dy*v,wpn,meta)];
}
function simShot(w,dx,dy,v,tg,wpn){
  let x=w.x+dx*14,y=w.y-2+dy*14,vx=dx*v,vy=dy*v;const dt=1/60,wf=windFactor(wpn||'bazooka'),wa=wind*WIND_ACC*wf;
  for(let i=0;i<420;i++){
    if(wf)vx+=wa*dt;vy+=GV*dt;x+=vx*dt;y+=vy*dt;
    if(x<-50||x>W+50)return{x,y,water:false,out:true};
    if(y>WATER)return{x,y:WATER,water:true};
    if(tg&&tg.alive&&Math.abs(x-tg.x)<11&&Math.abs(y-tg.y)<13&&wormHit(tg,x,y,3))return{x,y,water:false,hit:tg};
    if(solid(x,y))return{x,y,water:false};
  }
  return{x,y,water:y>=WATER,out:true};
}
const BOT_WSTAT={bazooka:{r:48,d:50},bunker:{r:50,d:48},lammie:{r:70,d:75}};
function blastValue(w,x,y,r,dmg,tg){
  let score=0,self=0,friendly=0;
  for(const e of worms){
    if(!e.alive)continue;const d=Math.hypot(e.x-x,e.y-y);if(d>=r+14)continue;
    const dm=Math.ceil(dmg*(1-d/(r+14))*mmDmgMult());if(dm<=0)continue;
    if(e===w){self+=dm;score-=dm*4.5;if(dm>=e.hp)score-=320}
    else if(e.team===w.team){friendly+=dm;score-=dm*3.5;if(dm>=e.hp)score-=240}
    else{score+=Math.min(dm,e.hp);if(dm>=e.hp)score+=90+e.hp*.4;if(tg&&e===tg)score+=12}
  }
  for(const b of barrels)if(!b.dead&&Math.hypot(b.x-x,b.y-y)<r+24){score+=b.oil?24:18;break}
  for(const c of crates)if(Math.hypot(c.x-x,c.y-y)<r+16){score+=10;break}
  return{score,self,friendly};
}
function solveShot(w,tg,dir,wpn,rounds){
  const st=BOT_WSTAT[wpn]||BOT_WSTAT.bazooka;let best=null;
  const ev=(a,p)=>{
    const dx=dir*Math.cos(a),dy=-Math.sin(a),v=(GUIDE_V[wpn]||GUIDE_V.bazooka)(p);
    const hit=simShot(w,dx,dy,v,tg,wpn),err=Math.hypot(hit.x-tg.x,hit.y-tg.y),bv=blastValue(w,hit.x,hit.y,st.r,st.d,tg);
    const c={a,p,err,score:bv.score-err*.08-(hit.water?45:0),self:bv.self,friendly:bv.friendly,x:hit.x,y:hit.y,water:!!hit.water};
    if(!best||c.score>best.score)best=c;
  };
  for(let a=.1;a<=1.4;a+=.12)for(let p=.2;p<=1.001;p+=.1)ev(a,p);
  let da=.12,dp=.1;
  for(let k=0;k<(rounds||0);k++){
    da*=.5;dp*=.5;const ca=best.a,cp=best.p;
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){if(!i&&!j)continue;ev(Math.max(.1,Math.min(1.45,ca+i*da)),Math.max(.15,Math.min(1,cp+j*dp)))}
  }
  return best;
}
function planShot(w,tg,dir,wpn){return solveShot(w,tg,dir,wpn,3);}
function targetScore(w,e,d){
  const dist=Math.hypot(e.x-w.x,(e.y-w.y)*.6);
  let s=-dist*.12+(maxHP-e.hp)*(d>=2?2:1);
  if(e.hp<=60)s+=35;if(e.hp<=30)s+=40;if(e.y>WATER-90)s+=55;if(e.y>WATER-45)s+=40;
  let near=0;for(const o of worms)if(o.alive&&o.team!==w.team&&o!==e&&Math.hypot(o.x-e.x,o.y-e.y)<85)near++;
  s+=near*(d>=2?16:8);
  for(const b of barrels)if(!b.dead&&Math.hypot(b.x-e.x,b.y-e.y)<85){s+=b.oil?18:14;break}
  return s;
}
function rankTargets(w,d){
  const en=worms.filter(e=>e.alive&&e.team!==w.team);if(!en.length)return[];
  const arr=en.map(e=>({e,s:targetScore(w,e,d)+(Math.random()-.5)*(d<=1?90:d>=3?4:12)}));
  arr.sort((a,b)=>b.s-a.s);
  return arr.slice(0,3).map(x=>x.e);
}
function pickTarget(w,d){
  d=Number.isInteger(d)?d:diff;
  const en=worms.filter(e=>e.alive&&e.team!==w.team);if(!en.length)return null;
  if(d<=1)return en[Math.random()*en.length|0];
  return rankTargets(w,d)[0]||null;
}
function chooseAttack(w,d,tg,canK,canB){
  const list=d<=1?[tg]:rankTargets(w,d);let best=null;
  for(const t of list){
    const dir=t.x>w.x?1:-1;
    if(canB){const plan=solveShot(w,t,dir,'bazooka',0),c={tg:t,dir,wpn:'bazooka',plan};if(!best||c.plan.score>best.plan.score)best=c}
  }
  if(canK){const t=best?best.tg:list[0],dir=best?best.dir:(t.x>w.x?1:-1),plan=solveShot(w,t,dir,'bunker',0),c={tg:t,dir,wpn:'bunker',plan};if(!best||c.plan.score>best.plan.score)best=c}
  if(!best)return null;
  best.plan=solveShot(w,best.tg,best.dir,best.wpn,d<=1?1:d===2?2:d===3?3:4);
  return best;
}
function walkSafe(w,dir,dist){
  if(w.air)return false;
  for(let d=12;d<=dist;d+=12){
    const nx=w.x+dir*d;if(nx<30||nx>W-30||w.y>WATER-32)return false;
    let ok=false,ny=w.y;
    for(let up=0;up<=10;up++)if(!hitW(w,nx,w.y-up)){ny=w.y-up;ok=true;break}
    if(!ok)return false;
    let ground=false;for(let k=0;k<=28;k+=2)if(hitW(w,nx,ny+k)){ground=true;break}
    if(!ground)return false;
  }
  return true;
}
function clearLine(a,b){const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(d/4);for(let i=1;i<n;i++){const t=i/n;if(solid(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t))return false}return true}
function aiTurn(dt){
  if(readyT>0)return;const w=cur,d=Math.max(0,Math.min(DIFF.length-1,Array.isArray(aiDiff)?(aiDiff[turnTeam]??diff):diff)),D=DIFF[d];
  if((w.frozen||0)>0){if(ai.t>.9){endTurn()}else ai.t+=dt;return}
  ai.t+=dt;
  if(ai.phase==='wait'){if(ai.t>.9){ai.phase='think';ai.t=0}return}
  if(ai.phase==='think'){
    let tg=pickTarget(w,d);if(!tg){endTurn();return}
    let dir=tg.x>w.x?1:-1;w.dir=dir;
    const dist=Math.hypot(tg.x-w.x,tg.y-w.y);
    if(!ai.loggedTarget){ai.loggedTarget=tg.name;logEvent('ai',TN[turnTeam]+' bot ('+D.n+') targets '+tg.name+' ['+TN[tg.team]+'] at ('+Math.round(tg.x)+','+Math.round(tg.y)+') · dist='+Math.round(dist)+'px · own HP '+Math.round(w.hp))}
    const has=id=>wepList().some(x=>x.id===id);
    if(!ai.usedResurrect&&has('resurrect')&&ammoOf('resurrect')>0&&w.hp>45&&graves.some(g=>g.team===w.team)&&worms.some(e=>!e.alive&&e.team===w.team)){dryTurns=0;ai.usedResurrect=true;wpn='resurrect';updateWeps();fire();ai.phase='think';ai.t=0;ai.loggedTarget=null;return}
    const mates=worms.filter(e=>e.team===w.team);let mj=mates.indexOf(w),mn=0;do{mj=(mj+1)%mates.length}while(!mates[mj].alive&&++mn<=mates.length);const nextMate=mates[mj]&&mates[mj].alive&&mates[mj]!==w?mates[mj]:null;
    if(!ai.usedSwitch&&has('switch')&&ammoOf('switch')>0&&w.hp<maxHP*.35&&nextMate&&nextMate.hp>w.hp+20){dryTurns=0;ai.usedSwitch=true;wpn='switch';updateWeps();fire();ai.phase='think';ai.t=0;ai.loggedTarget=null;return}
    if(!ai.usedExtra&&has('extratime')&&ammoOf('extratime')>0&&turnTime<8){dryTurns=0;ai.usedExtra=true;wpn='extratime';updateWeps();fire();ai.phase='think';ai.t=0;ai.loggedTarget=null;return}
    if(has('bouncer')&&ammoOf('bouncer')>0&&dist<340&&Math.random()<[.22,.3,.5,.6,.7][d]){dryTurns=0;wpn='bouncer';updateWeps();fire();ai.phase='done';return}
    if(has('herd')&&ammoOf('herd')>0&&dist<300&&Math.random()<[.18,.25,.45,.58,.65][d]){dryTurns=0;wpn='herd';updateWeps();fire();ai.phase='done';return}
    if(has('buffalo')&&ammoOf('buffalo')>0&&dist<540&&Math.abs(tg.x-w.x)>80&&Math.abs(tg.y-w.y)<170&&Math.random()<[.14,.2,.42,.55,.62][d]){dryTurns=0;w.dir=tg.x>=w.x?1:-1;wpn='buffalo';updateWeps();fire();ai.phase='done';return}
    if(has('lammie')&&ammoOf('lammie')>0&&dist<380&&Math.random()<[.1,.18,.34,.45,.5][d]){dryTurns=0;wpn='lammie';updateWeps();const lp=solveShot(w,tg,dir,'lammie',2);ai.plan={a:lp.a,p:lp.p};ai.phase='aim';ai.t=0;power=0;charging=false;return}
    if(has('aqua')&&ammoOf('aqua')>0&&dist>200&&Math.random()<[.08,.15,.3,.42,.48][d]){dryTurns=0;wpn='aqua';updateWeps();target={x:tg.x+(Math.random()-.5)*D.thr,y:tg.y};ai.phase='strike';ai.t=0;return}
    if(has('sentinel')&&ammoOf('sentinel')>0&&dist>140&&dist<420&&Math.random()<[.06,.12,.24,.3,.34][d]){dryTurns=0;wpn='sentinel';updateWeps();fire();ai.phase='done';return}
    if(has('uppercut')&&ammoOf('uppercut')>0&&dist<46&&clearLine(w,tg)&&Math.random()<[.15,.2,.5,.55,.6][d]){dryTurns=0;wpn='uppercut';updateWeps();fire();ai.phase='done';return}
    if(has('shotgun')&&ammoOf('shotgun')>0&&dist<280&&clearLine(w,tg)&&Math.random()<[.18,.25,.6,.65,.7][d]){
      dryTurns=0;wpn='shotgun';updateWeps();
      w.aim=Math.max(-1.2,Math.min(1.45,Math.atan2(-(tg.y-w.y),Math.abs(tg.x-w.x))));
      ai.phase='gun';ai.t=0;return;
    }
    if(has('munch')&&ammoOf('munch')>0&&dist>260&&Math.random()<[.08,.18,.35,.5,.6][d]){dryTurns=0;wpn='munch';updateWeps();target={x:tg.x+(Math.random()-.5)*D.thr,y:tg.y};ai.phase='strike';ai.t=0;return}
    if(has('airstrike')&&ammoOf('airstrike')>0&&dist>320&&Math.random()<[.15,.25,.45,.75,.8][d]){dryTurns=0;wpn='airstrike';updateWeps();target={x:tg.x+(Math.random()-.5)*D.thr,y:tg.y};ai.phase='strike';ai.t=0;return}
    if(has('minedrop')&&ammoOf('minedrop')>0&&dist>180&&Math.random()<[.06,.12,.27,.38,.44][d]){dryTurns=0;wpn='minedrop';updateWeps();target={x:tg.x+(Math.random()-.5)*D.thr,y:tg.y};ai.phase='strike';ai.t=0;return}
    if(has('drillstrike')&&ammoOf('drillstrike')>0&&dist>200&&Math.random()<[.05,.11,.25,.36,.42][d]){dryTurns=0;wpn='drillstrike';updateWeps();target={x:tg.x+(Math.random()-.5)*D.thr,y:tg.y};ai.phase='strike';ai.t=0;return}
    if(has('homing')&&ammoOf('homing')>0&&dist>240&&Math.random()<[.1,.18,.32,.5,.55][d]){
      dryTurns=0;wpn='homing';target={x:tg.x,y:tg.y};updateWeps();
      ai.plan={a:Math.max(-1.2,Math.min(1.45,Math.atan2(-(tg.y-w.y-60),Math.max(60,Math.abs(tg.x-w.x))))),p:.75};
      ai.phase='aim';ai.t=0;return;
    }
    const canK=has('bunker')&&ammoOf('bunker')>0,canB=ammoOf('bazooka')>0;
    if(!canK&&!canB){
      const fb=wepList().find(x=>ammoOf(x.id)>0&&GUIDE_V[x.id]&&CHARGE.includes(x.id)&&!TARGETED.includes(x.id)&&!AIMLESS.includes(x.id)&&x.id!=='rope'&&x.id!=='drill'&&x.id!=='rrampage');
      if(fb){
        dryTurns=0;wpn=fb.id;updateWeps();
        const plan=solveShot(w,tg,dir,fb.id,1);
        plan.a=Math.max(-.2,Math.min(1.45,plan.a+(Math.random()-.5)*D.an));plan.p=Math.max(.15,Math.min(1,plan.p+(Math.random()-.5)*D.pn));
        logEvent('ai',TN[turnTeam]+' bot ('+D.n+') has no bazooka/bunker ammo — falls back to '+fb.n+' vs '+tg.name+' · aim='+(plan.a*180/Math.PI).toFixed(1)+'° · power='+Math.round(plan.p*100)+'%');
        ai.plan=plan;ai.phase='aim';ai.t=0;return;
      }
      ai.phase='done';dryTurns++;if(dryTurns>4){dryTurns=0;gameOver(-1);return}endTurn();return;
    }
    dryTurns=0;
    const atk=chooseAttack(w,d,tg,canK,canB);if(!atk){ai.phase='done';endTurn();return}
    if(atk.tg!==tg){tg=atk.tg;dir=atk.dir;w.dir=dir;ai.loggedTarget=tg.name;logEvent('ai',TN[turnTeam]+' bot ('+D.n+') switches target to '+tg.name+' ['+TN[tg.team]+'] — better blast score')}
    wpn=atk.wpn;updateWeps();const plan=atk.plan;
    const needMove=plan.err>D.thr||plan.self>=Math.min(30,w.hp*.35)||plan.score<18;
    if(needMove&&ai.walkLeft>0){
      const away=plan.self>=Math.min(25,w.hp*.3),order=away?[-dir,dir]:[dir,-dir];let wd=0;
      for(const dd of order)if(walkSafe(w,dd,55)){wd=dd;break}
      if(wd){ai.phase='walk';ai.t=0;ai.walkLeft--;ai.walkDir=wd;logEvent('ai',TN[turnTeam]+' bot ('+D.n+') repositions '+(wd===dir?'toward':'away from')+' target (err '+Math.round(plan.err)+'px, self-risk '+Math.round(plan.self)+', score '+Math.round(plan.score)+', tries left '+ai.walkLeft+')');return}
    }
    plan.a=Math.max(-.2,Math.min(1.45,plan.a+(Math.random()-.5)*D.an));
    plan.p=Math.max(.15,Math.min(1,plan.p+(Math.random()-.5)*D.pn));
    logEvent('ai',TN[turnTeam]+' bot ('+D.n+') plans '+wpn+' vs '+tg.name+' · aim='+(plan.a*180/Math.PI).toFixed(1)+'° · power='+Math.round(plan.p*100)+'% · miss='+Math.round(plan.err)+'px · score='+Math.round(plan.score)+' · self-risk='+Math.round(plan.self));
    ai.plan=plan;ai.phase='aim';ai.t=0;return;
  }
  if(ai.phase==='gun'){if(ai.t>.7){fire();ai.phase='done'}return}
  if(ai.phase==='strike'){if(ai.t>.9){fire();ai.phase='done'}return}
  if(ai.phase==='walk'){
    if(ai.t<1.2&&!w.air&&walkSafe(w,ai.walkDir,14)){
      w.dir=ai.walkDir;
      if(!walk(w,ai.walkDir,dt)){ai.phase='think';ai.t=0;ai.walkLeft=0;w.aiJet=0}
    }else{ai.phase='think';ai.t=0;w.aiJet=0}
    return;
  }
  if(ai.phase==='aim'){
    const da=ai.plan.a-w.aim,st=1.6*dt;
    if(Math.abs(da)<=st){w.aim=ai.plan.a;ai.phase='charge';power=0;charging=true}else w.aim+=Math.sign(da)*st;
    return;
  }
  if(ai.phase==='charge'){
    power+=dt*.9;
    if(power>=ai.plan.p){power=ai.plan.p;charging=false;fire();ai.phase='done'}
  }
}
function camFollow(dt){
  if(camManual)return;
  let tx=cam.x,ty=cam.y;
  const p=state==='settle'&&proj.find(q=>q.type!=='mine');
  if(p){tx=p.x;ty=p.y}
  else if(cur&&cur.alive){tx=cur.x;ty=cur.y;if(target&&TARGETED.includes(wpn)){tx=(tx+target.x)/2;ty=(ty+target.y)/2}}
  const k=Math.min(1,dt*5);cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k;camClamp();
}


/* Grub Blasters v3.0.0 — crates/graves + worm physics/damage, extracted verbatim. */
/* ---------- crates & graves ---------- */
function spawnCrate(){
  for(let tries=0;tries<20;tries++){
    const x=200+Math.random()*(W-400);let y=0;while(y<H&&!solid(x,y))y++;
    if(y<WATER-60){const r=Math.random(),type=r<.35?'health':r<.67?'ammo':'util';crates.push({x,y:-30,vy:0,chute:true,type,frozen:0});logEvent('crate',TN[turnTeam]+' supply crate spawned: '+type+' at ('+Math.round(x)+','+Math.round(y)+')');tip('📦 Supply crate incoming!',2.2);return}
  }
}
function pickCrate(c){
  const w=cur;if(!w||!w.alive)return false;
  const A=ammo[w.team]||{},ks=Object.keys(A).filter(k=>A[k]>0);
  const utilPool=ks.filter(k=>UTILITY_IDS.includes(k)),weaponPool=ks.filter(k=>!UTILITY_IDS.includes(k));
  let kind=c.type;const hp0=w.hp,po0=w.poison||0;let msg='';
  if(kind==='ammo'&&!weaponPool.length)kind='health';
  if(kind==='util'&&!utilPool.length)kind='health';
  if(kind==='health'){
    const g=(matchMod&&matchMod.id==='medic')?70:35;
    w.hp+=g;if(matchStats[w.team])matchStats[w.team].healed+=g;texts.push({x:w.x,y:w.y-44,t:1.6,txt:'+'+g+' HP',c:'#7dff7d'});if(w.poison){w.poison=0;texts.push({x:w.x,y:w.y-56,t:1.8,txt:'CURED',c:'#b9f06a'})}
    msg='health crate +'+g+' HP'+(po0?' (cured poison)':'')+' · HP '+Math.round(hp0)+'→'+Math.round(w.hp);
  }
  if(kind==='ammo'){const k=weaponPool[Math.random()*weaponPool.length|0];A[k]++;texts.push({x:w.x,y:w.y-44,t:1.8,txt:'+1 '+k,c:'#ffe14a'});updateWeps();msg='ammo crate +1 '+k+' ('+A[k]+' now)'}
  if(kind==='util'){const k=utilPool[Math.random()*utilPool.length|0];A[k]++;texts.push({x:w.x,y:w.y-44,t:1.8,txt:'+1 '+k,c:'#8ff0ff'});updateWeps();msg='utility crate +1 '+k+' ('+A[k]+' now)'}
  if(matchStats[w.team])matchStats[w.team].crates++;
  logEvent('crate',TN[w.team]+' '+w.name+' picks '+(msg||kind+' crate')+' at ('+Math.round(c.x)+','+Math.round(c.y)+')');
  SFX.pick();return true;
}
function buildBarrels(){
  barrels=[];barFx=[];
  if(!barrelsOn)return;
  const need=5+Math.round(W/700);let tries=0;
  while(barrels.length<need&&tries++<400){
    const x=140+Math.random()*(W-280);let y=0;while(y<H&&!solid(x,y))y++;
    if(y>=WATER-60)continue;
    if(worms.some(w=>Math.abs(w.x-x)<48))continue;
    if(barrels.some(b=>Math.abs(b.x-x)<64))continue;
    barrels.push({x,y:y-11,dead:false,vy:0,oil:barrelOil||(Math.random()<.4&&!barrelDrum)});
  }
}
function drawBarrel(b){
  ctx.save();ctx.translate(b.x,b.y);
  if(!low){
    ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(0,11.5,10,2.6,0,0,6.283);ctx.fill();
    const base=b.oil?['#59636a','#2f3336','#0f1113']:['#c85a34','#a03c26','#3a130b'];
    const body=ctx.createLinearGradient(-9,0,9,0);
    body.addColorStop(0,base[2]);body.addColorStop(.24,base[1]);body.addColorStop(.5,base[0]);body.addColorStop(.76,base[1]);body.addColorStop(1,base[2]);
    ctx.fillStyle=body;ctx.strokeStyle=b.oil?'#0f1113':'#3a130b';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.roundRect(-9,-11,18,22,3);ctx.fill();ctx.stroke();
    ctx.fillStyle=b.oil?'#ff6d00':'#ffb300';ctx.fillRect(-9,-4,18,3.5);
    ctx.fillStyle=b.oil?'#546e7a':'#ffd54a';ctx.fillRect(-9,-9.5,18,1.6);ctx.fillRect(-9,4.6,18,1.6);
    const gloss=ctx.createLinearGradient(-9,0,-2,0);
    gloss.addColorStop(0,'rgba(255,255,255,0)');gloss.addColorStop(.5,'rgba(255,255,255,.24)');gloss.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=gloss;ctx.fillRect(-8.5,-10,6,20);
    const top=ctx.createLinearGradient(0,-13.4,0,-8.6);
    top.addColorStop(0,b.oil?'#68737a':'#e0744c');top.addColorStop(1,b.oil?'#22262a':'#5a1f12');
    ctx.fillStyle=top;ctx.beginPath();ctx.ellipse(0,-11,9,2.4,0,0,6.283);ctx.fill();
    ctx.strokeStyle='rgba(0,0,0,.42)';ctx.lineWidth=.8;ctx.stroke();
    ctx.fillStyle=b.oil?'#ffd54a':'#2b130c';ctx.font='bold 8px sans-serif';ctx.textAlign='center';ctx.fillText(b.oil?'OIL':'TNT',0,3);
    ctx.restore();return;
  }
  if(b.oil){
    ctx.fillStyle='#2f3336';ctx.strokeStyle='#0f1113';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.roundRect(-9,-11,18,22,3);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ff6d00';ctx.fillRect(-9,-4,18,3.5);
    ctx.fillStyle='#546e7a';ctx.fillRect(-9,-9.5,18,1.5);ctx.fillRect(-9,4.5,18,1.5);
    ctx.fillStyle='#0f1113';ctx.beginPath();ctx.ellipse(0,-11,9,2.4,0,0,6.283);ctx.fill();
    ctx.fillStyle='#ffd54a';ctx.font='bold 8px sans-serif';ctx.textAlign='center';ctx.fillText('OIL',0,3);
  }else{
    ctx.fillStyle='#a03c26';ctx.strokeStyle='#3a130b';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.roundRect(-9,-11,18,22,3);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ffb300';ctx.fillRect(-9,-4,18,3.5);
    ctx.fillStyle='#ffd54a';ctx.fillRect(-9,-9.5,18,1.5);ctx.fillRect(-9,4.5,18,1.5);
    ctx.fillStyle='#2b130c';ctx.beginPath();ctx.ellipse(0,-11,9,2.4,0,0,6.283);ctx.fill();
    ctx.fillStyle='#2b130c';ctx.font='bold 8px sans-serif';ctx.textAlign='center';ctx.fillText('TNT',0,3);
  }
  ctx.restore();
}
function updateWorld(dt){
  for(let i=barrels.length-1;i>=0;i--){
    const b=barrels[i];
    if(b.dead||b.y>WATER-4){barrels.splice(i,1);continue}
    if(solid(b.x,b.y+12))b.vy=0;
    else{
      b.vy=Math.min((b.vy||0)+GV*dt,MAX_FALL_VY);b.y+=b.vy*dt;
      if(solid(b.x,b.y+12)){
        let g=0;while(g<64&&solid(b.x,b.y+12)){b.y-=.5;g++}
        if(b.vy>110){b.vy*=-.32;SFX.thud()}else b.vy=0;
      }
    }
    if(!b.vy)for(const w of worms)if(w.alive&&Math.abs(w.x-b.x)<9&&Math.abs(w.y-b.y)<12){
      const out=w.x<b.x?-16:16;
      if(!hitW(w,w.x+out,w.y))w.x+=out;else if(!hitW(w,w.x-out,w.y))w.x-=out;
    }
  }
  for(let i=crates.length-1;i>=0;i--){
    const c=crates[i];
    if(c.frozen>0)c.frozen=Math.max(0,c.frozen-dt);
    if(c.y<0||(!solid(c.x,c.y+10)&&!barrelAt(c.x,c.y+10))){
      if(c.chute)c.y+=90*dt;else{c.vy=Math.min(c.vy+GV*dt,MAX_FALL_VY);c.y+=c.vy*dt}
      if(c.y>=0&&(solid(c.x,c.y+10)||barrelAt(c.x,c.y+10))){c.chute=false;c.vy=0}
    }else{c.chute=false;c.vy=0}
    if(c.y>WATER){splash(c.x,WATER);crates.splice(i,1);continue}
    if(!(c.frozen>0)&&cur&&cur.alive&&(state==='aim'||(state==='settle'&&retreat>0))&&Math.hypot(cur.x-c.x,cur.y-c.y)<20){if(pickCrate(c))crates.splice(i,1)}
  }
  for(let i=graves.length-1;i>=0;i--){
    const g=graves[i];
    if(!solid(g.x,g.y+9)){g.vy=Math.min(g.vy+GV*dt,MAX_FALL_VY);g.y+=g.vy*dt}else g.vy=0;
    if(g.y>WATER+10)graves.splice(i,1);
  }
  for(let i=rings.length-1;i>=0;i--){rings[i].t+=dt*2.8;if(rings[i].t>=1)rings.splice(i,1)}
  for(let i=bolts.length-1;i>=0;i--){bolts[i].t-=dt;if(bolts[i].t<=0)bolts.splice(i,1)}
  for(const c of clouds){c.x+=(c.v+wind*2.5)*dt;if(c.x>W+120)c.x=-120;else if(c.x<-120)c.x=W+120}
  for(const l of leaves){
    l.p+=dt*2;l.x+=(wind*9+Math.sin(l.p)*10)*dt;l.y+=(14+Math.cos(l.p*.8)*8)*dt;
    if(l.x<-20)l.x=W+20;if(l.x>W+20)l.x=-20;if(l.y>WATER-10){l.y=-10;l.x=Math.random()*W}
  }
}

/* ---------- worm physics ---------- */
function walk(w,dir,dt){
  const sp=weather===1?46:weather===2?50:58;const nx=w.x+dir*sp*dt;
  for(let up=0;up<=8;up++){
    if(!hitW(w,nx,w.y-up)){w.x=nx;w.y-=up;w.wob+=dt*14;for(let k=0;k<8&&!hitW(w,w.x,w.y+1);k++)w.y+=1;const t=performance.now();if(t-walkSndT>170){SFX.step();walkSndT=t}return true}
  }
  return false;
}
function stepWorm(w,dt){
  if(!w.alive)return;
  if(w.frozen>0){w.vx=0;w.vy=0;return}
  if(w.kam>0){
    w.kam-=dt;w.vx=w.kdx*380;w.vy=w.kdy*380;w.wob+=dt*22;
    const kx=w.x,ky=w.y;w.x+=w.vx*dt;w.y+=w.vy*dt;w.air=true;tunnelSeg(kx,ky,w.x,w.y,9);
    for(const e of worms)if(e!==w&&e.alive&&wormHit(e,w.x,w.y,3)){w.kam=0;break}
    if(w.kam<=0||w.x<-30||w.x>W+30||w.y<-40||w.y>WATER-4){w.kam=0;explode(w.x,w.y,40,30,w.team);if(w.alive){w.hp=0;killWorm(w,false)}}
    return;
  }
  if(w.flip>0)w.flip=Math.max(0,w.flip-dt*(w.lowFlip?2.6:1.4));
  if(w.squash)w.squash=Math.max(0,w.squash-dt*3.8);
  if(w.slide>0&&!w.air){
    w.slide=Math.max(0,w.slide-dt*170);
    const sdir=w.slideDir||w.dir;const nx=w.x+sdir*w.slide*dt;
    let moved=false;
    for(let up=0;up<=6;up++)if(!hitW(w,nx,w.y-up)){w.x=nx;w.y-=up;for(let k=0;k<8&&!hitW(w,w.x,w.y+1);k++)w.y+=1;moved=true;break}
    if(!moved||w.slide<4)w.slide=0;
  }
  const saucer=w===cur&&w.sau>0;
  const jetting=w===cur&&!paused&&(state==='aim'||(state==='settle'&&retreat>0))&&(saucer||w.fuel>0)&&((inp.jet&&!aiOn[turnTeam])||w.aiJet>0);
  w.jet=jetting;
  if(jetting){
    if(w.aiJet>0)w.aiJet=Math.max(0,w.aiJet-dt);
    if(!w.air){w.air=true;w.vy=0}
    const th=saucer?SAU_T:JET_T,rt=saucer?-430:-330,lat=saucer?460:320,vcap=saucer?260:200;
    w.vy=Math.max(rt,w.vy-th*dt);
    if(aiOn[turnTeam]){if(w.aiJetDir)w.vx+=w.aiJetDir*lat*dt}
    else{if(inp.left)w.vx-=lat*dt;if(inp.right)w.vx+=lat*dt}
    w.vx=Math.max(-vcap,Math.min(vcap,w.vx));
    if(saucer){w.sau=Math.max(0,w.sau-SAU_DRAIN*dt);if(w.sau<=0){w.para=true;w.chute=false;w.vy=0}}else w.fuel=Math.max(0,w.fuel-JET_DRAIN*dt);
    jetSndT-=dt;if(jetSndT<=0){SFX.jet();jetSndT=.12}
    if(saucer){if(!low||Math.random()<.5)parts.push({x:w.x+(Math.random()-.5)*10,y:w.y+9+Math.random()*4,vx:(Math.random()-.5)*30,vy:150+Math.random()*90,life:.22+Math.random()*.18,max:.45,c:Math.random()<.5?'#7ff0ff':'#c9f9ff',s:1.5+Math.random()*1.5,g:40,d:1})}
    else if(!low||Math.random()<.4)parts.push({x:w.x-w.dir*6+(Math.random()-.5)*4,y:w.y+8+Math.random()*4,vx:-w.dir*40+(Math.random()-.5)*60,vy:120+Math.random()*80,life:.25+Math.random()*.2,max:.5,c:Math.random()<.5?'#ffd54a':'#ff8a3c',s:1.5+Math.random()*1.5,g:60,d:1})
  }
  if(!w.air&&!hitW(w,w.x,w.y+1))w.air=true;
  if(!w.air){w.vx=0;w.vy=0;return}
  w.vy+=GV*dt;
  if(w.para){if(!w.chute){w.chute=true;SFX.chute()}const human=w===cur&&!aiOn[turnTeam];if(human){if(inp.left)w.vx-=120*dt;if(inp.right)w.vx+=120*dt}w.vx+=wind*2.5*dt;w.vx=Math.max(-150,Math.min(150,w.vx));const cap=human&&inp.down?135:human&&inp.up?42:72;if(w.vy>cap)w.vy=Math.max(cap,w.vy-1200*dt)}else if(w.chute)w.chute=false;
  let sx=w.vx*dt;const sy=w.vy*dt;
  const n=Math.max(1,Math.ceil(Math.max(Math.abs(sx),Math.abs(sy))));
  for(let i=0;i<n;i++){
    if(sx!==0){
      const nx=w.x+sx/n;
      if(!hitW(w,nx,w.y))w.x=nx;else if(!hitW(w,nx,w.y-2)){w.x=nx;w.y-=2}else{w.vx*=-.35;sx=0}
    }
    const ny=w.y+sy/n;
    if(!hitW(w,w.x,ny))w.y=ny;
    else{
      if(w.vy>0){
        const impact=w.vy,dmg=Math.round((impact-480)/9);if(dmg>0)damageWorm(w,dmg);
        w.squash=Math.min(.65,Math.max(.14,impact/1200));
        w.slide=Math.min(150,Math.abs(w.vx)*.45);w.slideDir=Math.sign(w.vx)||w.dir;
        if(!low&&impact>180)for(let k=0;k<5;k++)parts.push({x:w.x+(Math.random()-.5)*12,y:w.y+7,vx:(Math.random()-.5)*70,vy:-Math.random()*35,life:.3+Math.random()*.2,max:.5,c:'#d9c9a3',s:1.5+Math.random()*1.5,g:80,d:1});
        w.air=false;w.vx=0;w.para=false;w.chute=false;
      }
      w.vy=0;break;
    }
  }
}
function freezeCratesNear(x,y,r){
  for(const c of crates)if(Math.hypot(c.x-x,c.y-y)<r)c.frozen=Math.max(c.frozen||0,4);
}
function freezeWorm(w,t){
  if(!w.alive||w.invuln||!(t>0))return;
  if(w.shield){w.shield=false;texts.push({x:w.x,y:w.y-40,t:1.4,txt:'🛡️ Shield broken!',c:'#7ff0ff'});logEvent('status',TN[w.team]+' '+w.name+' frost blocked by shield (shield broken)');return}
  const was=Math.max(w.frozen,0);
  w.frozen=t;
  if(was===0){texts.push({x:w.x,y:w.y-34,t:2,txt:'❄️ FROZEN',c:'#98f'});SFX.chute();logEvent('status',TN[w.team]+' '+w.name+' frozen for '+t.toFixed(1)+'s')}
  else logEvent('status',TN[w.team]+' '+w.name+' freeze refreshed '+was.toFixed(1)+'s → '+t.toFixed(1)+'s');
}
function damageWorm(w,d,by,silent){
  if(!w.alive||!(d>0)||!Number.isFinite(d))return;
  const target=TN[w.team]+' '+w.name;
  if(w.invuln){logEvent('status',target+' invulnerable — ignored '+Math.ceil(d)+' damage');return}
  if(w.shield){w.shield=false;texts.push({x:w.x,y:w.y-40,t:1.4,txt:'🛡️ Shield broken!',c:'#7ff0ff'});logEvent('status',target+' shield absorbed '+Math.ceil(d)+' damage (shield broken)');return}
  const raw=d;if(dmgBoost)d=Math.ceil(d*1.5);d=Math.ceil(d*mmDmgMult());
  const hp0=w.hp;
  if(by!=null&&by!==w.team){kdmg[by]+=Math.min(d,w.hp);if(matchStats[by])matchStats[by].dmg+=Math.min(d,w.hp)}
  if(voiceOn&&!silent&&d>=30&&Math.random()<.4)texts.push({x:w.x,y:w.y-52,t:1.6,txt:TAUNTS[Math.random()*TAUNTS.length|0],c:'#ffd54a'});
  w.hp-=d;w.flash=.3;
  const src=by!=null?TN[by]+(by===w.team?' (friendly fire)':''):'Environment';
  logEvent('damage',src+' → '+target+': -'+d+' HP ('+Math.round(hp0)+'→'+Math.max(0,Math.round(w.hp))+')'+(d!==raw?' [raw '+raw+']':'')+(silent?' [environmental]':''));
  if(!silent){texts.push({x:w.x,y:w.y-34,t:1.3,txt:'-'+d,c:TC[w.team]});SFX.hit()}
  if(w.hp<=0){w.hp=0;killWorm(w,false,by)}
}
function killWorm(w,drown,by){
  if(!w.alive)return;
  w.alive=false;w.hp=0;
  if(drown){splash(w.x,WATER);SFX.splash()}else{boomFx(w.x,w.y,22);SFX.small();if(graves.length>=80)graves.shift();graves.push({x:w.x,y:w.y,vy:0,team:w.team})}
  texts.push({x:w.x,y:w.y-40,t:1.8,txt:w.name+(drown?' swims with the fishes':' is toast'),c:'#fff'});
  if(by!=null&&by!==w.team){kills[by]++;if(matchStats[by])matchStats[by].kills++;const nw=performance.now();comboN=nw-comboT<1500?comboN+1:1;comboT=nw;
    if(comboN>=2){banner(comboN===2?'DOUBLE KILL!':comboN===3?'TRIPLE KILL!':comboN===4?'QUAD KILL!':'CHAIN x'+comboN,'#ffd166');slowT=Math.max(slowT,.55);buzz(30)}
    killFeed.unshift({t:TN[by]+' '+w.name,c:TC[by],life:3.5});if(killFeed.length>6)killFeed.pop()}
  else{killFeed.unshift({t:drown?w.name+' drowned':(by===w.team?w.name+' went out with a bang':w.name+' died'),c:drown?'#7fd4ff':TC[w.team],life:3.5});if(killFeed.length>6)killFeed.pop()}
  const cause=drown?'drowned':(by!=null?(by===w.team?'self-destructed':'killed by '+TN[by]):'died');
  logEvent('death',TN[w.team]+' '+w.name+' '+cause+' at ('+Math.round(w.x)+','+Math.round(w.y)+')'+(by!=null&&by!==w.team?' — credited to '+TN[by]+' (kills '+kills[by]+(comboN>=2?', combo x'+comboN:'')+')':''));
  let live=0;for(let t=0;t<teamCount;t++)if(worms.some(q=>q.team===t&&q.alive))live++;
  if(live<=1&&state!=='over'){slowT=Math.max(slowT,1.3);cam.z=Math.min(ZMAX,cam.z*1.06);camClamp()}
}
function jump(){
  if(paused)return;const w=cur;if(!w||!w.alive||(w.frozen||0)>0)return;
  if(!(state==='aim'||(state==='settle'&&retreat>0)))return;
  if(aiOn[turnTeam])return;
  camManual=false;
  const now=frameNow;
  if(w.flip>0&&!w.lowFlip&&now-jumpT<350){w.lowFlip=1;w.vy=Math.max(w.vy,-200);w.vx=-w.dir*150;w.flip=Math.min(w.flip,.7);SFX.backflip();logEvent('move',TN[w.team]+' '+w.name+' low backflip');jumpT=0;return}
  if(w.air&&now-jumpT<350&&!w.flip){w.vx=-w.dir*120;w.vy=-330;w.flip=1;w.lowFlip=0;SFX.backflip();logEvent('move',TN[w.team]+' '+w.name+' backflip');jumpT=now;return}
  if(w.air)return;
  w.air=true;w.vy=-290;w.vx=w.dir*95;SFX.jump();logEvent('move',TN[w.team]+' '+w.name+' jumps at ('+Math.round(w.x)+','+Math.round(w.y)+')');jumpT=now;
}


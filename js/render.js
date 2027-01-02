/* Grub Blasters v3.0.0 — simulation update + all drawing, extracted verbatim. */
/* ---------- update ---------- */
function update(dt){
  for(const k of killFeed)k.life-=dt;
  for(let i=killFeed.length-1;i>=0;i--)if(killFeed[i].life<=0)killFeed.splice(i,1);
  for(let i=parts.length-1;i>=0;i--){
    const p=parts[i];p.life-=dt;if(p.life<=0){parts.splice(i,1);continue}
    p.vy+=p.g*dt;const dr=Math.max(0,1-p.d*dt);p.vx*=dr;p.vy*=dr;p.x+=p.vx*dt;p.y+=p.vy*dt;
  }
  if(parts.length>450)parts.splice(0,parts.length-450);
  for(let i=texts.length-1;i>=0;i--){const t=texts[i];t.t-=dt;t.y-=28*dt;if(t.t<=0)texts.splice(i,1)}
  if(texts.length>60)texts.splice(0,texts.length-60);
  for(let i=tracers.length-1;i>=0;i--){tracers[i].t-=dt;if(tracers[i].t<=0)tracers.splice(i,1)}
  shake=Math.max(0,shake-dt*20);tipT=Math.max(0,tipT-dt);flashFx=Math.max(0,flashFx-dt*3.2);
  for(let i=muzzles.length-1;i>=0;i--){muzzles[i].t-=dt;if(muzzles[i].t<=0)muzzles.splice(i,1)}
  if(!low&&(weather===1||weather===3))for(const r of rain){r.y+=r.v*dt;r.x+=wind*26*dt;if(r.y>WATER){r.y=-20;r.x=Math.random()*W}}
  if(!low&&weather===2)for(const s of snow){s.p+=dt*1.5;s.y+=s.v*dt;s.x+=(wind*14+Math.sin(s.p)*12)*dt;if(s.y>WATER){s.y=-10;s.x=Math.random()*W}if(s.x<-20)s.x=W+20;if(s.x>W+20)s.x=-20}
  if(!low)for(const f of fireflies){f.p+=dt*1.2;f.x+=Math.cos(f.p)*f.s*dt;f.y+=Math.sin(f.p*1.7)*f.s*.6*dt}
  if(state==='menu')return;
  if(rec){if(state==='settle')tickRec(dt);else finishRec()}
  if(state==='replay'){tickReplay(dt);return}
  if(camManual&&(inp.left||inp.right||inp.up||inp.down||inp.jet))camManual=false;
  WATER+=(waterTarget-WATER)*Math.min(1,dt*1.5);
  for(const w of worms){
    w.dh+=(w.hp-w.dh)*Math.min(1,dt*6);w.flash=Math.max(0,w.flash-dt);
    if(w.frozen>0){w.frozen=Math.max(0,w.frozen-dt);if(w.frozen<=0){texts.push({x:w.x,y:w.y-34,t:1.4,txt:'🔥 Thawed!',c:'#f84'})}}
    if(!w.alive)continue;
    stepWorm(w,dt);
    if(w.alive&&((w.sau<=0&&w.y>WATER-6)||w.x<-30||w.x>W+30))killWorm(w,true);
  }
  updateWorld(dt);
  if(fires.length){
    fireT-=dt;
    if(fireT<=0){fireT=.45;for(const w of worms){if(!w.alive)continue;for(const f of fires)if(Math.hypot(w.x-f.x,w.y+4-f.y)<f.r+5){logEvent('hazard',TN[w.team]+' '+w.name+' is burned by fire at ('+Math.round(f.x)+','+Math.round(f.y)+')');damageWorm(w,5,f.by,true);break}}}
    for(let i=fires.length-1;i>=0;i--){const f=fires[i];f.t+=dt;f.life-=dt;
      if(f.life<=0||f.y>WATER-4){fires.splice(i,1);continue}
      if(f.life<1.2)f.r=Math.max(4,f.r-dt*8);
      if(Math.random()<.3)parts.push({x:f.x+(Math.random()-.5)*f.r*.8,y:f.y-3,vx:(Math.random()-.5)*12+wind*6,vy:-42-Math.random()*30,life:.7+Math.random()*.5,max:1.2,c:'rgba(70,70,70,.55)',s:4+Math.random()*5,g:-30,d:1});
      if(Math.random()<.07)SFX.fire();
    }
  }
  if(gas.length){
    for(let i=gas.length-1;i>=0;i--){const g=gas[i];g.t+=dt;g.life-=dt;g.x+=wind*22*dt;g.y-=7*dt;
      if(g.life<=0){gas.splice(i,1);continue}
      if(Math.random()<.3)parts.push({x:g.x+(Math.random()-.5)*22,y:g.y+26-Math.random()*54,vx:(Math.random()-.5)*10+wind*8,vy:-14,life:1+Math.random(),max:1.6,c:'rgba(150,210,60,.4)',s:5+Math.random()*6,g:-10,d:.8});
      for(const w of worms){if(!w.alive||w.gasCd>0||w.invuln)continue;if(Math.abs(w.x-g.x)<26&&w.y>g.y-70&&w.y<g.y+22){if(w.shield){w.shield=false;texts.push({x:w.x,y:w.y-40,t:1.4,txt:'🛡️ Poison blocked!',c:'#7ff0ff'});logEvent('status',TN[w.team]+' '+w.name+' gas poison blocked by shield')}else{w.poison=Math.min(2,(w.poison||0)+1);texts.push({x:w.x,y:w.y-34,t:1.4,txt:'☠ POISONED',c:'#b9f06a'});logEvent('hazard',TN[w.team]+' '+w.name+' enters poison gas at ('+Math.round(g.x)+','+Math.round(g.y)+') → poison '+w.poison+'/2')}w.gasCd=1.5;SFX.gas()}}
    }
  }
  for(const w of worms)if(w.gasCd>0)w.gasCd=Math.max(0,w.gasCd-dt);
  if(state==='aim'){
    if(cur&&!cur.alive){state='settle';retreat=0;charging=false;power=0}
    else if(readyT>0){readyT=Math.max(0,readyT-dt);if(readyT<=0){tip('GO!',1);logEvent('turn','Ready phase over — '+TN[turnTeam]+' '+cur.name+' can act')}}
    else{
      turnTime-=dt;
      if(turnTime<=0){logEvent('turn','Turn timer expired for '+TN[turnTeam]+' '+cur.name);charging=false;power=0;target=null;state='settle';retreat=0;quiet=0;settleT=0}
      else if(turnTime<=5&&Math.ceil(turnTime)!==lastTick){lastTick=Math.ceil(turnTime);SFX.tick()}
    }
  }
  if(readyT<=0){if(humanTurn()&&(state==='aim'||(state==='settle'&&retreat>0)))control(dt);
  else if(state==='aim')aiTurn(dt);}
  for(let i=pend.length-1;i>=0;i--){const q=pend[i];q.t-=dt;if(q.t<=0){if(q.meteor){if(q.swarm){for(let k=0;k<q.swarm;k++){proj.push({type:'bomb',x:q.x+(Math.random()-.5)*80,y:-40,vx:(Math.random()-.5)*40,vy:480+Math.random()*80,age:0,shooter:q.team!=null?{team:q.team}:null,r:38,dmg:38,meteor:true});}}else{proj.push({type:'bomb',x:q.x,y:-40,vx:0,vy:520,age:0,shooter:q.team!=null?{team:q.team}:null,r:46,dmg:46,meteor:true});}}else if(q.aqua){const qx=Math.max(24,Math.min(W-24,q.x)),dirx=qx<W/2?1:-1;for(let k=0;k<5;k++)proj.push({type:'bomb',x:Math.max(12,Math.min(W-12,qx-dirx*90+k*dirx*36)),y:-30,vx:dirx*(130+k*12),vy:430,age:0,shooter:q.team!=null?{team:q.team}:null,r:34,dmg:34});explode(qx,WATER-70,120,55,q.team);shake=Math.max(shake,16);SFX.boom(90);SFX.splash();}else if(q.bh){explode(q.x,q.y,160,100,q.team);for(const e of worms){if(e.alive){const d=Math.hypot(e.x-q.x,e.y-q.y);if(d>0.1&&d<160){const f=1-d/160;e.vx+=(e.x-q.x)/d*f*400;e.vy+=(e.y-q.y)/d*f*400;e.air=true;}}}for(let k=0;k<30;k++){parts.push({x:q.x,y:q.y,vx:(Math.random()-.5)*200,vy:(Math.random()-.5)*200,life:1.2+Math.random()*.8,max:2,c:'#4a0080',s:4+Math.random()*4,g:0,d:2});}shake=Math.max(shake,25);SFX.boom(120);}else if(q.portal){tip('🕳️ Portal opened!',1.5);SFX.tele();}else if(q.seismic){const tx=q.x;for(let y=WATER-1;y>10;y-=4){if(solid(tx,y)){tunnelSeg(tx,y-40,tx,y,18);for(let k=0;k<5;k++){explode(tx,y,60,70,q.team);}shake=Math.max(shake,30);SFX.boom(100);break}}SFX.thunder();}else if(q.lit){strikeLit(q.x,q.team);}else if(q.carpet){proj.push({type:'carpet',x:q.x,y:-30,vx:(Math.random()-.5)*60,vy:300,age:0,r:28,dmg:30,shooter:{team:q.team}});}else if(q.nuke){proj.push({type:'bomb',nuke:true,x:q.x,y:-40,vx:0,vy:460,age:0,shooter:{team:q.team},r:190,dmg:140});}else if(q.piano){proj.push({type:'piano',x:q.x,y:-30,vx:0,vy:420,age:0,r:64,dmg:80,bounces:0,shooter:{team:q.team}});}else if(q.halo){proj.push({type:'bomb',halo:true,x:q.x,y:-30,vx:0,vy:420,age:0,shooter:{team:q.team},r:82,dmg:90});}else{proj.push({type:'bomb',x:q.x,y:-30,vx:0,vy:420,age:0,shooter:{team:q.team},r:32,dmg:30});}pend.splice(i,1);}}
  for(let i=munchHelos.length-1;i>=0;i--){
    const h=munchHelos[i];h.x+=h.vx*dt;
    if(!h.dropped&&((h.dir>0&&h.x>=h.targetX)||(h.dir<0&&h.x<=h.targetX))){
      h.dropped=true;
      proj.push({type:'grenade',x:h.x,y:h.y+26,vx:h.vx*.3,vy:60,age:0,fuse:2.3,r:52,dmg:60,bn:.45,fr:.72,hr:6.5,shooter:cur});
      SFX.launch();
    }
    if(h.x<-260||h.x>W+260)munchHelos.splice(i,1);
  }
  updateProj(dt);
  while(chainFx.length){const q=chainFx.pop();const idx=proj.indexOf(q);if(idx<0)continue;proj.splice(idx,1);explode(q.x,q.y,q.r,q.dmg,q.shooter?q.shooter.team:null)}
  while(barFx.length){const b=barFx.pop();logEvent('blast','Barrel detonates at ('+Math.round(b.x)+','+Math.round(b.y)+') · '+(b.oil?'oil drum':'TNT')+' · radius 54 · damage 60');explode(b.x,b.y,54,60,b.by,1.15);if(b.oil){ignite(b.x,b.y,54,b.by);tip('🛢️ Oil drum ignites!',1.5);logEvent('hazard','Oil fire spreads from barrel at ('+Math.round(b.x)+','+Math.round(b.y)+')')}}
  if(barrels.some(b=>b.dead))barrels=barrels.filter(b=>!b.dead);
  if(shots>0){shotT-=dt;if(shotT<=0){shootGun();shots--;shotT=shotCfg.delay}}
  if(state==='settle'){
    retreat=Math.max(0,retreat-dt);settleT+=dt;
    const q=proj.every(p=>p.type==='mine')&&pend.length===0&&shots===0&&munchHelos.length===0&&worms.every(w=>!w.alive||!w.air||w.sau>0)&&retreat<=0;
    quiet=q?quiet+dt:0;
    if(quiet>1||settleT>25)endTurn();
  }
  camFollow(dt);
}

/* ---------- drawing ---------- */
function drawWormHi(w,d){
  const t=frameNow/1000,ph=w.team*.9;
  if(!w.air&&w.sau<=0){ctx.fillStyle='rgba(6,12,28,.22)';ctx.beginPath();ctx.ellipse(d*1.2,9.4,7.4,2.3,0,0,6.283);ctx.fill()}
  ctx.save();ctx.translate(-d*6.4,-5.4);ctx.strokeStyle=TC[w.team];ctx.lineWidth=1.8;ctx.lineCap='round';
  for(const k of[-1,1]){
    ctx.beginPath();ctx.moveTo(0,0);
    ctx.quadraticCurveTo(-d*(3+k*.6),-2+Math.sin(t*7+ph+k)*1.4,-d*(5+k*1.8),1.2+Math.sin(t*6+ph+k*1.7)*2);
    ctx.stroke();
  }
  ctx.restore();ctx.lineCap='butt';
  ctx.beginPath();ctx.ellipse(0,1,8.2,9.7,0,0,6.283);
  ctx.fillStyle=w.flash>0?wormBodyFlash():wormBodyNorm();ctx.fill();
  ctx.strokeStyle='#7c2f43';ctx.lineWidth=1.7;ctx.stroke();
  ctx.save();ctx.beginPath();ctx.ellipse(0,1,8.2,9.7,0,0,6.283);ctx.clip();
  ctx.fillStyle='rgba(140,50,72,.16)';ctx.beginPath();ctx.ellipse(0,8,8,4.6,0,0,6.283);ctx.fill();
  ctx.strokeStyle='rgba(150,60,82,.26)';ctx.lineWidth=1;
  for(let k=0;k<3;k++){const y=4.6+k*2.1;ctx.beginPath();ctx.moveTo(-4.6,y);ctx.quadraticCurveTo(0,y+1.2,4.6,y);ctx.stroke()}
  ctx.fillStyle=TC[w.team];ctx.fillRect(-9,-8.4,18,2.5);
  ctx.fillStyle=wormBand();ctx.fillRect(-9,-8.4,18,2.5);
  ctx.strokeStyle='rgba(0,0,0,.16)';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-9,-5.9);ctx.lineTo(9,-5.9);ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=1.3;
  ctx.beginPath();ctx.ellipse(0,1,6.7,8.3,0,Math.PI*1.08,Math.PI*1.62);ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.34)';ctx.beginPath();ctx.ellipse(-3.4,3.6,1.6,2.6,-.5,0,6.283);ctx.fill();
  ctx.restore();
  const blink=((t+w.x*.013+w.team*.7)%4.1)<.1;
  if(blink){
    ctx.strokeStyle='#5a1e30';ctx.lineWidth=1.25;ctx.lineCap='round';
    for(const ex of[d*1.4,d*6]){ctx.beginPath();ctx.moveTo(ex-2.4,-1.8);ctx.lineTo(ex+2.4,-1.8);ctx.stroke()}
    ctx.lineCap='butt';
  }else{
    const gaze=Math.sin(t*.7+w.x*.02)*.22;
    for(const ex of[d*1.4,d*6]){
      ctx.beginPath();ctx.arc(ex,-2,3.05,0,6.283);ctx.fillStyle='#fff';ctx.fill();
      ctx.strokeStyle='rgba(90,32,50,.6)';ctx.lineWidth=.9;ctx.stroke();
      ctx.beginPath();ctx.arc(ex+d*.55,-1.7,2,0,6.283);ctx.fillStyle=TC[w.team];ctx.fill();
      ctx.strokeStyle='rgba(50,16,30,.55)';ctx.lineWidth=.6;ctx.stroke();
      ctx.beginPath();ctx.arc(ex+d*.85+gaze,-1.5,1.15,0,6.283);ctx.fillStyle='#160f22';ctx.fill();
      ctx.beginPath();ctx.arc(ex+d*1.25,-2.6,.72,0,6.283);ctx.fillStyle='#fff';ctx.fill();
      ctx.beginPath();ctx.arc(ex-d*.55,-.9,.38,0,6.283);ctx.fillStyle='rgba(255,255,255,.7)';ctx.fill();
    }
  }
  ctx.strokeStyle='#70243a';ctx.lineWidth=1.5;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(d*.2,-5.85);ctx.lineTo(d*3.1,-5.15);ctx.stroke();
  ctx.beginPath();ctx.moveTo(d*7.7,-5.8);ctx.lineTo(d*4.9,-5.1);ctx.stroke();
  ctx.lineCap='butt';
  if(w.flash>0){
    ctx.fillStyle='#5a1020';ctx.beginPath();ctx.ellipse(d*4.1,5.2,2.4,1.9,0,0,6.283);ctx.fill();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(d*2.3,4.6);ctx.lineTo(d*2.9,4.2);ctx.lineTo(d*3,5.3);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.moveTo(d*5.9,4.6);ctx.lineTo(d*5.3,4.2);ctx.lineTo(d*5.2,5.3);ctx.closePath();ctx.fill();
  }else{
    ctx.strokeStyle='#7c2f43';ctx.lineWidth=1.4;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(d*1.9,4.7);ctx.quadraticCurveTo(d*4.1,7.1,d*6.6,4.4);ctx.stroke();
    ctx.lineCap='butt';
  }
  ctx.fillStyle='rgba(255,120,145,.32)';ctx.beginPath();ctx.ellipse(d*7.2,2.6,1.5,1,0,0,6.283);ctx.fill();
}
const measureLABCache=new Map();
function measureLABW(txt){let v=measureLABCache.get(txt);if(v!==undefined)return v;if(measureLABCache.size>64){const k=measureLABCache.keys().next().value;measureLABCache.delete(k)}v=ctx.measureText(txt).width;measureLABCache.set(txt,v);return v}
const wormGrad={};
function wormBodyNorm(){if(!wormGrad.norm){const g=ctx.createRadialGradient(-3.2,-4.6,1.2,0,1,11.5);g.addColorStop(0,'#ffe2ea');g.addColorStop(.42,'#ffb3c1');g.addColorStop(.82,'#ee8ba3');g.addColorStop(1,'#b8536c');wormGrad.norm=g}return wormGrad.norm}
function wormBodyFlash(){if(!wormGrad.flash){const g=ctx.createRadialGradient(-3.2,-4.6,1.2,0,1,11.5);g.addColorStop(0,'#ffdcdc');g.addColorStop(.42,'#ff8080');g.addColorStop(.78,'#e24b4b');g.addColorStop(1,'#a83232');wormGrad.flash=g}return wormGrad.flash}
function wormBand(){if(!wormGrad.band){const g=ctx.createLinearGradient(0,-8.4,0,-5.9);g.addColorStop(0,'rgba(255,255,255,.38)');g.addColorStop(.45,'rgba(255,255,255,.06)');g.addColorStop(1,'rgba(0,0,0,.12)');wormGrad.band=g}return wormGrad.band}
let wormInvulnGrad=null;
function wormInvuln(){if(!wormInvulnGrad){const g=ctx.createRadialGradient(0,1,2,0,1,16);g.addColorStop(0,'rgba(100,200,255,.65)');g.addColorStop(.5,'rgba(60,140,255,.45)');g.addColorStop(1,'rgba(30,80,200,.25)');wormInvulnGrad=g}return wormInvulnGrad}
function drawWorm(w){
  ctx.save();ctx.translate(w.x,w.y);
  if(w.flip>0)ctx.rotate((1-w.flip)*-6.283*w.dir);
  const d=w.dir,t=frameNow/1000;
  const breathe=(!w.air&&w.sau<=0)?Math.sin(t*2.1+w.team*.9+w.x*.01)*.018:0;
  const stretch=w.air?Math.min(.24,Math.abs(w.vy||0)/1600+Math.abs(w.vx||0)/2600):0;
  const sq=w.air?0:Math.sin(w.wob)*.06;
  const squash=w.squash||0;
  let sx=1+squash*.38-stretch*.45-breathe+sq,sy=1-squash*.55+stretch+breathe-sq;
  sx=Math.max(.66,Math.min(1.34,sx));sy=Math.max(.66,Math.min(1.34,sy));
  const tilt=w.air?Math.max(-.16,Math.min(.16,(w.vx||0)/900)):w.slide>0?w.slideDir*.06*Math.min(1,w.slide/70):0;
  if(tilt)ctx.rotate(tilt);
  ctx.scale(sx,sy);
  if(w.sau>0){
    ctx.fillStyle='#8fa1b5';ctx.strokeStyle='#8a3a4a';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.ellipse(0,8,11,3.4,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='rgba(130,235,255,.8)';ctx.beginPath();ctx.ellipse(0,4.5,5.5,4.2,0,3.14,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ffe14a';for(const ex of[-7.5,0,7.5]){ctx.beginPath();ctx.arc(ex,8.6,1.1,0,6.283);ctx.fill()}
  }
  if(low){
    ctx.fillStyle=w.flash>0?'#ff6a6a':'#ffb3c1';ctx.strokeStyle='#8a3a4a';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.ellipse(0,1,8,9.5,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.save();ctx.beginPath();ctx.ellipse(0,1,8,9.5,0,0,6.283);ctx.clip();ctx.fillStyle=TC[w.team];ctx.fillRect(-9,-7,18,3.2);ctx.restore();
    ctx.fillStyle='#fff';
    for(const ex of[d*1.5,d*6]){ctx.beginPath();ctx.arc(ex,-1,2.8,0,6.283);ctx.fill();ctx.stroke()}
    ctx.fillStyle='#111';
    for(const ex of[d*1.5,d*6]){ctx.beginPath();ctx.arc(ex+d*.9,-1,1.2,0,6.283);ctx.fill()}
    ctx.strokeStyle='#8a3a4a';ctx.beginPath();
    if(w.flash>0)ctx.arc(d*3.5,6.5,2.5,3.4,6.0);else ctx.arc(d*3.5,4.5,2.5,.2,2.9);
    ctx.stroke();
  }else drawWormHi(w,d);
  if(teamHat[w.team]&&!w.sau){ctx.font='10px system-ui';ctx.textAlign='center';ctx.fillText(teamHat[w.team],0,-9.5)}
  if(teamLabels&&!w.sau){const code=String.fromCharCode(65+w.team);ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.lineWidth=2.5;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.strokeText(code,0,-20);ctx.fillStyle=TC[w.team];ctx.fillText(code,0,-20)}
  if(w.jet){
    if(w.sau>0){
      ctx.fillStyle='rgba(140,240,255,.85)';ctx.beginPath();ctx.moveTo(-4,9);ctx.lineTo(0,16+Math.random()*6);ctx.lineTo(4,9);ctx.closePath();ctx.fill();
      ctx.fillStyle='rgba(220,252,255,.9)';ctx.beginPath();ctx.arc(0,8.5,5+Math.random()*2,0,6.283);ctx.fill();
    }else{
    ctx.fillStyle='#4d5560';ctx.fillRect(-d*13-2,-5,5,10);
    ctx.fillStyle='#ff9d3c';ctx.beginPath();ctx.moveTo(-d*9,4);ctx.lineTo(-d*14,9+Math.random()*7);ctx.lineTo(-d*5,10);ctx.closePath();ctx.fill();
    ctx.fillStyle='#ffe14a';ctx.beginPath();ctx.moveTo(-d*9,5);ctx.lineTo(-d*11.5,8+Math.random()*3);ctx.lineTo(-d*6.5,9);ctx.closePath();ctx.fill();
    }
   }
  if(w.frozen>0){
    ctx.save();
    const f=Math.min(1,w.frozen/2);
    ctx.strokeStyle='rgba(153,205,255,.7)';ctx.lineWidth=2;ctx.setLineDash([4,3]);
    ctx.beginPath();ctx.ellipse(0,1,14+f*2,15+f*2,0,0,6.283);ctx.stroke();
    ctx.fillStyle='rgba(153,205,255,.15)';ctx.fill();
    ctx.setLineDash([]);
    ctx.fillStyle='#98f';ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.fillText('❄',0,4)
    ctx.restore();
  }
  if(w.shield){
    ctx.save();
    ctx.strokeStyle='rgba(255,213,74,.9)';ctx.fillStyle='rgba(255,213,74,.28)';ctx.lineWidth=2.2;
    ctx.beginPath();
    ctx.moveTo(0,-16);ctx.lineTo(11,-10);ctx.lineTo(11,4);ctx.lineTo(0,16);ctx.lineTo(-11,4);ctx.lineTo(-11,-10);ctx.closePath();
    ctx.fill();ctx.stroke();
    ctx.fillStyle='rgba(255,236,140,.6)';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText('🛡',0,4);
    ctx.restore();
  }
  if(w.mirror){ctx.save();ctx.strokeStyle='rgba(169,237,255,.9)';ctx.fillStyle='rgba(169,237,255,.2)';ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.beginPath();ctx.ellipse(0,1,15,16,0,0,6.283);ctx.fill();ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#a9edff';ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.fillText('🪞',0,-13);ctx.restore()}
  if(w.invuln){
    ctx.save();
    ctx.fillStyle=wormInvuln();ctx.beginPath();ctx.ellipse(0,1,16,17,0,0,6.283);ctx.fill();
    ctx.strokeStyle='rgba(140,220,255,.7)';ctx.lineWidth=2;ctx.setLineDash([5,4]);
    ctx.beginPath();ctx.ellipse(0,1,16,17,0,0,6.283);ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle='rgba(200,240,255,.4)';ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(0,1,14,15,0,0,6.283);ctx.stroke();
    ctx.restore();
  }
  if(w.chute){
    const sway=Math.sin(frameNow/260)*2;
    ctx.strokeStyle='rgba(225,238,255,.9)';ctx.lineWidth=1.2;
    ctx.beginPath();ctx.moveTo(-7,-4);ctx.lineTo(-14+sway,-27);ctx.moveTo(7,-4);ctx.lineTo(14+sway,-27);ctx.stroke();
    ctx.fillStyle=TC[w.team];ctx.strokeStyle='#08111f';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(-18+sway,-27);ctx.quadraticCurveTo(0,-41,18+sway,-27);ctx.quadraticCurveTo(0,-34,-18+sway,-27);ctx.closePath();ctx.fill();ctx.stroke();
  }
  ctx.restore();
  ctx.save();ctx.font='bold 14px system-ui,sans-serif';ctx.textAlign='center';
  const lab=w.name+'  '+Math.ceil(w.dh),tw=measureLABW(lab)+12;
  ctx.fillStyle='rgba(10,20,45,.72)';ctx.beginPath();ctx.roundRect(w.x-tw/2,w.y-47,tw,19,9);ctx.fill();
  ctx.fillStyle=TC[w.team];ctx.fillRect(w.x-tw/2+5,w.y-30,tw-10,2);
  ctx.fillStyle=w.hp<=25?'#ff8a80':'#fff';ctx.fillText(lab,w.x,w.y-33);
  ctx.restore();
}
const PGLOW={bazooka:'255,170,70',meatball:'145,195,90',homing:'90,200,255',seeker:'255,220,110',bunker:'255,150,70',bomb:'255,170,80',comet:'255,90,60',mango:'255,225,70',grenade:'150,220,90',halo:'255,240,180',cluster:'150,225,110',mine:'255,90,90',napalm:'255,130,40',bundle:'255,100,70',rubber:'255,225,90',sticky:'130,230,130',carpet:'255,160,90',hornet:'210,230,255',burrow:'210,180,130',colossus:'210,215,220',bouncer:'120,255,150',herd:'255,105,70',buffalo:'190,120,72',stinkbug:'165,235,90',bomblet:'255,120,80',mortar:'255,140,40',frost:'153,205,255',drone:'79,172,207',freeze:'179,230,255',phoenix:'255,112,67',tesla:'156,255,44',timebomb:'101,31,255',magnet:'135,206,250',elder:'230,220,255',cake:'255,160,200',ballgun:'255,150,70',ball:'255,220,90',flamer:'255,130,40',piano:'255,230,150',melon:'120,255,120',molotov:'255,160,60',lammie:'240,220,200',rrampage:'255,90,70',baguette:'232,182,140',sentinel:'255,82,82',drill:'168,183,202',confetti:'167,123,255',aqua:'79,195,247'};
const glowGradCache=new Map();
const trailGradCache=new Map();
function glowRadial(gl,rr,bright){const k=gl+'|'+rr+'|'+(bright?1:0);let g=glowGradCache.get(k);if(g)return g;if(glowGradCache.size>96)glowGradCache.delete(glowGradCache.keys().next().value);g=ctx.createRadialGradient(0,0,0,0,0,rr);g.addColorStop(0,'rgba('+gl+','+(bright?.34:.15)+')');g.addColorStop(.55,'rgba('+gl+',.10)');g.addColorStop(1,'rgba('+gl+',0)');glowGradCache.set(k,g);return g}
function trailLinear(gl,L,ang){const k=gl+'|'+L+'|'+ang;let g=trailGradCache.get(k);if(g)return g;if(trailGradCache.size>96)trailGradCache.delete(trailGradCache.keys().next().value);const c=Math.cos(ang),s2=Math.sin(ang);g=ctx.createLinearGradient(0,0,-c*L,-s2*L);g.addColorStop(0,'rgba('+gl+',.5)');g.addColorStop(.55,'rgba('+gl+',.16)');g.addColorStop(1,'rgba('+gl+',0)');trailGradCache.set(k,g);return g}
let projGlossGrad=null;
function projGloss(){if(!projGlossGrad){const g=ctx.createRadialGradient(-3,-3,0,-3,-3,5.5);g.addColorStop(0,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');projGlossGrad=g}return projGlossGrad}
function drawProjHi(p){
  const gl=PGLOW[p.type]||(p.type==='dynamite'?'255,95,70':null);if(!gl)return;
  const vx=p.vx||0,vy=p.vy||0,sp=Math.hypot(vx,vy);
  const bright=['bouncer','herd','stinkbug','colossus','burrow','hornet'].indexOf(p.type)<0;
  ctx.save();ctx.translate(p.x,p.y);
  if(bright&&sp>60){
    const a=Math.atan2(vy,vx),L=Math.min(42,10+sp*.06);
    const Lq=Math.round(L/4)*4,Aq=Math.round(a*16/Math.PI)*Math.PI/16;
    ctx.globalCompositeOperation='lighter';ctx.strokeStyle=trailLinear(gl,Lq,Aq);ctx.lineCap='round';ctx.lineWidth=p.type==='comet'?9:6;
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-Math.cos(a)*L,-Math.sin(a)*L);ctx.stroke();ctx.lineCap='butt';
    ctx.strokeStyle='rgba(255,255,255,'+(.22+Math.min(.3,sp/1400)).toFixed(3)+')';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-Math.cos(a)*L*.82,-Math.sin(a)*L*.82);ctx.stroke();
  }
  const rr=p.nuke?38:p.type==='seeker'?20:p.type==='comet'?18:14;
  ctx.globalCompositeOperation='lighter';ctx.fillStyle=glowRadial(gl,rr,bright);ctx.beginPath();ctx.arc(0,0,rr,0,6.283);ctx.fill();
  const pr=rr*(.72+.1*Math.sin(frameNow/170+p.x*.05));ctx.strokeStyle='rgba('+gl+',.2)';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(0,0,pr,0,6.283);ctx.stroke();
  if(bright){
    ctx.fillStyle=projGloss();ctx.beginPath();ctx.arc(-3,-3,5.5,0,6.283);ctx.fill();
  }
  ctx.restore();
}
function drawMunch(h){
  ctx.save();ctx.translate(h.x,h.y);
  const dir=h.dir;
  ctx.fillStyle='#3b5442';ctx.strokeStyle='#1d2b22';ctx.lineWidth=1.6;
  ctx.beginPath();ctx.ellipse(0,4,26,9,0,0,6.283);ctx.fill();ctx.stroke();
  const tailX=dir>0?-50:26;ctx.fillRect(tailX,-4.5,24,6);
  ctx.fillStyle='#273a2e';ctx.beginPath();ctx.ellipse(-dir*22,-2,7,4.2,0,0,6.283);ctx.fill();
  ctx.fillStyle='rgba(140,220,255,.9)';ctx.beginPath();ctx.ellipse(dir*10,1,8.5,5,0,0,6.283);ctx.fill();
  ctx.strokeStyle='#1d2b22';ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(0,-11);ctx.stroke();
  ctx.save();ctx.translate(0,-12);ctx.rotate((frameNow/34)%6.283);
  ctx.fillStyle=low?'#c8d2da':'rgba(200,210,218,.6)';
  ctx.beginPath();ctx.fillRect(-25,-1.4,50,2.8);ctx.fill();
  ctx.restore();
  ctx.save();ctx.translate(-dir*24,-4);
  ctx.rotate((frameNow/46)%6.283);
  ctx.fillStyle=low?'#c8d2da':'rgba(200,210,218,.7)';
  ctx.beginPath();ctx.fillRect(-6.5,-1,13,2);ctx.fill();
  ctx.restore();
  ctx.strokeStyle='rgba(228,232,240,.85)';ctx.lineWidth=1.3;
  ctx.beginPath();ctx.moveTo(0,12);ctx.lineTo(0,24);ctx.stroke();
  ctx.save();ctx.translate(0,27.5);
  ctx.fillStyle='#ffb3c1';ctx.beginPath();ctx.arc(0,0,4.8,0,6.283);ctx.fill();
  ctx.strokeStyle='#7c2f43';ctx.stroke();
  ctx.fillStyle='#47543a';ctx.beginPath();ctx.arc(0,-1.1,4.2,3.35,6.08);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(dir*1.7,-.3,1.15,0,6.283);ctx.fill();
  ctx.fillStyle='#111';ctx.beginPath();ctx.arc(dir*2.15,-.3,.55,0,6.283);ctx.fill();
  ctx.restore();
  ctx.font='bold 6px system-ui';ctx.textAlign='center';ctx.fillStyle='#ffe9a8';
  ctx.fillText('MAJOR MUNCH',0,5.5);
  ctx.restore();
}
function drawProj(p){
  if(!p.muzzed&&state!=='replay'){p.muzzed=true;const sp=Math.hypot(p.vx||0,p.vy||0);if(sp>40)muzzleFx(p.x,p.y,Math.atan2(p.vy,p.vx),p.type)}
  if(!low&&!med)drawProjHi(p);
  ctx.save();ctx.translate(p.x,p.y);
  if(p.type==='landspray'){
    ctx.rotate((p.age||0)*5);
    ctx.fillStyle='#9c6a35';ctx.strokeStyle='#4a2f14';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.arc(0,0,7,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#6fd04a';ctx.beginPath();ctx.arc(-2,-2,2.4,0,6.283);ctx.fill();
    ctx.fillStyle='#7a4a1c';ctx.beginPath();ctx.arc(2.5,2,1.3,0,6.283);ctx.fill();
  }else if(p.type==='bouncer'){
    const sq=Math.sin(p.wob)*.08;ctx.scale(p.dir*(1+sq),1-sq);
    ctx.strokeStyle='#334a3d';ctx.lineWidth=1.4;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(4,-11);ctx.quadraticCurveTo(6,-15.5,9.5,-14);ctx.moveTo(1.5,-10.3);ctx.quadraticCurveTo(3,-14,6,-12.7);ctx.stroke();
    ctx.beginPath();ctx.moveTo(-8,-7);ctx.lineTo(-11,-3);ctx.moveTo(-2,-7);ctx.lineTo(-4,-1);ctx.moveTo(4,-7);ctx.lineTo(7,-2);ctx.stroke();ctx.lineCap='butt';
    ctx.fillStyle='#1d593b';ctx.strokeStyle='#0d2518';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.ellipse(-2,-7,9.7,7,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#2f7f55';ctx.beginPath();ctx.ellipse(-2.5,-8,6.8,4.7,0,0,6.283);ctx.fill();
    ctx.strokeStyle='#11291b';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-7,-11);ctx.quadraticCurveTo(-2,-8,-8,-4);ctx.moveTo(3,-11);ctx.quadraticCurveTo(-2,-8,4,-4);ctx.stroke();
    ctx.fillStyle='#163a29';ctx.beginPath();ctx.ellipse(8.2,-8.2,4.2,3.8,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ff6b3d';ctx.beginPath();ctx.arc(7.2,-8.9,1.05,0,6.283);ctx.fill();ctx.arc(10,-8.9,1.05,0,6.283);ctx.fill();
  }else if(p.type==='buffalo'){
    if(p.age>=p.delay){
      const sq=Math.sin(p.wob)*.13;ctx.scale(p.dir*(1+sq),1-sq);
      ctx.strokeStyle='#2b1a10';ctx.lineWidth=1.5;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(-15,-4);ctx.lineTo(-22,1);ctx.moveTo(-10,-2);ctx.lineTo(-14,6);ctx.moveTo(-1,-2);ctx.lineTo(-4,6);ctx.moveTo(7,-2);ctx.lineTo(10,6);ctx.moveTo(12,-4);ctx.lineTo(17,2);ctx.stroke();ctx.lineCap='butt';
      ctx.fillStyle='#3b2619';ctx.beginPath();ctx.ellipse(0,-9,16,8.2,0,0,6.283);ctx.fill();ctx.stroke();
      ctx.fillStyle='#503324';ctx.beginPath();ctx.ellipse(-5,-12,7,4.4,0,0,6.283);ctx.ellipse(5,-13,6.5,4.7,0,0,6.283);ctx.fill();
      ctx.fillStyle='#2b1a10';ctx.beginPath();ctx.ellipse(14,-10,7,6.1,0,0,6.283);ctx.fill();ctx.stroke();
      ctx.strokeStyle='#d9b15a';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(11,-15);ctx.quadraticCurveTo(7,-21,3,-15);ctx.moveTo(18,-15);ctx.quadraticCurveTo(22,-21,26,-15);ctx.stroke();
      ctx.fillStyle='#ff3020';ctx.beginPath();ctx.arc(12.4,-11,1.08,0,6.283);ctx.arc(17.2,-11,1.08,0,6.283);ctx.fill();
      ctx.fillStyle='#9b75a3';ctx.beginPath();ctx.arc(-19,-10,1.1+Math.sin(p.age*8)*.3,0,6.283);ctx.fill();
    }
  }else if(p.type==='herd'){
    if(p.age>=p.delay){
      const sq=Math.sin(p.wob)*.1;ctx.scale(p.dir*(1+sq),1-sq);
      ctx.strokeStyle='#3d291f';ctx.lineWidth=1.2;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(-9,-8);ctx.lineTo(-13,-5);ctx.moveTo(-6,-4);ctx.lineTo(-8.5,.5);ctx.moveTo(-1,-8);ctx.lineTo(-3,-4);ctx.moveTo(6,-4);ctx.lineTo(8.5,.5);ctx.moveTo(3,-8);ctx.lineTo(6,-4);ctx.stroke();ctx.lineCap='butt';
      for(const [sx,sy,rx,ry,col] of [[-7,-7,5.2,4.7,'#3d2a20'],[-1,-8,6.2,5.3,'#5b402b'],[5,-7,5.2,4.6,'#3d2a20']]){
        ctx.fillStyle=col;ctx.strokeStyle='#1b110c';ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(sx,sy,rx,ry,0,0,6.283);ctx.fill();ctx.stroke();
      }
      ctx.fillStyle='#7b5836';ctx.beginPath();ctx.ellipse(-6.7,-8.1,2.1,.9,0,0,6.283);ctx.ellipse(-.5,-9,2.4,1,0,0,6.283);ctx.ellipse(5,-8,2, .9,0,0,6.283);ctx.fill();
      ctx.fillStyle='#2a1b14';ctx.beginPath();ctx.ellipse(10.5,-7.8,4.2,3.8,0,0,6.283);ctx.fill();ctx.stroke();
      ctx.fillStyle='#ff3030';ctx.beginPath();ctx.arc(9.6,-8.5,.95,0,6.283);ctx.arc(12.1,-8.5,.95,0,6.283);ctx.fill();
      ctx.strokeStyle='#20130e';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(10.3,-5.2);ctx.lineTo(11.3,-3.8);ctx.moveTo(12.1,-5.2);ctx.lineTo(13.2,-3.8);ctx.stroke();
      ctx.beginPath();ctx.moveTo(-12,-8.5);ctx.quadraticCurveTo(-17,-11.5,-15,-1.5);ctx.stroke();
    }
  }else if(p.type==='bazooka'){
    ctx.rotate(Math.atan2(p.vy,p.vx));
    ctx.fillStyle='#8d9aa5';ctx.fillRect(-9,-3,15,6);ctx.fillStyle='#e53935';ctx.beginPath();ctx.moveTo(6,-3);ctx.lineTo(12,0);ctx.lineTo(6,3);ctx.fill();
    ctx.fillStyle='#ffb300';ctx.beginPath();ctx.moveTo(-9,-2);ctx.lineTo(-17-Math.random()*5,0);ctx.lineTo(-9,2);ctx.fill();
  }else if(p.type==='homing'){
    ctx.rotate(Math.atan2(p.vy,p.vx));
    ctx.fillStyle='#cfd8dc';ctx.fillRect(-9,-3,15,6);ctx.fillStyle='#7c4dff';ctx.beginPath();ctx.moveTo(6,-3);ctx.lineTo(12,0);ctx.lineTo(6,3);ctx.fill();
    ctx.fillStyle='#40c4ff';ctx.beginPath();ctx.moveTo(-9,-2);ctx.lineTo(-17-Math.random()*5,0);ctx.lineTo(-9,2);ctx.fill();
    ctx.strokeStyle='rgba(64,196,255,.8)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(0,0,10,0,6.283);ctx.stroke();
  }else if(p.type==='seeker'){
    ctx.rotate(Math.atan2(p.vy,p.vx));
    const gl=1+Math.sin(p.age*22)*.22;
    ctx.fillStyle='rgba(255,230,120,.3)';ctx.beginPath();ctx.arc(0,0,13*gl,0,6.283);ctx.fill();
    ctx.fillStyle='rgba(255,240,170,.85)';ctx.beginPath();ctx.moveTo(-7,-2.5);ctx.lineTo(-17-Math.random()*6,0);ctx.lineTo(-7,2.5);ctx.fill();
    ctx.fillStyle='#ffd54a';ctx.beginPath();ctx.ellipse(0,0,7.5,4,0,0,6.283);ctx.fill();
    ctx.fillStyle='#fff8d0';ctx.beginPath();ctx.arc(2.6,0,2.5,0,6.283);ctx.fill();
    ctx.strokeStyle='rgba(255,220,90,.9)';ctx.lineWidth=1.3;
    for(let k=0;k<3;k++){const a=p.age*9+k*2.09,r=10+Math.sin(p.age*13+k*3)*3;ctx.beginPath();ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);ctx.lineTo(Math.cos(a)*r-3.5,Math.sin(a)*r);ctx.stroke()}
  }else if(p.type==='bunker'){
    ctx.rotate(Math.atan2(p.vy,p.vx));
    ctx.fillStyle='#546e7a';ctx.fillRect(-10,-3.5,17,7);ctx.fillStyle='#ffca28';ctx.beginPath();ctx.moveTo(6,-3.5);ctx.lineTo(13,0);ctx.lineTo(6,3.5);ctx.fill();
    ctx.fillStyle='#ff7043';ctx.beginPath();ctx.moveTo(-10,-2.5);ctx.lineTo(-18-Math.random()*5,0);ctx.lineTo(-10,2.5);ctx.fill();
  }else if(p.type==='bomb'){
    ctx.rotate(Math.atan2(p.vy,p.vx));
    if(p.nuke){
      ctx.fillStyle='#90a4ae';ctx.beginPath();ctx.ellipse(0,0,17,8,0,0,6.283);ctx.fill();
      ctx.fillStyle='#546e7a';ctx.beginPath();ctx.moveTo(-17,-4);ctx.lineTo(-24,-8);ctx.lineTo(-24,0);ctx.lineTo(-17,4);ctx.closePath();ctx.fill();
      ctx.fillStyle='#ffd54a';ctx.beginPath();ctx.arc(1,0,4.5,0,6.283);ctx.fill();
      ctx.strokeStyle='#37474f';ctx.lineWidth=1.4;
      ctx.beginPath();ctx.moveTo(1,-4.5);ctx.lineTo(1,4.5);ctx.moveTo(-3.2,-2.4);ctx.lineTo(5.2,2.4);ctx.moveTo(5.2,-2.4);ctx.lineTo(-3.2,2.4);ctx.stroke();
    }else{
      if(p.meteor){ctx.fillStyle='rgba(255,140,40,.45)';ctx.beginPath();ctx.arc(-9,0,11,0,6.283);ctx.fill()}
      ctx.fillStyle='#37474f';ctx.beginPath();ctx.ellipse(0,0,10,5,0,0,6.283);ctx.fill();
      ctx.fillStyle='#e53935';ctx.fillRect(-13,-5,5,10);
    }
  }else if(p.type==='comet'){
    ctx.rotate(p.age*6);
    ctx.fillStyle='rgba(255,90,60,.3)';ctx.beginPath();ctx.arc(0,0,11,0,6.283);ctx.fill();
    ctx.fillStyle='#e53935';ctx.beginPath();ctx.arc(0,0,7,0,6.283);ctx.fill();
    ctx.fillStyle='#ffd54a';ctx.beginPath();ctx.arc(-2,-2,2.6,0,6.283);ctx.fill();
    ctx.strokeStyle='#ffb300';ctx.lineWidth=1.4;
    for(let k=0;k<4;k++){const a=k*1.571+p.age*4;ctx.beginPath();ctx.moveTo(Math.cos(a)*8,Math.sin(a)*8);ctx.lineTo(Math.cos(a)*12,Math.sin(a)*12);ctx.stroke()}
  }else if(p.type==='mango'){
    ctx.rotate(p.age*5);
    ctx.fillStyle='#ffb43a';ctx.strokeStyle='#6f3b08';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.ellipse(0,0,7.8,5.8,.12,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ffd34d';ctx.beginPath();ctx.ellipse(-2.1,-1.3,3.1,2.1,-.35,0,6.283);ctx.fill();
    ctx.fillStyle='#ff7a2f';ctx.beginPath();ctx.ellipse(3.2,1.2,2.3,2.6,.25,0,6.283);ctx.fill();
    ctx.strokeStyle='#7a3d00';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(-5,3.3);ctx.quadraticCurveTo(0,5.1,5,3.4);ctx.stroke();
    ctx.fillStyle='#1f6f2e';ctx.strokeStyle='#12431d';ctx.beginPath();ctx.ellipse(1.6,-6.1,3.8,1.35,-.35,0,6.283);ctx.fill();ctx.stroke();
  }else if(p.type==='burrow'){
    if(p.burrow)ctx.rotate(Math.atan2(p.duy,p.dux));else ctx.rotate(p.age*7);
    ctx.strokeStyle='#2b1a12';ctx.lineWidth=1.2;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(-10,-1);ctx.lineTo(-14,-5);ctx.moveTo(-8,3);ctx.lineTo(-12,7);ctx.moveTo(-2,4);ctx.lineTo(-4,9);ctx.moveTo(3,4);ctx.lineTo(6,8);ctx.moveTo(8,-2);ctx.lineTo(12,-5);ctx.stroke();ctx.lineCap='butt';
    ctx.fillStyle='#4e342e';ctx.beginPath();ctx.ellipse(-4,0,7.6,5.7,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#6d4c41';ctx.beginPath();ctx.ellipse(1.5,0,7.2,5.4,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#8d6e63';ctx.beginPath();ctx.ellipse(5.5,0,4.5,4.2,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#2b1a12';ctx.lineWidth=.9;
    for(const x of [-2.2,2.2,6.2]){ctx.beginPath();ctx.moveTo(x,-4.3);ctx.quadraticCurveTo(x+1.2,0,x,4.3);ctx.stroke()}
    ctx.fillStyle='#212832';ctx.beginPath();ctx.moveTo(9,-1.7);ctx.lineTo(17,0);ctx.lineTo(9,1.8);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#c4a78b';ctx.lineWidth=1.35;ctx.beginPath();ctx.moveTo(9,-2.5);ctx.lineTo(16,0);ctx.lineTo(9,2.5);ctx.stroke();
    ctx.fillStyle='#ffd54a';ctx.beginPath();ctx.arc(5.8,-1.7,.95,0,6.283);ctx.arc(5.8,1.8,.95,0,6.283);ctx.fill();
  }else if(p.type==='mine'){
    ctx.fillStyle='#26282c';ctx.strokeStyle='#0c0d10';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.arc(0,-1,6.5,0,6.283);ctx.fill();ctx.stroke();
    for(let k=0;k<6;k++){const a=k*1.047;ctx.beginPath();ctx.moveTo(Math.cos(a)*5.5,-1+Math.sin(a)*5.5);ctx.lineTo(Math.cos(a)*9.5,-1+Math.sin(a)*9.5);ctx.stroke()}
    if(Math.sin(frameNow/140)>0){ctx.fillStyle='#ff5252';ctx.beginPath();ctx.arc(0,-1,2.2,0,6.283);ctx.fill()}
  }else if(p.type==='halo'){
    ctx.fillStyle='#f4f6ff';ctx.strokeStyle='#9aa7d8';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.arc(0,0,7.5,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ffd54a';ctx.fillRect(-7.5,-1.5,15,3);
    ctx.strokeStyle='#ffe98a';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,-11,6,2.2,0,0,6.283);ctx.stroke();
    ctx.fillStyle='#fff';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText(Math.ceil(p.fuse),0,20);
  }else if(p.type==='cluster'){
    ctx.rotate(p.age*4);
    ctx.fillStyle='#2e7d32';ctx.strokeStyle='#173d18';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.arc(0,0,7,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#e53935';ctx.fillRect(-7,-1.6,14,3.2);
    ctx.fillStyle='#ffe14a';ctx.beginPath();ctx.arc(0,0,2.2,0,6.283);ctx.fill();
  }else if(p.type==='bomblet'){
    if(p.ban){
      ctx.fillStyle='#ffb43a';ctx.strokeStyle='#6f3b08';ctx.lineWidth=1.2;
      ctx.beginPath();ctx.ellipse(0,0,4.8,3.7,.12,0,6.283);ctx.fill();ctx.stroke();
      ctx.fillStyle='#ff7a2f';ctx.beginPath();ctx.ellipse(1.1,.9,1.45,1.6,.25,0,6.283);ctx.fill();
      ctx.fillStyle='#1f6f2e';ctx.beginPath();ctx.ellipse(.9,-4,2.2,.9,-.35,0,6.283);ctx.fill();
    }else{
      ctx.fillStyle='#e53935';ctx.strokeStyle='#7f1010';ctx.lineWidth=1.2;
      ctx.beginPath();ctx.arc(0,0,4.5,0,6.283);ctx.fill();ctx.stroke();
    }
  }else if(p.type==='grenade'){
    ctx.fillStyle='#3f7d3a';ctx.strokeStyle='#1d3d1b';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,6.5,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#8bc34a';ctx.beginPath();ctx.arc(-2,-2,2,0,6.283);ctx.fill();
    ctx.fillStyle='#fff';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText(Math.ceil(p.fuse),0,-11);
  }else if(p.type==='napalm'){
    ctx.rotate(Math.atan2(p.vy,p.vx)+.35);
    ctx.fillStyle='#5d4037';ctx.strokeStyle='#2e1a12';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.rect(-8,-5,16,10);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.arc(-8,0,5,1.5708,4.7124);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.arc(8,0,5,-1.5708,1.5708);ctx.fill();ctx.stroke();
    ctx.fillStyle='#8d6e63';ctx.fillRect(-8,-5,4,10);
    ctx.fillStyle='#ff9800';ctx.beginPath();ctx.moveTo(-8,-3);ctx.lineTo(-16-Math.random()*6,0);ctx.lineTo(-8,3);ctx.fill();
    ctx.fillStyle='#fff';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText(Math.ceil(p.fuse),0,-10);
  }else if(p.type==='bundle'){
    ctx.rotate(Math.atan2(p.vy,p.vx));
    for(let k=-1;k<=1;k++){ctx.fillStyle='#d32f2f';ctx.strokeStyle='#7f1010';ctx.lineWidth=1;ctx.save();ctx.rotate(k*.28);ctx.fillRect(-3,-9+k*1.5,6,15);ctx.strokeRect(-3,-9+k*1.5,6,15);ctx.restore()}
    ctx.strokeStyle='#6b4423';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(-7,-3);ctx.lineTo(7,-3);ctx.moveTo(-7,2);ctx.lineTo(7,2);ctx.stroke();
    ctx.fillStyle='#ffd54a';ctx.beginPath();ctx.arc(0,-11,2,0,6.283);ctx.fill();
    ctx.fillStyle='#fff';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillText(Math.ceil(p.fuse),0,-17);
  }else if(p.type==='carpet'){
    ctx.rotate(Math.sin(p.age*9)*.25+.12);
    ctx.fillStyle='#8d3b2a';ctx.strokeStyle='#4e1d12';ctx.lineWidth=1.4;
    ctx.fillRect(-11,-4,22,8);ctx.strokeRect(-11,-4,22,8);
    ctx.strokeStyle='#e0a34c';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-11,-1);ctx.lineTo(11,-1);ctx.moveTo(-11,2);ctx.lineTo(11,2);ctx.stroke();
    ctx.fillStyle='#5d2517';ctx.fillRect(-4,-4,2,8);ctx.fillRect(3,-4,2,8);
  }else if(p.type==='hornet'){
    const fl=Math.sin(p.age*22);ctx.scale(p.vx<0?-1:1,1);
    ctx.fillStyle='rgba(225,245,255,.72)';ctx.strokeStyle='rgba(132,190,220,.8)';ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(-3,-6.2,7.1,2.8,-.55-fl*.32,0,6.283);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.ellipse(-8.6,-4.4,5.6,2.3,-.85+fl*.35,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#f4c430';ctx.strokeStyle='#1c1c1c';ctx.lineWidth=1.35;
    ctx.beginPath();ctx.ellipse(-3.5,0,9.2,5,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#1c1c1c';ctx.lineWidth=2.25;
    for(const x of [-6.8,-3.2,.6]){ctx.beginPath();ctx.ellipse(x,0,1.25,5,0,0,6.283);ctx.stroke()}
    ctx.fillStyle='#1c1c1c';ctx.beginPath();ctx.ellipse(5.6,-1.3,4.25,4.45,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ffd54a';ctx.beginPath();ctx.moveTo(9.4,-1.3);ctx.lineTo(13,0);ctx.lineTo(9.4,1.3);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#1c1c1c';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(5.3,-5);ctx.lineTo(3,-9);ctx.moveTo(7.7,-4.7);ctx.lineTo(8.8,-8.7);ctx.stroke();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(6.7,-2.3,1.15,0,6.283);ctx.fill();ctx.arc(3.8,-2.3,.9,0,6.283);ctx.fill();
    ctx.fillStyle='#111';ctx.beginPath();ctx.arc(7,-2.3,.55,0,6.283);ctx.arc(4.1,-2.3,.45,0,6.283);ctx.fill();
    ctx.strokeStyle='#1c1c1c';ctx.lineWidth=1.25;ctx.beginPath();ctx.moveTo(-12,1.7);ctx.lineTo(-16.2,5.8);ctx.moveTo(-8,3.7);ctx.lineTo(-9.3,8);ctx.stroke();
  }else if(p.type==='stinkbug'){
    const sq=Math.sin(p.wob)*.09;ctx.scale(p.dir*(1+sq),1-sq);
    ctx.strokeStyle='#111713';ctx.lineWidth=1.2;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(-7,-3);ctx.lineTo(-11,2);ctx.moveTo(0,-2);ctx.lineTo(0,4);ctx.moveTo(7,-3);ctx.lineTo(11,2);ctx.stroke();ctx.lineCap='butt';
    ctx.fillStyle='#4a3b1d';ctx.strokeStyle='#171306';ctx.lineWidth=1.3;
    ctx.beginPath();ctx.moveTo(-8.5,-10);ctx.lineTo(8.5,-10);ctx.lineTo(11.5,-5);ctx.lineTo(7,1.5);ctx.lineTo(-7,1.5);ctx.lineTo(-11.5,-5);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#6b5c27';ctx.beginPath();ctx.moveTo(-6,-9);ctx.lineTo(6,-9);ctx.lineTo(9,-4.8);ctx.lineTo(6.2,.5);ctx.lineTo(-6.2,.5);ctx.lineTo(-9,-4.8);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#2b2510';ctx.lineWidth=1;
    for(const x of [-4.7,0,4.7]){ctx.beginPath();ctx.moveTo(x,-9);ctx.lineTo(x*1.35,.3);ctx.stroke()}
    ctx.fillStyle='#1d241f';ctx.beginPath();ctx.ellipse(9.2,-6.3,3.6,3.2,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#111713';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(9.5,-8.7);ctx.lineTo(8.2,-12.5);ctx.moveTo(11,-8.5);ctx.lineTo(12.6,-12.3);ctx.stroke();
    ctx.fillStyle='#ff6a38';ctx.beginPath();ctx.arc(9,-6.6,.8,0,6.283);ctx.arc(11.3,-6.6,.8,0,6.283);ctx.fill();
    ctx.strokeStyle='rgba(165,235,90,.55)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(-9,-11,3,0,6.283);ctx.arc(6,-14,2.4,0,6.283);ctx.stroke();
  }else if(p.type==='sticky'){
    ctx.fillStyle='#2e7d32';ctx.strokeStyle='#1b5e20';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,7,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#66bb6a';ctx.beginPath();ctx.arc(-2,-2,2.2,0,6.283);ctx.fill();
    ctx.fillStyle='#fff';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillText(Math.ceil(p.fuse),0,-11);
  }else if(p.type==='colossus'){
    const stone=ctx.createLinearGradient(-9,-15,9,10);stone.addColorStop(0,'#bfc4c9');stone.addColorStop(.45,'#87909a');stone.addColorStop(1,'#4d555d');
    ctx.fillStyle=stone;ctx.strokeStyle='#2b3036';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.ellipse(0,-7,9.4,6.4,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.ellipse(0,0,10.8,6.7,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.ellipse(0,7,8.7,5.8,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#363d44';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-5,-6);ctx.lineTo(-1,-3);ctx.lineTo(-4,1);ctx.moveTo(5,-7);ctx.lineTo(3,-2);ctx.lineTo(7,2);ctx.moveTo(-4,8);ctx.lineTo(0,5);ctx.lineTo(5,8);ctx.stroke();
    ctx.fillStyle='#394047';ctx.beginPath();ctx.moveTo(-7,-12);ctx.lineTo(-5,-17);ctx.lineTo(-1.8,-11);ctx.moveTo(0,-13);ctx.lineTo(2.5,-19);ctx.lineTo(5,-12);ctx.moveTo(6.8,-11);ctx.lineTo(9.5,-16);ctx.lineTo(10.5,-9.5);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#a6ff4d';ctx.beginPath();ctx.arc(-4.2,-7.8,1.25,0,6.283);ctx.arc(4.2,-7.8,1.25,0,6.283);ctx.fill();
    ctx.strokeStyle='#172017';ctx.beginPath();ctx.moveTo(-6.2,-7.8);ctx.lineTo(-2.2,-7.8);ctx.moveTo(2.2,-7.8);ctx.lineTo(6.2,-7.8);ctx.stroke();
    ctx.strokeStyle='#20262c';ctx.lineWidth=1.8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-7,4);ctx.lineTo(-12,9);ctx.moveTo(7,4);ctx.lineTo(12,9);ctx.moveTo(-4,12);ctx.lineTo(-6,17);ctx.moveTo(4,12);ctx.lineTo(6,17);ctx.stroke();ctx.lineCap='butt';
  }else if(p.type==='rubber'){
    if(!low){ctx.strokeStyle='rgba(249,212,35,.4)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(0,0,10+Math.sin(p.age*12)*2,0,6.283);ctx.stroke()}
    ctx.fillStyle='#f9d423';ctx.strokeStyle='#b8960b';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,7,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-2,-2,2,0,6.283);ctx.fill();
    ctx.fillStyle='#fff';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText(Math.ceil(p.fuse),0,-11);
  }else if(p.type==='splitter'){
    if(!low){ctx.fillStyle='rgba(224,185,255,.25)';ctx.beginPath();ctx.arc(0,0,11,0,6.283);ctx.fill()}
    ctx.fillStyle='#e0b9ff';ctx.strokeStyle='#a880d8';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,7,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#f3e5ff';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(3,0);ctx.lineTo(0,7);ctx.lineTo(-3,0);ctx.closePath();ctx.fill();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-2,-2,1.6,0,6.283);ctx.fill();
    ctx.fillStyle='#fff';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText(Math.ceil(p.fuse),0,-11);
  }else if(p.type==='splitlet'){
    ctx.rotate(p.age*6);
    ctx.fillStyle='#e0b9ff';ctx.strokeStyle='#a880d8';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(0,0,5,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#f3e5ff';ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(1.8,0);ctx.lineTo(0,5);ctx.lineTo(-1.8,0);ctx.closePath();ctx.fill();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-1,-1,1.2,0,6.283);ctx.fill();
  }else if(p.type==='mortar'){
    ctx.rotate(Math.atan2(p.vy,p.vx));
    const mg=ctx.createLinearGradient(0,-5,0,5);mg.addColorStop(0,'#a1887f');mg.addColorStop(.5,'#8d6e63');mg.addColorStop(1,'#5d4037');ctx.fillStyle=mg;ctx.strokeStyle='#4e342e';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.ellipse(0,0,8,5,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#5d4037';ctx.beginPath();ctx.moveTo(-6,-4);ctx.lineTo(-11,-6.5);ctx.lineTo(-8,-1);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(-6,4);ctx.lineTo(-11,6.5);ctx.lineTo(-8,1);ctx.closePath();ctx.fill();
    ctx.fillStyle='#ffcb3d';ctx.beginPath();ctx.arc(0,0,3.5,0,6.283);ctx.fill();
    ctx.fillStyle='#fff2b0';ctx.beginPath();ctx.arc(-1,-1,1.4,0,6.283);ctx.fill();
    if(!low){ctx.fillStyle='rgba(255,180,60,.5)';ctx.beginPath();ctx.arc(-8-Math.random()*3,0,2.4,0,6.283);ctx.fill()}
  }else if(p.type==='frost'){
    ctx.rotate(Math.atan2(p.vy,p.vx));
    if(!low){ctx.fillStyle='rgba(150,200,255,.28)';ctx.beginPath();ctx.arc(0,0,13,0,6.283);ctx.fill()}
    ctx.fillStyle='#98f';ctx.strokeStyle='#4a90d4';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(-2,-2,9,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#c8e6ff';ctx.beginPath();ctx.arc(-4,-4,5,0,6.283);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.arc(-5.5,-5.5,2,0,6.283);ctx.fill();
    ctx.strokeStyle='#dff2ff';ctx.lineWidth=1.6;
    for(let k=0;k<6;k++){const a=k*1.047+p.age*2;ctx.beginPath();ctx.moveTo(Math.cos(a)*7,Math.sin(a)*7);ctx.lineTo(Math.cos(a)*12,Math.sin(a)*12);ctx.stroke()}
  }else if(p.type==='drone'){
    ctx.rotate(Math.atan2(p.vy,p.vx));
    if(!low){ctx.strokeStyle='rgba(79,195,247,.35)';ctx.lineWidth=1;for(const s of[-1,1]){ctx.beginPath();ctx.ellipse(-4,-3+s*5,9,2,0,0,6.283);ctx.stroke()}}
    ctx.fillStyle='#4fc3f7';ctx.strokeStyle='#1967d2';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.ellipse(-4,-3,12,6,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.ellipse(-6,-5,6,2,0,0,6.283);ctx.fill();
    ctx.fillStyle='#1565c0';ctx.fillRect(0,-2,8,4);
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(6,-1,2,0,6.283);ctx.fill();
    ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(8,-5);ctx.lineTo(14,-1);ctx.lineTo(8,3);ctx.stroke();
    ctx.fillStyle=Math.sin(p.age*20)>0?'#ff5252':'#ffcdd2';ctx.beginPath();ctx.arc(-10,-3,1.6,0,6.283);ctx.fill();
  }else if(p.type==='freeze'){
    ctx.rotate(p.age*3);
    if(!low){ctx.fillStyle='rgba(120,200,255,.25)';ctx.beginPath();ctx.arc(0,0,(p.r||10)*1.4,0,6.283);ctx.fill()}
    ctx.fillStyle='rgba(173,216,230,.75)';ctx.strokeStyle='#87ceeb';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(0,0,p.r||10,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#e3f6ff';ctx.beginPath();
    for(let k=0;k<8;k++){const a=k*.785,r=k%2?(p.r||10)*.55:(p.r||10)*.9;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}
    ctx.closePath();ctx.fill();
    ctx.fillStyle='#fff';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText('❄',0,3)
  }else if(p.type==='phoenix'){
    ctx.rotate(Math.atan2(p.vy,p.vx)+p.age*5);
    ctx.fillStyle='#ff7043';ctx.strokeStyle='#bf360c';ctx.lineWidth=1.3;
    ctx.beginPath();ctx.ellipse(0,0,10,6,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.ellipse(0,0,6,4,0,0,6.283);ctx.fillStyle='#ffeb3b';ctx.fill();
    for(let k=0;k<5;k++){const a=p.age*5+k*1.2;ctx.beginPath();ctx.moveTo(Math.cos(a)*14,Math.sin(a)*14);ctx.lineTo(Math.cos(a)*18,Math.sin(a)*18);ctx.strokeStyle='#ff9800';ctx.stroke()}
  }else if(p.type==='tesla'){
    ctx.fillStyle='#9cff2e';ctx.strokeStyle='#76ff03';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(0,0,p.r||10,0,6.283);ctx.fill();ctx.stroke();
    for(let k=0;k<6;k++){const a=k*1.047;ctx.beginPath();ctx.moveTo(Math.cos(a)*6,Math.sin(a)*6);ctx.lineTo(Math.cos(a)*14,Math.sin(a)*14);ctx.stroke()}
    if(Math.sin(p.age*15)>0){ctx.strokeStyle='#fff';ctx.fillStyle='#fff';ctx.beginPath();ctx.rect(-3,-6,6,12);ctx.fill();ctx.beginPath();ctx.rect(-6,-3,12,6);ctx.fill()}
  }else if(p.type==='timebomb'){
    ctx.fillStyle='#651fff';ctx.strokeStyle='#311b92';ctx.lineWidth=1.8;
    ctx.beginPath();ctx.arc(0,0,9,0,6.283);ctx.fill();ctx.stroke();
    if(!low){ctx.fillStyle='rgba(179,136,255,.35)';ctx.beginPath();ctx.arc(0,0,13,0,6.283);ctx.fill()}
    ctx.fillStyle='#ffd54a';ctx.beginPath();ctx.arc(0,0,5,0,6.283);ctx.fill();
    ctx.strokeStyle='#311b92';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-3.5);ctx.moveTo(0,0);ctx.lineTo(2.6,1.6);ctx.stroke();
    ctx.fillStyle='#311b92';ctx.beginPath();ctx.arc(0,0,1,0,6.283);ctx.fill();
  }else if(p.type==='magnet'){
    if(!low){ctx.fillStyle='rgba(144,202,249,.18)';ctx.beginPath();ctx.arc(0,0,16,0,6.283);ctx.fill()}
    ctx.strokeStyle='#1565c0';ctx.lineWidth=5;ctx.lineCap='round';
    ctx.beginPath();ctx.arc(0,1,7,3.1416,0,true);ctx.stroke();
    ctx.lineCap='butt';
    ctx.strokeStyle='#e53935';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-7,1);ctx.lineTo(-7,-3);ctx.moveTo(7,1);ctx.lineTo(7,-3);ctx.stroke();
    ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,1,7,3.1416,0,true);ctx.stroke();
    }else if(p.type==='elder'){
    const sq=Math.sin(p.wob)*.09;ctx.scale(p.dir*(1+sq),1-sq);
    ctx.strokeStyle='#2f241d';ctx.lineWidth=1.6;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(5.5,-1);ctx.lineTo(13,-12.5);ctx.moveTo(10,-13);ctx.lineTo(15,-15.5);ctx.moveTo(11.5,-8.5);ctx.lineTo(15.5,-7);ctx.stroke();
    ctx.lineCap='butt';
    for(const [sx,sy,rx,ry,col] of [[-6,-2,5.2,4.2,'#3b2b42'],[0,-5,6,4.7,'#4a3756'],[5.5,-1.8,4.8,4,'#3b2b42']]){
      ctx.fillStyle=col;ctx.strokeStyle='#211729';ctx.lineWidth=1.1;ctx.beginPath();ctx.ellipse(sx,sy,rx,ry,0,0,6.283);ctx.fill();ctx.stroke();
    }
    ctx.strokeStyle='#24192b';ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(-6.7,-3.2);ctx.quadraticCurveTo(-1.8,-6.2,3,-2.3);ctx.stroke();
    ctx.fillStyle='#5a4569';ctx.beginPath();ctx.ellipse(0,-10.2,6.4,5.2,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#6f527e';ctx.beginPath();ctx.moveTo(-6.5,-10.8);ctx.lineTo(0,-15.5);ctx.lineTo(6.5,-10.8);ctx.lineTo(4.3,-7.2);ctx.lineTo(-4.3,-7.2);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#24192b';ctx.stroke();
    ctx.fillStyle='#d7b77a';ctx.strokeStyle='#4d3520';ctx.lineWidth=1.1;ctx.beginPath();ctx.arc(0,-12.1,4,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#e9d6a6';ctx.beginPath();ctx.ellipse(-3,-13.2,2.1,1.9,0,0,6.283);ctx.ellipse(3,-13.2,2.1,1.9,0,0,6.283);ctx.fill();
    ctx.strokeStyle='#211729';ctx.lineWidth=1;ctx.beginPath();ctx.arc(-2.5,-12.3,1.25,0,6.283);ctx.arc(2.5,-12.3,1.25,0,6.283);ctx.moveTo(-1.3,-12.2);ctx.lineTo(1.3,-12.2);ctx.stroke();
    ctx.fillStyle='#211729';ctx.beginPath();ctx.arc(-2.5,-12.2,.4,0,6.283);ctx.arc(2.5,-12.2,.4,0,6.283);ctx.fill();
    ctx.strokeStyle='#211729';ctx.lineWidth=.8;ctx.beginPath();ctx.arc(0,-9.4,1.25,Math.PI*1.15,Math.PI*1.85);ctx.stroke();
  }else if(p.type==='cake'){
    const sq=Math.sin(p.wob)*.1;ctx.scale(p.dir*(1+sq),1-sq);
    const stp=Math.sin(p.wob*2)*1.6;
    ctx.strokeStyle='#4e1825';ctx.lineWidth=1.5;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(-3.5,2.5);ctx.lineTo(-3.5+stp,5);ctx.moveTo(3.5,2.5);ctx.lineTo(3.5-stp,5);ctx.stroke();
    ctx.lineCap='butt';
    ctx.fillStyle='#d81b60';ctx.strokeStyle='#880e4f';ctx.lineWidth=1.3;
    ctx.fillRect(-8,-4,16,7);ctx.strokeRect(-8,-4,16,7);
    ctx.fillStyle='#f8bbd0';
    ctx.beginPath();ctx.moveTo(-8,-4);ctx.lineTo(8,-4);ctx.lineTo(8,-2);
    for(let k=7;k>=-8;k-=4)ctx.lineTo(k+1.2,-4+((k*7)%3===0?2.6:1.2));
    ctx.closePath();ctx.fill();
    ctx.fillStyle='#ec407a';ctx.fillRect(-5.2,-9.6,10.4,5.6);ctx.strokeRect(-5.2,-9.6,10.4,5.6);
    ctx.fillStyle='#fff0f5';ctx.fillRect(-5.2,-11.4,10.4,2);
    const CAND=['#ffd54f','#4fc3f7','#81c784'];
    for(let k=0;k<3;k++){const cx=[-3.2,0,3.2][k];ctx.fillStyle=CAND[k];ctx.fillRect(cx-.5,-15,1,3.6);ctx.fillStyle='#e65100';ctx.beginPath();ctx.moveTo(cx,-18.2);ctx.quadraticCurveTo(cx+1,-16.6,cx,-15.2);ctx.quadraticCurveTo(cx-1,-16.6,cx,-18.2);ctx.fill();ctx.fillStyle='#ffe082';ctx.beginPath();ctx.ellipse(cx,-16.6,.55,.95,0,0,6.283);ctx.fill()}
    ctx.fillStyle='#fff0f5';for(const [sx2,sy2] of [[-5,-.5],[0,-1],[5,-.5],[-5,2.4],[5,2.4]]){ctx.beginPath();ctx.arc(sx2,sy2,.42,0,6.283);ctx.fill()}
  }else if(p.type==='ballgun'){
    const ang=Math.atan2(p.ay,p.ax);ctx.rotate(ang);
    ctx.fillStyle='#37474f';ctx.strokeStyle='#10151a';ctx.lineWidth=1.3;
    ctx.beginPath();ctx.rect(-8,-4,12,8);ctx.fill();ctx.stroke();
    ctx.fillStyle='#546e7a';ctx.fillRect(-4,-7.2,6,3.4);ctx.strokeRect(-4,-7.2,6,3.4);
    ctx.fillStyle='#263238';ctx.fillRect(-8,-2.6,3,5.2);ctx.strokeRect(-8,-2.6,3,5.2);
    ctx.fillStyle='#ff8a3c';ctx.beginPath();ctx.arc(4,0,2.7,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ffd54f';ctx.beginPath();ctx.arc(4,0,1.1,0,6.283);ctx.fill();
    ctx.fillStyle='rgba(255,138,60,'+(0.35+0.2*Math.sin(p.age*18)).toFixed(3)+')';ctx.beginPath();ctx.arc(4,0,4.6,0,6.283);ctx.fill();
  }else if(p.type==='ball'){
    const bc=['#ef5350','#66bb6a','#26c6da','#ffee58','#ab47bc','#ec407a','#ff7043','#d4e157'][p.ci||0];
    ctx.fillStyle=bc;ctx.beginPath();ctx.arc(0,0,3.6,0,6.283);ctx.fill();
    ctx.strokeStyle='rgba(0,0,0,.3)';ctx.lineWidth=.9;ctx.beginPath();ctx.arc(0,0,3.6,0,6.283);ctx.stroke();
    ctx.beginPath();ctx.moveTo(-3.6,0);ctx.lineTo(3.6,0);ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.arc(-1.2,-1.3,1.25,0,6.283);ctx.fill();
  }else if(p.type==='flamer'){
    const ang=Math.atan2(p.ay,p.ax);ctx.rotate(ang);
    ctx.fillStyle='#37474f';ctx.strokeStyle='#10151a';ctx.lineWidth=1.2;
    ctx.beginPath();ctx.rect(-8,-3.6,9.5,7.2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#b8863b';ctx.fillRect(1.5,-2,4.6,4);ctx.strokeRect(1.5,-2,4.6,4);
    ctx.fillStyle='#ffd54a';ctx.fillRect(-6.6,-1.4,1.6,2.8);
    const fl=1+Math.sin(p.age*26)*.35;
    ctx.fillStyle='#ff8f1f';ctx.beginPath();ctx.moveTo(6,0);ctx.quadraticCurveTo(8.5+fl*5,-2.2*fl,11.5+fl*7,0);ctx.quadraticCurveTo(8.5+fl*5,2.2*fl,6,0);ctx.fill();
    ctx.fillStyle='#ffe082';ctx.beginPath();ctx.moveTo(6,0);ctx.quadraticCurveTo(8.4,-1.1,10.5+fl*2.6,0);ctx.quadraticCurveTo(8.4,1.1,6,0);ctx.fill();
  }else if(p.type==='piano'){
    const wb=Math.sin(p.age*6)*.07;ctx.rotate(wb);
    ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(0,11,17,2.2,0,0,6.283);ctx.fill();
    ctx.fillStyle='#141519';ctx.strokeStyle='#000';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.rect(-15,-11,30,15);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.rect(-15.5,4,31,3.4);ctx.fill();ctx.stroke();
    ctx.fillStyle='#2b2c33';ctx.beginPath();ctx.rect(-2.6,-11,5.2,15);ctx.fill();
    ctx.fillStyle='#f5f2e9';ctx.fillRect(-13.6,-3.6,27.2,4.6);ctx.strokeRect(-13.6,-3.6,27.2,4.6);
    ctx.fillStyle='#141519';for(let k=0;k<9;k++)ctx.fillRect(-11.8+k*3,-3.6,1.35,4.6);
    ctx.fillStyle='#ffd54f';ctx.beginPath();ctx.arc(-12.6,-7.6,.95,0,6.283);ctx.arc(12.6,-7.6,.95,0,6.283);ctx.fill();
    ctx.strokeStyle='#ffd54f';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-12.6,-7.6);ctx.lineTo(0,-2);ctx.lineTo(12.6,-7.6);ctx.stroke();
  }else if(p.type==='melon'){
    ctx.rotate(p.age*5);
    ctx.fillStyle='#123f16';ctx.beginPath();ctx.arc(0,0,8.3,0,6.283);ctx.fill();
    ctx.fillStyle='#2e7d32';
    for(let k=0;k<4;k++){ctx.beginPath();ctx.ellipse(0,0,2.6,7.9,k*(Math.PI/4),0,6.283);ctx.fill()}
    ctx.fillStyle='#66bb6a';
    for(let k=0;k<4;k++){ctx.beginPath();ctx.ellipse(0,0,1.1,7.9,(k+.5)*(Math.PI/4),0,6.283);ctx.fill()}
    ctx.strokeStyle='#0d3b12';ctx.lineWidth=1.1;ctx.beginPath();ctx.arc(0,0,8.3,0,6.283);ctx.stroke();
    ctx.strokeStyle='#5d4037';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(0,-9.4,1.9,Math.PI*.15,Math.PI*1.45);ctx.stroke();
  }else if(p.type==='molotov'){
    ctx.rotate(Math.atan2(p.vy,p.vx)*.55+Math.sin(p.age*7)*.2);
    ctx.fillStyle='rgba(79,195,247,.82)';ctx.strokeStyle='#01579b';ctx.lineWidth=1.3;
    ctx.beginPath();ctx.moveTo(-2.6,-6);ctx.lineTo(-4.6,-2.4);ctx.arc(0,1.4,4.9,2.5,-2.5,true);ctx.arc(0,1.4,4.9,Math.PI-2.5,Math.PI+2.5,true);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='rgba(144,222,250,.65)';ctx.beginPath();ctx.ellipse(-1.7,.4,1.3,2.5,.2,0,6.283);ctx.fill();
    ctx.fillStyle='#ff8f1f';ctx.beginPath();ctx.moveTo(-2.6,-6);ctx.quadraticCurveTo(-2.9,-9.6-Math.sin(p.age*14)*1.2,-4.3,-10.4);ctx.quadraticCurveTo(-1.6,-10.6-Math.sin(p.age*11),.4,-8.6);ctx.quadraticCurveTo(-1.2,-6,-2.6,-6);ctx.fill();
    ctx.fillStyle='#ffe082';ctx.beginPath();ctx.ellipse(-2.1,-8.6,.9,1.5,-.5,0,6.283);ctx.fill();
    ctx.fillStyle='#8d6e63';ctx.fillRect(-1.7,-6.6,3.4,1.6);ctx.strokeRect(-1.7,-6.6,3.4,1.6);
  }else if(p.type==='lammie'){
    ctx.fillStyle='#f7f3ea';ctx.strokeStyle='#8a7a66';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.ellipse(0,0,11,8,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#f1b8c6';ctx.beginPath();ctx.arc(9,0,4.5,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle='#111';ctx.beginPath();ctx.arc(10.5,-1,1.1,0,6.283);ctx.arc(7.5,-1,1.1,0,6.283);ctx.fill();
    ctx.strokeStyle='#8a7a66';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-6,7);ctx.lineTo(-6,11);ctx.moveTo(6,7);ctx.lineTo(6,11);ctx.stroke();
    ctx.fillStyle='rgba(255,209,102,.9)';ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.fillText(Math.ceil(p.fuse),0,-13);
  }else if(p.type==='rrampage'){
    const sq=Math.sin(p.wob||0)*.08;ctx.scale(p.dir||1,1);
    ctx.fillStyle='#c0392b';ctx.strokeStyle='#4a0f08';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.roundRect(-18,-8,36,13,3);ctx.fill();ctx.stroke();
    ctx.fillStyle='#5a6a80';ctx.fillRect(-8,-14,16,8);
    ctx.fillStyle='#111';ctx.beginPath();ctx.arc(-11,6,5,0,6.283);ctx.arc(11,6,5,0,6.283);ctx.fill();
    ctx.fillStyle='#ffd54a';ctx.beginPath();ctx.arc(0,0,2.6,0,6.283);ctx.fill();
  }else if(p.type==='baguette'){
    ctx.rotate(Math.atan2(p.vy,p.vx));
    ctx.fillStyle='#e8b68c';ctx.strokeStyle='#7a4a1c';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.ellipse(0,0,13,4.6,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#b07a4b';ctx.lineWidth=1.2;
    for(const lx of[-7,0,7]){ctx.beginPath();ctx.moveTo(lx,-3);ctx.lineTo(lx+3,0);ctx.stroke()}
    ctx.fillStyle='#ff8a3c';ctx.beginPath();ctx.moveTo(-13,-2);ctx.lineTo(-19-Math.random()*4,0);ctx.lineTo(-13,2);ctx.fill();
  }else if(p.type==='sentinel'){
    ctx.fillStyle='#5a6a80';ctx.strokeStyle='#151b26';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.roundRect(-8,-7,16,12,3);ctx.fill();ctx.stroke();
    ctx.fillStyle='#151b26';ctx.fillRect(6,-2,12,4);
    ctx.fillStyle='#ff5252';ctx.beginPath();ctx.arc(-2,0,2.4,0,6.283);ctx.fill();
    ctx.strokeStyle='#5a6a80';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-4,5);ctx.lineTo(-4,10);ctx.moveTo(4,5);ctx.lineTo(4,10);ctx.stroke();
    ctx.fillStyle='#ffd54a';ctx.font='bold 9px system-ui';ctx.textAlign='center';ctx.fillText(Math.ceil(p.fuse),0,-11);
  }else if(p.type==='drill'){
    ctx.rotate(Math.atan2(p.vy,p.vx));
    ctx.fillStyle='#a8b7ca';ctx.strokeStyle='#37474f';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.moveTo(-10,-5);ctx.lineTo(2,-4);ctx.lineTo(13,0);ctx.lineTo(2,4);ctx.lineTo(-10,5);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#5a6a80';ctx.fillRect(-14,-3,6,6);
    ctx.fillStyle='#ffd54a';ctx.beginPath();ctx.arc(-4,0,2,0,6.283);ctx.fill();
  }else if(p.type==='confetti'){
    ctx.rotate(p.age*5);
    ctx.fillStyle='#a77bff';ctx.strokeStyle='#4a2a8a';ctx.lineWidth=1.3;
    ctx.beginPath();ctx.rect(-9,-4,18,8);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ffd54a';ctx.fillRect(-9,-1.5,18,3);
    ctx.fillStyle='#ff5252';ctx.beginPath();ctx.arc(0,-5,2,0,6.283);ctx.fill();
  }else if(p.type==='meatball'){
    ctx.rotate(p.rot||p.age*4);
    const mc=[['#b06a3b','#7acb66','#d9a05b'],['#a87444','#8fcf6b','#d6ad72'],['#9a5a32','#6fbf5f','#c99561']][p.variant||0];
    ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(1.5,2,7.2,6.2,0,0,6.283);ctx.fill();
    ctx.fillStyle=mc[0];ctx.strokeStyle='#5f3c22';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.arc(0,0,7,0,6.283);ctx.fill();ctx.stroke();
    ctx.fillStyle=mc[1];ctx.beginPath();ctx.arc(-2.2,-2.2,2,0,6.283);ctx.fill();
    ctx.fillStyle=mc[1];ctx.beginPath();ctx.arc(2.8,1.8,1.1,0,6.283);ctx.fill();
    ctx.fillStyle=mc[2];ctx.beginPath();ctx.arc(2.2,-2.6,1.5,0,6.283);ctx.fill();
    ctx.strokeStyle='#7a4a2b';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-5,2);ctx.quadraticCurveTo(0,4.4,5,1);ctx.stroke();
    ctx.fillStyle='rgba(143,207,107,.28)';ctx.beginPath();ctx.arc(-0.5,-0.5,9.5,0,6.283);ctx.fill();
  }else{
    ctx.rotate(.3);ctx.fillStyle='#d32f2f';ctx.strokeStyle='#7f1010';ctx.lineWidth=1.5;ctx.fillRect(-3.5,-8,7,16);ctx.strokeRect(-3.5,-8,7,16);
    ctx.fillStyle='#ffd54a';ctx.beginPath();ctx.arc(0,-11+Math.random()*2,2.5,0,6.283);ctx.fill();
    ctx.rotate(-.3);ctx.fillStyle='#fff';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.fillText(Math.ceil(p.fuse),0,-18);
  }
  ctx.restore();
}
const fireGradCache=new Map();
function drawFire(f){
  const k=f.life<1.2?f.life/1.2:1,now=frameNow;
  if(!low){
    const fl=1+Math.sin(now/90+f.x)*.08;
    ctx.save();ctx.translate(f.x,f.y);
    ctx.fillStyle='rgba(255,230,135,.35)';ctx.beginPath();ctx.ellipse(0,-2,f.r*1.75,f.r*1.95,0,0,6.283);ctx.fill();
    ctx.fillStyle='rgba(255,90,0,.26)';ctx.beginPath();ctx.ellipse(0,0,f.r*1.18,5,0,0,6.283);ctx.fill();
    const fr=f.r|0,fb=(fr/4|0)*4;
    let flame=fireGradCache.get(fb);
    if(!flame){if(fireGradCache.size>32)fireGradCache.delete(fireGradCache.keys().next().value);flame=ctx.createLinearGradient(0,0,0,-fb*1.2);flame.addColorStop(0,'rgba(255,112,8,.92)');flame.addColorStop(.6,'rgba(255,192,45,.72)');flame.addColorStop(1,'rgba(255,250,200,0)');fireGradCache.set(fb,flame)}
    for(let i=0;i<9;i++){
      const px=(i/8-.5)*f.r*1.45,ph=Math.sin(now/95+i*1.9)*5;
      const hh=Math.max(5,(f.r*(.78+(i%3)*.12)+ph)*k*(.8+(now/80+i*7)%1*.35));
      ctx.fillStyle=flame;ctx.beginPath();ctx.moveTo(px-f.r*.32,0);
      ctx.quadraticCurveTo(px-f.r*.2,-hh*.55,px,-hh);
      ctx.quadraticCurveTo(px+f.r*.2,-hh*.55,px+f.r*.32,0);ctx.closePath();ctx.fill();
    }
    ctx.fillStyle='rgba(255,250,200,.55)';
    for(let i=0;i<3;i++){const px=(i-1)*f.r*.4;ctx.beginPath();ctx.moveTo(px-2.2,0);ctx.quadraticCurveTo(px-.6,-f.r*.4*k,px,-f.r*.6*k);ctx.quadraticCurveTo(px+.6,-f.r*.4*k,px+2.2,0);ctx.fill()}
    for(let i=0;i<4;i++){
      const a=now/300+i*1.7,sx=Math.sin(a)*f.r*.5,sy=-((now/180+i*13)%(f.r*1.2));
      ctx.fillStyle='rgba(255,205,95,'+(.45+.4*Math.sin(a*3)).toFixed(3)+')';
      ctx.beginPath();ctx.arc(sx,sy,.8+Math.random()*.9,0,6.283);ctx.fill();
    }
    ctx.restore();return;
  }
  ctx.save();ctx.translate(f.x,f.y);
  ctx.fillStyle='rgba(255,60,0,.3)';ctx.beginPath();ctx.ellipse(0,0,f.r*1.15,5,0,0,6.283);ctx.fill();
  for(let i=0;i<6;i++){
    const px=(i/5-.5)*f.r*1.3,ph=Math.sin(now/110+i*1.7)*3,hh=Math.max(4,(f.r*.95+ph)*k*(0.75+(now/90+i*7)%1*.3));
    ctx.fillStyle=i%2?'rgba(255,180,30,.8)':'rgba(255,120,10,.85)';
    ctx.beginPath();ctx.moveTo(px-f.r*.3,0);ctx.quadraticCurveTo(px-f.r*.22,-hh*.6,px,-hh);ctx.quadraticCurveTo(px+f.r*.22,-hh*.6,px+f.r*.3,0);ctx.closePath();ctx.fill();
  }
  ctx.fillStyle='rgba(255,230,120,.5)';
  for(let i=0;i<3;i++){const px=(i-1)*f.r*.45;ctx.beginPath();ctx.moveTo(px-2,0);ctx.quadraticCurveTo(px-.5,-f.r*.35*k,px,-f.r*.55*k);ctx.quadraticCurveTo(px+.5,-f.r*.35*k,px+2,0);ctx.fill()}
  ctx.restore();
}
function drawGas(g){
  const k=Math.min(1,g.life/1.2),now=frameNow;
  if(!low){
    ctx.save();ctx.globalAlpha=.42*k;
    for(let i=0;i<4;i++){
      const gx=g.x+Math.sin((now/900)+i*2.4+i)*9,gy=g.y+8-i*15+Math.cos((now/900)+i*2.4+i)*5;
      const rr=13+i*2.2;
      const cols=[['205','245','95',.35],['220','220','75',.32],['175','195','55',.29]][i%3];
      ctx.fillStyle='rgba('+cols[0]+','+cols[1]+','+cols[2]+','+cols[3]+')';
      ctx.beginPath();ctx.arc(gx,gy,rr,0,6.283);ctx.fill();
    }
    ctx.fillStyle='rgba(255,245,200,.16)';
    for(let i=0;i<3;i++){const a=now/800+i*2.2;ctx.beginPath();ctx.arc(g.x+Math.sin(a+i)*12,g.y-4+i*6,14-i*2.5,0,6.283);ctx.fill()}
    ctx.strokeStyle='rgba(205,247,115,.26)';ctx.lineWidth=2;
    for(let i=0;i<3;i++){const a=now/700+i*2.1;ctx.beginPath();ctx.arc(g.x+Math.sin(a)*12,g.y-4+i*6,9+i*3,a,a+2.2);ctx.stroke()}
    ctx.restore();return;
  }
  ctx.save();ctx.globalAlpha=.34*k;ctx.fillStyle='#9ad63c';
  for(let i=0;i<5;i++){const a=now/900+i*2.4;ctx.beginPath();ctx.arc(g.x+Math.sin(a+i)*8,g.y+8-i*13+Math.cos(a*1.3+i)*4,11+i*1.2,0,6.283);ctx.fill()}
  ctx.restore();
}
let chuteGrad=null,woodGrad=null,healthGlow=null,ammoGlow=null;
function crateGrads(){
  if(!chuteGrad){chuteGrad=ctx.createLinearGradient(0,-44,0,-8);chuteGrad.addColorStop(0,'rgba(255,255,255,.98)');chuteGrad.addColorStop(1,'rgba(198,216,240,.82)')}
  if(!woodGrad){woodGrad=ctx.createLinearGradient(-9,-9,9,9);woodGrad.addColorStop(0,'#e3ae63');woodGrad.addColorStop(.5,'#c68a3a');woodGrad.addColorStop(1,'#8a5a22')}
  if(!healthGlow){healthGlow=ctx.createRadialGradient(0,0,0,0,0,8);healthGlow.addColorStop(0,'rgba(255,130,130,.55)');healthGlow.addColorStop(1,'rgba(255,60,60,0)')}
  if(!ammoGlow){ammoGlow=ctx.createRadialGradient(0,0,0,0,0,9);ammoGlow.addColorStop(0,'rgba(255,240,140,.65)');ammoGlow.addColorStop(1,'rgba(255,210,60,0)')}
}
function drawCrate(c){
  ctx.save();ctx.translate(c.x,c.y);
  if(!low){
    crateGrads();
    if(c.chute){
      ctx.fillStyle=chuteGrad;ctx.beginPath();ctx.arc(0,-26,18,Math.PI,0);ctx.fill();
      ctx.strokeStyle='rgba(150,172,205,.7)';ctx.lineWidth=1;
      for(let k=-2;k<=2;k++){ctx.beginPath();ctx.moveTo(0,-44);ctx.quadraticCurveTo(k*6,-36,k*17,-26);ctx.stroke()}
      ctx.strokeStyle='#d3dce8';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-18,-26);ctx.lineTo(-7,-9);ctx.moveTo(18,-26);ctx.lineTo(7,-9);ctx.moveTo(0,-44);ctx.lineTo(0,-9);ctx.stroke();
    }
    ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.ellipse(0,10,10,2.6,0,0,6.283);ctx.fill();
    ctx.fillStyle=woodGrad;ctx.strokeStyle='#6b4410';ctx.lineWidth=2;ctx.fillRect(-9,-9,18,18);ctx.strokeRect(-9,-9,18,18);
    ctx.strokeStyle='rgba(90,55,15,.6)';ctx.lineWidth=1.3;
    ctx.beginPath();ctx.moveTo(-9,-4);ctx.lineTo(9,-4);ctx.moveTo(-9,4);ctx.lineTo(9,4);ctx.stroke();
    ctx.strokeStyle='#8a5a22';ctx.lineWidth=2;
    for(const [sx,sy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ctx.beginPath();ctx.moveTo(sx*7,sy*9);ctx.lineTo(sx*9,sy*9);ctx.lineTo(sx*9,sy*7);ctx.stroke()}
    if(c.type==='health'){
      ctx.fillStyle=healthGlow;ctx.beginPath();ctx.arc(0,0,8,0,6.283);ctx.fill();
      ctx.fillStyle='#fff';ctx.fillRect(-6,-6,12,12);
      ctx.fillStyle='#e53935';ctx.fillRect(-1.8,-5,3.6,10);ctx.fillRect(-5,-1.8,10,3.6);
    }else if(c.type==='util'){
      ctx.fillStyle='rgba(120,230,255,.35)';ctx.beginPath();ctx.arc(0,0,9,0,6.283);ctx.fill();
      ctx.fillStyle='#8ff0ff';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText('⚙',0,5);
    }else{
      ctx.fillStyle=ammoGlow;ctx.beginPath();ctx.arc(0,0,9,0,6.283);ctx.fill();
      ctx.fillStyle='#ffe14a';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.fillText('★',0,5);
    }
    if(c.frozen>0){ctx.fillStyle='rgba(170,225,255,.42)';ctx.fillRect(-9,-9,18,18);ctx.strokeStyle='#e6f7ff';ctx.lineWidth=1.5;ctx.strokeRect(-9,-9,18,18)}
    ctx.restore();return;
  }
  if(c.chute){
    ctx.fillStyle='rgba(255,255,255,.92)';ctx.beginPath();ctx.arc(0,-26,18,Math.PI,0);ctx.fill();
    ctx.strokeStyle='#ddd';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-18,-26);ctx.lineTo(-7,-9);ctx.moveTo(18,-26);ctx.lineTo(7,-9);ctx.moveTo(0,-44);ctx.lineTo(0,-9);ctx.stroke();
  }
  ctx.fillStyle='#c68a3a';ctx.strokeStyle='#6b4410';ctx.lineWidth=2;ctx.fillRect(-9,-9,18,18);ctx.strokeRect(-9,-9,18,18);
  if(c.type==='health'){ctx.fillStyle='#fff';ctx.fillRect(-6,-6,12,12);ctx.fillStyle='#e53935';ctx.fillRect(-1.8,-5,3.6,10);ctx.fillRect(-5,-1.8,10,3.6)}
  else if(c.type==='util'){ctx.fillStyle='#8ff0ff';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText('⚙',0,5)}
  else{ctx.fillStyle='#ffe14a';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.fillText('★',0,5)}
  if(c.frozen>0){ctx.fillStyle='rgba(170,225,255,.42)';ctx.fillRect(-9,-9,18,18);ctx.strokeStyle='#e6f7ff';ctx.lineWidth=1.5;ctx.strokeRect(-9,-9,18,18)}
  ctx.restore();
}
let graveGrad=null;
function drawGrave(g){
  ctx.save();ctx.translate(g.x,g.y);
  if(!low){
    ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(0,8.5,7,2,0,0,6.283);ctx.fill();
    if(!graveGrad){graveGrad=ctx.createLinearGradient(-6,-8,6,8);graveGrad.addColorStop(0,'#d9dee4');graveGrad.addColorStop(.5,'#aeb4bc');graveGrad.addColorStop(1,'#7c828a')}
    ctx.fillStyle=graveGrad;ctx.strokeStyle='#555';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(-6,8);ctx.lineTo(-6,-3);ctx.arc(0,-3,6,Math.PI,0);ctx.lineTo(6,8);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.38)';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(-4.4,7);ctx.lineTo(-4.4,-2.6);ctx.arc(0,-3,4.4,Math.PI,0);ctx.stroke();
    ctx.fillStyle='rgba(90,140,60,.3)';ctx.beginPath();ctx.ellipse(-3.2,7.2,2.6,1.1,0,0,6.283);ctx.fill();
    ctx.fillStyle=TC[g.team];ctx.fillRect(-1,-6,2,9);ctx.fillRect(-3.5,-3,7,2);
    ctx.restore();return;
  }
  ctx.fillStyle='#aeb4bc';ctx.strokeStyle='#555';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(-6,8);ctx.lineTo(-6,-3);ctx.arc(0,-3,6,Math.PI,0);ctx.lineTo(6,8);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=TC[g.team];ctx.fillRect(-1,-6,2,9);ctx.fillRect(-3.5,-3,7,2);
  ctx.restore();
}
let waterGrad=null,waterGradKey='',waterXs=new Float32Array(96),waterYs=new Float32Array(96);
function drawWater(t,lv){
  const wl=lv===undefined?WATER:lv;
  const sc=S(),pad=90;
  const vx0=Math.max(0,cam.x-innerWidth/(2*sc)-pad),vx1=Math.min(W,cam.x+innerWidth/(2*sc)+pad);
  const ws=low?60:44;
  const xa=Math.max(0,Math.floor(vx0/ws)*ws),xb=Math.min(W,Math.ceil(vx1/ws)*ws);
  const n=Math.max(2,Math.floor((xb-xa)/ws)+1);
  if(waterXs.length<n){waterXs=new Float32Array(n+8);waterYs=new Float32Array(n+8)}
  for(let k=0;k<n;k++){const x=xa+k*ws;waterXs[k]=x;waterYs[k]=wl+Math.sin(x/60+t*2)*4+Math.sin(x/23-t*3)*2}
  const tailX=xb,tailY=wl+Math.sin(xb/60+t*2)*4+Math.sin(xb/23-t*3)*2,xh=tailX;
  if(low){
    ctx.fillStyle='rgba(25,105,200,.74)';ctx.beginPath();ctx.moveTo(waterXs[0],H);
    for(let k=0;k<n;k++)ctx.lineTo(waterXs[k],waterYs[k]);
    ctx.lineTo(tailX,tailY);ctx.lineTo(tailX,H);ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=2;ctx.beginPath();
    for(let k=0;k<n;k++){const x=waterXs[k],y=waterYs[k];k?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();
    return;
  }
  if(!waterGrad||waterGradKey!==H+'|'+wl){waterGradKey=H+'|'+wl;waterGrad=ctx.createLinearGradient(0,wl-8,0,H);waterGrad.addColorStop(0,'rgba(56,156,228,.58)');waterGrad.addColorStop(.3,'rgba(24,108,190,.8)');waterGrad.addColorStop(1,'rgba(6,35,86,.95)')}
  const g=waterGrad;
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(waterXs[0],H);
  for(let k=0;k<n;k++)ctx.lineTo(waterXs[k],waterYs[k]);
  ctx.lineTo(tailX,tailY);ctx.lineTo(tailX,H);ctx.fill();
  ctx.strokeStyle='rgba(120,205,255,.18)';ctx.lineWidth=1.4;
  for(let k=1;k<=3;k++){ctx.beginPath();for(let i=0;i<n;i++){const x=waterXs[i],y=wl+k*11+Math.sin(x/(48+k*9)+t*(1.3+k*.2))*3+Math.sin(x/21-t*2)*1.5;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}
  ctx.strokeStyle='rgba(195,238,255,.62)';ctx.lineWidth=2;ctx.beginPath();
  for(let i=0;i<n;i++){const x=waterXs[i],y=waterYs[i];i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();
  ctx.globalCompositeOperation='lighter';
  const n2=Math.max(12,Math.min(38,Math.round(W/60)));
  for(let k=0;k<n2;k++){
    const sx=((k*173.3+t*46)%(W+60))-30;
    const sy=wl+8+((k*53.7+t*13)%Math.max(24,H-wl-16));
    const a=.07+.15*(.5+.5*Math.sin(t*3+k*1.7));
    ctx.fillStyle='rgba(225,247,255,'+a.toFixed(3)+')';
    ctx.beginPath();ctx.ellipse(sx,sy,5+(k*7)%6,1.1,0,0,6.283);ctx.fill();
  }
  ctx.globalCompositeOperation='source-over';
}
function drawCloud(c){
  if(!low&&cloudSprite){
    const w=220*c.s,h=130*c.s;
    ctx.save();ctx.globalAlpha=.88;ctx.drawImage(cloudSprite,c.x-w/2,c.y-h*.62,w,h);
    ctx.restore();return;
  }
  ctx.fillStyle=skyT.cloud;
  for(let k=0;k<4;k++){ctx.beginPath();ctx.ellipse(c.x+(k-1.5)*30*c.s,c.y+Math.sin(k*1.7)*7*c.s,42*c.s,19*c.s,0,0,6.283);ctx.fill()}
}
function draw(){
  if(state==='replay'){if(rep)drawReplay();return}
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#0b1530';ctx.fillRect(0,0,cv.width,cv.height);
  const s=S();ctx.setTransform(dpr*s,0,0,dpr*s,dpr*(innerWidth/2-cam.x*s),dpr*(innerHeight/2-cam.y*s));
  ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
  if(shake>0&&!REDUCE_MOTION){const mk=motion===0?0:motion===1?.45:1;if(mk>0)ctx.translate((Math.random()-.5)*shake*mk,(Math.random()-.5)*shake*mk);}
  const sc0=S(),mp=96;
  const vx0=Math.max(0,Math.floor(cam.x-innerWidth/(2*sc0)-mp)),vy0=Math.max(0,Math.floor(cam.y-innerHeight/(2*sc0)-mp));
  const vx1=Math.min(W,Math.ceil(cam.x+innerWidth/(2*sc0)+mp)),vy1=Math.min(H,Math.ceil(cam.y+innerHeight/(2*sc0)+mp));
  const vw=vx1-vx0,vh=vy1-vy0;
  if(bg&&vw>0&&vh>0)ctx.drawImage(bg,vx0,vy0,vw,vh,vx0,vy0,vw,vh);
  if(!low){ctx.save();ctx.translate((cam.x-W/2)*.45,(cam.y-H/2)*.45);for(const c of clouds)drawCloud(c);ctx.restore()}
  if(terrain&&vw>0&&vh>0)ctx.drawImage(terrain,vx0,vy0,vw,vh,vx0,vy0,vw,vh);
  for(const g of graves)drawGrave(g);
  for(const c of crates)drawCrate(c);
  for(const b of barrels)drawBarrel(b);
  for(const f of fires)drawFire(f);
  for(const w of worms)if(w.alive)drawWorm(w);
  for(const w of worms)if(w.alive&&w.poison>0){ctx.fillStyle='#b9f06a';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText('☠'+w.poison,w.x,w.y-26)}
  for(const g of gas)drawGas(g);
  if(cur&&cur.alive&&state==='aim'){
    const w=cur,dx=w.dir*Math.cos(w.aim),dy=-Math.sin(w.aim);
    ctx.save();ctx.translate(w.x,w.y-2);ctx.rotate(Math.atan2(dy,dx));
    if(wpn==='bazooka'){ctx.fillStyle='#5b6670';ctx.fillRect(2,-3.5,26,7);ctx.fillStyle='#2f363c';ctx.fillRect(24,-4.5,5,9);if(!low){const mg=ctx.createLinearGradient(0,-3.5,0,3.5);mg.addColorStop(0,'rgba(255,255,255,.35)');mg.addColorStop(.45,'rgba(255,255,255,0)');mg.addColorStop(1,'rgba(0,0,0,.3)');ctx.fillStyle=mg;ctx.fillRect(2,-3.5,26,7);ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=.7;ctx.strokeRect(2,-3.5,26,7)}}
    else if(wpn==='shotgun'||wpn==='uzi'){ctx.fillStyle='#4a3a2a';ctx.fillRect(2,-2.5,10,5);ctx.fillStyle='#999';ctx.fillRect(10,-1.5,20,3);if(!low){ctx.fillStyle='rgba(255,255,255,.2)';ctx.fillRect(10,-1.5,20,.9);ctx.strokeStyle='rgba(0,0,0,.3)';ctx.lineWidth=.6;ctx.strokeRect(10,-1.5,20,3)}}
    ctx.restore();
    if(TARGETED.includes(wpn)&&target){
      const pu=1+Math.sin(frameNow/120)*.15;
      ctx.save();ctx.translate(target.x,target.y);ctx.scale(pu,pu);
      if(!low){const tm=frameNow/1000;ctx.save();ctx.rotate(tm*.9);ctx.setLineDash([5,9]);ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(0,0,27,0,6.283);ctx.stroke();ctx.restore()}
      if(wpn==='airstrike'){
        ctx.strokeStyle='#ff5252';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,16,0,6.283);ctx.moveTo(-24,0);ctx.lineTo(24,0);ctx.moveTo(0,-24);ctx.lineTo(0,24);ctx.stroke();
        ctx.setLineDash([6,6]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-target.y/pu);ctx.lineTo(0,-24);ctx.stroke();ctx.setLineDash([]);
      }else if(wpn==='homing'){
        ctx.strokeStyle='#b388ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,18,0,6.283);ctx.stroke();
        ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,9,0,6.283);ctx.stroke();
        for(let a=0;a<4;a++){const an=.785+a*1.5708;ctx.beginPath();ctx.moveTo(Math.cos(an)*20,Math.sin(an)*20);ctx.lineTo(Math.cos(an)*27,Math.sin(an)*27);ctx.stroke()}
      }else if(wpn==='seeker'){
        ctx.strokeStyle='#ffd54a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,20,0,6.283);ctx.stroke();
        ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,10,0,6.283);ctx.stroke();
        for(let a=0;a<8;a++){const an=a*.785;ctx.beginPath();ctx.moveTo(Math.cos(an)*23,Math.sin(an)*23);ctx.lineTo(Math.cos(an)*30,Math.sin(an)*30);ctx.stroke()}
      }else{
        ctx.strokeStyle='#7ee8ff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,8,9.5,0,0,6.283);ctx.stroke();ctx.beginPath();ctx.arc(0,0,18,0,6.283);ctx.stroke();
      }
      ctx.restore();
    }
    if((!TARGETED.includes(wpn)||wpn==='homing'||wpn==='seeker')&&!AIMLESS.includes(wpn)){
      ctx.strokeStyle='#ffe14a';ctx.lineWidth=2;const cx=w.x+dx*70,cy=w.y-2+dy*70;
      ctx.beginPath();ctx.arc(cx,cy,8,0,6.283);ctx.moveTo(cx-13,cy);ctx.lineTo(cx+13,cy);ctx.moveTo(cx,cy-13);ctx.lineTo(cx,cy+13);ctx.stroke();
    }
    if((guide||w.laserSight)&&GUIDE_V[wpn]&&((wpn!=='homing'&&wpn!=='seeker'&&wpn!=='drone')||target)){
      const paths=aimPaths(w,dx,dy,wpn,power,target);
      if(w.laserSight&&paths.length){
        ctx.strokeStyle='rgba(255,60,60,.85)';ctx.lineWidth=1.5;
        for(const pts of paths){if(pts.length){ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.stroke();const lp=pts[pts.length-1];ctx.fillStyle='#ff5252';ctx.beginPath();ctx.arc(lp[0],lp[1],3,0,6.283);ctx.fill()}}
      }
      if(guide){
        for(const pts of paths){
          if(!pts.length)continue;
          if(!low){ctx.strokeStyle='rgba(255,225,74,.22)';ctx.lineWidth=1.2;ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.stroke()}
          for(let k=0;k<pts.length;k++){ctx.globalAlpha=Math.max(.06,.55-k/pts.length*.45);ctx.fillStyle='#ffe14a';ctx.beginPath();ctx.arc(pts[k][0],pts[k][1],low?2.2:2.6,0,6.283);ctx.fill()}
          ctx.globalAlpha=1;
        }
      }
    }
    if(charging){for(let k=0;k<=10;k++){if(k/10>power)break;if(!low){ctx.globalAlpha=.18;ctx.fillStyle='#ffe14a';ctx.beginPath();ctx.arc(w.x+dx*(22+k*7),w.y-2+dy*(22+k*7),(2+k*.35)*1.9,0,6.283);ctx.fill();ctx.globalAlpha=1}ctx.fillStyle='hsl('+(60-k*6)+',100%,55%)';ctx.beginPath();ctx.arc(w.x+dx*(22+k*7),w.y-2+dy*(22+k*7),2+k*.35,0,6.283);ctx.fill()}}
    const bob=Math.sin(frameNow/180)*4;
    ctx.fillStyle=TC[w.team];ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(w.x,w.y-44+bob);ctx.lineTo(w.x-8,w.y-56+bob);ctx.lineTo(w.x+8,w.y-56+bob);ctx.closePath();ctx.fill();ctx.stroke();
  }
  if(cur&&cur.alive&&humanTurn()&&(state==='aim'||(state==='settle'&&retreat>0))){
    const fw=34,sau=cur.sau>0,f=Math.max(0,sau?cur.sau/SAU_F:cur.fuel/FUEL);
    ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(cur.x-fw/2-1,cur.y-68,fw+2,6);
    ctx.fillStyle=f>.35?(sau?'#5ee7ff':'#ffd54a'):'#ff6b6b';ctx.fillRect(cur.x-fw/2,cur.y-67,fw*f,4);
  }
  for(const h of munchHelos)drawMunch(h);
  for(const p of proj)drawProj(p);
  for(const m of muzzles){const a=Math.max(0,m.t/m.max);ctx.save();ctx.translate(m.x,m.y);ctx.rotate(m.ang);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;const mg=ctx.createRadialGradient(0,0,0,0,0,22);mg.addColorStop(0,'rgba(255,244,190,'+(.9*a)+')');mg.addColorStop(1,'rgba(255,170,70,0)');ctx.fillStyle=mg;ctx.beginPath();ctx.arc(0,0,22,0,6.283);ctx.fill();ctx.fillStyle='rgba(255,248,210,'+(.9*a)+')';ctx.beginPath();ctx.moveTo(1,-3);ctx.lineTo(14+Math.random()*5,0);ctx.lineTo(1,3);ctx.closePath();ctx.fill();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.restore()}
  for(const t of tracers){ctx.globalAlpha=t.t/.12;if(!low&&!med){ctx.strokeStyle='rgba(255,190,80,.4)';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(t.x1,t.y1);ctx.lineTo(t.x2,t.y2);ctx.stroke()}ctx.strokeStyle='#fff7b0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(t.x1,t.y1);ctx.lineTo(t.x2,t.y2);ctx.stroke();ctx.globalAlpha=1}
  for(const b of bolts){
    ctx.globalAlpha=Math.max(0,b.t/.38);
    if(!low){ctx.strokeStyle='rgba(160,210,255,.45)';ctx.lineWidth=6;ctx.beginPath();b.segs.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()}
    ctx.strokeStyle='#f2f9ff';ctx.lineWidth=2;ctx.beginPath();b.segs.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
    ctx.globalAlpha=1;
  }
  for(const r of rings){const rt=Math.max(0,Math.min(1,r.t));if(!low){ctx.globalAlpha=(1-rt)*.22;ctx.strokeStyle='#ffb347';ctx.lineWidth=10*(1-rt)+2;ctx.beginPath();ctx.arc(r.x,r.y,r.r0+(r.r1-r.r0)*rt,0,6.283);ctx.stroke();ctx.globalAlpha=(1-rt)*.75;ctx.strokeStyle='#fff';ctx.lineWidth=2.6*(1-rt)+1;ctx.beginPath();ctx.arc(r.x,r.y,r.r0+(r.r1-r.r0)*rt,0,6.283);ctx.stroke()}else{ctx.globalAlpha=(1-rt)*.7;ctx.strokeStyle='#fff';ctx.lineWidth=4*(1-rt)+1;ctx.beginPath();ctx.arc(r.x,r.y,r.r0+(r.r1-r.r0)*rt,0,6.283);ctx.stroke()}}
  ctx.globalAlpha=1;
  for(const p of parts){const pa=Math.max(0,Math.min(1,p.life/p.max));if(!low&&!med&&p.s>2.4){ctx.globalAlpha=pa*.18;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.s*1.8,0,6.283);ctx.fill()}ctx.globalAlpha=pa;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.s,0,6.283);ctx.fill()}
  ctx.globalAlpha=.8;ctx.fillStyle=gnd.leaf;
  if(!low)for(const l of leaves){ctx.save();ctx.translate(l.x,l.y);ctx.rotate(l.p);ctx.beginPath();ctx.ellipse(0,0,l.s*1.6,l.s*.7,0,0,6.283);ctx.fill();ctx.restore()}
  ctx.globalAlpha=1;
  if(weather===1||weather===3){ctx.strokeStyle='rgba(190,215,255,.45)';ctx.lineWidth=2;ctx.beginPath();for(const r of rain){ctx.moveTo(r.x,r.y);ctx.lineTo(r.x-wind*1.6,r.y-r.l)}ctx.stroke()}
  if(weather===2){ctx.fillStyle='rgba(255,255,255,.85)';for(const s of snow){ctx.beginPath();ctx.arc(s.x,s.y,s.s,0,6.283);ctx.fill()}}
  if(!low)for(const f of fireflies){const a=.4+Math.sin(f.p*2.3)*.35;ctx.globalAlpha=Math.max(.06,a);ctx.fillStyle='#ffe98a';ctx.beginPath();ctx.arc(f.x,f.y,2.2,0,6.283);ctx.fill();ctx.globalAlpha=Math.max(.03,a*.35);ctx.beginPath();ctx.arc(f.x,f.y,5,0,6.283);ctx.fill()}
  ctx.globalAlpha=1;
  const t=frameNow/1000;drawWater(t);
  ctx.font='bold 18px '+FONT;ctx.textAlign='center';
  for(const tx of texts){ctx.globalAlpha=Math.min(1,tx.t);ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillText(tx.txt,tx.x+1,tx.y+1);ctx.fillStyle=tx.c;ctx.fillText(tx.txt,tx.x,tx.y)}
  ctx.globalAlpha=1;
  ctx.restore();
  if(flashFx>.01){ctx.setTransform(dpr,0,0,dpr,0,0);const fa=Math.min(.5,flashFx*.5);const fg=ctx.createRadialGradient(innerWidth/2,innerHeight/2,0,innerWidth/2,innerHeight/2,Math.max(innerWidth,innerHeight)*.72);fg.addColorStop(0,'rgba(255,242,200,'+fa+')');fg.addColorStop(.6,'rgba(255,190,110,'+(fa*.45)+')');fg.addColorStop(1,'rgba(255,150,60,0)');ctx.fillStyle=fg;ctx.fillRect(0,0,innerWidth,innerHeight)}
  if(radar&&crates.length&&state!=='menu'&&state!=='replay'){
    const rs=S();ctx.setTransform(dpr,0,0,dpr,0,0);
    for(const c of crates){
      const sx=innerWidth/2+(c.x-cam.x)*rs,sy=innerHeight/2+(c.y-cam.y)*rs;
      if(sx>26&&sx<innerWidth-26&&sy>26&&sy<innerHeight-26)continue;
      const mx=Math.max(26,Math.min(innerWidth-26,sx)),my=Math.max(26,Math.min(innerHeight-26,sy)),a=Math.atan2(sy-my,sx-mx);
      ctx.save();ctx.translate(mx,my);ctx.rotate(a);ctx.fillStyle='rgba(255,209,84,.92)';ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-8,-7);ctx.lineTo(-8,7);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(60,40,0,.7)';ctx.lineWidth=2;ctx.stroke();ctx.restore();
    }
  }
  if(vig&&!low){ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(vig,0,0,cv.width,cv.height)}
  if(killFeed.length&&state!=='menu'){
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.font='bold 13px '+FONT;ctx.textAlign='left';
    let yy=innerHeight*.32;
    for(const k of killFeed){if(k.life<=0)continue;
      const a=Math.min(1,k.life);
      ctx.globalAlpha=a*.85;ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(14,yy-13,150,18);
      ctx.fillStyle=k.c;ctx.fillText('☠ '+k.t,20,yy);
      yy+=20}
    ctx.globalAlpha=1;
  }
}
function buildTeams(){
  const te=$('#teams');te.innerHTML='';barEls=[];nameEls=[];chipEls=[];
  for(let t=0;t<teamCount;t++){
    const d=document.createElement('div');d.className='team';
    const s=document.createElement('span');s.style.color=TC[t];s.textContent=TN[t];
    const b=document.createElement('div');b.className='bar';
    const i=document.createElement('i');i.style.background=TC[t];i.style.width='100%';
    b.appendChild(i);d.appendChild(s);d.appendChild(b);te.appendChild(d);
    nameEls.push(s);barEls.push(i);chipEls.push(d);
  }
  te.className='t'+teamCount;
  hudPrev.tN=[];hudPrev.tBar=[];hudPrev.tAct=[];hudPrev.sd=null;hudPrev.hot=null;
}
const el={time:$('#time'),wf:$('#wf'),wt:$('#wtxt'),fire:$('#fire'),sd:$('#sd'),tip:$('#tip')};
let statsWasPaused=false,logWasPaused=false;
function renderGameLog(){
  const pre=$('#gamelogText'),info=$('#gamelogInfo');if(!pre)return;
  if(!gameLog.length){pre.textContent='No gameplay recorded yet — start a match and GrubGameLog will track every turn, shot, blast, damage event and rule change.';if(info)info.textContent='Empty log';return}
  pre.textContent=gameLogText();
  if(info)info.textContent=gameLog.length+' entries · '+turnNo+' turns · mode '+gameMode+(matchMod?' · '+matchMod.n:'');
}
function openGameLog(){
  const box=$('#gamelog');if(!box)return;
  logWasPaused=paused;
  if(state!=='menu'&&!paused){paused=true;charging=false;power=0;$('#fire').classList.remove('on');$('#pause').textContent='▶'}
  renderGameLog();box.classList.remove('hide');
}
function closeGameLog(){
  const box=$('#gamelog');if(!box)return;box.classList.add('hide');
  if(state!=='menu'){paused=logWasPaused;$('#pause').textContent=paused?'▶':'⏸'}
}
function copyGameLog(){
  const text=gameLogText();
  const done=()=>tip('📜 GrubGameLog copied',2.2);
  const fallback=()=>{const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done()}catch(e){tip('Copy failed — try Download',2.4)}ta.remove()};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(done).catch(fallback);else fallback();
}
function downloadGameLog(){
  const blob=new Blob([gameLogText()],{type:'text/plain;charset=utf-8'});
  const u=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=u;a.download='grub-gamelog-'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.txt';
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);
  tip('📜 GrubGameLog downloaded',2.2);
}
function closeStats(){$('#records').classList.add('hide');if(state!=='menu')paused=statsWasPaused;$('#pause').textContent=paused?'▶':'⏸'}
function openStats(){statsWasPaused=paused;if(state!=='menu'){if(!paused){paused=true;charging=false;power=0;$('#fire').classList.remove('on')}$('#pause').textContent='▶'}
  const rb=$('#records');if(!rb)return;
  let rows='';
  for(let t=0;t<teamCount;t++){const ms=matchStats[t]||{dmg:0,kills:0,shots:0,crates:0,healed:0};let hp=0,alive=0;for(const w of worms)if(w.team===t&&w.alive){hp+=w.hp;alive++}rows+='<tr><td style="color:'+TC[t]+'">'+esc(TN[t])+'</td><td>'+alive+' alive</td><td>'+Math.round(hp)+' HP</td><td>'+Math.round(ms.dmg)+' dmg</td><td>'+ms.kills+' kills</td><td>'+ms.shots+' shots</td><td>'+ms.crates+' crates</td></tr>'}
  $('#recBody').innerHTML='<h2>📊 This match</h2><table>'+rows+'</table><h2>🗓️ Match modifier</h2><p style="font-size:13px">'+(matchMod?esc(matchMod.n)+' — '+esc(matchMod.desc):'None this match')+'</p>'+recordsHtml();
  rb.classList.remove('hide');if(!paused){paused=true;charging=false;power=0}$('#pause').textContent='▶';
}
function recordsHtml(){
  const all=loadAllTime();let keys=Object.keys(all).sort();
  if(!keys.length)return '<p style="font-size:13px;opacity:.75">No completed matches yet — finish a match to start your record.</p>';
  let h='<h2>🏆 All-time</h2>';
  for(const k of keys){const r=all[k];h+='<p style="font-size:13px">'+k.replace('-',' teams × ')+' grubs · '+r.matches+' match'+(r.matches===1?'':'es')+(r.draws?' · '+r.draws+' draws':'')+' · wins: '+r.wins.join('-')+'</p>'}
  return h;
}
let mmCache=null,mmT=0;
function mmRefresh(){
  const c=$('#minimap');if(!c||!terrain)return;
  const mw=c.width,mh=c.height;
  if(!mmCache){mmCache=document.createElement('canvas');mmCache.width=mw;mmCache.height=mh}
  const g=mmCache.getContext('2d');g.fillStyle='rgba(56,84,140,.9)';g.fillRect(0,0,mw,mh);
  const sx=mw/W,sy=mh/H;
  const step=Math.max(4,Math.round(W/mw));
  g.fillStyle='#7acb66';
  for(let x=0;x<W;x+=step){let surf=H;for(let y=0;y<H;y+=4){if(solid(x,y)){surf=y;break}}g.fillRect(x*sx,surf*sy,Math.max(1,step*sx),Math.max(1,(H-surf)*sy))}
}
function drawMinimap(dt){
  const c=$('#minimap');if(!c)return;
  const panOpen=wepPan&&!wepPan.classList.contains('hide');
  const show=minimapOn&&!panOpen&&state!=='menu'&&state!=='replay'&&terrain;
  c.classList.toggle('hide',!show);const st=$('#mstats');if(st)st.classList.toggle('hide',!show);
  if(!show)return;
  mmT-=dt;if(mmT<=0){mmT=.5;mmRefresh()}
  const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);
  if(mmCache)g.drawImage(mmCache,0,0);
  const sx=c.width/W,sy=c.height/H;
  g.fillStyle='rgba(79,195,247,.5)';g.fillRect(0,WATER*sy,c.width,2);
  for(const w of worms){if(!w.alive)continue;g.fillStyle=w===cur?'#fff':TC[w.team];g.beginPath();g.arc(w.x*sx,w.y*sy,w===cur?3.2:2.4,0,6.283);g.fill()}
  for(const cr of crates){g.fillStyle='#ffd54a';g.fillRect(cr.x*sx-1.5,cr.y*sy-1.5,3,3)}
  if(target&&TARGETED.includes(wpn)){g.strokeStyle='#ff5252';g.lineWidth=1.6;g.beginPath();g.arc(target.x*sx,target.y*sy,5,0,6.283);g.stroke()}
  const vw=innerWidth/S(),vh=innerHeight/S();
  g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.4;g.strokeRect((cam.x-vw/2)*sx,(cam.y-vh/2)*sy,vw*sx,vh*sy);
}
(function(){const mm=$('#minimap');if(mm)mm.addEventListener('pointerdown',e=>{e.preventDefault();const r=mm.getBoundingClientRect();cam.x=Math.max(W*0.05,Math.min(W*0.95,(e.clientX-r.left)/r.width*W));cam.y=Math.max(H*0.08,Math.min(H*0.95,(e.clientY-r.top)/r.height*H));camManual=true;camClamp()});const ms=$('#mstats');if(ms)ms.addEventListener('click',()=>{openStats()})})();
const hudPrev={wfL:'',wfW:'',wt:null,sd:null,hot:null,xd:null,iv:null,sh:null,tN:[],tBar:[],tAct:[],p:null,tip:null,replay:null,tlow:null,ready:null,retreat:null,chp:null};
function hud(){
  if(state==='menu'){return}
  const rb=$('#replay');if(rb){const rh=!(lastMovie&&!rec);if(hudPrev.replay!==rh){hudPrev.replay=rh;rb.classList.toggle('hide',rh)}}
  const db=$('#dailyBadge');
  if(db){const don=gameMode==='daily'&&(state==='aim'||state==='settle');db.classList.toggle('hide',!don);if(don){const left=Math.max(0,DAILY_SHOTS-shotsFired);const txt='🎯 DAILY SHOT · '+left+' shot'+(left===1?'':'s')+' left';if(db.textContent!==txt)db.textContent=txt}}
  if(state==='replay'){el.time.textContent='🎬';el.sd.textContent='';hudPrev.sd='';el.sd.classList.remove('hot');hudPrev.hot=null;return}
  {const tt=state==='aim'?(readyT>0?String(Math.ceil(readyT)):String(Math.ceil(turnTime))):'–';if(el.time.textContent!==tt)el.time.textContent=tt}
  const readyCls=state==='aim'&&readyT>0,retreatCls=state==='aim'&&readyT<=0&&retreat>0;
  if(hudPrev.ready!==readyCls){hudPrev.ready=readyCls;el.time.classList.toggle('ready',readyCls)}
  if(hudPrev.retreat!==retreatCls){hudPrev.retreat=retreatCls;el.time.classList.toggle('retreat',retreatCls)}
  const tl=state==='aim'&&readyT<=0&&turnTime<=5;if(hudPrev.tlow!==tl){hudPrev.tlow=tl;el.time.classList.toggle('low',tl)}
  const chp=$('#curHp');
  if(chp){const ok=state==='aim'&&cur&&cur.alive;const ct=ok?(cur.name+'  '+Math.max(0,Math.round(cur.hp))+' HP'):'';if(hudPrev.chp!==ct){hudPrev.chp=ct;chp.textContent=ct;if(ok)chp.style.color=TC[cur.team]}chp.classList.toggle('hide',!ok)}
  const mw=Math.min(50,Math.abs(wind)/Math.max(1,windCap())*50);const wfL=wind>=0?'50%':(50-mw)+'%',wfW=mw+'%';
  if(hudPrev.wfL!==wfL){hudPrev.wfL=wfL;el.wf.style.left=wfL}
  if(hudPrev.wfW!==wfW){hudPrev.wfW=wfW;el.wf.style.width=wfW}
  const wtTxt='WIND '+(wind<0?'◀ ':'')+Math.abs(wind)+(wind>0?' ▶':'');
  if(hudPrev.wt!==wtTxt){hudPrev.wt=wtTxt;el.wt.textContent=wtTxt}
  const hot=turnNo>=sdTurn;const sdTxt=hot?'🌊 SUDDEN DEATH':'TURN '+turnNo;if(hudPrev.sd!==sdTxt){hudPrev.sd=sdTxt;el.sd.textContent=sdTxt}if(hudPrev.hot!==hot){hudPrev.hot=hot;el.sd.classList.toggle('hot',hot)}
  const hs=state==='aim'||state==='settle';
  const xdh=!(dmgBoost&&hs),ivh=!(cur&&cur.invuln&&hs),shh=!(cur&&cur.shield&&hs);
  if(hudPrev.xd!==xdh){hudPrev.xd=xdh;$('#xd').classList.toggle('hide',xdh)}
  if(hudPrev.iv!==ivh){hudPrev.iv=ivh;$('#iv').classList.toggle('hide',ivh)}
  if(hudPrev.sh!==shh){hudPrev.sh=shh;$('#sh').classList.toggle('hide',shh)}
  for(let t=0;t<teamCount;t++){
    const nt=TN[t]+(wins[t]?' '+wins[t]:'');if(nameEls[t]&&hudPrev.tN[t]!==nt){hudPrev.tN[t]=nt;nameEls[t].textContent=nt}
    if(barEls[t]){let s=0;for(const w of worms)if(w.team===t)s+=w.hp;const bw=Math.min(100,s/(perTeam*maxHP)*100)+'%';if(hudPrev.tBar[t]!==bw){hudPrev.tBar[t]=bw;barEls[t].style.width=bw}}
    if(chipEls[t]){const ac=t===turnTeam&&state!=='over';if(hudPrev.tAct[t]!==ac){hudPrev.tAct[t]=ac;chipEls[t].classList.toggle('act',ac)}}
  }
  const pp=(power*100)+'%';if(hudPrev.p!==pp){hudPrev.p=pp;el.fire.style.setProperty('--p',pp)}
  let m='';
  if(paused)m='⏸ PAUSED';
  else if(state==='aim'&&readyT>0)m='⏳ READY — '+Math.ceil(readyT)+'s';
  else if(curBouncer&&humanTurn())m='🪲 Press FIRE to detonate the Bouncer Bug!';
  else if(curDet&&humanTurn())m=curDet.type==='stinkbug'?(curDet.stage===0?'🪳 Press FIRE to spray the gas!':'🪳 Press FIRE to blow it up!'):curDet.type==='elder'?'🧓 Press FIRE to detonate the Grub Elder!':curDet.type==='cake'?'🎂 Press FIRE to blow up the cake!':'☄️ Press FIRE to detonate the comet ball!';
  else if(state==='aim'&&humanTurn()&&wpn==='comet')m='☄️ Hold FIRE to charge — release to throw the Comet Fist; tap FIRE mid-air to detonate';
  else if(tipT>0)m=tipMsg;
  else if(state==='aim'&&humanTurn()&&TARGETED.includes(wpn)&&!target)m=(wpn==='homing'||wpn==='seeker')?'Tap the map to mark a target, then hold FIRE':'Tap the map to pick a spot, then press FIRE';
  else if(state==='aim'&&humanTurn()&&TARGETED.includes(wpn)&&target)m='Press FIRE';
  if(m!==el.tip.textContent)el.tip.textContent=m;
  const on=!!m;if(hudPrev.tip!==on){hudPrev.tip=on;el.tip.classList.toggle('on',on)}
}


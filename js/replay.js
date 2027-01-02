/* Grub Blasters v3.0.0 — turn replay + GIF export, extracted verbatim. */
/* ---------- replay ---------- */
function startRec(){
  rec={t:0,acc:.05,ev:[],frames:[],base:terrain?capCanvas(terrain):null};
}
function tickRec(dt){
  rec.t+=dt;rec.acc+=dt;
  while(rec.acc>=.05){
    rec.acc-=.05;
    rec.frames.push({t:rec.t-rec.acc,
      wm:worms.map(w=>({...w})),pj:proj.map(p=>({...p})),ba:barrels.map(b=>({...b})),cr:crates.map(c=>({...c})),gv:graves.map(g=>({...g})),
      fi:fires.map(f=>({...f})),ga:gas.map(g=>({...g})),bo:bolts.map(b=>({segs:b.segs,t:b.t})),water:WATER,cam:{x:cam.x,y:cam.y,z:cam.z}});
    if(rec.frames.length>500){finishRec();return}
  }
}
function finishRec(){
  if(!rec)return;
  if(rec.frames.length>2){rec.dur=rec.t;rec.autoPlayed=false;lastMovie=rec}
  rec=null;
}
function downloadReplay(){
  if(!lastMovie||!lastMovie.frames||lastMovie.frames.length<3){alert('No replay yet — fire a shot first.');return}
  const out={v:1,dur:lastMovie.dur,ev:lastMovie.ev,frames:lastMovie.frames,base:lastMovie.base?lastMovie.base.toDataURL('image/png'):null};
  const blob=new Blob([JSON.stringify(out)],{type:'application/json'});
  const u=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=u;a.download='grub-replay-'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.json';
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);
}
function openReplayExport(){
  if(!lastMovie||!lastMovie.frames||lastMovie.frames.length<3){alert('No replay yet — fire a shot first.');return}
  $('#replayExport').classList.remove('hide');
}
function closeReplayExport(){ $('#replayExport').classList.add('hide'); }
function recordReplayGif(opts){
  if(!lastMovie||!lastMovie.frames||lastMovie.frames.length<3){alert('No replay yet — fire a shot first.');return}
  closeReplayExport();
  toggleSettings(false);
  if(rep)stopReplay(false);
  const from=state;
  if(!startReplay(lastMovie,from)){alert('Could not start replay.');return}
  const width=opts.width;
  const height=Math.max(2,Math.round(width*(cv.height/cv.width)));
  const frames=[]; const period=1000/opts.fps; let last=0; const MAXF=400;
  const timer=setInterval(()=>{
    if(!rep){
      clearInterval(timer);
      if(!frames.length){tip('No frames captured',2);return}
      const bytes=gifEncode(frames,width,height,Math.round(100/opts.fps),opts.loop);
      const blob=new Blob([bytes],{type:'image/gif'});
      const u=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=u;a.download='grub-replay-'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.gif';
      document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);
      tip('🎞️ GIF exported — '+Math.max(1,Math.round(bytes.length/1024))+' KB',3);
      return;
    }
    if(performance.now()-last<period)return;
    if(frames.length>=MAXF){tip('🎞️ Frame limit — replay truncated',2);stopReplay(false);return}
    last=performance.now();
    const off=document.createElement('canvas');off.width=width;off.height=height;
    const g=off.getContext('2d');g.drawImage(cv,0,0,width,height);
    try{frames.push(g.getImageData(0,0,width,height).data)}catch(e){}
  },25);
  tip('🎞️ Recording replay for GIF…',2);
}
function importReplayFile(f){
  const rd=new FileReader();
  rd.onload=()=>{
    try{
      const o=JSON.parse(rd.result);
      if(!o||o.v!==1||!Array.isArray(o.frames)||o.frames.length<3||!Array.isArray(o.ev)||o.frames.length>500||o.ev.length>5000)throw 0;
      if(!o.frames.every(f=>f&&typeof f.t==='number'&&isFinite(f.t)&&[f.wm,f.pj,f.ba,f.cr,f.gv,f.fi,f.ga,f.bo].every(Array.isArray)&&typeof f.water==='number'&&isFinite(f.water)&&f.cam&&[f.cam.x,f.cam.y,f.cam.z].every(v=>typeof v==='number'&&isFinite(v))&&[f.wm,f.pj,f.cr,f.fi,f.ga].every(a2=>a2.every(q=>q&&typeof q==='object'))&&f.ba.every(q=>q&&typeof q==='object')&&f.gv.every(q=>q&&typeof q==='object')))throw 0;
      if(!o.ev.every(e=>e&&typeof e==='object'&&typeof e.k==='string'&&typeof e.t==='number'&&isFinite(e.t)&&(!['c','t','b','m'].includes(e.k)||['x','y','r'].every(k2=>typeof e[k2]==='number'&&isFinite(e[k2])))&&(e.k!=='s'||['x0','y0','x1','y1','r'].every(k2=>typeof e[k2]==='number'&&isFinite(e[k2])))&&(e.k!=='l'||['x1','y1','x2','y2'].every(k2=>typeof e[k2]==='number'&&isFinite(e[k2])))&&(e.k!=='g'||(typeof e.x==='number'&&typeof e.y==='number'))))throw 0;
      const done=(base)=>{lastMovie={dur:Number(o.dur)||o.frames[o.frames.length-1].t||1,ev:o.ev,frames:o.frames,base,autoPlayed:true};toggleSettings(false);tip('🎬 Replay loaded — press 🎬',2.5)};
      if(typeof o.base==='string'&&o.base.startsWith('data:image/')){
        const img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0);done(c)};img.onerror=()=>done(null);img.src=o.base;
      }else done(null);
    }catch(e){alert('Invalid replay file')}
  };
  rd.readAsText(f);
}
function startReplay(m,from){
  if(!m||!m.frames||!m.frames.length||rep)return false;
  rep={m,i:0,t:0,speed:1,from,evi:0,wasPaused:paused,live:{proj:proj.slice(),pend:pend.slice(),fires:fires.slice(),gas:gas.slice(),parts:parts.slice(),rings:rings.slice(),tracers:tracers.slice(),bolts:bolts.slice(),munchHelos:munchHelos.slice(),curBouncer,curDet}};
  repC=document.createElement('canvas');repC.width=W;repC.height=H;repCtx=repC.getContext('2d');
  if(m.base)repCtx.drawImage(m.base,0,0);
  charging=false;power=0;parts.length=0;rings.length=0;tracers.length=0;bolts.length=0;fires.length=0;gas.length=0;proj.length=0;pend.length=0;munchHelos.length=0;curBouncer=null;curDet=null;paused=false;$('#pause').textContent='⏸';closeWepPan();if(from==='over')$('#menu').classList.add('hide');state='replay';
  tip('🎬 Replay — FIRE 3× · S slow-mo · Esc exit',2.4);
  return true;
}
function tickReplay(dt){
  rep.t+=dt*rep.speed;
  for(let i=rings.length-1;i>=0;i--){rings[i].t+=dt*rep.speed*2.8;if(rings[i].t>=1)rings.splice(i,1)}
  const m=rep.m;
  while(rep.evi<m.ev.length&&m.ev[rep.evi].t<=rep.t){
    const e=m.ev[rep.evi++];
    if(e.k==='c'){repCtx.globalCompositeOperation='source-atop';repCtx.fillStyle='rgba(30,15,5,.85)';repCtx.beginPath();repCtx.arc(e.x,e.y,e.r+4,0,6.283);repCtx.fill();
      repCtx.globalCompositeOperation='destination-out';repCtx.beginPath();repCtx.arc(e.x,e.y,e.r,0,6.283);repCtx.fill();repCtx.globalCompositeOperation='source-over'}
    else if(e.k==='t'){repCtx.globalCompositeOperation='destination-out';repCtx.beginPath();repCtx.arc(e.x,e.y,e.r,0,6.283);repCtx.fill();repCtx.globalCompositeOperation='source-over'}
    else if(e.k==='s'){repCtx.globalCompositeOperation='destination-out';repCtx.strokeStyle='#000';repCtx.lineWidth=e.r*2;repCtx.lineCap='round';repCtx.beginPath();repCtx.moveTo(e.x0,e.y0);repCtx.lineTo(e.x1,e.y1);repCtx.stroke();repCtx.globalCompositeOperation='source-over';repCtx.lineCap='butt'}
    else if(e.k==='g'){if(e.kind==='wall'){repCtx.fillStyle='#5a6a80';repCtx.fillRect(e.x-26,e.y-30,52,60);repCtx.fillStyle='#a8b7ca';repCtx.fillRect(e.x-26,e.y-30,52,6)}else{repCtx.fillStyle='#6b4423';repCtx.fillRect(e.x-40,e.y-4,80,8);repCtx.fillStyle='#8b6433';repCtx.fillRect(e.x-40,e.y,80,4)}}
    else if(e.k==='m'){repCtx.fillStyle=gnd.d1;repCtx.beginPath();repCtx.arc(e.x,e.y,e.r,0,6.283);repCtx.fill();repCtx.fillStyle=gnd.g1;repCtx.beginPath();repCtx.arc(e.x,e.y-e.r*.35,e.r*.72,0,6.283);repCtx.fill()}
    else if(e.k==='b'){boomFx(e.x,e.y,e.r);rings.push({x:e.x,y:e.y,r0:e.r*.3,r1:e.r*1.8,t:0});if(e.r>=60)rings.push({x:e.x,y:e.y,r0:e.r*.15,r1:e.r*2.3,t:-.2});SFX.boom(e.r)}
    else if(e.k==='l')tracers.push({x1:e.x1,y1:e.y1,x2:e.x2,y2:e.y2,t:.12});
  }
  const fr=m.frames;let i=rep.i;while(i<fr.length-1&&fr[i+1].t<=rep.t)i++;rep.i=i;
  if(rep.t>=m.dur)stopReplay(rep.from==='end');
}
function stopReplay(advance){
  if(!rep)return;
  const f=rep.from,wp=rep.wasPaused,live=rep.live;rep=null;repC=null;repCtx=null;
  if(live){proj=live.proj;pend=live.pend;fires=live.fires;gas=live.gas;parts=live.parts;rings=live.rings;tracers=live.tracers;bolts=live.bolts;munchHelos.length=0;munchHelos.push(...live.munchHelos);curBouncer=live.curBouncer;curDet=live.curDet;}
  charging=false;power=0;paused=!!wp;$('#pause').textContent=paused?'▶':'⏸';
  state=f==='end'?'settle':f;
  if(f==='over')$('#menu').classList.remove('hide');
  if(advance)endTurn();
}
function repFrame(){
  const m=rep.m,a=m.frames[rep.i],b=m.frames[Math.min(m.frames.length-1,rep.i+1)],al=Math.min(1,Math.max(0,b.t>a.t?(rep.t-a.t)/(b.t-a.t):0));
  const mix=(x,y)=>{if(!al||!y||x.length!==y.length)return x.map(o=>({...o}));return x.map((o,i)=>({...o,x:o.x+(y[i].x-o.x)*al,y:o.y+(y[i].y-o.y)*al}))};
  return {wm:mix(a.wm,b.wm),pj:mix(a.pj,b.pj),ba:mix(a.ba,b.ba),cr:mix(a.cr,b.cr),gv:mix(a.gv,b.gv),fi:mix(a.fi,b.fi),ga:mix(a.ga,b.ga),bo:a.bo,water:a.water+(b.water-a.water)*al,cam:{x:a.cam.x+(b.cam.x-a.cam.x)*al,y:a.cam.y+(b.cam.y-a.cam.y)*al,z:a.cam.z}};
}
function drawReplay(){
  const f=repFrame(),c=f.cam,s=fit*c.z;
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#0b1530';ctx.fillRect(0,0,cv.width,cv.height);
  ctx.setTransform(dpr*s,0,0,dpr*s,dpr*(innerWidth/2-c.x*s),dpr*(innerHeight/2-c.y*s));
  ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
  if(bg)ctx.drawImage(bg,0,0);
  if(repC)ctx.drawImage(repC,0,0);
  for(const g of f.gv)drawGrave(g);
  for(const c2 of f.cr)drawCrate(c2);
  for(const b2 of f.ba)if(!b2.dead)drawBarrel(b2);
  for(const fi of f.fi)drawFire(fi);
  for(const w of f.wm)if(w.alive)drawWorm(w);
  for(const g of f.ga)drawGas(g);
  for(const p of f.pj)drawProj(p);
  for(const b of f.bo){if(!b||!Array.isArray(b.segs))continue;ctx.strokeStyle='#f2f9ff';ctx.lineWidth=2;ctx.beginPath();b.segs.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()}
  for(const t of tracers){ctx.globalAlpha=t.t/.12;if(!low&&!med){ctx.strokeStyle='rgba(255,190,80,.4)';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(t.x1,t.y1);ctx.lineTo(t.x2,t.y2);ctx.stroke()}ctx.strokeStyle='#fff7b0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(t.x1,t.y1);ctx.lineTo(t.x2,t.y2);ctx.stroke();ctx.globalAlpha=1}
  for(const r of rings){const rt=Math.max(0,Math.min(1,r.t));if(!low){ctx.globalAlpha=(1-rt)*.22;ctx.strokeStyle='#ffb347';ctx.lineWidth=10*(1-rt)+2;ctx.beginPath();ctx.arc(r.x,r.y,r.r0+(r.r1-r.r0)*rt,0,6.283);ctx.stroke();ctx.globalAlpha=(1-rt)*.75;ctx.strokeStyle='#fff';ctx.lineWidth=2.6*(1-rt)+1;ctx.beginPath();ctx.arc(r.x,r.y,r.r0+(r.r1-r.r0)*rt,0,6.283);ctx.stroke()}else{ctx.globalAlpha=(1-rt)*.7;ctx.strokeStyle='#fff';ctx.lineWidth=4*(1-rt)+1;ctx.beginPath();ctx.arc(r.x,r.y,r.r0+(r.r1-r.r0)*rt,0,6.283);ctx.stroke()}}
  ctx.globalAlpha=1;
  for(const p of parts){const pa=Math.max(0,Math.min(1,p.life/p.max));if(!low&&!med&&p.s>2.4){ctx.globalAlpha=pa*.18;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.s*1.8,0,6.283);ctx.fill()}ctx.globalAlpha=pa;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.s,0,6.283);ctx.fill()}
  ctx.globalAlpha=1;
  const t=frameNow/1000;drawWater(t,f.water);
  ctx.restore();
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
function captureSnap(){
  matchSnap={
    W,H,turnTeam,mod:matchMod,
    terrain:capCanvas(terrain),mask:mask.slice(0),bg:bg?capCanvas(bg):null,
    islands:islands.map(o=>({...o})),worms:worms.map(o=>({...o})),barrels:barrels.map(o=>({...o})),
    clouds:clouds.map(o=>({...o})),leaves:leaves.map(o=>({...o})),fireflies:fireflies.map(o=>({...o})),rain:rain.map(o=>({...o})),snow:snow.map(o=>({...o}))
  };
}
function restartMatch(){
  if(!matchSnap)return;
  W=matchSnap.W;H=matchSnap.H;resize();
  tctx.globalCompositeOperation='source-over';tctx.clearRect(0,0,W,H);tctx.drawImage(matchSnap.terrain,0,0);
  mask.set(matchSnap.mask);
  bg=matchSnap.bg;
  islands=matchSnap.islands.map(o=>({...o}));
  clouds=matchSnap.clouds.map(o=>({...o}));leaves=matchSnap.leaves.map(o=>({...o}));fireflies=matchSnap.fireflies.map(o=>({...o}));rain=matchSnap.rain.map(o=>({...o}));snow=matchSnap.snow.map(o=>({...o}));
  worms=matchSnap.worms.map(o=>({...o}));
  barrels=matchSnap.barrels.map(o=>({...o}));
  proj=[];parts=[];texts=[];tracers=[];crates=[];graves=[];rings=[];pend=[];bolts=[];barFx=[];chainFx=[];fires=[];gas=[];muzzles=[];munchHelos.length=0;flashFx=0;fireT=0;shots=0;shotT=0;target=null;curBouncer=null;curDet=null;dmgBoost=false;shake=0;slowT=0;tipMsg='';tipT=0;killFeed=[];comboN=0;comboT=0;dryTurns=0;ai=null;jumpT=0;jetSndT=0;walkSndT=0;inp.left=inp.right=inp.up=inp.down=inp.jet=false;camManual=false;charging=false;chargeHuman=false;chargeSrc='';power=0;$('#fire').classList.remove('on');
  WATER=WATER0;waterTarget=WATER0;
  turnNo=0;turnTeam=matchSnap.turnTeam;mvpDmg0=kdmg.slice();mvpKill0=kills.slice();cursor=[-1,-1,-1,-1];lastWpn=['bazooka','bazooka','bazooka','bazooka'];wpn='bazooka';
  matchMod=matchSnap.mod||matchMod;GV=baseGV();lowGravTurn=false;readyT=0;matchStats=[0,1,2,3].map(()=>({dmg:0,kills:0,shots:0,crates:0,healed:0}));buildMatchModBanner();ammo=[0,1,2,3].map(()=>(schAll()[schIdx]||SCH[0]).ammo());
  logReset();logEvent('system','↻ Match restarted from saved snapshot — terrain, barrels, rosters and turn order restored');logMatchStart(gameMode);
  paused=false;$('#pause').textContent='⏸';
  buildTeams();buildWeps();
  $('#menu').classList.add('hide');
  startTurn();
  cam.z=defaultZoom();cam.x=cur?cur.x:W/2;cam.y=cur?cur.y:H/2;camClamp();camManual=false;
}
function startTurn(){
  turnNo++;lowGravTurn=false;GV=baseGV();readyT=readySec;
  if(turnNo===1&&matchMod)tip(matchMod.n+' — '+matchMod.desc,3.2);
  const all=worms.filter(w=>w.team===turnTeam);let i=cursor[turnTeam],tries=0;
  if(!all.length){endTurn();return}
  do{i=(i+1)%all.length}while(!all[i].alive&&++tries<=all.length);
  if(!all[i]||!all[i].alive){endTurn();return}
  cursor[turnTeam]=i;cur=all[i];
  for(const w2 of all){w2.fuel=FUEL}
  for(const w2 of worms){w2.invuln=false;w2.laserSight=false;w2.aiJet=0;w2.aiJetDir=0;if(w2.sau>0){w2.sau=0;w2.para=true;w2.chute=false}if(!w2.air){w2.para=false;w2.chute=false}}
  if(turnNo>=sdTurn){waterTarget=Math.max(340,WATER0-(turnNo-sdTurn+1)*20);if(turnNo===sdTurn){tip('🌊 Sudden death! The sea rises and worms wither',3.5);logEvent('hazard','SUDDEN DEATH activated — sea target '+Math.round(waterTarget)+', water at '+Math.round(WATER))}else logEvent('hazard','Sea rises: water target '+Math.round(waterTarget))}
  if(turnNo>sdTurn)for(const w of worms){if(!w.alive)continue;const hp0=w.hp,nh=Math.max(1,hp0-5),loss=hp0-nh;if(loss>0){w.hp=nh;w.flash=.3;texts.push({x:w.x,y:w.y-34,t:1.3,txt:'-'+loss,c:'#ffb3c1'});logEvent('hazard',TN[w.team]+' '+w.name+' withers -'+loss+' HP ('+Math.round(hp0)+'→'+Math.round(w.hp)+') — sudden death cannot kill')}}
  if(!cur.alive){let j=cursor[turnTeam],n=0;do{j=(j+1)%all.length}while(!all[j].alive&&++n<=all.length);if(!all[j]||!all[j].alive){endTurn();return}cursor[turnTeam]=j;cur=all[j]}
  if(cur.poison&&!cur.invuln){if(cur.shield){cur.shield=false;texts.push({x:cur.x,y:cur.y-40,t:1.4,txt:'🛡️ Poison blocked!',c:'#7ff0ff'});logEvent('status',TN[cur.team]+' '+cur.name+' poison tick blocked by shield')}else{const hp0=cur.hp,rl=Math.min(5*cur.poison,Math.max(0,cur.hp-1));if(rl>0){cur.hp-=rl;cur.flash=.35;texts.push({x:cur.x,y:cur.y-34,t:1.6,txt:'☠ -'+rl,c:'#b9f06a'})}logEvent('hazard',TN[cur.team]+' '+cur.name+' poison x'+cur.poison+' in '+hp0+'→'+Math.max(0,Math.round(cur.hp))+' HP ('+cur.name+' loses '+rl+')');tip('☠ '+cur.name+' is poisoned'+(cur.poison>1?' x'+cur.poison:'')+'!',2.4)}}
  for(const w2 of all){w2.shield=false;w2.mirror=false}
  if(turnNo>sdTurn+2&&Math.random()<.6){const mx=220+Math.random()*(W-440);pend.push({t:1,x:mx,meteor:true});logEvent('hazard','Meteor incoming at x='+Math.round(mx));tip('☄️ Meteor incoming!',2)}
  if(cratesOn&&turnNo>1&&crates.length<5&&Math.random()<(matchMod&&matchMod.id==='rich'?.75:.45))spawnCrate();
  wind=rollWind();turnTime=turnSec;  power=0;charging=false;chargeHuman=false;chargeSrc='';retreat=0;quiet=0;settleT=0;target=null;curBouncer=null;curDet=null;lastTick=99;camManual=false;dmgBoost=false;inp.jet=false;
  wpn=lastWpn[turnTeam];
  const wl=wepList();
  if(!wl.some(x=>x.id===wpn)||ammoOf(wpn)===0)wpn=(wl.find(x=>ammoOf(x.id)>0)||wl[0]||{id:'bazooka'}).id;
  state='aim';ai={phase:'wait',t:0,walkLeft:3};
  inp.left=inp.right=inp.up=inp.down=false;
  if(readyT>0)tip('⏳ Get ready — '+readyT+'s',readyT);
  const dailyLeft=Math.max(0,DAILY_SHOTS-shotsFired);
  const bn=gameMode==='battle'?TN[turnTeam]+' · '+cur.name+' · '+DIFF[Math.max(0,Math.min(DIFF.length-1,aiDiff[turnTeam]??diff))].n:gameMode==='daily'?'🎯 DAILY SHOT · '+dailyLeft+' shot'+(dailyLeft===1?'':'s')+' left':TN[turnTeam]+' · '+cur.name;
  banner(bn,TC[turnTeam]);updateWeps();closeWepPan();
  const st=[];if(cur.poison)st.push('poison x'+cur.poison);if(cur.shield)st.push('shield');if(cur.invuln)st.push('invulnerable');if((cur.frozen||0)>0)st.push('frozen');if(dmgBoost)st.push('damage boost');
  logEvent('turn','TURN '+turnNo+' — '+TN[turnTeam]+' '+cur.name+' ['+(aiOn[turnTeam]?'AI '+DIFF[Math.max(0,Math.min(DIFF.length-1,aiDiff[turnTeam]??diff))].n:'Human')+'] HP '+Math.round(cur.hp)+'/'+maxHP+' pos=('+Math.round(cur.x)+','+Math.round(cur.y)+') weapon='+wpn+' wind='+wind+' water='+Math.round(WATER)+(readySec?' ready='+readySec+'s':'')+(turnNo>=sdTurn?' SUDDEN_DEATH':'')+(st.length?' status='+st.join(','):''));
  if(Math.random()<.3){const tn=TAUNTS[Math.random()*TAUNTS.length|0];texts.push({x:cur.x,y:cur.y-46,t:2,txt:tn,c:'#e8f4ff'});logEvent('chat',TN[turnTeam]+' '+cur.name+' says: "'+tn+'"')}
}
function endTurn(){
  const hadRec=!!rec;finishRec();closeWepPan();
  if(hadRec&&autoRep&&gameMode!=='daily'&&lastMovie&&!lastMovie.autoPlayed&&lastMovie.frames.length>2){lastMovie.autoPlayed=true;if(startReplay(lastMovie,'end'))return}
  if(gameMode==='daily'){
    const playerAlive=worms.some(w=>w.team===0&&w.alive);
    const targetAlive=worms.some(w=>w.team===1&&w.alive);
    if(!targetAlive){gameOver(0);return}
    if(!playerAlive||shotsFired>=DAILY_SHOTS){gameOver(1);return}
    turnTeam=0;startTurn();return;
  }
  const alive=[];for(let t=0;t<teamCount;t++)if(worms.some(w=>w.alive&&w.team===t))alive.push(t);
  if(alive.length<=1){gameOver(alive.length===1?alive[0]:-1);return}
  let n=0;do{turnTeam=(turnTeam+1)%teamCount;n++}while(n<=teamCount&&!worms.some(w=>w.alive&&w.team===turnTeam));
  startTurn();
}
function gameOver(t){
  state='over';closeWepPan();
  if(gameMode==='daily'){
    const prev=readDailyResult(),won=t===0;
    const shotsUsed=Math.max(1,Math.min(DAILY_SHOTS,shotsFired||DAILY_SHOTS));
    const res=recordDailyResult(won,shotsUsed);
    const practice=!!(prev&&prev.date===dailyKey());
    const line=won?'Daily Shot solved in '+shotsUsed+'/'+DAILY_SHOTS+' shot'+(shotsUsed===1?'':'s')+'!':'Target survived — all '+DAILY_SHOTS+' shots used.';
    const official='<br><span style="font-size:13px;opacity:.75;font-weight:600">'+(practice?"Today's official score: "+(res.won?'solved in '+res.shots+'/'+DAILY_SHOTS:'target survived'):'Official result recorded')+' · streak '+res.streak+' day'+(res.streak===1?'':'s')+'</span>';
    logEvent('system','DAILY SHOT '+(won?'SOLVED':'FAILED')+' — date='+res.date+' · shots='+shotsUsed+'/'+DAILY_SHOTS+' · streak='+res.streak);
    $('#msg').innerHTML=(won?'🎯 ':'💨 ')+'<b>'+line+'</b>'+official+'<br><button class="big alt" id="shareWin" style="margin-top:8px;font-size:15px;padding:8px 16px">📣 Share Daily result</button><button class="big alt" id="rematchBtn" style="margin-top:8px;font-size:15px;padding:8px 16px">🔁 Practice again</button>';
    $('#shareWin').onclick=()=>shareGame(dailyShareText(res,DAILY_SHOTS));
    $('#rematchBtn').onclick=()=>{initAudio();newGame('daily')};
    if(typeof updateDailyBtn==='function')updateDailyBtn();
    setTimeout(()=>{if(state==='over')$('#menu').classList.remove('hide')},1600);
    banner(won?'DAILY SOLVED!':'TARGET SURVIVED',won?'#ffd54a':'#ff8a8a');
    return;
  }
  if(t>=0){wins[t]++;SFX.win();for(let i=0;i<(low?30:med?50:80);i++)parts.push({x:Math.random()*W,y:-20-Math.random()*300,vx:(Math.random()-.5)*60,vy:60+Math.random()*120,life:2.5+Math.random()*1.5,max:4,c:['#ff5252','#3fa9ff','#ffe14a','#7dff7d','#ff9de2'][i%5],s:2+Math.random()*2,g:40,d:.1})}
  const T=teamCount,sum='<br><span style="font-size:13px;opacity:.75;font-weight:600">Score '+wins.slice(0,T).join('–')+' · Kills '+kills.slice(0,T).join('/')+' · Damage '+kdmg.slice(0,T).map(Math.round).join(' / ')+'</span>';
  const secs=Math.max(0,Math.round((performance.now()-matchStarted)/1000)),clock=Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0');
  const pace='<br><span style="font-size:13px;opacity:.75;font-weight:600">'+turnNo+' turns · '+shotsFired+' shots fired · '+clock+' match time</span>';
  const at=recordAllTime(t);
  const atNames=[];for(let i=0;i<T;i++)atNames.push(esc(TN[i]));
  const allTime='<br><span style="font-size:13px;opacity:.75;font-weight:600">All-time ('+T+' teams × '+perTeam+'): '+atNames.map((n,i)=>n+' '+at.wins[i]).join(' – ')+(at.draws?' · draws '+at.draws:'')+' · '+at.matches+' match'+(at.matches===1?'':'es')+'</span>';
  const md=[],mk=[],ms=[];let best=0;const mmB=matchMod&&matchMod.id==='bounty'?2:1;
  for(let i=0;i<T;i++){const d=Math.max(0,kdmg[i]-mvpDmg0[i]),k=Math.max(0,kills[i]-mvpKill0[i]);md.push(d);mk.push(k);ms.push(d+80*k*mmB);if(ms[i]>best)best=ms[i]}
  let mvpHtml='';
  if(best>0){
    let leaders=[];for(let i=0;i<T;i++)if(ms[i]===best)leaders.push(i);
    if(leaders.length>1){
      const teamHp=i=>{let s=0;for(const w of worms)if(w.team===i)s+=Math.max(0,w.hp);return s};
      const hpMax=leaders.reduce((m,i)=>Math.max(m,teamHp(i)),0);
      leaders=leaders.filter(i=>teamHp(i)===hpMax);
    }
    if(leaders.length===1){const i=leaders[0];mvpHtml='<br><span style="font-size:13px;opacity:.75;font-weight:600">MVP: '+esc(TN[i])+' — '+Math.round(md[i])+' dmg + '+mk[i]+' kill'+(mk[i]===1?'':'s')+' · '+Math.round(best)+' pts</span>'}
    else mvpHtml='<br><span style="font-size:13px;opacity:.75;font-weight:600">MVP: '+leaders.map(i=>esc(TN[i])).join(' &amp; ')+' — tie · '+Math.round(best)+' pts</span>';
  }
  logEvent('system','MATCH OVER — '+(t<0?'DRAW':'WINNER '+TN[t]+' ['+TC[t]+']')+' · turns='+turnNo+' · shots='+shotsFired+' · elapsed='+clock+' · sessionScore='+wins.slice(0,T).join('–')+' · kills='+kills.slice(0,T).join('/')+' · damage='+kdmg.slice(0,T).map(Math.round).join('/'));
  for(let i=0;i<T;i++){const ms2=matchStats[i]||{};let hp=0,alive=0;for(const w of worms)if(w.team===i&&w.alive){hp+=w.hp;alive++}logEvent('summary',TN[i]+': '+alive+' alive · '+Math.round(hp)+' HP · dmg '+Math.round(ms2.dmg||0)+' · kills '+(ms2.kills||0)+' · shots '+(ms2.shots||0)+' · crates '+(ms2.crates||0)+' · healed '+(ms2.healed||0))}
  if(best>0)logEvent('summary','MVP line: '+mvpHtml.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').trim());
  $('#msg').innerHTML=(t<0?'Draw! Everybody sleeps with the fishes.':esc(TN[t])+' TEAM WINS! 🏆')+sum+pace+allTime+mvpHtml+'<br><button class="big alt" id="shareWin" style="margin-top:8px;font-size:15px;padding:8px 16px">📣 Share result</button><button class="big alt" id="rematchBtn" style="margin-top:8px;font-size:15px;padding:8px 16px">🔁 Rematch</button>';
  $('#shareWin').onclick=()=>shareGame(t<0?'We drew in Grub Blasters!':TN[t]+' team wins! I played Grub Blasters — come blast with me:');
  $('#rematchBtn').onclick=()=>{initAudio();newGame(gameMode)};
  setTimeout(()=>{if(state==='over')$('#menu').classList.remove('hide')},1600);
  banner(t<0?'DRAW':TN[t]+' WINS!',t<0?'#fff':TC[t]);
}
function banner(t,c){const b=$('#banner');b.textContent=t;b.style.color=c;b.classList.remove('show');void b.offsetWidth;b.classList.add('show')}


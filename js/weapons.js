/* Grub Blasters v3.0.0 — weapons, fire(), explode(), updateProj(), extracted verbatim. */
/* ---------- weapons ---------- */
function fire(){
  if(paused||readyT>0)return;const w=cur;if(!w||!w.alive||state!=='aim')return;
  if(wpn==='saucer'&&w.sau>0){w.sau=0;w.vy=0;w.para=true;w.chute=false;w.air=true;logEvent('move',TN[w.team]+' '+w.name+' lands the Flying Saucer at ('+Math.round(w.x)+','+Math.round(w.y)+')');tip('🛸 Saucer landed',1.5);return}
  if((w.frozen||0)>0&&humanTurn()){tip('❄️ Frozen solid!',1.5);return}
  if(ammoOf(wpn)===0){if(humanTurn())tip('Out of ammo',1.5);return}
  if(!wepList().some(x=>x.id===wpn))return;
  if(TARGETED.includes(wpn)&&!target)return;
  const wn=(WEP.find(x=>x.id===wpn)||{n:wpn}),ammoNow=ammoOf(wpn);
  logEvent('shot',TN[w.team]+' '+w.name+' fires '+wn.n+' ['+wpn+'] · pos=('+Math.round(w.x)+','+Math.round(w.y)+') aim='+(w.aim*180/Math.PI).toFixed(1)+'° dir='+w.dir+' power='+Math.round(power*100)+'% ammo='+(ammoNow===Infinity?'∞':ammoNow)+(target?' target=('+Math.round(target.x)+','+Math.round(target.y)+')':''));
  camManual=false;closeWepPan();shotsFired++;if(matchStats[turnTeam])matchStats[turnTeam].shots++;const unshot=()=>{shotsFired--;if(matchStats[turnTeam])matchStats[turnTeam].shots--;logEvent('shot','Shot cancelled for '+TN[w.team]+' '+w.name+' — invalid placement for '+wpn)};
  const dx=w.dir*Math.cos(w.aim),dy=-Math.sin(w.aim),sx=w.x+dx*14,sy=w.y-2+dy*14;
  if(wpn==='teleport'){
    if(!target){unshot();tip('Tap the map to choose where to teleport',2);return}
    if(!doTeleport()){unshot();return}
  }else if(wpn==='airstrike'){
    if(!target){tip('Tap the map to choose a target',2);return}
    doAirstrike();
  }
  else if(wpn==='halostrike'){
    if(!target){tip('Tap the map to mark the Halo Strike',2);return}
    doHaloStrike();
  }
  else if(wpn==='munch'){
    if(!target){tip('Tap the map to mark Major Munch\u2019s drop zone',2);return}
    doMunch();
  }
  else if(wpn==='lightning'){
    if(!target){tip('Tap the map to call lightning',2);return}
    doLightning();
  }
  else if(wpn==='homing'){
    if(!target){tip('Tap the map to mark a target',2);return}
    useAmmo('homing');const v=90+power*430;proj.push({type:'homing',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,r:46,dmg:50,shooter:w,tx:target.x,ty:target.y});SFX.launch();
  }
  else if(wpn==='seeker'){
    if(!target){tip('Tap the map to mark a target',2);return}
    useAmmo('seeker');const v=140+power*560;proj.push({type:'seeker',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,r:88,dmg:100,shooter:w,tx:target.x,ty:target.y});SFX.seeker();
  }
  else if(wpn==='elder'){useAmmo('elder');const s={type:'elder',x:w.x+w.dir*10,y:w.y-6,vx:0,vy:0,dir:w.dir,wob:0,age:0,fuse:5.5,r:62,dmg:75,shooter:w};proj.push(s);curDet=s;SFX.bonk()}
  else if(wpn==='battleaxe'){useAmmo('battleaxe');startRec();const hx=w.x+w.dir*20;let v2=null;for(const e of worms)if(e.alive&&e!==w&&e.team!==w.team&&!e.invuln&&Math.abs(e.x-hx)<26&&Math.abs(e.y-w.y)<20){v2=e;break}rings.push({x:hx,y:w.y-10,r0:5,r1:30,t:0});if(v2){const dm=Math.max(1,Math.ceil(v2.hp/2));v2.vx=w.dir*90;v2.vy=-80;v2.air=true;damageWorm(v2,dm,w.team);rings.push({x:v2.x,y:v2.y-10,r0:4,r1:22,t:0});texts.push({x:v2.x,y:v2.y-40,t:1.6,txt:'🪓 -'+dm,c:'#ffd166'});SFX.bonk()}else{SFX.shot();tip('🪓 Swung at empty air',1.2)}charging=false;power=0;state='settle';retreat=aiOn[w.team]?0:RETV[retIdx];quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='sniper'){if(!target){tip('Tap the map to line up the shot',2);return}useAmmo('sniper');startRec();let ux=target.x-sx,uy=target.y-sy;const md=Math.hypot(ux,uy)||1;ux/=md;uy/=md;let px=sx,py=sy,fired=false;for(let d=0;d<md;d+=4){px+=ux*4;py+=uy*4;let he=null;for(const e of worms)if(e.alive&&e!==w&&wormHit(e,px,py,4)){he=e;break}if(he){damageWorm(he,60,w.team);rings.push({x:px,y:py,r0:4,r1:24,t:0});explode(px,py,10,10,w.team);fired=true;break}if(solid(px,py)){tunnelSeg(px,py,px+ux*30,py+uy*30,5);explode(px,py,8,8,w.team);fired=true;break}}tracers.push({x1:sx,y1:sy,x2:px,y2:py,t:.3});if(rec)rec.ev.push({t:rec.t,k:'l',x1:sx,y1:sy,x2:px,y2:py});muzzleFx(sx,sy,Math.atan2(dy,dx),'sniper');SFX.shot();if(!fired)tip('🎯 Shot vanished into the sky',1.4);charging=false;power=0;state='settle';retreat=aiOn[w.team]?0:RETV[retIdx];quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='ballgun'){useAmmo('ballgun');proj.push({type:'ballgun',x:sx,y:sy,vx:0,vy:0,dir:w.dir,age:0,life:2.2,tick:0,ax:dx,ay:dy,shooter:w})}
  else if(wpn==='flamer'){useAmmo('flamer');proj.push({type:'flamer',x:sx,y:sy,vx:0,vy:0,dir:w.dir,age:0,life:2,tick:0,ax:dx,ay:dy,shooter:w})}
  else if(wpn==='cake'){useAmmo('cake');const s={type:'cake',x:w.x+w.dir*10,y:w.y-6,vx:0,vy:0,dir:w.dir,wob:0,age:0,fuse:6.5,r:64,dmg:75,shooter:w};proj.push(s);curDet=s;SFX.pick()}
  else if(wpn==='piano'){if(!target){tip('Tap the map to call the piano',2);return}useAmmo('piano');startRec();pend.push({t:1,x:target.x,team:w.team,piano:true});SFX.siren();tip('🎹 PIANO INCOMING!',2);charging=false;power=0;state='settle';retreat=aiOn[w.team]?0:RETV[retIdx];quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='melon'){useAmmo('melon');const v=80+power*620;proj.push({type:'melon',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,fuse:2.8,r:42,dmg:30,bn:.4,fr:.6,hr:6,shooter:w});SFX.shot()}
  else if(wpn==='molotov'){useAmmo('molotov');const v=80+power*600;proj.push({type:'molotov',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,r:26,dmg:25,shooter:w});SFX.shot()}
  else if(wpn==='balance'){useAmmo('balance');startRec();let tot=0,n=0;for(const e of worms)if(e.alive){tot+=e.hp;n++}if(n>1){const avg=Math.round(tot/n);flashFx=Math.max(flashFx,.55);for(const e of worms)if(e.alive)rings.push({x:e.x,y:e.y-8,r0:5,r1:28,t:0});for(const e of worms)if(e.alive){const d0=avg-e.hp;if(d0!==0){e.hp=avg;if(d0>0)texts.push({x:e.x,y:e.y-40,t:1.6,txt:'⚖️ +'+d0,c:'#7dff7d'});else texts.push({x:e.x,y:e.y-40,t:1.6,txt:'⚖️ '+d0,c:'#ff9a8a'})}}tip('⚖️ Balance Beam — every worm evens out!',2.5);SFX.pick()}else{tip('⚖️ No justice to serve',1.4);SFX.small()}charging=false;power=0;state='settle';retreat=aiOn[w.team]?0:RETV[retIdx];quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='bazooka'){useAmmo('bazooka');const v=120+power*700;proj.push({type:'bazooka',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,shooter:w});SFX.launch()}
  else if(wpn==='bunker'){useAmmo('bunker');const v=80+power*600;proj.push({type:'bunker',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,r:50,dmg:48,shooter:w});SFX.launch()}
  else if(wpn==='grenade'){useAmmo('grenade');const v=80+power*620;proj.push({type:'grenade',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,fuse:3,r:52,dmg:50,bn:.5,fr:.75,hr:6.5,shooter:w});SFX.shot()}
  else if(wpn==='dynamite'){useAmmo('dynamite');proj.push({type:'dynamite',x:w.x+w.dir*10,y:w.y,vx:w.dir*40,vy:-80,age:0,fuse:4,r:78,dmg:75,bn:.1,fr:.3,hr:8,shooter:w});SFX.thud()}
  else if(wpn==='bouncer'){useAmmo('bouncer');const s={type:'bouncer',x:w.x+w.dir*10,y:w.y-6,vx:0,vy:0,dir:w.dir,wob:0,age:0,fuse:8,r:60,dmg:75,shooter:w};proj.push(s);curBouncer=s;SFX.click()}
  else if(wpn==='buffalo'){useAmmo('buffalo');proj.push({type:'buffalo',x:w.x+w.dir*12,y:w.y-8,vx:0,vy:0,dir:w.dir,wob:0,age:0,delay:.15,fuse:10,charges:6,chargeTimer:0,r:30,dmg:32,kb:.9,shooter:w,hit:new Set()});tip('🐃 Grub of Lies charges!',2);SFX.chitter()}
  else if(wpn==='herd'){useAmmo('herd');for(let k=0;k<3;k++)proj.push({type:'herd',x:w.x+w.dir*7,y:w.y-6,vx:0,vy:0,dir:w.dir,wob:k*2.1,age:0,delay:.35*k,fuse:10,r:70,dmg:75,kb:1.2,shooter:w})}
  else if(wpn==='uppercut'){
    useAmmo('uppercut');startRec();
    const hx=w.x+w.dir*18;let hw2=null;
    for(const e of worms)if(e.alive&&e.team!==w.team&&Math.abs(e.x-hx)<22&&e.y>w.y-60&&e.y<w.y+10){hw2=e;break}
    if(hw2){hw2.vx=w.dir*120;hw2.vy=-420;hw2.air=true;damageWorm(hw2,30,w.team);tunnel(hx,w.y-8,14);rings.push({x:hw2.x,y:hw2.y,r0:6,r1:34,t:0});SFX.bonk()}
    else{tunnel(hx,w.y-8,14);SFX.shot()}
  }
  else if(wpn==='mine'){useAmmo('mine');proj.push({type:'mine',x:w.x+w.dir*18,y:w.y-8,vx:w.dir*30,vy:-60,age:0,bn:.1,fr:.3,r:50,dmg:50,shooter:w});tip('🔴 Mine armed in 2s — stay clear!',2);SFX.thud()}
  else if(wpn==='halo'){useAmmo('halo');const v=80+power*620;proj.push({type:'halo',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,fuse:3,r:85,dmg:100,bn:.45,fr:.7,hr:8,shooter:w});SFX.launch()}
  else if(wpn==='cluster'){useAmmo('cluster');const v=80+power*620;proj.push({type:'cluster',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,fuse:1.4,r:30,dmg:20,bn:.4,fr:.6,hr:6,shooter:w});SFX.shot()}
  else if(wpn==='mango'){useAmmo('mango');const v=80+power*620;proj.push({type:'mango',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,fuse:3,r:46,dmg:75,bn:.35,fr:.6,hr:6,shooter:w});SFX.shot()}
  else if(wpn==='comet'){useAmmo('comet');const v=80+power*620;const d={type:'comet',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,fuse:12,r:70,dmg:30,kb:1.6,bn:.82,fr:.94,shooter:w};proj.push(d);curDet=d;SFX.launch()}
  else if(wpn==='burrow'){useAmmo('burrow');const v=80+power*600;proj.push({type:'burrow',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,fuse:5,r:40,dmg:30,hr:6,shooter:w});SFX.launch()}
  else if(wpn==='uzi'){useAmmo('uzi');shots=6;shotT=0;shotD={dx,dy};shotCfg={r:10,dmg:8,spread:.07,delay:.12};SFX.shot();muzzleFx(sx,sy,Math.atan2(dy,dx),wpn)}
  else if(wpn==='torch'){useAmmo('torch');startRec();torchCut(w,dx,dy)}
  else if(wpn==='saucer'){useAmmo('saucer');w.sau=SAU_F;tip('🛸 Flying Saucer — 🚀 to lift, FIRE to land',2.5);SFX.saucer();updateWeps();charging=false;power=0;return}
  else if(wpn==='xdmg'){useAmmo('xdmg');dmgBoost=true;tip('💪 1.5× damage for the rest of this turn!',2.5);SFX.pick();updateWeps();charging=false;power=0;return}
  else if(wpn==='invuln'){useAmmo('invuln');cur.invuln=true;tip('🛡️ Invulnerable for the rest of this turn!',2.5);SFX.pick();updateWeps();charging=false;power=0;return}
  else if(wpn==='kamikaze'){useAmmo('kamikaze');w.kam=2.2;w.kdx=w.dir*Math.cos(w.aim);w.kdy=-Math.sin(w.aim);w.vx=w.kdx*380;w.vy=w.kdy*380;w.air=true;w.flip=0;tip('💣 KAMIKAZE!',2);SFX.launch()}
  else if(wpn==='minigun'){useAmmo('minigun');shots=16;shotT=0;shotD={dx,dy};shotCfg={r:8,dmg:6,spread:.09,delay:.07};SFX.shot();muzzleFx(sx,sy,Math.atan2(dy,dx),wpn)}
  else if(wpn==='napalm'){useAmmo('napalm');const v=80+power*620;proj.push({type:'napalm',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,fuse:2.2,r:46,dmg:34,bn:.35,fr:.55,hr:6,shooter:w});SFX.shot()}
  else if(wpn==='bundle'){useAmmo('bundle');const v=80+power*620;proj.push({type:'bundle',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,fuse:2.6,r:30,dmg:20,bn:.22,fr:.4,hr:5,shooter:w});SFX.thud()}
  else if(wpn==='hornet'){if(!target){tip('Tap the map to send the hornet',2);return}useAmmo('hornet');proj.push({type:'hornet',x:w.x,y:w.y-14,vx:dx*260,vy:dy*260,age:0,r:40,dmg:75,shooter:w,tx:target.x,ty:target.y});SFX.buzz()}
  else if(wpn==='carpet'){if(!target){tip('Tap the map to call the carpet bombers',2);return}doCarpet()}
  else if(wpn==='nuke'){if(!target){tip('Tap the map to target the nuke',2);return}doNuke()}
  else if(wpn==='stinkbug'){useAmmo('stinkbug');const s={type:'stinkbug',x:w.x+w.dir*10,y:w.y-6,vx:0,vy:0,dir:w.dir,wob:0,age:0,fuse:5,r:32,dmg:15,stage:0,shooter:w};proj.push(s);curDet=s;SFX.hiss()}
  else if(wpn==='parachute'){useAmmo('parachute');w.para=true;w.chute=false;w.air=true;w.vy=Math.min(w.vy,-230);w.vx=w.dir*30;tip('🪂 Glide with ◀ ▶ / ▲ ▼ — fire after landing!',2.6);updateWeps();charging=false;power=0;return}
  else if(wpn==='prod'){useAmmo('prod');const hx=w.x+w.dir*18;let e2=null;for(const e of worms)if(e.team!==w.team&&e.alive&&Math.abs(e.x-hx)<16&&Math.abs(e.y-w.y)<14){e2=e;break}if(e2){e2.vx=w.dir*70;e2.vy=-60;e2.air=true;texts.push({x:e2.x,y:e2.y-34,t:1,txt:'👉',c:'#fff'});SFX.bonk()}else{SFX.shot();tip('Prod pokes nothing but air',1.2)}}
  else if(wpn==='suicide'){useAmmo('suicide');startRec();const bx=w.x,by2=w.y-6;for(let k=0;k<(low?8:med?13:18);k++){const a=Math.random()*6.283,s=60+Math.random()*160;parts.push({x:bx,y:by2,vx:Math.cos(a)*s,vy:Math.sin(a)*s-40,life:.4+Math.random()*.5,max:.9,c:k%2?'#ffd166':'#ff8a3c',s:1.5+Math.random()*2,g:120,d:.8})}gas.push({x:bx,y:by2-8,life:6,t:0,by:w.team});rings.push({x:bx,y:by2,r0:6,r1:52,t:0});shake=Math.max(shake,7);buzz(50);SFX.boom(40);SFX.gas();explode(bx,by2,34,30,w.team);tip('💀 '+w.name+' took one for the team — poison cloud!',2.5);w.hp=0;killWorm(w,false,w.team)}
  else if(wpn==='shield'){useAmmo('shield');w.shield=true;tip('🛡️ '+w.name+' raises a shield',1.8);SFX.pick();charging=false;power=0;updateWeps();return}
  else if(wpn==='earthquake'){useAmmo('earthquake');for(const e of worms){if(!e.alive||e.team===w.team)continue;if(!e.air){damageWorm(e,30,w.team);e.vy=-220;e.air=true}}tip('🌍 Earthquake!',2);SFX.thud();rings.push({x:W/2,y:H-40,r0:40,r1:W*.6,t:0});shake=Math.max(shake,12);charging=false;power=0;state='settle';startRec();retreat=0;quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='vampire'){useAmmo('vampire');const hx=w.x+w.dir*18,hy=w.y-4;let hit=false;for(const e of worms){if(!e.alive||e.team===w.team||e.invuln)continue;if(Math.abs(e.x-hx)<22&&Math.abs(e.y-hy)<24){const hp0=e.hp,sh=e.shield;damageWorm(e,35,w.team);const dr=sh?0:Math.min(35,hp0);if(dr>0){w.hp+=dr;w.flash=.4;texts.push({x:w.x,y:w.y-40,t:1.6,txt:'🧛 +'+dr,c:'#d98bff'})}hit=true;break}}if(!hit)tip('🧛 Missed!',1.4);else SFX.hit();charging=false;power=0;state='settle';startRec();retreat=aiOn[w.team]?0:RETV[retIdx];quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='sticky'){useAmmo('sticky');const dx=w.dir*Math.cos(w.aim),dy=-Math.sin(w.aim),sx=w.x+dx*14,sy=w.y-2+dy*14,v=80+power*620;const d={type:'sticky',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,r:34,dmg:40,bn:0,fr:0,fuse:3.5,shooter:w};proj.push(d);SFX.launch();charging=false;power=0;state='settle';startRec();retreat=0;quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='rubber'){useAmmo('rubber');const v=80+power*620;const d={type:'rubber',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,fuse:4,r:30,dmg:28,bn:.92,fr:.96,shooter:w};proj.push(d);SFX.launch();charging=false;power=0;state='settle';startRec();retreat=0;quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='splitter'){useAmmo('splitter');const v=80+power*620;const d={type:'splitter',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,fuse:1.6,r:32,dmg:18,bn:.55,fr:.7,hr:6,shooter:w,split:false};proj.push(d);SFX.launch();charging=false;power=0;state='settle';startRec();retreat=0;quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='girder'){useAmmo('girder');startRec();
    const gdx=w.dir*Math.cos(w.aim),gdy=-Math.sin(w.aim);
    let gx=Math.round((w.x+gdx*90)/4)*4,gy=Math.round((w.y-8+gdy*70)/4)*4;
    for(let k=0;k<14&&(solid(gx,gy)||solid(gx-30,gy)||solid(gx+30,gy));k++)gy-=4;
    if(gy<40)gy=40;
    const blk=[];for(const w2 of worms)if(w2.alive&&w2.x+5>gx-40&&w2.x-5<gx+40&&w2.y+9>gy-4&&w2.y-9<gy+4)blk.push(w2);
    tctx.globalCompositeOperation='source-over';tctx.fillStyle='#6b4423';tctx.fillRect(gx-40,gy-4,80,8);tctx.fillStyle='#8b6433';tctx.fillRect(gx-40,gy,80,4);
    for(let j=gy-4;j<gy+4;j++)for(let i=gx-40;i<gx+40;i++){if(i<0||i>=W||j<0||j>=H)continue;if(blk.some(w2=>i>w2.x-5&&i<w2.x+5&&j>w2.y-9&&j<w2.y+9))continue;mask[j*W+i]=1}
    tctx.globalCompositeOperation='destination-out';
    for(const w2 of blk){const bx0=Math.max(gx-40,w2.x-5),bx1=Math.min(gx+40,w2.x+5),by0=Math.max(gy-4,w2.y-9),by1=Math.min(gy+4,w2.y+9);if(bx1>bx0&&by1>by0)tctx.fillRect(bx0,by0,bx1-bx0,by1-by0)}
    tctx.globalCompositeOperation='source-over';
    if(rec)rec.ev.push({t:rec.t,k:'g',x:gx,y:gy});
    texts.push({x:gx,y:gy-20,t:1.8,txt:'🪵 Girder',c:'#c9a26b'});tip('🪵 Girder placed',1.4);SFX.thud();charging=false;power=0;state='settle';retreat=aiOn[w.team]?0:RETV[retIdx];quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='colossus'){if(!target){tip('Tap the map to drop the colossus',2);return}useAmmo('colossus');startRec();const d={type:'colossus',x:Math.max(20,Math.min(W-20,target.x)),y:-40,vx:0,vy:0,age:0,shooter:w,hit:new Set(),shk:new Set()};proj.push(d);SFX.colossus();tip('🪨 The Granite Grub is coming down!',2);charging=false;power=0;state='settle';retreat=0;quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='vacuum'){useAmmo('vacuum');for(const c of crates){let nx=c.x,ny=c.y;for(let k=1;k<=6;k++){const px=c.x+(w.x-c.x)*k*.1,py=c.y+(w.y-c.y)*k*.1;if(solid(px,py+10)||solid(px-7,py+10)||solid(px+7,py+10)||barrelAt(px,py+10))break;nx=px;ny=py}c.x=nx;c.y=ny;c.vy=0}tip('🧲 Crates pulled in',1.6);SFX.pick();charging=false;power=0;state='settle';startRec();retreat=aiOn[w.team]?0:RETV[retIdx];quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='skip'){useAmmo('skip');texts.push({x:w.x,y:w.y-40,t:2.2,txt:'🐔 Coward!',c:'#ffd54a'});tip('⏭️ '+w.name+' skips the turn',1.8);SFX.tick();charging=false;power=0;endTurn();return}
  else if(wpn==='mortar'){useAmmo('mortar');const v=70+power*580;proj.push({type:'mortar',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,fuse:2.5,r:42,dmg:55,bn:.6,fr:.8,hr:8,shooter:w});SFX.launch();charging=false;power=0;state='settle';startRec();retreat=0;quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='frost'){useAmmo('frost');proj.push({type:'frost',x:w.x+w.dir*18,y:w.y-8,vx:w.dir*30,vy:-60,age:0,fuse:3,bn:.1,fr:.2,r:38,dmg:20,shooter:w});tip('❄️ Frost bomb — freezes on impact!',2);SFX.thud();charging=false;power=0;state='settle';startRec();retreat=aiOn[w.team]?0:RETV[retIdx];quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='drone'){if(!target){tip('Tap the map to mark drone target',2);return}useAmmo('drone');const v=130+power*500;proj.push({type:'drone',x:w.x,y:w.y-14,vx:dx*v,vy:dy*v,age:0,r:38,dmg:60,bn:.6,fr:.8,shooter:w,tx:target.x,ty:target.y});SFX.launch();tip('🤖 Drone deployed!',1.5);charging=false;power=0;state='settle';startRec();retreat=0;quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='grapple'){useAmmo('grapple');const gx=w.x+dx*14,gy=w.y-2+dy*14;let hit=false;for(let d=14;d<300;d+=6){const px=gx+dx*d,py=gy+dy*d;if(solid(px,py)||barrelAt(px,py)){hit=true;break}}if(hit){w.vx=dx*220;w.vy=dy*220-80;w.air=true;SFX.launch();tip('🪝 Grappled!',1.5)}else{tip('No surface to grapple',1.5);SFX.shot()}charging=false;power=0;state='settle';startRec();retreat=0;quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='freeze'){useAmmo('freeze');proj.push({type:'freeze',x:sx,y:sy,vx:dx*120,vy:dy*120,age:0,fuse:1.2,r:28,dmg:10,bn:.3,fr:.5,shooter:w});tip('🧊 Freeze ray fired!',1.5);SFX.seeker();charging=false;power=0;state='settle';startRec();retreat=0;quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='meteor'){if(!target){tip('Tap the map to call the meteor swarm',2);return}useAmmo('meteor');pend.push({t:1.5,x:target.x,team:cur.team,meteor:true,swarm:5});SFX.siren();banner('☄️ METEOR SWARM INCOMING','#ff6b6b');slowT=Math.max(slowT,1.2);charging=false;power=0;state='settle';startRec();retreat=0;quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='portal'){if(!target){unshot();tip('Tap the map to place exit portal',2);return}const tx=target.x;let found=null;for(let k=0;k<=40;k+=2){if(!hitW(w,tx,target.y-k)){found=target.y-k;break}}if(found===null||found<24||tx<20||tx>W-20||found>WATER-24){unshot();tip("Can't open portal there",2);return}useAmmo('portal');for(let i=0;i<24;i++){const a=Math.random()*6.283,s=40+Math.random()*120;parts.push({x:w.x,y:w.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.6,max:.6,c:'#7ee8ff',s:2+Math.random()*3,g:0,d:2})}logEvent('move',TN[w.team]+' '+w.name+' enters a portal from ('+Math.round(w.x)+','+Math.round(w.y)+') to ('+Math.round(tx)+','+Math.round(found)+')');w.x=tx;w.y=found;w.vx=w.vy=0;w.air=true;for(let i=0;i<24;i++){const a=Math.random()*6.283,s=40+Math.random()*120;parts.push({x:w.x,y:w.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.6,max:.6,c:'#c9f6ff',s:2+Math.random()*3,g:0,d:2})}SFX.tele();tip('🕳️ Portal!',1.5);charging=false;power=0;state='settle';startRec();retreat=0;quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='blackhole'){if(!target){tip('Tap the map to spawn black hole',2);return}useAmmo('blackhole');pend.push({t:.8,x:target.x,y:target.y,team:cur.team,bh:true});SFX.siren();banner('🕳️ BLACK HOLE FORMING','#4a0080');slowT=Math.max(slowT,1);charging=false;power=0;state='settle';startRec();retreat=0;quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='laser'){useAmmo('laser');startRec();const lHit=new Set();let lx=sx,ly=sy;for(let d=0;d<800;d+=4){lx+=dx*4;ly+=dy*4;if(solid(lx,ly)){tunnelSeg(sx,sy,lx,ly,8);rings.push({x:lx,y:ly,r0:4,r1:26,t:0});break}for(const e of worms)if(e.alive&&e!==w&&!lHit.has(e)&&wormHit(e,lx,ly,2)){lHit.add(e);damageWorm(e,35,w.team);rings.push({x:e.x,y:e.y,r0:6,r1:22,t:0})}}tracers.push({x1:sx,y1:sy,x2:lx,y2:ly,t:.25});if(rec)rec.ev.push({t:rec.t,k:'l',x1:sx,y1:sy,x2:lx,y2:ly});SFX.laser();tip('🔫 Laser cannon fired!',1.5);charging=false;power=0;state='settle';retreat=0;quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='seismic'){if(!target){tip('Tap the map for seismic charge',2);return}useAmmo('seismic');startRec();const tx=target.x,ty=target.y;for(let y=ty;y<H;y+=4){if(solid(tx,y)){tunnelSeg(tx,y,tx,y+40,18);for(let k=0;k<3;k++)explode(tx,y+14+15*k,55,60,w.team);shake=Math.max(shake,20);SFX.boom(80);break}}tip('💥 Seismic charge detonated!',2);charging=false;power=0;state='settle';retreat=aiOn[w.team]?0:RETV[retIdx];quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='phoenix'){useAmmo('phoenix');const p={type:'phoenix',x:sx,y:sy,vx:dx*100,vy:dy*100-100,age:0,fuse:8,r:55,dmg:45,bn:.7,fr:.9,hr:8,reborn:2,shooter:w};proj.push(p);SFX.launch();tip('🐦 Phoenix launched — reborn from ashes!',2);charging=false;power=0;state='settle';startRec();retreat=aiOn[w.team]?0:RETV[retIdx];quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='tesla'){useAmmo('tesla');proj.push({type:'tesla',x:solid(sx,sy)?w.x:sx,y:solid(sx,sy)?w.y-2:sy,vx:0,vy:0,age:0,fuse:6,r:50,dmg:25,shooter:w});tip('⚡ Tesla coil deployed — zaps nearby foes!',2);SFX.thunder();charging=false;power=0;state='settle';startRec();retreat=aiOn[w.team]?0:RETV[retIdx];quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='acid'){useAmmo('acid');startRec();const ax=w.x+dx*18,ay=w.y-4;let hit=false;for(const e of worms){if(!e.alive||e.team===w.team||e.invuln)continue;if(Math.abs(e.x-ax)<24&&Math.abs(e.y-ay)<26){e.poison=(e.poison||0)+2;e.flash=.5;texts.push({x:e.x,y:e.y-40,t:1.6,txt:'☠️ +2 Poison',c:'#b9f06a'});hit=true}}if(!hit)tip('☠️ Acid missed!',1.4);else SFX.hiss();charging=false;power=0;state='settle';startRec();retreat=aiOn[w.team]?0:RETV[retIdx];quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='meatball'){
    useAmmo('meatball');
    const v=80+power*600,base=Math.atan2(dy,dx),px=-dy,py=dx;
    const offs=[-7,0,7],spr=[-0.085,0,0.085],vs=[0.95,1,0.95];
    for(let k=0;k<3;k++){
      const a=base+spr[k],sp=v*vs[k];
      proj.push({type:'meatball',x:sx+px*offs[k],y:sy+py*offs[k],vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,age:0,shooter:w,variant:k,vspin:k===1?3.4:k===0?-4.8:5.2,rot:k*2.1});
    }
    SFX.launch();
    tip('🧆 Meatball volley — direct hits poison, ground splats do nothing',2.1);
  }
  else if(wpn==='timebomb'){useAmmo('timebomb');proj.push({type:'timebomb',x:w.x+w.dir*18,y:w.y-8,vx:w.dir*25,vy:-50,age:0,fuse:10,r:0,dmg:80,bn:.2,fr:.3,shooter:w});tip('⏰ Time bomb placed — 10s fuse!',2.5);SFX.tick();charging=false;power=0;state='settle';startRec();retreat=aiOn[w.team]?0:RETV[retIdx];quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='magnet'){if(!target){tip('Tap the map to place the magnet mine',2);return}useAmmo('magnet');proj.push({type:'magnet',x:target.x,y:target.y,vx:0,vy:0,age:0,fuse:15,r:80,dmg:0,shooter:w});SFX.pick();tip('🧲 Magnet mine placed — attracts projectiles!',2);charging=false;power=0;state='settle';startRec();retreat=aiOn[w.team]?0:RETV[retIdx];quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='lammie'){useAmmo('lammie');const v=80+power*300;proj.push({type:'lammie',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,fuse:8,r:70,dmg:75,bn:.3,fr:.5,hr:6,shooter:w});curDet=proj[proj.length-1];SFX.chitter();tip('🐑 Grub Sheep away — FIRE to detonate!',2)}
  else if(wpn==='rrampage'){useAmmo('rrampage');proj.push({type:'rrampage',x:w.x+w.dir*20,y:w.y-8,vx:0,vy:0,dir:w.dir,wob:0,age:0,delay:.15,fuse:9,charges:3,chargeTimer:0,r:44,dmg:45,kb:1.2,shooter:w,hit:new Set()});tip('🛻 Rampage Buggy charging!!',2);SFX.chitter()}
  else if(wpn==='baguette'){useAmmo('baguette');const v=80+power*620;proj.push({type:'baguette',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,fuse:3,r:58,dmg:55,bn:.45,fr:.65,hr:6,shooter:w});SFX.launch()}
  else if(wpn==='confetti'){useAmmo('confetti');const v=80+power*560;proj.push({type:'confetti',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,fuse:1.8,tick:0,r:36,dmg:0,bn:.6,fr:.8,shooter:w});SFX.launch();tip('🎉 Confetti Cannon — party mode!',1.8)}
  else if(wpn==='drill'){useAmmo('drill');const v=120+power*500;proj.push({type:'drill',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,r:52,dmg:45,shooter:w,tx:sx+dx*260,ty:sy+dy*260});SFX.launch()}
  else if(wpn==='aqua'){if(!target){tip('Tap the map to summon the wave',2);return}const ax=Math.max(24,Math.min(W-24,target.x));useAmmo('aqua');pend.push({t:1,x:ax,team:cur.team,aqua:true});SFX.siren();banner('🌊 TIDAL WAVE INCOMING','#4fc3f7');slowT=Math.max(slowT,1)}
  else if(wpn==='swap'){if(!target){unshot();tip('Tap the map to pick a swap target',2);return}let best=null,bd=1e9;for(const e of worms)if(e.alive&&e!==w&&e.team!==w.team){const dd=Math.hypot(e.x-target.x,e.y-target.y);if(dd<bd){bd=dd;best=e}}if(!best||bd>90){unshot();tip('No enemy grub near that mark',1.8);charging=false;power=0;return}if(hit(best.x,best.y)||hit(w.x,w.y)||propSolid(best.x,best.y)||propSolid(w.x,w.y)){unshot();tip('⇄ Keep-out zone — no room to swap there',2);charging=false;power=0;return}useAmmo('swap');startRec();const ox=w.x,oy=w.y,ex=best.x,ey=best.y;logEvent('move',TN[w.team]+' '+w.name+' swaps places with '+TN[best.team]+' '+best.name+' — ('+Math.round(ox)+','+Math.round(oy)+') ↔ ('+Math.round(ex)+','+Math.round(ey)+')');for(let i=0;i<20;i++){const a=Math.random()*6.283,sp=40+Math.random()*110;parts.push({x:ox,y:oy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:.5,max:.5,c:'#c9f6ff',s:2,g:0,d:2})}w.x=ex;w.y=ey;best.x=ox;best.y=oy;w.air=best.air=true;w.vx=w.vy=best.vx=best.vy=0;for(let i=0;i<20;i++){const a=Math.random()*6.283,sp=40+Math.random()*110;parts.push({x:ex,y:ey,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:.5,max:.5,c:'#ffd54a',s:2,g:0,d:2})}SFX.tele();tip('⇄ Swapped!',1.6);charging=false;power=0;state='settle';retreat=aiOn[w.team]?0:RETV[retIdx];quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='heal'){useAmmo('heal');const amt=45;w.hp+=amt;if(matchStats[w.team])matchStats[w.team].healed+=amt;texts.push({x:w.x,y:w.y-44,t:1.8,txt:'✚ +'+amt,c:'#7dff7d'});SFX.pick();tip('✚ Field Medic patched you up!',1.8);charging=false;power=0;state='settle';startRec();retreat=aiOn[w.team]?0:RETV[retIdx];quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='shieldwall'){useAmmo('shieldwall');startRec();const gx2=Math.round(w.x+w.dir*46),gy2=Math.round(w.y-16);const x0=gx2-26,y0=gy2-30,x1=gx2+26,y1=gy2+30;const blk=[];for(const e of worms)if(e.alive&&e.x+5>x0&&e.x-5<x1&&e.y+9>y0&&e.y-9<y1)blk.push(e);if(rec)rec.ev.push({t:rec.t,k:'g',x:gx2,y:gy2,kind:'wall',w:52,h:60});tctx.globalCompositeOperation='source-over';tctx.fillStyle='#5a6a80';tctx.fillRect(x0,y0,52,60);tctx.fillStyle='#a8b7ca';tctx.fillRect(x0,y0,52,6);for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){if(i<0||i>=W||j<0||j>=H)continue;if(blk.some(e=>i>e.x-5&&i<e.x+5&&j>e.y-9&&j<e.y+9))continue;mask[j*W+i]=1}for(const e of blk){const bx0=Math.max(x0,e.x-5),bx1=Math.min(x1,e.x+5),by0=Math.max(y0,e.y-9),by1=Math.min(y1,e.y+9);if(bx1>bx0&&by1>by0)tctx.clearRect(bx0,by0,bx1-bx0,by1-by0)}texts.push({x:gx2,y:gy2-40,t:1.8,txt:'🧱 Shield Wall',c:'#a8d8ff'});SFX.thud();charging=false;power=0;state='settle';retreat=aiOn[w.team]?0:RETV[retIdx];quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='rope'){useAmmo('rope');const gx=w.x+dx*14,gy=w.y-2+dy*14;let hit=false;for(let d=14;d<420;d+=6){const px=gx+dx*d,py=gy+dy*d;if(solid(px,py)||barrelAt(px,py)){hit=true;break}}if(hit){w.vx=dx*300;w.vy=dy*300-60;w.air=true;SFX.launch();tip('🪢 Swung!',1.5)}else{tip('No surface for the rope',1.5);SFX.shot()}charging=false;power=0;state='settle';startRec();retreat=0;quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='sentinel'){useAmmo('sentinel');proj.push({type:'sentinel',x:w.x+w.dir*18,y:w.y-8,vx:w.dir*25,vy:-50,age:0,fuse:12,r:120,dmg:12,shooter:w,tlast:0});tip('🔫 Sentry Grub deployed — it shoots nearby foes!',2);SFX.tick();charging=false;power=0;state='settle';startRec();retreat=aiOn[w.team]?0:RETV[retIdx];quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='resurrect'){
    let mate=null,gi=-1,g2=null;
    for(let i=graves.length-1;i>=0;i--){const g=graves[i];if(g.team!==w.team)continue;const pool=worms.filter(e=>!e.alive&&e.team===w.team);if(!pool.length)continue;pool.sort((a,b)=>Math.hypot(a.x-g.x,a.y-g.y)-Math.hypot(b.x-g.x,b.y-g.y));mate=pool[0];gi=i;g2=g;break}
    if(!mate||w.hp<=1){unshot();tip('♻️ No fallen teammate to resurrect',1.9);charging=false;power=0;return}
    useAmmo('resurrect');const gift=Math.min(25,Math.floor(w.hp-1));w.hp-=gift;mate.alive=true;mate.hp=gift;mate.x=g2.x;mate.y=g2.y-2;mate.vx=mate.vy=0;mate.air=true;mate.poison=0;mate.frozen=0;mate.shield=false;mate.para=false;mate.chute=false;mate.kam=0;mate.sau=0;graves.splice(gi,1);
    texts.push({x:mate.x,y:mate.y-40,t:1.8,txt:'♻️ +'+gift+' HP',c:'#7dff7d'});SFX.pick();tip('♻️ '+mate.name+' is back with '+gift+' HP!',2.1);logEvent('status',TN[w.team]+' '+w.name+' resurrects '+mate.name+' at ('+Math.round(mate.x)+','+Math.round(mate.y)+') with '+gift+' HP (sacrificed '+gift+' HP)');charging=false;power=0;target=null;lastWpn[w.team]=wpn;updateWeps();return;
  }
  else if(wpn==='switch'){
    const all0=worms.filter(e=>e.team===w.team);if(all0.filter(e=>e.alive).length<2){unshot();tip('🔁 No teammate to switch to',1.8);charging=false;power=0;return}
    let j=all0.indexOf(w),n=0;do{j=(j+1)%all0.length}while(!all0[j].alive&&++n<=all0.length);const next=all0[j];
    useAmmo('switch');cursor[turnTeam]=j;cur=next;camManual=false;cam.x=next.x;cam.y=next.y;next.fuel=FUEL;w.sau=0;
    texts.push({x:next.x,y:next.y-40,t:1.4,txt:'🔁 '+next.name,c:'#c9f6ff'});SFX.tele();tip('🔁 Switched to '+next.name,1.7);logEvent('move',TN[w.team]+' switched from '+w.name+' to '+next.name);charging=false;power=0;target=null;lastWpn[w.team]=wpn;updateWeps();return;
  }
  else if(wpn==='extratime'){useAmmo('extratime');turnTime+=30;texts.push({x:w.x,y:w.y-44,t:1.6,txt:'⏳ +30s',c:'#ffe14a'});SFX.tick();tip('⏳ Extra Time — +30 seconds!',1.8);logEvent('move',TN[w.team]+' '+w.name+' uses Extra Time (+30s → '+Math.max(0,Math.round(turnTime))+'s)');charging=false;power=0;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='lowgrav'){if(matchMod&&matchMod.id==='lowgrav'){unshot();tip('🪶 Gravity is already low this match',1.8);charging=false;power=0;return}useAmmo('lowgrav');lowGravTurn=true;GV=baseGV()*.5;texts.push({x:w.x,y:w.y-44,t:1.6,txt:'🪶 Low gravity',c:'#c9f6ff'});SFX.pick();tip('🪶 Low Gravity — half gravity for this turn!',1.9);logEvent('status',TN[w.team]+' '+w.name+' activates Low Gravity for the rest of the turn (gravity ×0.5)');charging=false;power=0;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='lasersight'){useAmmo('lasersight');w.laserSight=true;texts.push({x:w.x,y:w.y-44,t:1.6,txt:'🔴 Laser sight',c:'#ff6b6b'});SFX.pick();tip('🔴 Laser Sight — trajectory painted for this turn!',1.9);logEvent('status',TN[w.team]+' '+w.name+' activates Laser Sight for the rest of the turn');charging=false;power=0;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='landspray'){useAmmo('landspray');const v=80+power*620;proj.push({type:'landspray',x:sx,y:sy,vx:dx*v,vy:dy*v,age:0,r:34,bn:.2,fr:.4,shooter:w});SFX.thud();tip('🏗️ Land Spray — builds a solid mound where it lands!',1.9);}
  else if(wpn==='minedrop'){if(!target){unshot();tip('💣 Tap the map to call the mine strike',2);charging=false;power=0;return}useAmmo('minedrop');startRec();for(let k=0;k<6;k++){const x=Math.max(20,Math.min(W-20,target.x+(k-2.5)*34+(Math.random()-.5)*18));proj.push({type:'mine',x,y:-30-Math.random()*12,vx:(Math.random()-.5)*34,vy:150+Math.random()*90,age:0,bn:.1,fr:.35,r:46,dmg:45,hr:6,shooter:w,strike:true})}logEvent('strike',TN[w.team]+' calls Mine Strike at ('+Math.round(target.x)+','+Math.round(target.y)+') — 6 mines');SFX.siren();banner('💣 MINE STRIKE INCOMING','#ff8a65');tip('💣 Mine Strike — six mines dropping!',1.9);charging=false;power=0;state='settle';retreat=0;quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='drillstrike'){if(!target){unshot();tip('🪛 Tap the map to call the drill strike',2);charging=false;power=0;return}useAmmo('drillstrike');startRec();for(let k=0;k<6;k++){const tx=Math.max(20,Math.min(W-20,target.x+(k-2.5)*36+(Math.random()-.5)*16));proj.push({type:'drill',x:tx+(Math.random()-.5)*24,y:-30-Math.random()*14,vx:(Math.random()-.5)*30,vy:180+Math.random()*80,age:0,r:38,dmg:30,shooter:w,tx,ty:Math.max(30,target.y)})}logEvent('strike',TN[w.team]+' calls Drill Strike at ('+Math.round(target.x)+','+Math.round(target.y)+') — 6 drills');SFX.siren();banner('🪛 DRILL STRIKE INCOMING','#ffb347');tip('🪛 Drill Strike — six drills are coming down!',1.9);charging=false;power=0;state='settle';retreat=0;quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();return}
  else if(wpn==='mirror'){useAmmo('mirror');cur.mirror=true;tip('🪞 Mirror Shield — reflects the next blast back!',2.2);SFX.pick();charging=false;power=0;updateWeps();return}
  else if(wpn==='shotgun'){useAmmo('shotgun');shots=2;shotT=0;shotD={dx,dy};shotCfg={r:16,dmg:25,spread:0,delay:.5};muzzleFx(sx,sy,Math.atan2(dy,dx),wpn)}
  else{charging=false;power=0;return}
  charging=false;power=0;state='settle';if(!rec)startRec();retreat=(wpn==='bouncer'||wpn==='stinkbug'||wpn==='comet'||wpn==='kamikaze'||wpn==='suicide'||wpn==='elder'||wpn==='cake'||wpn==='lammie'||wpn==='ballgun'||wpn==='flamer'||wpn==='herd'||wpn==='buffalo'||wpn==='rrampage'||aiOn[w.team])?0:RETV[retIdx];quiet=0;settleT=0;target=null;lastWpn[w.team]=wpn;updateWeps();
}
function doAirstrike(){
  useAmmo('airstrike');logEvent('strike',TN[cur.team]+' calls Airstrike at ('+Math.round(target.x)+','+Math.round(target.y)+') — 5 bombs');
  for(let i=0;i<5;i++)pend.push({t:.5+i*.15,x:target.x+(i-2)*44+(Math.random()-.5)*14,team:cur.team});
  SFX.siren();tip('✈️ Incoming!',1.5);
}
function doHaloStrike(){
  useAmmo('halostrike');logEvent('strike',TN[cur.team]+' calls Halo Strike at ('+Math.round(target.x)+','+Math.round(target.y)+') — 3 bombs');
  for(let i=0;i<3;i++)pend.push({t:.7+i*.24,x:target.x+(i-1)*58+(Math.random()-.5)*18,team:cur.team,halo:true});
  SFX.halo();tip('🌠 Halo Strike — three consecrated bombs!',2);
}
/* Grub Blasters' own Major Munch — Grubsong '26 ace. Flies over the mark and
   drops exactly one grenade, then flies off. One per team. */
const munchHelos=[];
function doMunch(){
  useAmmo('munch');logEvent('strike',TN[cur.team]+' calls Major Munch at x='+(target?Math.round(target.x):Math.round(W/2)));
  const dir=Math.random()<.5?1:-1;
  munchHelos.push({x:dir>0?-180:W+180,y:66+Math.random()*44,vx:dir*300,targetX:target?target.x:W/2,dir,dropped:false,wob:Math.random()*6.3});
  SFX.siren();tip('🚁 Major Munch incoming — drop zone marked!',2.3);
}
function doCarpet(){
  useAmmo('carpet');logEvent('strike',TN[cur.team]+' calls Carpet Bombing at ('+Math.round(target.x)+','+Math.round(target.y)+') — 5 bombs');
  for(let i=0;i<5;i++)pend.push({t:.6+i*.22,x:target.x+(i-2)*52+(Math.random()-.5)*20,team:cur.team,carpet:true});
  SFX.siren();tip('🛩️ Carpet bombing run!',1.5);
}
function doNuke(){
  useAmmo('nuke');logEvent('strike',TN[cur.team]+' calls Nuke at ('+Math.round(target.x)+','+Math.round(target.y)+')');
  pend.push({t:1.2,x:target.x,team:cur.team,nuke:true});
  SFX.siren();banner('☢️ NUKE INCOMING','#8bc34a');slowT=Math.max(slowT,.8);
}
function doLightning(){
  useAmmo('lightning');logEvent('strike',TN[cur.team]+' calls Lightning at ('+Math.round(target.x)+','+Math.round(target.y)+') — 5 bolts');
  for(let i=0;i<5;i++)pend.push({t:.4+i*.16,x:target.x+(i-2)*30+(Math.random()-.5)*18,team:cur.team,lit:true});
  SFX.siren();tip('🌩️ Lightning strike!',1.5);
}
function strikeLit(x,team){
  let iy=null,wh=false;
  for(let y=10;y<WATER;y+=5){
    for(const e of worms)if(e.alive&&wormHit(e,x,y,2)){wh=true;break}
    if(wh||solid(x,y)){iy=y;break}
  }
  if(iy===null)iy=WATER-4;
  const segs=[];for(let y=-20;y<iy-18;y+=24)segs.push([x+(Math.random()-.5)*16,y]);segs.push([x,iy]);
  bolts.push({segs,t:.38});
  explode(x,iy,30,40,team);
  SFX.thunder();shake=Math.max(shake,4);
  if(!low)for(let i=0;i<10;i++){const a=Math.random()*6.283,s=60+Math.random()*180;parts.push({x,y:iy,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.35,max:.5,c:'#e8f4ff',s:1.5+Math.random()*2,g:0,d:2})}
}
function doTeleport(){
  const w=cur,tx=target.x;let found=null;
  for(let k=0;k<=40;k+=2){if(!hitW(w,tx,target.y-k)){found=target.y-k;break}}
  if(found===null||found<24||tx<20||tx>W-20||found>WATER-24){tip("Can't teleport there",2);return false}
  useAmmo('teleport');
  for(let i=0;i<(low?10:med?16:24);i++){const a=Math.random()*6.283,s=40+Math.random()*120;parts.push({x:w.x,y:w.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.6,max:.6,c:'#7ee8ff',s:2+Math.random()*3,g:0,d:2})}
  logEvent('move',TN[w.team]+' '+w.name+' teleports from ('+Math.round(w.x)+','+Math.round(w.y)+') to ('+Math.round(tx)+','+Math.round(found)+')');
  w.x=tx;w.y=found;w.vx=w.vy=0;w.air=true;
  for(let i=0;i<(low?10:24);i++){const a=Math.random()*6.283,s=40+Math.random()*120;parts.push({x:w.x,y:w.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.6,max:.6,c:'#c9f6ff',s:2+Math.random()*3,g:0,d:2})}
  SFX.tele();return true;
}
function shootGun(){
  const w=cur;if(!w||!w.alive||!shotD)return;
  let dx=shotD.dx,dy=shotD.dy;
  if(shotCfg.spread){const a=Math.atan2(dy,dx)+(Math.random()-.5)*shotCfg.spread*2;dx=Math.cos(a);dy=Math.sin(a)}
  let x=w.x+dx*12,y=w.y-2+dy*12;const x1=x,y1=y;let hp=null;
  for(let i=0;i<400;i++){
    x+=dx*3;y+=dy*3;
    if(x<-60||x>W+60||y>H+60||y<-400)break;
    if(solid(x,y)){hp={x,y};break}
    let hw=false;for(const e of worms)if(e.alive&&e!==w&&wormHit(e,x,y,1)){hw=true;break}
    if(hw){hp={x,y};break}
  }
  if(rec)rec.ev.push({t:rec.t,k:'l',x1,y1,x2:x,y2:y});
  tracers.push({x1,y1,x2:x,y2:y,t:.12});SFX.shot();
  logEvent('shot',TN[w.team]+' '+w.name+' gun bullet ('+shotCfg.dmg+' dmg, radius '+shotCfg.r+') traced ('+Math.round(x1)+','+Math.round(y1)+')→('+Math.round(x)+','+Math.round(y)+') '+(hp?'IMPACT':'no impact'));
  if(hp)explode(hp.x,hp.y,shotCfg.r,shotCfg.dmg,w.team);
}
function explode(x,y,r,dmg,by,kb){
  const K=(kb||1)*(dmgBoost?1.5:1);
  for(const mw of worms){if(mw.alive&&mw.mirror&&by!=null&&by!==mw.team&&Math.hypot(mw.x-x,mw.y-y)<r+14){mw.mirror=false;mw.flash=.5;texts.push({x:mw.x,y:mw.y-44,t:1.8,txt:'🪞 REFLECTED!',c:'#a9edff'});SFX.halo();logEvent('status',TN[mw.team]+' '+mw.name+' Mirror Shield reflects blast back at '+TN[by]+' (base '+dmg+', radius '+r+')');for(const w2 of worms){if(w2.alive&&w2.team===by){const d2=Math.hypot(w2.x-x,w2.y-y);if(d2<r+14){const dm2=Math.round(dmg*(1-d2/(r+14)));if(dm2>0)damageWorm(w2,dm2,mw.team)}}}rings.push({x:mw.x,y:mw.y,r0:6,r1:36,t:0});return}}
  logEvent('blast',(by!=null?TN[by]+' ['+TC[by]+']':'Hazard')+' explosion at ('+Math.round(x)+','+Math.round(y)+') · radius '+r+' · base damage '+dmg+' · knockback '+(kb||1)+(dmgBoost?' [damage boost ×1.5]':'')+(matchMod&&matchMod.id==='glass'?' [glass ×1.25]':''));
  if(rec)rec.ev.push({t:rec.t,k:'b',x,y,r});
  crater(x,y,r);
  for(const w of worms){
    if(!w.alive)continue;
    const dx=w.x-x,dy=w.y-y,d=Math.hypot(dx,dy);
    if(d<r+14){
      const f=1-d/(r+14),nx=d>.1?dx/d:0,ny=d>.1?dy/d:-1;
      w.vx+=nx*f*520*K;w.vy+=ny*f*520*K-f*180*K;w.air=true;
      const dm=Math.round(dmg*f);if(dm>0)damageWorm(w,dm,by);
    }
  }
  const burstCrates=[];for(let i=crates.length-1;i>=0;i--){const c=crates[i];if(Math.hypot(c.x-x,c.y-y)<r+10){burstCrates.push(c);crates.splice(i,1)}}for(const c of burstCrates){boomFx(c.x,c.y,10);logEvent('blast','Crate ('+c.type+') bursts at ('+Math.round(c.x)+','+Math.round(c.y)+') — 25 dmg + fire');explode(c.x,c.y,34,25,by);ignite(c.x,c.y,34,by)}
  for(const q of proj)if(q.type==='mine'&&!q.struck&&Math.hypot(q.x-x,q.y-y)<r+16){q.struck=true;chainFx.push(q);logEvent('chain','Mine chain-triggered at ('+Math.round(q.x)+','+Math.round(q.y)+')')}
  for(const b of barrels)if(!b.dead&&Math.hypot(b.x-x,b.y-y)<r+20){b.dead=true;barFx.push({x:b.x,y:b.y,oil:b.oil,by});logEvent('chain','Barrel ('+(b.oil?'oil':'TNT')+') triggered at ('+Math.round(b.x)+','+Math.round(b.y)+')')}
  rings.push({x,y,r0:r*.3,r1:r*1.8,t:0});
  if(r>=60)rings.push({x,y,r0:r*.15,r1:r*2.3,t:-.2});
  if(r>=80){rings.push({x,y,r0:r*.2,r1:r*2.6,t:-.15});parts.push({x,y,vx:0,vy:0,life:.35,max:.35,c:'#fff',s:r*.9,g:0,d:0})}
  boomFx(x,y,r);shake=Math.max(shake,Math.min(26,r/4.5));buzz(r>=80?60:r>30?22:10);flashFx=Math.max(flashFx,Math.min(1,r/130));
  r>=80?(SFX.halo(),SFX.boom(r)):(r>30?SFX.boom(r):SFX.small());
}
function updateProj(dt){
  for(let i=proj.length-1;i>=0;i--){
    const p=proj[i];p.age+=dt;let dead=false,stop=false;
    if(!p.rest&&!p.stuck){const wp=windPush(p.type);if(wp)p.vx+=wp*dt}
    const rocket=p.type==='bazooka'||p.type==='bomb'||p.type==='homing'||p.type==='bunker'||p.type==='seeker'||p.type==='burrow'||p.type==='phoenix'||p.type==='mortar'||p.type==='freeze';
    if(p.type==='colossus'){
      p.vy=Math.min(p.vy+GV*dt,900);
      const ny=Math.min(p.y+p.vy*dt,WATER-2);
      let dy0=0,dy1=0;
      for(let y=p.y;y<ny;y+=3){
        if(solid(p.x,y)){
          if(!dy0)dy0=y;
          dy1=y;
          for(const e of worms){
            if(!e.alive)continue;
            if(Math.abs(e.x-p.x)<20&&Math.abs(e.y-y)<20){
              if(e!==p.shooter&&(!p.shooter||e.team!==p.shooter.team)&&!p.hit.has(e)){p.hit.add(e);damageWorm(e,100,p.shooter?p.shooter.team:null)}
              e.vx+=(e.x<p.x?1:-1)*130;e.vy-=170;e.air=true;
            }else if(Math.abs(e.x-p.x)<50&&Math.abs(e.y-y)<28&&!p.shk.has(e)){p.shk.add(e);e.vy-=140;e.air=true}
          }
          for(let i=crates.length-1;i>=0;i--){const c=crates[i];if(Math.abs(c.x-p.x)<20&&Math.abs(c.y-y)<20){boomFx(c.x,c.y,10);crates.splice(i,1)}}
          for(const b of barrels)if(!b.dead&&Math.abs(b.x-p.x)<20&&Math.abs(b.y-p.y)<20){b.dead=true;barFx.push({x:b.x,y:b.y,oil:b.oil,by:p.shooter?p.shooter.team:null})}
          if(!p.dusted){p.dusted=true;if(Math.random()<.3)boomFx(p.x,y,22)}
          if(Math.random()<.4)SFX.thud();
          shake=Math.max(shake,7);
        }
      }
      if(dy0)tunnelSeg(p.x,p.y,p.x,dy1+2,17);
      p.y=ny;
      if(p.y>=WATER-2){dead=true;splash(p.x,WATER);SFX.splash();boomFx(p.x,WATER-6,34);shake=Math.max(shake,12);SFX.boom(50)}
      if(dead)proj.splice(i,1);
      continue;
    }
    if(p.type==='landspray'){
      p.vy=Math.min(p.vy+GV*dt,MAX_FALL_VY);
      const nx=p.x+p.vx*dt,ny=p.y+p.vy*dt;
      if(solid(nx,ny)||ny>WATER-6){
        const bx=p.x,by=Math.min(p.y,WATER-8);buildTerrain(bx,by,p.r);
        for(let k=0;k<(low?5:12);k++){const a=Math.random()*6.283,s=30+Math.random()*90;parts.push({x:bx,y:by,vx:Math.cos(a)*s,vy:Math.sin(a)*s-30,life:.5+Math.random()*.4,max:.9,c:k%2?gnd.d1:gnd.g1,s:2+Math.random()*2,g:260,d:1.2})}
        SFX.thud();tip('🏗️ Land Spray built a mound!',1.6);logEvent('build',TN[p.shooter&&p.shooter.team!=null?p.shooter.team:turnTeam]+' Land Spray builds solid terrain at ('+Math.round(bx)+','+Math.round(by)+') · radius '+p.r);dead=true;
      }else{p.x=nx;p.y=ny}
      if(!dead&&p.age>10)dead=true;
      if(dead)proj.splice(i,1);
      continue;
    }
    if(p.type==='meatball'){
      p.vy=Math.min(p.vy+GV*dt,MAX_FALL_VY);
      p.rot=(p.rot||0)+dt*(p.vspin||4);
      const nx=p.x+p.vx*dt,ny=p.y+p.vy*dt;
      if(!low&&Math.random()<(med?.2:.35))parts.push({x:p.x+(Math.random()-.5)*6,y:p.y+(Math.random()-.5)*6,vx:-p.vx*.06+(Math.random()-.5)*18,vy:-12-Math.random()*24,life:.3+Math.random()*.2,max:.5,c:p.variant===1?'#8fcf6b':'#8a5a33',s:1.2+Math.random()*1.4,g:110,d:1});
      let eater=null;
      for(const e of worms)if(e.alive&&e!==p.shooter&&!e.invuln&&wormHit(e,nx,ny,4)){eater=e;break}
      if(eater){
        const maxP=(eater.poison||0)>=2;
        eater.poison=Math.min(2,(eater.poison||0)+1);eater.flash=.5;
        logEvent('status',TN[eater.team]+' '+eater.name+' eats a meatball from '+TN[p.shooter&&p.shooter.team!=null?p.shooter.team:turnTeam]+(p.shooter&&eater.team===p.shooter.team?' (teammate!)':'')+' → poison '+eater.poison+'/2'+(maxP?' (already max)':''));
        texts.push({x:eater.x,y:eater.y-40,t:1.6,txt:maxP?'☠️ Max poison':'☠️ +1 Poison',c:'#b9f06a'});
        tip('🍖 '+eater.name+' ate an expired meatball'+(p.shooter&&eater.team===p.shooter.team?' (teammate!)':'')+' — poisoned!',1.8);
        for(let k=0;k<(low?3:6);k++){const a=Math.random()*6.283,sp=30+Math.random()*70;parts.push({x:eater.x,y:eater.y-8,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-30,life:.35+Math.random()*.25,max:.6,c:k%2?'#b06a3b':'#8fcf6b',s:1.4+Math.random()*1.4,g:160,d:1})}
        SFX.hiss();dead=true;
      }else if(solid(nx,ny)||barrelAt(nx,ny)){
        for(let k=0;k<(low?3:5);k++){const a=-Math.random()*3.14,sp=18+Math.random()*45;parts.push({x:nx,y:ny-2,vx:Math.cos(a)*sp,vy:-Math.sin(a)*sp,life:.25+Math.random()*.2,max:.45,c:k%2?'#8a5a33':'#7acb66',s:1.2+Math.random()*1.2,g:240,d:1})}
        SFX.splat();dead=true;
      }else{
        p.x=nx;p.y=ny;
      }
      if(!dead&&p.y>WATER){dead=true;splash(p.x,WATER);SFX.splash()}
      if(!dead&&p.age>12)dead=true;
      if(dead)proj.splice(i,1);
      continue;
    }
    if(p.type==='lammie'){
      p.vy=Math.min(p.vy+GV*dt,760);
      const nx=p.x+p.vx*dt,ny=p.y+p.vy*dt;
      let bang=solid(nx,ny)||barrelAt(nx,ny);
      if(!bang)for(const e of worms)if(e.alive&&(e!==p.shooter||p.age>.4)&&wormHit(e,nx,ny,3)){bang=true;break}
      if(!bang){p.x=nx;p.y=ny}else{dead=true;explode(nx,ny,p.r,p.dmg,p.shooter?p.shooter.team:null)}
      p.fuse-=dt;if(p.fuse<=0&&!dead){dead=true;explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null)}
      if(!dead&&p.y>WATER){dead=true;splash(p.x,WATER);SFX.splash()}
      if(dead){if(curDet===p)curDet=null;proj.splice(i,1)}
      continue;
    }
    if(p.type==='rrampage'){
      if(p.age<p.delay)continue;
      if(p.chargeTimer>0){p.chargeTimer=Math.max(0,p.chargeTimer-dt);p.fuse-=dt;if(p.fuse<=0){const by=p.shooter?p.shooter.team:null;explode(p.x,p.y,p.r,p.dmg,by,p.kb);dead=true}if(dead)proj.splice(i,1);continue}
      p.wob+=dt*13;p.vx=p.dir*170;
      const nx=p.x+p.vx*dt;let ok=false;
      for(let up=0;up<=6;up++)if(!hit(nx,p.y-up)){p.x=nx;p.y-=up;ok=true;break}
      if(!ok){const by=p.shooter?p.shooter.team:null;p.charges--;explode(nx,p.y,p.r,p.dmg,by,p.kb);p.chargeTimer=.4;p.dir*=-1;shake=Math.max(shake,8);SFX.boom(60);if(p.charges<=0)dead=true}
      if(!dead){
        p.vy=Math.min(p.vy+GV*dt,MAX_FALL_VY);const sny=p.y+p.vy*dt;
        if(!hit(p.x,sny))p.y=sny;else{p.vy=0;for(let k=0;k<8&&!hit(p.x,p.y+1);k++)p.y+=1}
        const by=p.shooter?p.shooter.team:null;
        for(const e of worms)if(e.alive&&e.team!==by&&!p.hit.has(e)&&wormHit(e,p.x,p.y,8)){p.hit.add(e);damageWorm(e,25,by);e.vx+=(e.x<p.x?1:-1)*220;e.vy-=180;e.air=true}
        p.fuse-=dt;if(p.fuse<=0){dead=true;explode(p.x,p.y,p.r,p.dmg,by,p.kb)}
        else if(p.x<12||p.x>W-12){dead=true;explode(p.x,p.y,p.r,p.dmg,by,p.kb)}
        else if(p.y>WATER){dead=true;splash(p.x,WATER);SFX.splash()}
      }
      if(dead)proj.splice(i,1);
      continue;
    }
    if(p.type==='confetti'){
      p.tick-=dt;
      if(p.tick<=0){p.tick=.08;for(let k=0;k<6;k++){const a=Math.random()*6.283,s=60+Math.random()*160;parts.push({x:p.x,y:p.y,vx:Math.cos(a)*s+p.vx*.3,vy:Math.sin(a)*s-40,life:.7+Math.random()*.5,max:1.2,c:['#ff5252','#3fa9ff','#ffe14a','#7dff7d','#ff9de2'][Math.random()*5|0],s:2+Math.random()*2,g:300,d:1})}}
      p.vy=Math.min(p.vy+GV*dt,760);const nx=p.x+p.vx*dt,ny=p.y+p.vy*dt;
      let bang=solid(nx,ny)||barrelAt(nx,ny);
      if(!bang)for(const e of worms)if(e.alive&&(e!==p.shooter||p.age>.3)&&wormHit(e,nx,ny,3)){bang=true;break}
      if(!bang){p.x=nx;p.y=ny}else{dead=true;for(let k=0;k<24;k++){const a=Math.random()*6.283,s=80+Math.random()*220;parts.push({x:p.x,y:p.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,life:.9,max:1.2,c:['#ff5252','#3fa9ff','#ffe14a','#7dff7d'][k%4],s:2.5,g:320,d:1})}SFX.pick();tip('🎉 Party pop!',1.2)}
      p.fuse-=dt;if(p.fuse<=0&&!dead)dead=true;
      if(!dead&&p.y>WATER){dead=true;splash(p.x,WATER);SFX.splash()}
      if(dead)proj.splice(i,1);
      continue;
    }
    if(p.type==='drill'){
      const sp=Math.hypot(p.vx,p.vy)||1;
      const wa=Math.atan2(p.ty-p.y,p.tx-p.x);const ca=Math.atan2(p.vy,p.vx);
      let da=wa-ca;while(da>3.1416)da-=6.2832;while(da<-3.1416)da+=6.2832;
      const na=ca+Math.max(-2*dt,Math.min(2*dt,da));p.vx=Math.cos(na)*sp;p.vy=Math.sin(na)*sp;
      const nx=p.x+p.vx*dt,ny=p.y+p.vy*dt;
      tunnelSeg(p.x,p.y,nx,ny,10);
      p.x=nx;p.y=ny;
      if(Math.random()<.6)parts.push({x:p.x,y:p.y,vx:(Math.random()-.5)*80,vy:(Math.random()-.5)*80,life:.3,max:.4,c:'rgba(160,120,80,.9)',s:2+Math.random()*2,g:0,d:1});
      let hitw=false;for(const e of worms)if(e.alive&&e!==p.shooter&&wormHit(e,p.x,p.y,4)){hitw=true;damageWorm(e,20,p.shooter?p.shooter.team:null);break}
      if(hitw||p.age>3.5||p.y>WATER-4||Math.hypot(p.tx-p.x,p.ty-p.y)<18){dead=true;if(p.y>WATER-4)splash(p.x,WATER);explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null)}
      if(dead)proj.splice(i,1);
      continue;
    }
    if(p.type==='sentinel'&&!dead){
      if(!p.rest){p.vy=Math.min((p.vy||0)+GV*dt,MAX_FALL_VY);p.y+=p.vy*dt;p.x+=(p.vx||0)*dt;p.x=Math.max(10,Math.min(W-10,p.x))}
      if(p.rest&&!solid(p.x,p.y+3)&&!wormAt(null,p.x,p.y+3)&&!barrelAt(p.x,p.y+3)){p.rest=false;p.vy=0}
      if(solid(p.x,p.y+3)||wormAt(null,p.x,p.y+3)||barrelAt(p.x,p.y+3)){p.rest=true;if(solid(p.x,p.y+3)){let g2=0;while(g2<16&&solid(p.x,p.y+3)){p.y-=.5;g2++}}}
      if(p.y>WATER-2){dead=true;splash(p.x,WATER);SFX.splash()}
      p.fuse-=dt;if(p.fuse<=0&&!dead){dead=true;boomFx(p.x,p.y,16);SFX.small()}
      if(!dead&&p.rest&&p.age>(p.tlast||0)){
        p.tlast=(p.tlast||0)+1.1;let shot=false;
        for(const e of worms){if(!e.alive||e===p.shooter||(p.shooter&&e.team===p.shooter.team)||e.invuln)continue;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d>p.r)continue;let blocked=false;for(let k=1;k<8;k++){const px=p.x+(e.x-p.x)*k/8,py=p.y+(e.y-p.y)*k/8;if(solid(px,py)){blocked=true;break}}if(blocked)continue;shot=true;damageWorm(e,p.dmg,p.shooter?p.shooter.team:null);tracers.push({x1:p.x,y1:p.y,x2:e.x,y2:e.y,t:.1});break}
        if(shot)SFX.shot();
      }
      if(dead)proj.splice(i,1);
      continue;
    }
    if(p.type==='bouncer'){
      p.wob+=dt*14;
      const nx=p.x+p.dir*58*dt;let ok=false;
      for(let up=0;up<=6;up++)if(!hit(nx,p.y-up)){p.x=nx;p.y-=up;ok=true;break}
      if(!ok)p.dir*=-1;
      p.vy=Math.min(p.vy+GV*dt,MAX_FALL_VY);
      const sny=p.y+p.vy*dt;
      if(!hit(p.x,sny))p.y=sny;else{p.vy=0;for(let k=0;k<8&&!hit(p.x,p.y+1);k++)p.y+=1}
      if(p.x<15||p.x>W-15)p.dir*=-1;
      const by=p.shooter?p.shooter.team:null;
      const pad=p.hr||3;
      let near=false;for(const e of worms)if(e.alive&&e!==p.shooter&&wormHit(e,p.x,p.y,pad)){near=true;break}
      p.fuse-=dt;
      if(near||p.fuse<=0){explode(p.x,p.y,p.r,p.dmg,by);dead=true}
      else if(p.y>WATER){splash(p.x,WATER);SFX.splash();dead=true}
      if(dead){if(curBouncer===p)curBouncer=null;if(curDet===p)curDet=null;proj.splice(i,1)}
      continue;
    }
    if(p.type==='buffalo'){
      if(p.age<p.delay)continue;
      if(p.chargeTimer>0){p.chargeTimer=Math.max(0,p.chargeTimer-dt);p.fuse-=dt;if(p.fuse<=0){const by=p.shooter?p.shooter.team:null;explode(p.x,p.y,p.r,p.dmg,by,p.kb);dead=true}if(dead)proj.splice(i,1);continue}
      p.wob+=dt*13;
      p.vx=p.dir*82;
      const nx=p.x+p.vx*dt;let ok=false;
      for(let up=0;up<=6;up++)if(!hit(nx,p.y-up)){p.x=nx;p.y-=up;ok=true;break}
      if(!ok){
        const by=p.shooter?p.shooter.team:null;
        p.charges--;
        const vx=Math.max(6,Math.min(W-6,nx));
        explode(nx,p.y,p.r,p.dmg,by,p.kb);
        tunnelSeg(vx,Math.max(6,p.y-21),vx,Math.min(WATER,p.y+20),21);
        const lx=p.dir>0?Math.max(2,Math.min(nx,p.x)-10):Math.max(2,Math.min(nx,p.x)-70);
        const rx=p.dir>0?Math.min(W-2,Math.max(nx,p.x)+70):Math.min(W-2,Math.max(nx,p.x)+10);
        tunnelSeg(lx,p.y-3,rx,p.y-3,12);
        for(let k=0;k<18;k++)parts.push({x:nx+(Math.random()-.5)*34,y:p.y+(Math.random()-.5)*38,vx:(Math.random()-.5)*210,vy:-Math.random()*210,life:.8,max:.8,c:'#8a6a4a',g:520,s:2+Math.random()*2,d:2});
        p.chargeTimer=.45;
        shake=Math.max(shake,10);
        SFX.thud();
        if(p.charges<=0)dead=true;
      }
      if(!dead){
        p.vy=Math.min(p.vy+GV*dt,MAX_FALL_VY);
        const sny=p.y+p.vy*dt;
        if(!hit(p.x,sny))p.y=sny;else{p.vy=0;for(let k=0;k<8&&!hit(p.x,p.y+1);k++)p.y+=1}
        const by=p.shooter?p.shooter.team:null;
        for(const e of worms)if(e.alive&&e!==p.shooter&&wormHit(e,p.x,p.y,8)&&!p.hit.has(e)){p.hit.add(e);damageWorm(e,p.dmg,by);e.vx+=(e.x<p.x?1:-1)*170;e.vy-=170;e.air=true}
        for(let ci=crates.length-1;ci>=0;ci--)if(Math.hypot(crates[ci].x-p.x,crates[ci].y-p.y)<17&&pickCrate(crates[ci]))crates.splice(ci,1);
        p.fuse-=dt;
        if(p.fuse<=0){explode(p.x,p.y,p.r,p.dmg,by,p.kb);dead=true}
        else if(p.x<12||p.x>W-12){explode(p.x,p.y,p.r,p.dmg,by,p.kb);dead=true}
        else if(p.y>WATER){splash(p.x,WATER);SFX.splash();dead=true}
      }
      if(dead)proj.splice(i,1);
      continue;
    }
    if(p.type==='herd'){
      if(p.age<p.delay)continue;
      if(!p.chittered){p.chittered=1;SFX.chitter()}
      p.wob+=dt*17;
      const nx=p.x+p.dir*95*dt;let ok=false;
      for(let up=0;up<=6;up++)if(!hit(nx,p.y-up)){p.x=nx;p.y-=up;ok=true;break}
      if(!ok){explode(nx,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null,p.kb);dead=true}
      if(!dead){
        p.vy=Math.min(p.vy+GV*dt,MAX_FALL_VY);
        const sny=p.y+p.vy*dt;
        if(!hit(p.x,sny))p.y=sny;else{p.vy=0;for(let k=0;k<8&&!hit(p.x,p.y+1);k++)p.y+=1}
        const by=p.shooter?p.shooter.team:null;
        const pad=p.hr||3;
        let near=false;for(const e of worms)if(e.alive&&e!==p.shooter&&wormHit(e,p.x,p.y,pad)){near=true;break}
        p.fuse-=dt;
        if(near||p.fuse<=0||p.x<12||p.x>W-12){explode(p.x,p.y,p.r,p.dmg,by,p.kb);dead=true}
        else if(p.y>WATER){splash(p.x,WATER);SFX.splash();dead=true}
      }
      if(dead)proj.splice(i,1);
      continue;
    }
    if(p.type==='hornet'){
      const wa=Math.atan2(p.ty-p.y,p.tx-p.x);
      p.vx=Math.cos(wa)*260;p.vy=Math.sin(wa)*260;
      const nx=p.x+p.vx*dt,ny=p.y+p.vy*dt;
      if(solid(nx,ny)||barrelAt(nx,ny)){dead=true;explode(nx,ny,p.r,p.dmg,p.shooter?p.shooter.team:null)}
      else{p.x=nx;p.y=ny;if(Math.random()<.3)parts.push({x:p.x-p.vx*dt*.7,y:p.y-p.vy*dt*.7,vx:0,vy:0,life:.3,max:.3,c:'rgba(255,255,255,.55)',s:2,g:0,d:1});if(Math.hypot(p.tx-p.x,p.ty-p.y)<12){dead=true;explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null)}}
      if(!dead)for(const e of worms)if(e.alive&&(e!==p.shooter||p.age>.25)&&wormHit(e,p.x,p.y,3)){dead=true;explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null);break}
      if(!dead&&p.y>WATER){dead=true;splash(p.x,WATER);SFX.splash();SFX.buzz()}
      if(!dead&&p.age>6){p.type='bomb';p.vx*=.25;p.vy=Math.max(p.vy,160);SFX.buzz()}
      if(dead)proj.splice(i,1);
      continue;
    }
    if(p.type==='carpet'){
      p.vy=Math.min(p.vy+GV*dt,760);p.x+=p.vx*dt;p.y+=p.vy*dt;
      if(Math.random()<.5)parts.push({x:p.x,y:p.y-2,vx:(Math.random()-.5)*40,vy:-20,life:.4,max:.5,c:'rgba(120,90,60,.8)',s:2,g:100,d:1});
      let bang=solid(p.x,p.y+3)||barrelAt(p.x,p.y+3);
      for(const e of worms)if(e.alive&&wormHit(e,p.x,p.y,3)){bang=true;break}
      if(bang){
        explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null);
        p.bounces=(p.bounces||0)+1;
        if(p.bounces>=4)dead=true;
        else{p.y-=3;p.vy=-(Math.abs(p.vy)*.45+140);p.vx*=1.15}
      }
      if(!dead&&p.y>WATER){dead=true;splash(p.x,WATER);SFX.splash()}
      if(p.x<-60||p.x>W+60||p.y>H+120)dead=true;
      if(dead)proj.splice(i,1);
      continue;
    }
    if(p.type==='elder'||p.type==='cake'){
      p.wob+=dt*14;
      const nx=p.x+p.dir*(p.type==='cake'?85:45)*dt;let ok=false;
      for(let up=0;up<=6;up++)if(!hit(nx,p.y-up)){p.x=nx;p.y-=up;ok=true;break}
      if(!ok)p.dir*=-1;
      p.vy=Math.min(p.vy+GV*dt,MAX_FALL_VY);
      const sny=p.y+p.vy*dt;
      if(!hit(p.x,sny))p.y=sny;else{p.vy=0;for(let k=0;k<8&&!hit(p.x,p.y+1);k++)p.y+=1}
      if(p.x<15||p.x>W-15)p.dir*=-1;
      const by=p.shooter?p.shooter.team:null;
      const pad=p.hr||3;
      let near=false;for(const e of worms)if(e.alive&&e!==p.shooter&&e.team!==by&&wormHit(e,p.x,p.y,pad)){near=true;break}
      p.fuse-=dt;
      if(near||p.fuse<=0){explode(p.x,p.y,p.r,p.dmg,by);dead=true}
      else if(p.y>WATER){splash(p.x,WATER);SFX.splash();dead=true}
      if(dead){if(curBouncer===p)curBouncer=null;if(curDet===p)curDet=null;proj.splice(i,1)}
      continue;
    }
    if(p.type==='ballgun'){
      p.tick-=dt;
      if(p.tick<=0&&p.age<p.life){p.tick=.12;proj.push({type:'ball',x:p.x,y:p.y,vx:p.ax*(200+Math.random()*90)+(Math.random()-.5)*70,vy:p.ay*(200+Math.random()*90)+(Math.random()-.5)*70,age:0,fuse:4,r:24,dmg:8,bn:.86,fr:.94,ci:Math.random()*8|0,shooter:p.shooter});SFX.shot()}
      if(p.age>=p.life+.1)dead=true;
      if(dead)proj.splice(i,1);
      continue;
    }
    if(p.type==='ball'){
      p.vy=Math.min(p.vy+GV*dt,760);
      const nx=p.x+p.vx*dt,ny=p.y+p.vy*dt;
      if(!hit(nx,p.y))p.x=nx;else p.vx*=-p.bn;
      if(!hit(p.x,ny))p.y=ny;else p.vy*=-p.bn;
      for(const e of worms)if(e.alive&&wormHit(e,p.x,p.y,3)){dead=true;explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null);break}
      if(!dead){p.fuse-=dt;if(p.fuse<=0){boomFx(p.x,p.y,8);dead=true}}
      if(!dead&&p.y>WATER){splash(p.x,WATER);SFX.splash();dead=true}
      if(dead)proj.splice(i,1);
      continue;
    }
    if(p.type==='flamer'){
      p.tick-=dt;
      const fx=p.x+p.ax*34,fy=p.y+p.ay*34;
      if(p.tick<=0&&p.age<p.life){p.tick=.12;for(const e of worms)if(e.alive&&e!==p.shooter&&(!p.shooter||e.team!==p.shooter.team)&&Math.hypot(e.x-fx,e.y-fy)<18){damageWorm(e,4,p.shooter?p.shooter.team:null);break}if(Math.random()<.35)fires.push({x:fx,y:fy+2,r:9+Math.random()*7,life:2.5+Math.random()*2,t:0,by:p.shooter?p.shooter.team:null});SFX.gas()}
      for(let k=0;k<2;k++){const d=10+Math.random()*34;parts.push({x:p.x+p.ax*d+(Math.random()-.5)*7,y:p.y+p.ay*d+(Math.random()-.5)*7,vx:p.ax*90+(Math.random()-.5)*50,vy:p.ay*90-30,life:.32,max:.32,c:k?'#ff9d3c':'#ffd166',s:3+Math.random()*2.5,g:-90,d:2})}
      if(p.age>=p.life+.05)dead=true;
      if(dead)proj.splice(i,1);
      continue;
    }
    if(p.type==='piano'){
      p.vy=Math.min(p.vy+GV*dt,900);
      const ny=p.y+p.vy*dt;
      let bang=false;
      for(const e of worms)if(e.alive&&wormHit(e,p.x,ny,7)){bang=true;break}
      if(!bang)for(let yy=Math.round(p.y);yy<ny;yy+=3)if(solid(p.x,yy)||barrelAt(p.x,yy)){bang=true;break}
      if(!bang)p.y=ny;
      else{
        explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null);
        p.bounces=(p.bounces||0)+1;
        if(p.bounces>=3||p.y>WATER-10){dead=true;if(p.y>WATER-10){splash(p.x,WATER);SFX.splash()}}
        else{p.vy=-(Math.abs(p.vy)*.3+120);p.y-=2;SFX.thud()}
      }
      if(!dead&&p.y>WATER){dead=true;splash(p.x,WATER);SFX.splash()}
      if(dead)proj.splice(i,1);
      continue;
    }
    if(p.type==='molotov'){
      p.vy=Math.min(p.vy+GV*dt,760);
      const nx=p.x+p.vx*dt,ny=p.y+p.vy*dt;
      let bang=solid(nx,ny)||barrelAt(nx,ny);
      if(!bang)for(const e of worms)if(e.alive&&wormHit(e,nx,ny,3)){bang=true;break}
      if(!bang){p.x=nx;p.y=ny;if(Math.random()<.5)parts.push({x:p.x,y:p.y-4,vx:(Math.random()-.5)*30,vy:-40,life:.3,max:.4,c:'#7ec8ff',s:2,g:-60,d:1})}
      else{explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null);ignite(p.x,p.y,26,p.shooter?p.shooter.team:null);for(let k=0;k<3;k++)fires.push({x:p.x+(Math.random()-.5)*30,y:p.y,r:10+Math.random()*8,life:4+Math.random()*2,t:0,by:p.shooter?p.shooter.team:null});dead=true}
      if(!dead&&p.y>WATER){splash(p.x,WATER);SFX.splash();dead=true}
      if(dead)proj.splice(i,1);
      continue;
    }
    if(p.type==='stinkbug'){
      if(p.stage===0){
        p.wob+=dt*16;
        const nx=p.x+p.dir*70*dt;let ok=false;
        for(let up=0;up<=6;up++)if(!hit(nx,p.y-up)){p.x=nx;p.y-=up;ok=true;break}
        if(!ok)p.dir*=-1;
        if(p.x<15||p.x>W-15)p.dir*=-1;
        p.vy=Math.min(p.vy+GV*dt,MAX_FALL_VY);
        const sny=p.y+p.vy*dt;
        if(!hit(p.x,sny))p.y=sny;else{p.vy=0;for(let k=0;k<8&&!hit(p.x,p.y+1);k++)p.y+=1}
        p.hop=(p.hop||0)+dt;if(p.hop>.85&&p.vy===0&&!hit(p.x,p.y-160)){p.hop=0;p.vy=-190}
        for(let ci=crates.length-1;ci>=0;ci--){const c=crates[ci];if(Math.hypot(c.x-p.x,c.y-p.y)<16&&pickCrate(c))crates.splice(ci,1)};
        p.fuse-=dt;if(p.fuse<=0)stinkbugGas(p);
      }else{
        p.fuse-=dt;if(p.fuse<=0){dead=true;explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null)}
      }
      if(!dead&&p.y>WATER-6){dead=true;splash(p.x,WATER);SFX.splash()}
      if(dead){if(curDet===p)curDet=null;proj.splice(i,1)}
      continue;
    }
    if((p.type==='tesla'||p.type==='magnet')&&!dead&&!p.rest){
      if(solid(p.x,p.y+3)||barrelAt(p.x,p.y+3)||wormAt(null,p.x,p.y+3)){p.vx=0;p.vy=0;p.rest=true}
    }
    if(p.stuck){p.vx=0;p.vy=0}
    else if(p.rest&&!solid(p.x,p.y+3)&&!barrelAt(p.x,p.y+3)&&!wormAt(null,p.x,p.y+3))p.rest=false;
    if(!p.rest&&!p.stuck){
      if(p.type==='homing'&&!p.dud&&p.age<5.5){
        const sp=Math.hypot(p.vx,p.vy)||1;
        if(Math.hypot(p.tx-p.x,p.ty-p.y)<14){dead=true;explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null)}
        p.fly=(p.fly||0)+sp*dt;
        if(!dead&&p.fly>150){
          const ca=Math.atan2(p.vy,p.vx),wa=Math.atan2(p.ty-p.y,p.tx-p.x);
          let da=wa-ca;while(da>3.1416)da-=6.2832;while(da<-3.1416)da+=6.2832;
          const na=ca+Math.max(-3*dt,Math.min(3*dt,da));p.vx=Math.cos(na)*sp;p.vy=Math.sin(na)*sp;
        }
      }
      if(p.type==='seeker'&&p.age<9){
        const sp=Math.hypot(p.vx,p.vy)||1;
        if(Math.hypot(p.tx-p.x,p.ty-p.y)<20){dead=true;explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null)}
        p.fly=(p.fly||0)+sp*dt;
        if(!dead&&p.fly>80){
          const ca=Math.atan2(p.vy,p.vx),wa=Math.atan2(p.ty-p.y,p.tx-p.x);
          let da=wa-ca;while(da>3.1416)da-=6.2832;while(da<-3.1416)da+=6.2832;
          const na=ca+Math.max(-4.5*dt,Math.min(4.5*dt,da));p.vx=Math.cos(na)*sp;p.vy=Math.sin(na)*sp;
        }
      }
      if(p.type==='homing'&&p.age>=5.5)p.dud=true;
      if(p.type==='seeker'&&p.age>=9){dead=true;explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null)}
      if((p.type!=='homing'||p.dud)&&p.type!=='seeker'&&p.type!=='drone')p.vy+=GV*dt*(p.type==='burrow'&&p.burrow?0:1);
      const sp=Math.hypot(p.vx,p.vy)*dt,n=Math.max(1,Math.ceil(sp/2));
      for(let k=0;k<n&&!dead&&!stop;k++){
        const nx=p.x+p.vx*dt/n,ny=p.y+p.vy*dt/n;
        if(rocket){
          let hw=false;for(const e of worms)if(e.alive&&(e!==p.shooter||p.age>.25)&&wormHit(e,nx,ny,3)){hw=true;break}
          const bb=p.type==='burrow'?null:barrelAt(nx,ny);
          p.x=nx;p.y=ny;
          if(solid(nx,ny)||hw||bb){
            const by=p.shooter?p.shooter.team:null;
            if(p.type==='burrow'&&!hw){
              if(!p.did){p.did=true;p.burrow=true;p.hx=p.x;p.hy=p.y;const s=Math.hypot(p.vx,p.vy)||1;p.dux=p.vx/s;p.duy=p.vy/s}
            }else{dead=true;
              if(p.type==='freeze'){explode(nx,ny,p.r||48,p.dmg||50,by);for(const e of worms)if(e.alive&&e!==p.shooter&&Math.hypot(e.x-nx,e.y-ny)<p.r+20)freezeWorm(e,3);freezeCratesNear(nx,ny,(p.r||48)+20)}
              else if(p.nuke)nukeBlast(nx,ny,by);
              else if(p.type==='bunker'){explode(nx,ny,p.r,p.dmg,by);explode(nx,ny+38,p.r*.68,p.dmg*.5,by);explode(nx,ny+72,p.r*.56,p.dmg*.32,by)}
              else explode(nx,ny,p.r||48,p.dmg||50,by,p.kb);}
          }
        }else{
          const bb=barrelAt(nx,ny);
          let bw=null;
          for(const e of worms)if(e.alive&&(e!==p.shooter||p.age>.25)&&wormHit(e,nx,ny,3)){bw=e;break}
          if(solid(nx,ny)||bb||bw){
            if(p.type==='sticky'||p.type==='tesla'||p.type==='magnet'){p.x=nx;p.y=ny;p.vx=p.vy=0;p.stuck=true;stop=true;break}
            const nm=bw?boxNorm(bw,nx,ny,4.5,8):bb?boxNorm(bb,nx,ny,9,11):normalAt(nx,ny),vn=p.vx*nm.x+p.vy*nm.y;
            if(vn<0){
              const tx=p.vx-vn*nm.x,ty=p.vy-vn*nm.y;
              p.vx=tx*(p.fr||0)-(p.bn||0)*vn*nm.x;p.vy=ty*(p.fr||0)-(p.bn||0)*vn*nm.y;if(!Number.isFinite(p.vx))p.vx=0;if(!Number.isFinite(p.vy))p.vy=0;
              if(Math.hypot(p.vx,p.vy)>120)SFX.thud();
              if(!low&&Math.hypot(tx,ty)>90)for(let k=0;k<3;k++){const sa=Math.atan2(nm.y,nm.x)+(Math.random()-.5)*1.5,ss=50+Math.random()*130;parts.push({x:nx,y:ny,vx:Math.cos(sa)*ss,vy:Math.sin(sa)*ss,life:.16+Math.random()*.18,max:.34,c:Math.random()<.5?'#ffe08a':'#ffb347',s:1.1+Math.random()*1.6,g:190,d:1.4})}
              if(p.type==='comet'){p.taps=(p.taps||0)+1;if(p.taps>=6){dead=true;explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null,p.kb);break}}
            }
            if(p.type!=='comet'&&Math.hypot(p.vx,p.vy)<45){p.vx=p.vy=0;p.rest=true}
            stop=true;
          }else{p.x=nx;p.y=ny}
        }
        let skip=false;const skipW=p.type==='bazooka'||p.type==='grenade'||p.type==='cluster'||p.type==='mango'||p.type==='halo';if(skipW&&p.vy<260&&Math.abs(p.vx)>120&&!p.skipped&&p.y+1>WATER&&p.y<=WATER){p.skipped=true;p.vx*=0.7;p.vy=-p.vy*0.45;break}
        if(p.y>WATER&&!(p.type==='homing'&&!p.dud&&p.age<5.5)&&!(p.type==='seeker'&&p.age<9)&&!(p.type==='burrow'&&p.burrow)){dead=true;if(p.type==='cluster')splitCluster(p);else{splash(p.x,WATER);SFX.splash()}break}
        if(p.y>H+120){dead=true;break}
        if(p.x<-120||p.x>W+120||p.y<-120){dead=true;break}
      }
    }
    if(p.type==='burrow'&&p.burrow&&!dead){
      p.vx=p.dux*150;p.vy=p.duy*150;
      if(!solid(p.x,p.y)&&!solid(p.x,p.y+2)){p.burrow=false;tunnelSeg(p.hx,p.hy,p.x,p.y,9);dead=true;explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null)}
      else{
        const mdx=p.x-p.hx,mdy=p.y-p.hy,md=Math.hypot(mdx,mdy);
        if(md>10){const ux=mdx/md,uy=mdy/md,lim=md-10;
          tunnelSeg(p.hx,p.hy,p.hx+ux*lim,p.hy+uy*lim,9);
          p.hx+=ux*lim;p.hy+=uy*lim;
          if(Math.random()<(low?.2:med?.35:.5))parts.push({x:p.x+(Math.random()-.5)*12,y:p.y+(Math.random()-.5)*12,vx:(Math.random()-.5)*50,vy:(Math.random()-.5)*50,life:.35,max:.45,c:'rgba(130,96,62,.9)',s:2+Math.random()*2,g:0,d:1})}
      }
      if(!dead&&p.y>WATER-6){dead=true;explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null)}
    }
    if(p.type==='mine'&&!dead&&!p.struck&&p.age>2){
      const pad=p.hr||8;
      for(const e of worms)if(e.alive&&wormHit(e,p.x,p.y,pad)){dead=true;explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null);break}
      if(!dead&&p.y>WATER){splash(p.x,WATER);SFX.splash();dead=true}
    }
    if(p.type==='drone'&&!dead&&!p.stuck){
      if(p.age>6){dead=true;explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null)}
      const sp=Math.hypot(p.vx,p.vy)||1;
      if(Math.hypot(p.tx-p.x,p.ty-p.y)<14){dead=true;explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null)}
      const ca=Math.atan2(p.vy,p.vx),wa=Math.atan2(p.ty-p.y,p.tx-p.x);
      let da=wa-ca;while(da>3.1416)da-=6.2832;while(da<-3.1416)da+=6.2832;
      const na=ca+Math.max(-3*dt,Math.min(3*dt,da));p.vx=Math.cos(na)*sp;p.vy=Math.sin(na)*sp;
    }
    if(p.type==='tesla'&&!dead&&p.age>(p.tlast||0)){
      p.tlast=(p.tlast||0)+1.2;let zapped=false;
      for(const e of worms){if(!e.alive||e===p.shooter||(p.shooter&&e.team===p.shooter.team)||Math.hypot(e.x-p.x,e.y-p.y)>p.r+70)continue;zapped=true;damageWorm(e,p.dmg,p.shooter?p.shooter.team:null);e.vx+=(e.x-p.x)*.03;e.vy+=(e.y-p.y)*.03;e.air=true;bolts.push({segs:[[p.x,p.y],[e.x,e.y]],t:.15});rings.push({x:e.x,y:e.y,r0:6,r1:34,t:0})}
      for(const b of barrels){if(b.dead||Math.hypot(b.x-p.x,b.y-p.y)>p.r+70)continue;bolts.push({segs:[[p.x,p.y],[b.x,b.y]],t:.15})}
      if(zapped)SFX.thunder();
    }
    if(p.type==='magnet'&&!dead&&p.fuse>1){
      const at=p.r+60;
      for(const q of proj){if(q===p||q.type==='magnet'||q.type==='mine'||q.type==='timebomb'||q.type==='bouncer'||q.type==='herd')continue;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<at&&d>0){const f=1-d/at;q.vx+=(p.x-q.x)/d*f*180;q.vy+=(p.y-q.y)/d*f*180}}
    }
    if(rocket&&!dead&&!(p.type==='burrow'&&p.burrow)&&Math.random()<(low?.3:med?.6:.9)){const met=p.meteor===true;parts.push({x:p.x,y:p.y,vx:(Math.random()-.5)*30,vy:(Math.random()-.5)*30,life:met?.7:.6,max:met?.9:.6,c:met?'rgba(255,150,40,.95)':p.type==='seeker'?'rgba(255,224,110,.95)':'rgba(230,230,230,1)',s:met?4.5+Math.random()*3.5:3+Math.random()*3,g:met?-40:-20,d:1})}
    if(p.fuse!==undefined&&!dead){p.fuse-=dt;if(p.fuse<=0){if(p.type==='phoenix'&&p.reborn>0)rebornPhoenix(p);else{dead=true;if(p.type==='cluster')splitCluster(p);else if(p.type==='mango')splitMango(p);else if(p.type==='napalm'){explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null);ignite(p.x,p.y,p.r,p.shooter?p.shooter.team:null)}else if(p.type==='bundle')splitBundle(p);else if(p.type==='melon')splitMelon(p);else if(p.type==='splitter')splitSplitter(p);else if(p.type==='phoenix')rebornPhoenix(p);else if(p.type==='timebomb'){boomFx(p.x,p.y,80);SFX.boom(90);explode(p.x,p.y,55,p.dmg,p.shooter?p.shooter.team:null,p.kb)}else if(p.type==='magnet'){boomFx(p.x,p.y,20);SFX.small()}else if(p.type==='frost'){explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null);for(const e of worms)if(e.alive&&!e.frozen&&e!==p.shooter&&Math.hypot(e.x-p.x,e.y-p.y)<p.r+30)freezeWorm(e,4);freezeCratesNear(p.x,p.y,p.r+30)}else if(p.type==='freeze'){explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null);for(const e of worms)if(e.alive&&!e.frozen&&e!==p.shooter&&Math.hypot(e.x-p.x,e.y-p.y)<p.r+20)freezeWorm(e,3);freezeCratesNear(p.x,p.y,p.r+20)}else explode(p.x,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null,p.kb)}}}
    if(dead){if(curDet===p)curDet=null;proj.splice(i,1)}
  }
}
function boomFx(x,y,r){
  if(parts.length>(ultra?80:low?200:med?300:400))return;
  const cols=['#ffeb3b','#ff9800','#ff5722'],m=low?.4:med?.7:1;
  parts.push({x,y,vx:0,vy:0,life:.12,max:.12,c:'#fff9d0',s:r*.55,g:0,d:0});
  parts.push({x,y,vx:0,vy:0,life:.2,max:.2,c:'#ffd27a',s:r*.34,g:0,d:0});
  if(r>=40){const dr=r*.9;for(let i=0;i<(low?6:med?10:16);i++){const a=Math.random()*6.283,s=dr*(.7+Math.random()*.5);parts.push({x:x+Math.cos(a)*s*.3,y:y+Math.sin(a)*s*.3,vx:Math.cos(a)*dr*.9,vy:Math.sin(a)*dr*.9,life:.4+Math.random()*.3,max:.7,c:'rgba(255,220,150,.8)',s:2+Math.random()*2,g:0,d:2.6})}}
  for(let i=0;i<r*.5*m;i++){const a=Math.random()*6.283,s=Math.random()*r*5;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-40,life:.4+Math.random()*.5,max:.9,c:cols[i%3],s:3+Math.random()*r/8,g:0,d:2.5})}
  for(let i=0;i<r*.3*m;i++){const a=Math.random()*6.283,s=Math.random()*r*2;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1+Math.random()*.6,max:1.6,c:'#555',s:5+Math.random()*r/6,g:-60,d:1.5})}
  for(let i=0;i<r*.3*m;i++){const a=Math.random()*6.283,s=r*2+Math.random()*r*6;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,life:.5+Math.random()*.6,max:1.1,c:Math.random()<.5?'#ffd166':'#ff8a3c',s:1.5+Math.random()*2,g:260,d:.6})}
  for(let i=0;i<Math.min(8,r*.15)*m;i++){const a=Math.random()*6.283,s=r*.55*(1+Math.random()*.25);parts.push({x:x+Math.cos(a)*s,y:y+Math.sin(a)*s,vx:Math.cos(a)*30,vy:-30-Math.random()*50,life:.9+Math.random()*.8,max:1.7,c:Math.random()<.5?'#ffcf6a':'#ff9a3c',s:1.5+Math.random()*1.5,g:140,d:1.2})}
  if(!low)for(let i=0;i<r*(med?.4:.8);i++){const a=-Math.random()*3.14,s=80+Math.random()*r*7;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.8+Math.random()*.6,max:1.4,c:gnd.d1,s:2+Math.random()*3,g:600,d:.2})}
}
function splash(x,y){
  for(let i=0;i<(low?12:30);i++){const a=-Math.random()*3.14,s=80+Math.random()*260;parts.push({x,y,vx:Math.cos(a)*s*.6,vy:Math.sin(a)*s,life:.7+Math.random()*.4,max:1.1,c:'#bfe6ff',s:2+Math.random()*3,g:700,d:.3})}
}
function muzzleFx(x,y,ang,type){
  const c=PGLOW[type]||'255,220,140';
  muzzles.push({x,y,ang,t:.13,max:.13,c});
  if(low)return;
  const n=type==='shotgun'||type==='uzi'||type==='minigun'?3:6;
  for(let i=0;i<n;i++){const a=ang+(Math.random()-.5)*.5,s=130+Math.random()*230;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.16+Math.random()*.16,max:.32,c:Math.random()<.5?'#fff2b0':'#ffb347',s:1.6+Math.random()*2,g:90,d:1.4})}
}


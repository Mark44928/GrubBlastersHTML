/* Grub Blasters v3.0.0 — boot, visibility pause, gamepad polling, frame loop, extracted verbatim. */
/* ---------- boot ---------- */
try{pickTheme();}catch(e){console.error('pickTheme error',e);skyT=SKY[0];gnd=GROUND[0]}
try{buildTeams();}catch(e){console.error('buildTeams error',e)}
try{buildWeps();}catch(e){console.error('buildWeps error',e)}
booted=true;
/* offline shell (GitHub Pages only): instant repeat visits once cached */
if(typeof navigator!=='undefined'&&'serviceWorker' in navigator&&location.protocol.indexOf('http')===0){window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})});}
(typeof queueMicrotask==='function'?queueMicrotask:setTimeout)(()=>{
  try{genTerrain();}catch(e){console.error('genTerrain error',e)}
  try{mkBg();}catch(e){console.error('mkBg error',e);bg=null}
  if(typeof requestIdleCallback==='function')requestIdleCallback(()=>{try{initScenery()}catch(e){console.error('initScenery error',e)}},{timeout:2000});else setTimeout(()=>{try{initScenery()}catch(e){console.error('initScenery error',e)}},2000)
},0);
let last=0,errT=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden){cvPts.clear();pinch=null;panDrag=null;aimDrag=false;inp.left=inp.right=inp.up=inp.down=false;inp.jet=false;if(state==='aim'||state==='settle'){paused=true;charging=false;chargeHuman=false;chargeSrc='';power=0;$('#fire').classList.remove('on');$('#pause').textContent='▶';if(AC)try{AC.suspend()}catch(e){}} }else{if(AC&&!muted)try{AC.resume()}catch(e){}}});
let padPrev={};
function pollGamepad(){
  if(!navigator.getGamepads)return;
  let gp=null;try{gp=navigator.getGamepads()[0]}catch(e){}
  if(!gp){if(padPrev.claimL){inp.left=false;padPrev.claimL=false}if(padPrev.claimR){inp.right=false;padPrev.claimR=false}if(padPrev.claimJ){inp.jet=false;padPrev.claimJ=false}return}
  if(state!=='menu'&&(paused||!$('#help').classList.contains('hide')||!$('#settings').classList.contains('hide')||!$('#custom').classList.contains('hide')||!$('#records').classList.contains('hide')||!$('#schemedit').classList.contains('hide')||!$('#codex').classList.contains('hide')||!$('#story').classList.contains('hide')||!$('#qrModal').classList.contains('hide')||!$('#replayExport').classList.contains('hide')||!$('#grubattle').classList.contains('hide')||!$('#gamelog').classList.contains('hide')||!!document.getElementById('shareCopy'))){if(padPrev.claimL){inp.left=false;padPrev.claimL=false}if(padPrev.claimR){inp.right=false;padPrev.claimR=false}if(padPrev.claimJ){inp.jet=false;padPrev.claimJ=false}return}
  const b=i=>!!(gp.buttons[i]&&gp.buttons[i].pressed);
  const edge=(k,v)=>{const p=!!padPrev[k];padPrev[k]=v;return v&&!p};
  const rel=(k,v)=>{const p=!!padPrev[k];padPrev[k]=v;return !v&&p};
  if(state==='menu')return;
  const ax=gp.axes[0]||0,ay=gp.axes[1]||0;
  if(edge('pause',b(9)))togglePause();
  if(!aiOn[turnTeam]&&state==='aim'){
    if(ax<-.4){inp.left=true;padPrev.claimL=true}else if(ax>.4){inp.right=true;padPrev.claimR=true}else{if(padPrev.claimL){inp.left=false;padPrev.claimL=false}if(padPrev.claimR){inp.right=false;padPrev.claimR=false}}
    if(b(6)){inp.jet=true;padPrev.claimJ=true}else if(padPrev.claimJ){inp.jet=false;padPrev.claimJ=false}
    if(edge('jump',b(0)||b(3)))jump();
    if(edge('fireD',b(7))){initAudio();startCharge('pad')}
    if(rel('fireU',b(7)))releaseFire('pad');
    if(edge('prev',b(4)))cycleWpn(-1);
    if(edge('next',b(5)))cycleWpn(1);
    if(Math.abs(ay)>.5&&state==='aim'&&!AIMLESS.includes(wpn)){cur&&(cur.aim=Math.max(-1.2,Math.min(1.45,cur.aim+(ay<0?1:-1)*.04)))}
  }else{if(padPrev.claimL){inp.left=false;padPrev.claimL=false}if(padPrev.claimR){inp.right=false;padPrev.claimR=false}if(padPrev.claimJ){inp.jet=false;padPrev.claimJ=false}}
}
function toggleMini(){minimapOn=!minimapOn;save('gb_minimap',minimapOn?'1':'0');const s=$('#minimapOn');if(s)s.value=minimapOn?'On':'Off';tip(minimapOn?'🗺️ Minimap on':'🗺️ Minimap off',1.5)}
function cycleWpn(d){const L=wepList();if(!L.length)return;let i=L.findIndex(w=>w.id===wpn);if(i<0)i=0;for(let k=0;k<L.length;k++){i=(i+d+L.length)%L.length;if(ammoOf(L[i].id)>0){setWpn(i);return}}}
let bootTick=0;
function frame(t){
  frameNow=t||frameNow;
  try{
    const dt=Math.min(.033,(t-last)/1000||0);last=t;
    if(!paused){const sc=slowT>0?.35:1;if(slowT>0)slowT=Math.max(0,slowT-dt*sc);update(dt*sc)}
    draw();hud();bootTick++;if(bootTick&1){drawMinimap(1/30);pollGamepad()}songCheck();
    fpsAcc+=dt;fpsN++;if(fpsAcc>=0.5){fpsVal=Math.round(fpsN/fpsAcc);fpsAcc=0;fpsN=0;if(adaptOn&&!paused&&(state==='aim'||state==='settle')&&adaptCool<=0){if(fpsVal>0&&fpsVal<28&&!ultra){ultra=true;low=true;med=false;save('gb_low','3');resize();mkBg();initScenery();adaptCool=20;tip('📉 Adaptive graphics: Potato for smoother play',2.5)}else if(fpsVal>0&&fpsVal<42&&!low&&!ultra){low=true;med=false;save('gb_low','1');resize();mkBg();initScenery();adaptCool=20;tip('📉 Adaptive graphics: Low for smoother play',2.5)}else if(fpsVal>=42&&low&&!ultra){low=false;med=true;save('gb_low','2');resize();mkBg();initScenery();adaptCool=20;tip('📈 Adaptive graphics: Medium',2.5)}}if(adaptCool>0)adaptCool-=.5}
    const fb=fpsOn?$('#fpsBadge'):null;if(fb){fb.textContent=fpsVal+' FPS';fb.classList.toggle('hide',state==='menu')}
  }catch(e){console.error('Frame error',e);if(performance.now()-errT>3000){errT=performance.now();showError('Frame error: '+((e&&e.message)||e))}}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

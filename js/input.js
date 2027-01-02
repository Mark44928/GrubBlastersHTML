/* Grub Blasters v3.0.0 — input, HUD widgets, settings wiring, extracted verbatim. */
/* ---------- input ---------- */
document.querySelectorAll('[data-k]').forEach(b=>{
  const k=b.dataset.k;
  b.addEventListener('pointerdown',e=>{e.preventDefault();initAudio();inp[k]=true;b.classList.add('on');try{b.setPointerCapture(e.pointerId)}catch(_){}});
  const up=()=>{inp[k]=false;b.classList.remove('on')};
  b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up);
});
$('#jump').addEventListener('pointerdown',e=>{e.preventDefault();initAudio();jump()});
const fb=$('#fire');
fb.addEventListener('pointerdown',e=>{e.preventDefault();fb.classList.add('on');try{fb.setPointerCapture(e.pointerId)}catch(_){}startCharge('btn')});
const fup=()=>{fb.classList.remove('on');releaseFire('btn')};
const fcancel=()=>{fb.classList.remove('on');charging=false;power=0};
fb.addEventListener('pointerup',fup);fb.addEventListener('pointercancel',fcancel);fb.addEventListener('lostpointercapture',fcancel);
const wb=$('#weps');let wepBtn=null,wepPan=null;
function closeWepPan(){if(wepPan&&!wepPan.classList.contains('hide')){wepPan.classList.add('hide');wepBtn.classList.remove('open');wepBtn.setAttribute('aria-expanded','false')}}
function buildWeps(){
  wb.innerHTML='';
  wepBtn=document.createElement('button');wepBtn.type='button';wepBtn.className='wep-btn';wepBtn.setAttribute('aria-expanded','false');
  wepPan=document.createElement('div');wepPan.className='wep-pan hide';wepPan.setAttribute('role','group');wepPan.setAttribute('aria-label','Choose weapon');
  const toggleWepPan=()=>{const open=wepPan.classList.contains('hide');wepPan.classList.toggle('hide',!open);wepBtn.classList.toggle('open',open);wepBtn.setAttribute('aria-expanded',open?'true':'false')};
  wepBtn.addEventListener('pointerdown',e=>{e.preventDefault();initAudio();toggleWepPan()});
  wepBtn.addEventListener('click',e=>{if(e.detail===0){initAudio();toggleWepPan()}});
  wb.appendChild(wepBtn);wb.appendChild(wepPan);
  updateWeps();
}
function updateWeps(){
  if(!wepBtn)return;
  const L=wepList(),curW=L.find(w=>w.id===wpn)||L[0],cn=ammoOf(curW.id),cm=wMode(curW.id);
  wepBtn.style.setProperty('--mc',cm[1]);
  wepBtn.innerHTML='<span class="wtile">'+(wIcon(curW.id)||'<span class="wi">'+curW.ico+'</span>')+'</span><span class="wbody"><span class="wn">'+curW.n+'</span><span class="wm">'+cm[0]+'</span></span><span class="bd">'+(cn===Infinity?'∞':'×'+cn)+'</span><span class="wchev">▲</span>';
  wepPan.innerHTML='<div class="wep-head"><b>ARSENAL</b><span>'+L.length+(L.length===1?' WEAPON':' WEAPONS')+'</span></div>';
  L.forEach((w,i)=>{
    const c=ammoOf(w.id),b=document.createElement('button'),m=wMode(w.id);
    b.type='button';b.className='wcell'+(w.id===wpn?' sel':'')+(c===0?' out':'');
    b.style.setProperty('--mc',m[1]);b.setAttribute('aria-current',w.id===wpn?'true':'false');b.setAttribute('aria-disabled',c===0?'true':'false');
    b.innerHTML='<span class="wtile">'+(wIcon(w.id)||'<span class="wi">'+w.ico+'</span>')+'</span><span class="wbody"><span class="wn">'+w.n+'</span><span class="wmeta"><span class="wm">'+m[0]+'</span><span class="bd">'+(c===Infinity?'∞':'×'+c)+'</span></span></span>';
    b.addEventListener('click',()=>{if(setWpn(i))closeWepPan()});
    wepPan.appendChild(b);
  });
}
let codexMode='all';
function codexCategory(id){if(TARGETED.includes(id))return 'targeted';if(AIMLESS.includes(id))return 'aimless';return 'charge'}
function renderCodex(){
  const box=$('#codexList'),q=($('#codexSearch').value||'').toLowerCase().trim();
  const scheme=schAll()[schIdx]||SCH[0],maxAmmo=scheme?scheme.ammo():{},available=new Set(wepList().map(w=>w.id));
  const rows=WEP.filter(w=>{const cat=codexCategory(w.id);if(codexMode!=='all'&&cat!==codexMode)return false;return !q||w.n.toLowerCase().includes(q)||w.id.includes(q)});
  box.innerHTML=rows.length?rows.map(w=>{
    const m=wMode(w.id),c=!available.has(w.id)?'—':(maxAmmo[w.id]===undefined?'∞':'×'+maxAmmo[w.id]);
    return '<div class="codex-item" data-id="'+w.id+'"><span class="wtile">'+(wIcon(w.id)||w.ico)+'</span><span><span class="codex-name">'+esc(w.n)+'</span><span class="codex-meta" style="--mc:'+m[1]+'"><span class="codex-mode">'+m[0]+'</span><span class="codex-ammo">'+c+'</span></span></span></div>';
  }).join(''):'<div class="codex-empty">No weapon matches that search.</div>';
  $('#codexCount').textContent=rows.length+' of '+WEP.length;
}
function openCodex(){$('#codexSearch').value='';codexMode='all';document.querySelectorAll('.codex-filter').forEach(b=>b.classList.toggle('on',b.dataset.mode==='all'));renderCodex();$('#codex').classList.remove('hide');setTimeout(()=>$('#codexSearch').focus(),30)}
function closeCodex(){$('#codex').classList.add('hide')}
document.addEventListener('pointerdown',e=>{if(wepPan&&!wepPan.classList.contains('hide')&&!wb.contains(e.target))closeWepPan()},true);
buildWeps();
let aimDrag=false;
function aimTo(e,tap){
  if(state!=='aim'||!humanTurn()||!cur||!cur.alive||paused||readyT>0)return;
  camManual=false;
  const s=S(),wx=cam.x+(e.clientX-innerWidth/2)/s,wy=cam.y+(e.clientY-innerHeight/2)/s;
  if(tap&&!charging&&wsel){
    const own=worms.filter(w=>w.team===turnTeam);
    for(let i=0;i<own.length;i++){const w=own[i];if(w.alive&&w!==cur&&Math.hypot(w.x-wx,w.y-wy)<22){if(cur)cur.sau=0;cursor[turnTeam]=i;cur=w;updateWeps();tip(cur.name+' selected',1);return}}
  }
  if(TARGETED.includes(wpn)){target={x:Math.max(0,Math.min(W,wx)),y:Math.max(0,Math.min(H,wy))};return}
  const dx=wx-cur.x,dy=wy-cur.y;
  if(Math.abs(dx)>8)cur.dir=dx>0?1:-1;
  if(AIMLESS.includes(wpn))return;
  cur.aim=Math.max(-1.2,Math.min(1.45,Math.atan2(-dy,Math.max(8,Math.abs(dx)))));
}
function hoverAim(e){
  if(!PC||state!=='aim'||!humanTurn()||!cur||!cur.alive||paused||charging||readyT>0)return;
  const s=S(),wx=cam.x+(e.clientX-innerWidth/2)/s,wy=cam.y+(e.clientY-innerHeight/2)/s;
  if(TARGETED.includes(wpn)){target={x:Math.max(0,Math.min(W,wx)),y:Math.max(0,Math.min(H,wy))};return}
  const dx=wx-cur.x,dy=wy-cur.y;
  if(Math.abs(dx)>8)cur.dir=dx>0?1:-1;
  if(AIMLESS.includes(wpn))return;
  cur.aim=Math.max(-1.2,Math.min(1.45,Math.atan2(-dy,Math.max(8,Math.abs(dx)))));
}
const cvPts=new Map();let pinch=null,panDrag=null;
cv.addEventListener('pointerdown',e=>{initAudio();try{cv.setPointerCapture(e.pointerId)}catch(_){}
  if(e.button===2||e.button===1){panDrag={id:e.pointerId,x:e.clientX,y:e.clientY};aimDrag=false;return}
  cvPts.set(e.pointerId,[e.clientX,e.clientY]);
  if(cvPts.size===2){const v=[...cvPts.values()];pinch={d:Math.max(40,Math.hypot(v[0][0]-v[1][0],v[0][1]-v[1][1])),z:cam.z,mx:(v[0][0]+v[1][0])/2,my:(v[0][1]+v[1][1])/2,pan:0};aimDrag=false}else{aimDrag=true;aimTo(e,1)}});
cv.addEventListener('pointermove',e=>{
  if(panDrag&&e.pointerId===panDrag.id){panCam(e.clientX-panDrag.x,e.clientY-panDrag.y);panDrag.x=e.clientX;panDrag.y=e.clientY;return}
  if(PC&&cvPts.size===0){hoverAim(e);return}
  if(!cvPts.has(e.pointerId))return;cvPts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pinch&&cvPts.size>=2){const v=[...cvPts.values()];const d=Math.hypot(v[0][0]-v[1][0],v[0][1]-v[1][1]);const mx=(v[0][0]+v[1][0])/2,my=(v[0][1]+v[1][1])/2;cam.z=Math.max(1,Math.min(ZMAX,pinch.z*d/pinch.d));pinch.pan+=Math.hypot(mx-pinch.mx,my-pinch.my);panCam(mx-pinch.mx,my-pinch.my);if(pinch.pan<16)camManual=false;pinch.mx=mx;pinch.my=my;return}
  if(aimDrag)aimTo(e)});
const cvUp=e=>{cvPts.delete(e.pointerId);if(cvPts.size<2)pinch=null;if(cvPts.size===0)aimDrag=false;if(panDrag&&e.pointerId===panDrag.id)panDrag=null};
cv.addEventListener('pointerup',cvUp);cv.addEventListener('pointercancel',cvUp);
cv.addEventListener('wheel',e=>{e.preventDefault();zoomBy(Math.pow(1.0015,-e.deltaY))},{passive:false});
addEventListener('pointerup',()=>aimDrag=false);
addEventListener('pointercancel',()=>aimDrag=false);
cv.addEventListener('contextmenu',e=>e.preventDefault());
function togglePause(){if(state==='menu'||state==='replay'||rotOn)return;paused=!paused;if(paused){charging=false;power=0;$('#fire').classList.remove('on')}$('#pause').textContent=paused?'▶':'⏸'}
let helpWasPaused=false,settingsWasPaused=false,customWasPaused=false,grubattleReturn=false,grubattleTeamBackup=null,grubattleTeamsTouched=false;
function toggleHelp(on){const h=$('#help'),show=on!==undefined?on:h.classList.contains('hide');if(show){helpWasPaused=paused;paused=true;charging=false;power=0;$('#fire').classList.remove('on');h.classList.remove('hide')}else{h.classList.add('hide');paused=state==='menu'?false:(rotOn?true:helpWasPaused);$('#pause').textContent=paused?'▶':'⏸'}}
function syncCustomBattleRows(){const on=!!grubattleReturn;for(const id of ['tms-row','lvl-row','ret-row']){const r=document.getElementById(id);if(r)r.classList.toggle('hide',on)}const note=document.getElementById('custom-battle-note');if(note)note.classList.toggle('hide',!on)}
function toggleCustom(on){const c=$('#custom'),show=on!==undefined?on:c.classList.contains('hide');if(show)restoreBattleTeams();if(show)restoreDailySetup();if(show){syncUI();customWasPaused=paused;paused=true;charging=false;power=0;$('#fire').classList.remove('on');c.classList.remove('hide');syncCustomBattleRows();}else{c.classList.add('hide');paused=state==='menu'?false:(rotOn?true:customWasPaused);$('#pause').textContent=paused?'▶':'⏸';if(grubattleReturn){grubattleReturn=false;if(grubattleTeamBackup!==null&&!grubattleTeamsTouched){teamCount=Math.max(2,Math.min(4,grubattleTeamBackup));syncTeams();save('gb_teams',teamCount);syncUI()}grubattleTeamBackup=null;grubattleTeamsTouched=false;openGrubattle()}}}
function updateGrubattleUI(){
  $('#gbTeams').value=battleTeams;
  for(let t=0;t<4;t++){$('#gbd'+t).value=DIFF[battleDiff[t]].n;$('#gbn'+t).textContent=TN[t];$('#gbr'+t).classList.toggle('hide',t>=battleTeams)}
  const levels=[];for(let t=0;t<battleTeams;t++)levels.push(TN[t]+' '+DIFF[battleDiff[t]].n);
  $('#grubattle-info').textContent='Uses your Customize options: '+perTeam+' grubs/team · '+maxHP+' HP · '+((schAll()[schIdx]||SCH[0]).n)+' · '+MAPS[mapIdx].n+' map'+(layoutIdx?' · '+MAP_LAYOUTS[layoutIdx].n:'')+' · '+battleTeams+' bot teams (' + levels.join(', ') + ').';
}
function openGrubattle(){restoreDailySetup();grubattleReturn=false;updateGrubattleUI();$('#grubattle').classList.remove('hide');setTimeout(()=>{if(!$('#grubattle').classList.contains('hide'))$('#grubattleGo').focus()},30)}
function closeGrubattle(){$('#grubattle').classList.add('hide')}
function syncBattleSelects(){
  const bt=+$('#gbTeams').value;battleTeams=Math.max(2,Math.min(4,isNaN(bt)?2:bt));
  for(let t=0;t<4;t++){const d=DIFF.findIndex(x=>x.n===$('#gbd'+t).value);battleDiff[t]=d>=0?d:diff;save('gb_bd'+t,battleDiff[t])}
  save('gb_battleTeams',battleTeams);updateGrubattleUI();
}
function startGrubattle(){
  syncBattleSelects();closeGrubattle();grubattleReturn=false;initAudio();newGame('battle');
}
function openGrubattleCustomize(){
  restoreBattleTeams();grubattleReturn=true;grubattleTeamBackup=teamCount;grubattleTeamsTouched=false;closeGrubattle();if(teamCount<battleTeams){teamCount=battleTeams;syncTeams()}else if(teamCount>battleTeams){teamCount=battleTeams;syncTeams()}toggleCustom(true);
}
function toggleSettings(on){const s=$('#settings'),show=on!==undefined?on:s.classList.contains('hide');if(show){syncUI();settingsWasPaused=paused;paused=true;charging=false;power=0;$('#fire').classList.remove('on');s.classList.remove('hide')}else{s.classList.add('hide');paused=state==='menu'?false:(rotOn?true:settingsWasPaused);$('#pause').textContent=paused?'▶':'⏸'}}
const KM={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down'};
const keyOf=e=>e.key.length===1?e.key.toLowerCase():e.key;
addEventListener('keydown',e=>{
  const k=keyOf(e);
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const scm=document.getElementById('shareCopy');
  if(scm){if(k==='Escape'){scm.remove();e.preventDefault();return}if(e.target&&e.target.tagName==='INPUT')return;if(e.target&&e.target.tagName==='BUTTON'&&(k===' '||k==='Enter'))return;if(k!=='Tab')e.preventDefault();return}
  if(!$('#intro').classList.contains('hide')){if(k==='Escape'||k==='Enter'){closeIntro();e.preventDefault()}else if(e.target&&e.target.tagName==='BUTTON'&&(k===' '||k==='Enter'))return;else if(k!=='Tab')e.preventDefault();return}
  if(!$('#grubattle').classList.contains('hide')&&e.target&&e.target.tagName==='BUTTON'&&!$('#grubattle').contains(e.target)){e.preventDefault();return}
  if(e.target&&/^(INPUT|TEXTAREA|SELECT|A)$/.test(e.target.tagName)&&k!=='Escape'&&e.target.getClientRects().length)return;
  if(e.target&&e.target.tagName==='BUTTON'&&(k===' '||k==='Enter')&&(!$('#menu').classList.contains('hide')||!$('#help').classList.contains('hide')||!$('#settings').classList.contains('hide')||!$('#custom').classList.contains('hide')||!$('#records').classList.contains('hide')||!$('#schemedit').classList.contains('hide')||!$('#codex').classList.contains('hide')||!$('#story').classList.contains('hide')||!$('#qrModal').classList.contains('hide')||!$('#replayExport').classList.contains('hide')||!$('#grubattle').classList.contains('hide')||!$('#gamelog').classList.contains('hide')))return;
  if(!$('#gamelog').classList.contains('hide')){if(k==='Escape'){closeGameLog();e.preventDefault()}else if(!(e.target&&(e.target.tagName==='SELECT'||e.target.tagName==='INPUT'))&&k!=='Tab')e.preventDefault();return}
  if(!$('#grubattle').classList.contains('hide')){if(k==='Escape'){closeGrubattle();e.preventDefault()}else if(!(e.target&&(e.target.tagName==='SELECT'||e.target.tagName==='INPUT'))&&k!=='Tab')e.preventDefault();return}
  if(!$('#codex').classList.contains('hide')){if(k==='Escape'){closeCodex();e.preventDefault()}else if(!(e.target&&e.target.tagName==='INPUT')&&k!=='Tab')e.preventDefault();return}
  if(!$('#story').classList.contains('hide')){if(k==='Escape'||k==='Enter'){$('#story').classList.add('hide');e.preventDefault()}else if(k!=='Tab')e.preventDefault();return}
  if(!$('#help').classList.contains('hide')){if(k==='Escape'||k==='p'||k==='h')toggleHelp(false);if(k!=='Tab')e.preventDefault();return}
  if(!$('#schemedit').classList.contains('hide')){if(k==='Escape'){closeScheme();e.preventDefault()}else if(!(e.target&&(e.target.tagName==='SELECT'||e.target.tagName==='INPUT'))&&k!=='Tab')e.preventDefault();return}
  if(!$('#custom').classList.contains('hide')){if(k==='Escape')toggleCustom(false);else if(!(e.target&&(e.target.tagName==='SELECT'||e.target.tagName==='INPUT'))&&k!=='Tab')e.preventDefault();return}
  if(!$('#records').classList.contains('hide')){if(k==='Escape'){closeStats();e.preventDefault()}else if(!(e.target&&(e.target.tagName==='SELECT'||e.target.tagName==='INPUT'))&&k!=='Tab')e.preventDefault();return}
  if(!$('#qrModal').classList.contains('hide')){if(k==='Escape')$('#qrModal').classList.add('hide');else if(!(e.target&&(e.target.tagName==='SELECT'||e.target.tagName==='INPUT'))&&k!=='Tab')e.preventDefault();return}
  if(!$('#replayExport').classList.contains('hide')){if(k==='Escape')closeReplayExport();else if(!(e.target&&(e.target.tagName==='SELECT'||e.target.tagName==='INPUT'))&&k!=='Tab')e.preventDefault();return}
  if(!$('#settings').classList.contains('hide')){if(k==='Escape'||k==='p')toggleSettings(false);else if(!(e.target&&(e.target.tagName==='SELECT'||e.target.tagName==='INPUT'))&&k!=='Tab')e.preventDefault();return}
  if(wepPan&&!wepPan.classList.contains('hide')){if(k==='Escape'){closeWepPan();e.preventDefault();return}}
  if(state==='replay'&&rep){
    if(k==='Escape'||k==='Enter'){stopReplay(false);e.preventDefault();return}
    if(k==='s'){rep.speed=rep.speed<1?1:.5;tip(rep.speed>=1?'▶ Play':'🐌 Slow-mo',1.2);e.preventDefault();return}
  }
  if(gameMode==='battle'&&(KM[k]||k===' '||k==='Enter'||k==='Shift'||k==='j'||(k>='1'&&k<='7')||k==='q'||k==='e')){e.preventDefault();return}
  if(KM[k]){inp[KM[k]]=true;e.preventDefault()}
  else if(k===' '){if(!e.repeat)startCharge('key');e.preventDefault()}
  else if(k==='Enter'||k==='Shift'){e.preventDefault();if(!e.repeat)jump()}
  else if(k==='p'||k==='Escape')togglePause();
  else if(k==='h')toggleHelp(true);
  else if(k>='1'&&k<='7'){const idx=+k-1;if(idx<wepList().length)setWpn(idx)}
  else if(k==='j')inp.jet=true;
  else if(k==='r'){if(!e.repeat){const rb=$('#replay');if(rb&&!rb.classList.contains('hide'))rb.click()}}
  else if(k==='q')cycleWpn(-1);else if(k==='e')cycleWpn(1);else if(k==='m')toggleMini();else if(k==='c'){camManual=false;if(cur){cam.x=cur.x;cam.y=cur.y;camClamp()}}else if(k==='+'||k==='=')zoomBy(1.25);
  else if(k==='-'||k==='−')zoomBy(.8);
});
addEventListener('keyup',e=>{const k=keyOf(e);if(KM[k])inp[KM[k]]=false;else if(k===' ')releaseFire('key');else if(k==='j')inp.jet=false});
addEventListener('blur',()=>{inp.left=inp.right=inp.up=inp.down=false;inp.jet=false;charging=false;power=0;$('#fire').classList.remove('on');cvPts.clear();pinch=null;panDrag=null;aimDrag=false});
addEventListener('orientationchange',()=>{inp.left=inp.right=inp.up=inp.down=false;inp.jet=false;charging=false;chargeHuman=false;chargeSrc='';power=0;$('#fire').classList.remove('on');cvPts.clear();pinch=null;panDrag=null;aimDrag=false});

$('#b2').onclick=()=>{initAudio();newGame('pvp')};
$('#b1').onclick=()=>{initAudio();newGame('cpu')};
function openIntro(){$('#intro').classList.remove('hide');setTimeout(()=>{const b=$('#introGo');if(b&&!$('#intro').classList.contains('hide'))b.focus()},30)}
function closeIntro(){$('#intro').classList.add('hide');save('gb_intro','1')}
$('#introGo').onclick=closeIntro;
$('#introHelp').onclick=()=>{closeIntro();toggleHelp(true)};
$('#introDaily').onclick=()=>{closeIntro();initAudio();newGame('daily')};
$('#intro').addEventListener('click',e=>{if(e.target.id==='intro')closeIntro()});
$('#bgrubattle').onclick=()=>{initAudio();openGrubattle()};
$('#bdaily').onclick=()=>{initAudio();newGame('daily')};
if(lsGet('gb_intro')!=='1')openIntro();
const save=(k,v)=>lsSet(k,v);
function syncTeams(){for(let t=0;t<4;t++){$('#tn'+t).classList.toggle('hide',t>=teamCount);$('#tc'+t).classList.toggle('hide',t>=teamCount);$('#tn'+t).textContent=TN[t];$('#tc'+t).style.background=TC[t]}}
function applyColorblind(on,silent){
  colorblind=!!on;
  const pal=colorblind?PAL_CB:PAL;
  for(let t=0;t<4;t++)TC[t]=pal[colIdx[t]];
  save('gb_cb',colorblind?'1':'0');
  if(typeof buildTeams==='function')buildTeams();
  syncTeams();syncUI();
  if(!silent)tip(colorblind?'🎨 Colour-blind team palette on':'🎨 Default team colours',2);
}
function updateDailyBtn(){
  const b=$('#bdaily');if(!b)return;
  const r=readDailyResult(),today=dailyKey();let sub='5 shots · fixed wind · same for everyone';
  if(r&&r.date===today)sub=(r.won?'today solved in '+r.shots+'/5 shots':'today: target survived')+' · streak '+r.streak;
  else if(r&&r.streak)sub='streak '+r.streak+' · 5 shots · one target';
  b.innerHTML='🎯 Daily Shot<small>'+sub+'</small>';
}
for(let t=0;t<4;t++)$('#tn'+t).textContent=TN[t];
function syncUI(){
  $('#tms').value=teamCount;$('#cnt').value=perTeam;$('#hp').value=maxHP;$('#hpv').value=maxHP+' HP';
  $('#tt').value=turnSec;$('#ttv').value=turnSec+'s';
  $('#lvl').value=DIFF[diff].n;buildSchSel();$('#wnd').value=windK;$('#wndv').value=windK+'×';
  $('#crt').value=cratesOn?'On':'Off';$('#barl').value=barrelDrum?'Barrel only':(barrelOil?'Oil only':(barrelsOn?'On':'Off'));
  $('#map').value=MAPS[mapIdx].n;$('#layout').value=MAP_LAYOUTS[layoutIdx].n;$('#isl').value=ISLN[isl];$('#ag').value=guide?'On':'Off';
  $('#sky').value=SKYN[skyIdx+1];$('#ter').value=GROUNDN[terIdx+1];$('#wx').value=WXN[wxIdx+1];
  $('#gfx').value=ultra?'Potato':low?'Low':med?'Medium':'High';$('#smute').value=muted?'Off':'On';$('#msong').value=songOn?'On':'Off';$('#wsel').value=wsel?'On':'Off';$('#iface').value=uiTheme==='classic'?'Classic':uiTheme==='gruvbox'?'Gruvbox':uiTheme==='tokyo'?'Tokyo Night':uiTheme==='dark'?'Dark':uiTheme==='nord'?'Nord':uiTheme==='oled'?'OLED Dark':uiTheme==='everforest'?'Everforest':uiTheme==='greenit'?'Greenit':uiTheme==='bluney'?'Bluney':uiTheme==='yellen'?'Yellen':'Modern';
  $('#hap').value=hap?'On':'Off';$('#radar').value=radar?'On':'Off';$('#aut').value=autoRep?'On':'Off';$('#motion').value=['Off','Low','Full'][motion];$('#tlabels').value=teamLabels?'On':'Off';$('#fps').value=fpsOn?'On':'Off';{const a=$('#minimapOn');if(a)a.value=minimapOn?'On':'Off';const b2=$('#adaptOn');if(b2)b2.value=adaptOn?'On':'Off';const c2=$('#voiceOn');if(c2)c2.value=voiceOn?'On':'Off'}
  $('#grav').value=GRAVN[gravIdx];$('#sdx').value=SDN[sdIdx];$('#ret').value=RETN[retIdx];$('#fuel').value=FUELN[fuelIdx];$('#ready').value=readySec?readySec+'s':'Off';
  const cbx=$('#cb');if(cbx)cbx.value=colorblind?'On':'Off';
}
syncTeams();syncUI();if(colorblind)applyColorblind(true,true);updateDailyBtn();
try{const _m=(location.hash||'').match(/#m=([A-Za-z0-9_-]+)/);if(_m)applySetupCode(_m[1])}catch(e){}
const saveMute=()=>{$('#smute').value=muted?'Off':'On';save('gb_mute',muted?'1':'0');if(muted)stopSong()};
saveMute();
function selCh(id,v){
  if(id==='#tms'){if(state!=='menu'&&state!=='over'){syncTeams();syncUI();tip('Start a new match to change teams',2.2);return}teamCount=+v;syncTeams();save('gb_teams',teamCount);if(grubattleReturn)grubattleTeamsTouched=true}
  else if(id==='#cnt'){if(state!=='menu'&&state!=='over'){syncTeams();syncUI();tip('Start a new match to change grubs per team',2.2);return}perTeam=+v;save('gb_per',perTeam)}
  else if(id==='#hp'){maxHP=Math.max(50,Math.round(+v)||100);$('#hpv').value=maxHP+' HP';save('gb_hp',maxHP)}
  else if(id==='#tt'){turnSec=Math.max(10,Math.min(60,+v||30));$('#ttv').value=turnSec+'s';save('gb_tt',turnSec)}
  else if(id==='#lvl'){diff=Math.max(0,DIFF.findIndex(d=>d.n===v));aiDiff=[diff,diff,diff,diff];save('gb_diff',diff);save('gb_dv',1)}
  else if(id==='#sch'){if(state!=='menu'&&state!=='over'){syncUI();tip('Start a new match to change the weapon scheme',2.2);return}schIdx=Math.max(0,Math.min(schAll().length-1,+v||0));save('gb_sch',schIdx)}
  else if(id==='#wnd'){windK=Math.max(0,Math.min(2.5,+v||0));$('#wndv').value=windK+'×';save('gb_wnd',windK);save('gb_wndv','1')}
  else if(id==='#crt'){cratesOn=v==='On';save('gb_crate',cratesOn?'1':'0')}
  else if(id==='#barl'){const v2=v==='Oil only',v3=v==='Barrel only';barrelsOn=v!=='Off';barrelOil=v2;barrelDrum=v3;save('gb_barl',v2?'oil':v3?'drum':barrelsOn?'1':'0')}
  else if(id==='#map'){if(state!=='menu'&&state!=='over'){syncUI();tip('Start a new match to change the map',2.2);return}mapIdx=Math.max(0,MAPS.findIndex(x=>x.n===v));save('gb_map',mapIdx)}
  else if(id==='#layout'){if(state!=='menu'&&state!=='over'){syncUI();tip('Start a new match to change the map layout',2.2);return}layoutIdx=Math.max(0,MAP_LAYOUTS.findIndex(x=>x.n===v));save('gb_layout',layoutIdx)}
  else if(id==='#isl'){if(state!=='menu'&&state!=='over'){syncUI();tip('Start a new match to change islands',2.2);return}isl=Math.max(0,ISLN.indexOf(v));save('gb_isl',isl)}
  else if(id==='#ag'){guide=v==='On';save('gb_guide',guide?'1':'0')}
  else if(id==='#sky'){skyIdx=Math.max(-1,SKYN.indexOf(v)-1);save('gb_sky',skyIdx)}
  else if(id==='#ter'){terIdx=Math.max(-1,GROUNDN.indexOf(v)-1);save('gb_ter',terIdx)}
  else if(id==='#wx'){wxIdx=Math.max(-1,WXN.indexOf(v)-1);save('gb_wx',wxIdx)}
  else if(id==='#gfx'){ultra=v==='Potato';low=ultra||v==='Low';med=v==='Medium';save('gb_low',ultra?'3':low?'1':med?'2':'0');if(adaptOn){adaptOn=false;save('gb_adapt','0')}resize();mkBg();initScenery()}
        else if(id==='#iface'){uiTheme=v==='Tokyo Night'?'tokyo':v==='Nord'?'nord':v==='OLED Dark'?'oled':v==='Everforest'?'everforest':v==='Greenit'?'greenit':v==='Bluney'?'bluney':v==='Yellen'?'yellen':v.toLowerCase();document.body.classList.remove('modern','classic','gruvbox','tokyo','dark','nord','oled','everforest','greenit','bluney','yellen');document.body.classList.add(uiTheme);if(uiTheme==='dark'||uiTheme==='oled'||uiTheme==='everforest'||uiTheme==='yellen')document.body.classList.add('modern');save('gb_ui',uiTheme)}
  else if(id==='#smute'){muted=v==='Off';saveMute()}
  else if(id==='#msong'){songOn=v==='On';save('gb_song',songOn?'1':'0');if(!songOn)stopSong()}
  else if(id==='#motion'){motion=['Off','Low','Full'].indexOf(v);if(motion<0)motion=2;save('gb_motion',String(motion))}
  else if(id==='#tlabels'){teamLabels=v==='On';save('gb_tlabels',teamLabels?'1':'0')}
  else if(id==='#fps'){fpsOn=v==='On';save('gb_fps',fpsOn?'1':'0');const fb=$('#fpsBadge');if(fb)fb.classList.toggle('hide',!fpsOn)}
  else if(id==='#minimapOn'){minimapOn=v==='On';save('gb_minimap',minimapOn?'1':'0')}
  else if(id==='#adaptOn'){adaptOn=v==='On';save('gb_adapt',adaptOn?'1':'0')}
  else if(id==='#voiceOn'){voiceOn=v==='On';save('gb_voice',voiceOn?'1':'0')}
  else if(id==='#cb'){applyColorblind(v==='On')}
  else if(id==='#wsel'){wsel=v==='On';save('gb_wsel',wsel?'1':'0')}
  else if(id==='#hap'){hap=v==='On';save('gb_hap',hap?'1':'0')}
  else if(id==='#radar'){radar=v==='On';save('gb_radar',radar?'1':'0')}
  else if(id==='#aut'){autoRep=v==='On';save('gb_auto',autoRep?'1':'0')}
  else if(id==='#grav'){gravIdx=Math.max(0,GRAVN.indexOf(v));GV=baseGV();save('gb_grav',gravIdx)}
  else if(id==='#ready'){readySec=v==='3s'?3:v==='5s'?5:0;save('gb_ready',readySec)}
  else if(id==='#sdx'){sdIdx=Math.max(0,SDN.indexOf(v));sdTurn=SDT[sdIdx];save('gb_sdv',sdIdx)}
  else if(id==='#ret'){retIdx=Math.max(0,RETN.indexOf(v));save('gb_ret',retIdx)}
  else if(id==='#fuel'){fuelIdx=Math.max(0,FUELN.indexOf(v));FUEL=FUELV[fuelIdx];save('gb_fuel',fuelIdx)}
}
['#tms','#cnt','#hp','#tt','#lvl','#sch','#wnd','#crt','#barl','#map','#layout','#isl','#ag','#grav','#sdx','#ret','#fuel','#ready','#sky','#ter','#wx','#gfx','#smute','#msong','#wsel','#iface','#hap','#radar','#aut','#motion','#tlabels','#fps','#minimapOn','#adaptOn','#voiceOn','#cb'].forEach(id=>$(id).addEventListener('change',e=>{selCh(id,e.target.value);syncUI()}));
['#hp','#tt','#wnd'].forEach(id=>$(id).addEventListener('input',e=>{selCh(id,e.target.value);syncUI()}));
for(let t=0;t<4;t++){const i=t;$('#tn'+i).style.background=TC[i];$('#tn'+i).onclick=function(){const v=prompt(TN[i]+' team name',TN[i]);if(v===null)return;const s=v.trim().slice(0,12);if(!s)return;TN[i]=s;this.textContent=s;if(nameEls[i])nameEls[i].textContent=s;save('gb_tn'+i,s)};$('#tc'+i).style.background=TC[i];$('#tc'+i).onclick=function(){colIdx[i]=(colIdx[i]+1)%PAL.length;TC[i]=PAL[colIdx[i]];this.style.background=TC[i];$('#tn'+i).style.background=TC[i];if(nameEls[i])nameEls[i].style.color=TC[i];if(barEls[i])barEls[i].style.background=TC[i];save('gb_tc'+i,colIdx[i])}}
$('#blog').onclick=()=>openGameLog();$('#logbtn').onclick=()=>openGameLog();$('#gamelogClose').onclick=closeGameLog;$('#gamelogCopy').onclick=copyGameLog;$('#gamelogDownload').onclick=downloadGameLog;$('#gamelog').addEventListener('click',e=>{if(e.target.id==='gamelog')closeGameLog()});
$('#brecords').onclick=()=>openStats();
$('#recClose').onclick=()=>closeStats();
$('#recReset').onclick=()=>{if(confirm('Reset all career records? This cannot be undone.')){try{localStorage.removeItem(ALL_TIME_WINS_KEY)}catch(e){}openStats();tip('🗑️ Records reset',2)}};
$('#bhelp').onclick=()=>toggleHelp(true);$('#hclose').onclick=()=>toggleHelp(false);
$('#bcodex').onclick=openCodex;$('#codexClose').onclick=closeCodex;$('#codex').addEventListener('click',e=>{if(e.target.id==='codex')closeCodex()});$('#codexSearch').addEventListener('input',renderCodex);document.querySelectorAll('.codex-filter').forEach(b=>b.addEventListener('click',()=>{codexMode=b.dataset.mode;document.querySelectorAll('.codex-filter').forEach(x=>x.classList.toggle('on',x===b));renderCodex()}));
$('#bstory').onclick=()=>$('#story').classList.remove('hide');$('#storyClose').onclick=()=>$('#story').classList.add('hide');$('#story').addEventListener('click',e=>{if(e.target.id==='story')e.currentTarget.classList.add('hide')});
$('#grubattleGo').onclick=startGrubattle;$('#grubattleClose').onclick=closeGrubattle;$('#gbCustomize').onclick=openGrubattleCustomize;$('#grubattle').addEventListener('click',e=>{if(e.target.id==='grubattle')closeGrubattle()});$('#gbTeams').addEventListener('change',syncBattleSelects);for(let t=0;t<4;t++)$('#gbd'+t).addEventListener('change',syncBattleSelects);
$('#qrModal').addEventListener('click',e=>{if(e.target.id==='qrModal')e.currentTarget.classList.add('hide')});
$('#replayExport').addEventListener('click',e=>{if(e.target.id==='replayExport')closeReplayExport()});
$('#bcustom').onclick=()=>toggleCustom(true);$('#cclose').onclick=()=>toggleCustom(false);
$('#ccopy').onclick=()=>{const u=location.href.split('#')[0]+'#m='+buildSetupCode();if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(()=>tip('🔗 Setup link copied',2.2)).catch(()=>prompt('Copy setup link',u));else prompt('Copy setup link',u)};
$('#cqr').onclick=showSetupQr;$('#qrclose').onclick=()=>$('#qrModal').classList.add('hide');
$('#cload').onclick=()=>{const s=prompt('Paste a Grub Blasters setup code or link');if(!s)return;if(applySetupCode(s)){if(grubattleReturn)grubattleTeamsTouched=true;toggleCustom(false);tip('✅ Setup loaded',2.2)}else alert('Invalid setup code')};
$('#bsettings').onclick=()=>toggleSettings(true);$('#sclose').onclick=()=>toggleSettings(false);$('#gear').onclick=()=>toggleSettings();
$('#rexport').onclick=openReplayExport;$('#rexcancel').onclick=closeReplayExport;
$('#rexgo').onclick=()=>{const fmt=$('#rexfmt').value,fps=+$('#rexfps').value,width=+$('#rexw').value,loop=$('#rexloop').value==='Forever';if(fmt==='JSON'){downloadReplay();closeReplayExport();toggleSettings(false)}else recordReplayGif({fps,width,loop})};
$('#rimport').onclick=()=>$('#rfile').click();$('#rfile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(f)importReplayFile(f);e.target.value=''});
$('#bschedit').onclick=openScheme;$('#sedone').onclick=closeScheme;$('#snew').onclick=newScheme;$('#ssave').onclick=saveScheme;$('#sdl').onclick=dlSchemes;$('#sdel').onclick=delScheme;$('#simp').onclick=()=>$('#sfile').click();
$('#sfile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(f)importSchemes(f);e.target.value=''});
$('#slist').addEventListener('change',e=>{stashScheme();persistCustoms();sed.idx=Math.max(0,Math.min(customs.length-1,+e.target.value||0));loadSchemeEditor()});
$('#sname').addEventListener('input',()=>{stashScheme();persistCustoms();refreshSchemeList()});
$('#bshare').onclick=()=>shareGame();
$('#pause').onclick=togglePause;
$('#rst').onclick=()=>{if(state==='menu')return;if(confirm('Restart this match? The same terrain and worms start over.')){rec=null;rep=null;repC=null;repCtx=null;lastMovie=null;matchSnap?restartMatch():newGame(gameMode)}};
$('#shot').onclick=()=>{try{const a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download='grub-blasters.png';document.body.appendChild(a);a.click();a.remove();tip('📷 Screenshot saved',2)}catch(e){tip('Screenshot failed',2)}};
$('#replay').onclick=()=>{if(state==='replay'){stopReplay(false);return}if(!lastMovie||rec)return;if(state==='settle'||state==='aim'||state==='over')startReplay(lastMovie,state)};
$('#fs').onclick=()=>{const d=document.documentElement;if(document.fullscreenElement||document.webkitFullscreenElement)(document.exitFullscreen||document.webkitExitFullscreen||(()=>{})).call(document);else(d.requestFullscreen||d.webkitRequestFullscreen||(()=>{})).call(d)};
$('#quit').onclick=()=>{rep=null;repC=null;repCtx=null;state='menu';paused=false;charging=false;chargeHuman=false;chargeSrc='';power=0;gameMode='pvp';document.body.classList.remove('grubattle');document.body.classList.remove('daily');restoreDailySetup();readyT=0;lowGravTurn=false;inp.left=inp.right=inp.up=inp.down=false;inp.jet=false;cvPts.clear();pinch=null;panDrag=null;aimDrag=false;$('#fire').classList.remove('on');turnTime=0;turnTeam=0;curBouncer=null;curDet=null;rec=null;lastMovie=null;matchSnap=null;closeWepPan();$('#pause').textContent='⏸';$('#msg').textContent='Turn-based worm artillery. Blast the other team into the sea!';restoreBattleTeams();$('#menu').classList.remove('hide')};


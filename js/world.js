/* Grub Blasters v3.0.0 — background/terrain, setup codes, match setup, extracted verbatim. */
/* ---------- background & terrain ---------- */
let bg,terrain,tctx,mask,islands=[],cloudSprite=null;
function pickTheme(){let si=skyIdx;if(si===4){const h=new Date().getHours();si=h<5?2:h<8?3:h<17?0:h<21?1:2}if(si>4)si--;skyT=SKY[si<0?Math.random()*SKY.length|0:Math.min(SKY.length-1,si)];gnd=GROUND[terIdx<0?Math.random()*GROUND.length|0:Math.min(GROUND.length-1,terIdx)]}
function mkBg(){
  bg=document.createElement('canvas');bg.width=W;bg.height=H;const g=bg.getContext('2d');
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,skyT.top);gr.addColorStop(.55,skyT.mid);gr.addColorStop(1,skyT.bot);
  g.fillStyle=gr;g.fillRect(0,0,W,H);
  const ridge=(c,b,a,f,al)=>{g.globalAlpha=al;g.fillStyle=c;g.beginPath();g.moveTo(0,H);const ph=Math.random()*9;for(let x=0;x<=W;x+=10)g.lineTo(x,b+Math.sin(x*f+ph)*a+Math.sin(x*f*2.7+ph)*a*.3);g.lineTo(W,H);g.fill();g.globalAlpha=1};
  if(ultra){
    if(skyT.stars){for(let i=0;i<70;i++){g.fillStyle='rgba(255,255,255,'+(.35+Math.random()*.55)+')';g.beginPath();g.arc(Math.random()*W,Math.random()*H*.6,.7+Math.random()*1.3,0,6.283);g.fill()}}
    g.fillStyle=skyT.halo;g.beginPath();g.arc(1120,140,100,0,6.283);g.fill();
    ridge(skyT.h2,500,48,.007,1);
    return;
  }
  if(low){
    if(skyT.stars){for(let i=0;i<150;i++){g.fillStyle='rgba(255,255,255,'+(.3+Math.random()*.7)+')';g.beginPath();g.arc(Math.random()*W,Math.random()*H*.6,.6+Math.random()*1.4,0,6.283);g.fill()}}
    g.fillStyle=skyT.halo;g.beginPath();g.arc(1120,140,105,0,6.283);g.fill();
    g.fillStyle=skyT.sun;g.beginPath();g.arc(1120,140,58,0,6.283);g.fill();
    ridge(skyT.h1,430,60,.004,1);ridge(skyT.h2,500,48,.007,1);
    return;
  }
  if(skyT.stars){
    for(let i=0;i<240;i++){
      const sx=Math.random()*W,sy=Math.random()*H*.62,r=.5+Math.random()*1.5;
      g.fillStyle='rgba(255,255,255,'+(.25+Math.random()*.75)+')';g.beginPath();g.arc(sx,sy,r,0,6.283);g.fill();
      if(r>1.7){g.strokeStyle='rgba(220,235,255,.35)';g.lineWidth=.7;g.beginPath();g.moveTo(sx-r*3,sy);g.lineTo(sx+r*3,sy);g.moveTo(sx,sy-r*2.4);g.lineTo(sx,sy+r*2.4);g.stroke()}
    }
  }
  const glow=g.createRadialGradient(1120,140,12,1120,140,370);
  glow.addColorStop(0,'rgba(255,250,225,.42)');glow.addColorStop(.35,'rgba(255,240,200,.12)');glow.addColorStop(1,'rgba(255,240,200,0)');
  g.fillStyle=glow;g.fillRect(0,0,W,H);
  g.fillStyle=skyT.halo;g.beginPath();g.arc(1120,140,112,0,6.283);g.fill();
  const sun=g.createRadialGradient(1102,122,4,1120,140,62);
  sun.addColorStop(0,'#fffdf2');sun.addColorStop(.45,skyT.sun);sun.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=sun;g.beginPath();g.arc(1120,140,62,0,6.283);g.fill();
  const hz=g.createLinearGradient(0,H*.42,0,H);
  hz.addColorStop(0,'rgba(255,255,255,0)');hz.addColorStop(.62,'rgba(255,255,255,.055)');hz.addColorStop(1,'rgba(0,0,0,.14)');
  g.fillStyle=hz;g.fillRect(0,0,W,H);
  ridge(skyT.h1,392,54,.005,.34);
  ridge(skyT.h1,446,62,.004,.62);
  ridge(skyT.h2,512,50,.007,1);
  g.strokeStyle='rgba(24,32,46,.3)';g.lineWidth=1.2;
  for(const [bx,by] of [[W*.24,H*.16],[W*.27,H*.13],[W*.63,H*.2]]){g.beginPath();g.moveTo(bx-3,by);g.quadraticCurveTo(bx,by-3.4,bx+3,by);g.moveTo(bx+2.4,by);g.quadraticCurveTo(bx+5.8,by-3,bx+8.4,by);g.stroke()}
  for(let i=0;i<Math.round(1700*W/1400);i++){
    const a=Math.random()*.045;g.fillStyle=Math.random()<.5?'rgba(0,0,0,'+a+')':'rgba(255,255,255,'+a+')';
    g.fillRect(Math.random()*W,Math.random()*H,1,1);
  }
  mkCloudSprite();
}
function mkCloudSprite(){
  cloudSprite=null;if(low)return;
  const w=220,h=130,n=document.createElement('canvas');n.width=w;n.height=h;const s=n.getContext('2d');
  const puffs=[[60,86,40],[104,66,48],[152,84,42],[88,92,34],[132,94,36]];
  for(const [x,y,r] of puffs){
    const sx=x+r*.55,sy=y-r*.3;
    s.fillStyle='rgba(20,30,45,.24)';s.beginPath();s.arc(sx,sy,r*.88,0,6.283);s.fill();
  }
  for(const [x,y,r] of puffs){
    const gr=s.createRadialGradient(x-r*.32,y-r*.42,r*.08,x,y,r);
    gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.5,'rgba(255,255,255,.72)');gr.addColorStop(1,'rgba(255,255,255,0)');
    s.fillStyle=gr;s.beginPath();s.arc(x,y,r,0,6.283);s.fill();
  }
  s.globalCompositeOperation='source-in';s.fillStyle=skyT.cloud;s.fillRect(0,0,w,h);
  cloudSprite=n;
}
function genTerrain(){
  terrain=document.createElement('canvas');terrain.width=W;terrain.height=H;
  tctx=terrain.getContext('2d',{willReadFrequently:true});
  const gr=tctx.createLinearGradient(0,200,0,H);gr.addColorStop(0,gnd.d1);gr.addColorStop(1,gnd.d2);
  tctx.fillStyle=gr;tctx.lineJoin='round';
  islands=[];let pts=null,layoutSpec=null;
  if(isl>0){
    const seg=W/isl;
    for(let i=0;i<isl;i++)islands.push({cx:seg*(i+.5)+(Math.random()-.5)*seg*.14,hw:Math.max(70,Math.min(seg*.38,320)),ty:300+Math.random()*220,th:90+Math.random()*60});
    for(const it of islands){
      const cx=it.cx,hw=it.hw,ty=it.ty,b=ty+it.th;
      tctx.beginPath();
      tctx.moveTo(cx-hw,ty+it.th*.3);
      tctx.quadraticCurveTo(cx-hw,ty,cx-hw+50,ty);
      tctx.lineTo(cx+hw-50,ty);
      tctx.quadraticCurveTo(cx+hw,ty,cx+hw,ty+it.th*.3);
      tctx.quadraticCurveTo(cx+hw*.55,b+26,cx,b+26);
      tctx.quadraticCurveTo(cx-hw*.55,b+26,cx-hw,ty+it.th*.3);
      tctx.closePath();tctx.fill();
    }
  }else{
    layoutSpec=mapLayoutSpec(layoutIdx,W,H);
    if(layoutSpec){
      pts=layoutSpec.pts;
      tctx.beginPath();tctx.moveTo(0,H);for(const[x,y]of pts)tctx.lineTo(x,y);tctx.lineTo(W,H);tctx.closePath();tctx.fill();
      if(layoutSpec.blocks.length){tctx.fillStyle=gr;for(const b of layoutSpec.blocks)tctx.fillRect(b.x,b.y,b.w,b.h);}
      if(layoutSpec.carves.length||layoutSpec.tunnels.length){
        tctx.globalCompositeOperation='destination-out';
        for(const c of layoutSpec.carves){
          tctx.beginPath();
          if(c.t==='ellipse')tctx.ellipse(c.x,c.y,c.rx,c.ry,0,0,6.283);else tctx.rect(c.x,c.y,c.w,c.h);
          tctx.fill();
        }
        if(layoutSpec.tunnels.length){tctx.strokeStyle='#000';tctx.lineCap='round';for(const t of layoutSpec.tunnels){tctx.lineWidth=t.r*2;tctx.beginPath();tctx.moveTo(t.x1,t.y1);tctx.lineTo(t.x2,t.y2);tctx.stroke();}tctx.lineCap='butt';}
        tctx.globalCompositeOperation='source-over';
      }
    }else{
      const p=[Math.random()*6.3,Math.random()*6.3,Math.random()*6.3];
      const nb=Math.max(2,Math.round(W/700)),bumps=[];
      for(let i=0;i<nb;i++)bumps.push({x:(W/nb)*(i+.5)+(Math.random()-.5)*260,h:60+Math.random()*110,w:60+Math.random()*60});
      pts=[];
      for(let x=0;x<=W;x+=4){
        const e=Math.min(x,W-x);
        let h=480+Math.sin(x/210+p[0])*70+Math.sin(x/90+p[1])*32+Math.sin(x/38+p[2])*12;
        for(const b of bumps)h-=b.h*Math.exp(-(((x-b.x)/b.w)**2));
        if(e<230)h+=Math.pow((230-e)/230,1.4)*330;
        pts.push([x,Math.max(200,Math.min(h,780))]);
      }
      tctx.beginPath();tctx.moveTo(0,H);for(const[x,y]of pts)tctx.lineTo(x,y);tctx.lineTo(W,H);tctx.closePath();tctx.fill();
    }
  }
  tctx.globalCompositeOperation='source-atop';
  for(let i=0;i<(low?0:Math.round(800*W/1400));i++){tctx.fillStyle=Math.random()<.5?'rgba(0,0,0,.10)':'rgba(255,220,160,.08)';tctx.beginPath();tctx.arc(Math.random()*W,200+Math.random()*(H-200),1+Math.random()*3,0,6.283);tctx.fill()}
  if(isl>0)for(const it of islands){
    tctx.strokeStyle=gnd.g1;tctx.lineWidth=16;tctx.beginPath();tctx.moveTo(it.cx-it.hw+46,it.ty+6);tctx.quadraticCurveTo(it.cx,it.ty-10,it.cx+it.hw-46,it.ty+6);tctx.stroke();
    tctx.strokeStyle=gnd.g2;tctx.lineWidth=8;tctx.beginPath();tctx.moveTo(it.cx-it.hw+48,it.ty+5);tctx.quadraticCurveTo(it.cx,it.ty-11,it.cx+it.hw-48,it.ty+5);tctx.stroke();
  }else{
    tctx.strokeStyle=gnd.g1;tctx.lineWidth=16;tctx.beginPath();pts.forEach(([x,y],i)=>i?tctx.lineTo(x,y):tctx.moveTo(x,y));tctx.stroke();
    tctx.strokeStyle=gnd.g2;tctx.lineWidth=8;tctx.beginPath();pts.forEach(([x,y],i)=>i?tctx.lineTo(x,y-1):tctx.moveTo(x,y-1));tctx.stroke();
    if(layoutSpec&&layoutSpec.blocks.length){tctx.strokeStyle=gnd.g2;tctx.lineWidth=4;for(const b of layoutSpec.blocks){tctx.beginPath();tctx.moveTo(b.x,b.y+2);tctx.lineTo(b.x+b.w,b.y+2);tctx.stroke();}}
  }
  if(!low){
    tctx.globalCompositeOperation='source-atop';
    tctx.strokeStyle=gnd.g2;tctx.globalAlpha=.42;tctx.lineWidth=2.5;
    if(isl>0)for(const it of islands){tctx.beginPath();tctx.moveTo(it.cx-it.hw+46,it.ty+4);tctx.quadraticCurveTo(it.cx,it.ty-12,it.cx+it.hw-46,it.ty+4);tctx.stroke()}
    else if(pts){tctx.beginPath();pts.forEach(([x,y],i)=>i?tctx.lineTo(x,y-1):tctx.moveTo(x,y-1));tctx.stroke()}
    tctx.globalAlpha=1;
    if(layoutSpec&&(layoutSpec.k==='fortress'||layoutSpec.k==='bridge'||layoutSpec.k==='maze')){
      tctx.save();tctx.globalCompositeOperation='source-atop';tctx.strokeStyle='rgba(0,0,0,.13)';tctx.lineWidth=1.4;
      const sy=Math.max(22,Math.round(32*W/1400)),sx=sy*1.7;
      for(let y=205,row=0;y<H;y+=sy,row++){
        tctx.beginPath();tctx.moveTo(0,y);tctx.lineTo(W,y);tctx.stroke();
        for(let x=(row%2?sx*.5:0);x<W;x+=sx){tctx.beginPath();tctx.moveTo(x,y);tctx.lineTo(x,y+sy);tctx.stroke();}
      }
      tctx.restore();
    }
    for(let k=0;k<7;k++){
      const y0=340+k*(H-390)/6+Math.random()*16;
      tctx.strokeStyle=k%2?'rgba(0,0,0,.10)':'rgba(255,240,210,.055)';
      tctx.lineWidth=1+Math.random()*1.6;tctx.beginPath();
      for(let x=0;x<=W;x+=16)tctx.lineTo(x,y0+Math.sin(x/170+k)*10+Math.sin(x/57+k*2)*4);
      tctx.stroke();
    }
    const np=Math.round(260*W/1400);
    for(let i=0;i<np;i++){
      const px=Math.random()*W,py=240+Math.random()*(H-250),rr=1+Math.random()*3;
      tctx.fillStyle=Math.random()<.5?'rgba(0,0,0,.15)':'rgba(255,240,210,.09)';
      tctx.beginPath();tctx.ellipse(px,py,rr*1.4,rr,Math.random()*3,0,6.283);tctx.fill();
      if(Math.random()<.4){tctx.fillStyle='rgba(255,255,255,.08)';tctx.beginPath();tctx.arc(px-rr*.4,py-rr*.4,rr*.55,0,6.283);tctx.fill()}
    }
    if(pts)for(let i=0;i<pts.length;i+=3){
      if(Math.random()>.5)continue;
      const [x,y]=pts[i];
      tctx.strokeStyle=Math.random()<.5?gnd.g2:gnd.g1;tctx.globalAlpha=.3+Math.random()*.35;
      tctx.lineWidth=1;tctx.beginPath();tctx.moveTo(x,y+1);
      const dx=(Math.random()-.5)*4;
      tctx.quadraticCurveTo(x+dx,y+5,x+dx*2,y+8+Math.random()*5);tctx.stroke();
    }
    tctx.globalAlpha=1;tctx.globalCompositeOperation='source-over';
  }
  const d=tctx.getImageData(0,0,W,H).data;mask=new Uint8Array(W*H);
  for(let i=0;i<mask.length;i++)mask[i]=d[i*4+3]>100?1:0;
}
function solid(x,y){x=Math.floor(x);y=Math.floor(y);if(x<0||x>=W||y<0||y>=H)return false;return mask[y*W+x]===1}
function crater(x,y,r){
  if(!(r>0))return;
  if(rec)rec.ev.push({t:rec.t,k:'c',x,y,r});
  tctx.globalCompositeOperation='source-atop';tctx.fillStyle='rgba(30,15,5,.85)';tctx.beginPath();tctx.arc(x,y,r+4,0,6.283);tctx.fill();
  tctx.globalCompositeOperation='destination-out';tctx.beginPath();tctx.arc(x,y,r,0,6.283);tctx.fill();
  tctx.globalCompositeOperation='source-over';
  const r2=r*r,x0=Math.max(0,Math.ceil(x-r)),x1=Math.min(W-1,Math.floor(x+r)),y0=Math.max(0,Math.ceil(y-r)),y1=Math.min(H-1,Math.floor(y+r));
  for(let j=y0;j<=y1;j++){const dy=j-y,d=Math.sqrt(r2-dy*dy),a=Math.max(x0,Math.ceil(x-d)),b=Math.min(x1,Math.floor(x+d));if(b>=a)mask.fill(0,j*W+a,j*W+b+1)}
}
function tunnel(x,y,r){
  if(!(r>0))return;
  if(rec)rec.ev.push({t:rec.t,k:'t',x,y,r});
  tctx.globalCompositeOperation='destination-out';tctx.beginPath();tctx.arc(x,y,r,0,6.283);tctx.fill();
  tctx.globalCompositeOperation='source-over';
  const r2=r*r,x0=Math.max(0,Math.ceil(x-r)),x1=Math.min(W-1,Math.floor(x+r)),y0=Math.max(0,Math.ceil(y-r)),y1=Math.min(H-1,Math.floor(y+r));
  for(let j=y0;j<=y1;j++){const dy=j-y,d=Math.sqrt(r2-dy*dy),a=Math.max(x0,Math.ceil(x-d)),b=Math.min(x1,Math.floor(x+d));if(b>=a)mask.fill(0,j*W+a,j*W+b+1)}
}
function tunnelSeg(x0,y0,x1,y1,r){
  if(!(r>0))return;
  if(rec)rec.ev.push({t:rec.t,k:'s',x0,y0,x1,y1,r});
  tctx.globalCompositeOperation='destination-out';tctx.strokeStyle='#000';tctx.lineWidth=r*2;tctx.lineCap='round';
  tctx.beginPath();tctx.moveTo(x0,y0);tctx.lineTo(x1,y1);tctx.stroke();
  tctx.globalCompositeOperation='source-over';tctx.lineCap='butt';
  const dx=x1-x0,dy=y1-y0,L=Math.max(1,Math.hypot(dx,dy)),ux=dx/L,uy=dy/L;
  const xa=Math.max(0,(Math.min(x0,x1)-r)|0),xb=Math.min(W-1,(Math.max(x0,x1)+r)|0),ya=Math.max(0,(Math.min(y0,y1)-r)|0),yb=Math.min(H-1,(Math.max(y0,y1)+r)|0);
  for(let j=ya;j<=yb;j++)for(let i=xa;i<=xb;i++){const px=i-x0,py=j-y0,tp=Math.max(0,Math.min(L,px*ux+py*uy)),qx=px-tp*ux,qy=py-tp*uy;if(qx*qx+qy*qy<=r*r)mask[j*W+i]=0}
}
function buildTerrain(x,y,r){
  if(!(r>0))return;
  if(rec)rec.ev.push({t:rec.t,k:'m',x,y,r});
  tctx.globalCompositeOperation='source-over';
  tctx.fillStyle=gnd.d1;tctx.beginPath();tctx.arc(x,y,r,0,6.283);tctx.fill();
  tctx.fillStyle=gnd.g1;tctx.beginPath();tctx.arc(x,y-r*.35,r*.72,0,6.283);tctx.fill();
  const r2=r*r,x0=Math.max(0,Math.ceil(x-r)),x1=Math.min(W-1,Math.floor(x+r)),y0=Math.max(0,Math.ceil(y-r)),y1=Math.min(H-1,Math.floor(y+r));
  for(let j=y0;j<=y1;j++){const dy=j-y,d=Math.sqrt(r2-dy*dy),a=Math.max(x0,Math.ceil(x-d)),b=Math.min(x1,Math.floor(x+d));if(b>=a)mask.fill(1,j*W+a,j*W+b+1)}
}
function normalAt(x,y){let nx=0,ny=0;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++)if(solid(x+i,y+j)){nx-=i;ny-=j}const l=Math.hypot(nx,ny);return l<1?{x:0,y:-1}:{x:nx/l,y:ny/l}}

/* ---------- game state ---------- */
let worms=[],proj=[],parts=[],texts=[],tracers=[],crates=[],graves=[],rings=[],leaves=[],clouds=[],pend=[],rain=[],snow=[],fireflies=[],bolts=[],barrels=[],barFx=[],fires=[],gas=[],muzzles=[],flashFx=0;
let state='menu',cur=null,turnTeam=0,turnTime=30,wind=0,power=0,charging=false,wpn='bazooka',turnNo=0,paused=false,weather=0,gameMode='pvp',dmgBoost=false,matchSnap=null,fireT=0;
let retreat=0,quiet=0,settleT=0,shots=0,shotT=0,shotD=null,shake=0,chargeHuman=false,chargeSrc='',aiOn=[false,false,false,false],ai=null,perTeam=3,diff=2,cursor=[-1,-1,-1,-1],lastTick=0,wins=[0,0,0,0],kdmg=[0,0,0,0],kills=[0,0,0,0],shotCfg={r:16,dmg:25,spread:0,delay:.5},matchStarted=0,shotsFired=0;
let frameNow=performance.now();
let target=null,tipMsg='',tipT=0,ammo=[{},{},{},{}],curBouncer=null,curDet=null,chainFx=[],dryTurns=0;
let rec=null,lastMovie=null,rep=null,repC=null,repCtx=null,autoRep=false;
let aiDiff=[2,2,2,2],battleDiff=[2,2,2,2],battleTeams=2,battleTeamSaved=null;
let dailySaved=null,dailyWind=0,colorblind=false;
const inp={left:false,right:false,up:false,down:false,jet:false};
let turnSec=30,guide=false,maxHP=100,lastWpn=['bazooka','bazooka','bazooka','bazooka'],skyIdx=-1,terIdx=-1,wxIdx=-1,jumpT=0,teamCount=2,schIdx=0,windK=1,cratesOn=true,mapIdx=0,layoutIdx=0,jetSndT=0,walkSndT=0,isl=0,wsel=true,barrelsOn=true,barrelOil=false,barrelDrum=false,radar=true,uiTheme='modern',customs=[],songOn=true;
let motion=2; // 0 Off · 1 Low · 2 Full — screen-shake and particle intensity
let teamLabels=false, fpsOn=false, fpsVal=0, fpsAcc=0, fpsN=0;
let minimapOn=true, adaptOn=true, voiceOn=true, adaptCool=0, matchMod=null, matchStats=[];
let barEls=[],nameEls=[],chipEls=[];
let readySec=0,readyT=0,lowGravTurn=false;
function windFactor(type){return WIND_FACTOR[type]??0}
function windPush(type){return wind*WIND_ACC*windFactor(type)}
const numV=(v,d)=>{const x=parseInt(v,10);return isNaN(x)?d:x};
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,String(v))}catch(e){}};
const ALL_TIME_WINS_KEY='grub-blasters-all-time-wins-v1';
let mvpDmg0=[0,0,0,0],mvpKill0=[0,0,0,0];
let gameLog=[],logStart=0;const LOG_CAP=6000;
const atClamp=v=>{v=Math.floor(+v);return Number.isFinite(v)?Math.max(0,Math.min(999999,v)):0};
function loadAllTime(){
  const out={},raw=lsGet(ALL_TIME_WINS_KEY);
  if(raw===null)return out;
  let o;try{o=JSON.parse(raw)}catch(e){return out}
  if(!o||typeof o!=='object'||Array.isArray(o))return out;
  for(const k of Object.keys(o)){
    const m=/^([2-4])-([2-8])$/.exec(k);if(!m)continue;
    const r=o[k];if(!r||typeof r!=='object'||Array.isArray(r))continue;
    const tc=+m[1],aw=Array.isArray(r.wins)?r.wins:[],wins=[];
    for(let i=0;i<tc;i++)wins.push(atClamp(aw[i]));
    out[k]={wins,draws:atClamp(r.draws),matches:atClamp(r.matches)};
  }
  return out;
}
function recordAllTime(t){
  const key=teamCount+'-'+perTeam,all=loadAllTime();
  const cfg=all[key]||{wins:[0,0,0,0].slice(0,teamCount),draws:0,matches:0};
  cfg.matches++;if(t>=0&&t<teamCount)cfg.wins[t]++;else cfg.draws++;
  all[key]=cfg;
  lsSet(ALL_TIME_WINS_KEY,JSON.stringify(all));
  return cfg;
}
const snapIdx=v=>{let i=1;for(let k=2;k<VALS.length;k++)if(Math.abs(VALS[k]-v)<Math.abs(VALS[i]-v))i=k;return i};
const snapVal=v=>VALS[snapIdx(v)];
// >>> SCHEME_MIGRATE_BEGIN — pre-2.7 weapon ids still round-trip (extracted by tests/test_scheme_migration.mjs)
const WEP_ALIAS={boggy:'munch',sheep:'bouncer',firepunch:'uppercut',holy:'halo',banana:'mango',dragon:'comet',mole:'burrow',pigeon:'hornet',skunk:'stinkbug',cow:'herd',granny:'elder',donkey:'colossus',magic:'seeker',scales:'balance'};
function sanitizeAmmo(a){const o={};for(const k in a){if(WEP_ALIAS[k]||!WEPID.has(k))continue;const v=a[k];if(typeof v==='number'&&v>=0)o[k]=snapVal(Math.min(10,v))}for(const k in a){const nk=WEP_ALIAS[k];if(!nk||nk in o)continue;const v=a[k];if(typeof v==='number'&&v>=0)o[nk]=snapVal(Math.min(10,v))}return o}
// <<< SCHEME_MIGRATE_END
try{const a=lsGet('gb_diff'),b=lsGet('gb_per'),c=lsGet('gb_tt'),g=lsGet('gb_guide'),m=lsGet('gb_mute'),h=lsGet('gb_hp'),sk=lsGet('gb_sky'),te=lsGet('gb_ter'),wx=lsGet('gb_wx'),lo=lsGet('gb_low'),tm=lsGet('gb_teams'),sc=lsGet('gb_sch'),wn=lsGet('gb_wnd'),cr=lsGet('gb_crate'),bv=lsGet('gb_barl'),mp=lsGet('gb_map'),ml=lsGet('gb_layout'),il=lsGet('gb_isl'),wsv=lsGet('gb_wsel'),dv=lsGet('gb_dv'),grv=lsGet('gb_grav'),sdd=lsGet('gb_sdv'),rtv=lsGet('gb_ret'),flv=lsGet('gb_fuel'),au=lsGet('gb_auto'),rd=lsGet('gb_radar'),uv=lsGet('gb_ui'),rds=lsGet('gb_ready');const wndOld=lsGet('gb_wndv')===null;lsSet('gb_wndv','1');if(a!==null){const n=+a||0;diff=Math.max(0,Math.min(DIFF.length-1,dv===null&&n<=3?n+1:n))}if(dv===null&&a!==null)try{lsSet('gb_dv','1')}catch(e){}if(b!==null)perTeam=Math.max(2,Math.min(8,+b||3));if(c!==null){const tv=numV(c,1);turnSec=tv<10?(TT0[Math.max(0,Math.min(3,tv))]||30):Math.max(10,Math.min(60,tv))}if(g!==null)guide=g==='1';if(m!==null)muted=m==='1';if(lsGet('gb_hap')==='0')hap=false;if(h!==null){const hv=+h||0;maxHP=hv<50?[100,150,200][Math.max(0,Math.min(2,hv))]:Math.max(50,Math.min(500,hv))}for(let t=0;t<4;t++){const v=lsGet('gb_tn'+t);if(v!==null&&v.trim())TN[t]=v.trim().slice(0,12);const cv=lsGet('gb_tc'+t);if(cv!==null){colIdx[t]=Math.floor(Math.max(0,Math.min(PAL.length-1,isNaN(+cv)?t:+cv)));TC[t]=PAL[colIdx[t]]}}skyIdx=Math.max(-1,Math.min(6,numV(sk,-1)));terIdx=Math.max(-1,Math.min(6,numV(te,-1)));wxIdx=Math.max(-1,Math.min(4,numV(wx,-1)));if(lo!==null){ultra=lo==='3';low=ultra||lo==='1';med=lo==='2'};if(tm!==null)teamCount=Math.max(2,Math.min(4,+tm||2));{const csl=lsGet('gb_csch');if(csl!==null)try{const ca=JSON.parse(csl);if(Array.isArray(ca))customs=ca.filter(x=>x&&typeof x.n==='string'&&x.a&&typeof x.a==='object').slice(0,24).map(x=>({n:String(x.n).slice(0,14),a:sanitizeAmmo(x.a)}))}catch(e){}}if(sc!==null)schIdx=Math.max(0,Math.min(SCH.length+customs.length-1,+sc||0));if(wn!==null){let wv=Number.isFinite(+wn)?+wn:1;if(wndOld&&(wv===0||wv===1||wv===2)){wv=[.5,1,1.75][wv];lsSet('gb_wnd',wv)}windK=Math.max(0,Math.min(2.5,wv))}if(cr!==null)cratesOn=cr==='1';if(bv!==null){barrelOil=bv==='oil';barrelDrum=bv==='drum';barrelsOn=bv!=='Off'&&bv!=='0'}if(mp!==null)mapIdx=Math.max(0,Math.min(MAPS.length-1,+mp||0));if(ml!==null)layoutIdx=Math.max(0,Math.min(MAP_LAYOUTS.length-1,numV(ml,0)));if(il!==null)isl=Math.max(0,Math.min(6,+il||0));if(wsv!==null)wsel=wsv==='1';if(grv!==null){gravIdx=Math.max(0,Math.min(2,isNaN(+grv)?1:+grv));GV=G*GRAVK[gravIdx]}if(sdd!==null){sdIdx=Math.max(0,Math.min(2,isNaN(+sdd)?0:+sdd));sdTurn=SDT[sdIdx]}if(rtv!==null)retIdx=Math.max(0,Math.min(2,isNaN(+rtv)?1:+rtv));if(flv!==null){fuelIdx=Math.max(0,Math.min(2,isNaN(+flv)?1:+flv));FUEL=FUELV[fuelIdx]}if(au!==null)autoRep=au==='1';if(rd!==null)radar=rd==='1';if(rds!==null){readySec=Math.max(0,Math.min(5,+rds||0));if(readySec!==3&&readySec!==5)readySec=0}if(uv!==null)uiTheme=uv==='classic'?'classic':uv==='gruvbox'?'gruvbox':uv==='tokyo'?'tokyo':uv==='dark'?'dark':uv==='nord'?'nord':uv==='oled'?'oled':uv==='everforest'?'everforest':uv==='greenit'?'greenit':uv==='bluney'?'bluney':uv==='yellen'?'yellen':'modern';if(lsGet('gb_song')==='0')songOn=false;{const mo=lsGet('gb_motion');if(mo!==null)motion=Math.max(0,Math.min(2,isNaN(+mo)?2:+mo));}{const tl=lsGet('gb_tlabels');if(tl!==null)teamLabels=tl==='1'}{const fp=lsGet('gb_fps');if(fp!==null)fpsOn=fp==='1'}{const mm=lsGet('gb_minimap');if(mm!==null)minimapOn=mm==='1'}{const ad=lsGet('gb_adapt');if(ad!==null)adaptOn=ad==='1'}{const vc=lsGet('gb_voice');if(vc!==null)voiceOn=vc==='1'}}catch(e){}
try{for(let t=0;t<4;t++){const b=lsGet('gb_bd'+t);battleDiff[t]=b!==null?Math.max(0,Math.min(DIFF.length-1,isNaN(+b)?diff:+b)):diff}const bt=lsGet('gb_battleTeams');if(bt!==null)battleTeams=Math.max(2,Math.min(4,isNaN(+bt)?2:+bt));if(lsGet('gb_cb')==='1')colorblind=true}catch(e){battleDiff=[diff,diff,diff,diff];battleTeams=2}
document.body.classList.toggle('modern',uiTheme==='modern'||uiTheme==='dark'||uiTheme==='oled'||uiTheme==='everforest'||uiTheme==='yellen');document.body.classList.toggle('classic',uiTheme==='classic');document.body.classList.toggle('gruvbox',uiTheme==='gruvbox');document.body.classList.toggle('tokyo',uiTheme==='tokyo');document.body.classList.toggle('dark',uiTheme==='dark');document.body.classList.toggle('nord',uiTheme==='nord');document.body.classList.toggle('oled',uiTheme==='oled');document.body.classList.toggle('everforest',uiTheme==='everforest');document.body.classList.toggle('greenit',uiTheme==='greenit');document.body.classList.toggle('bluney',uiTheme==='bluney');document.body.classList.toggle('yellen',uiTheme==='yellen');resize();


const PTS=[[-1,-8],[1,-8],[-3.5,-6],[3.5,-6],[-4.5,-3],[4.5,-3],[-4.5,0],[4.5,0],[-3.5,3],[3.5,3],[-2.5,6],[2.5,6],[-1,8],[1,8]];
function hit(x,y){for(const q of PTS)if(solid(x+q[0],y+q[1]))return true;return false}
function wormAt(self,x,y){for(const e of worms)if(e!==self&&e.alive&&wormHit(e,x,y,0))return true;return false}
function hitW(w,x,y){for(const q of PTS){const px=x+q[0],py=y+q[1];if(solid(px,py)||wormAt(w,px,py)||propSolid(px,py))return true}return false}
function propSolid(x,y){
  for(const b of barrels){if(b.dead)continue;const dx=x-b.x,dy=y-b.y;if(dx>-9&&dx<9&&dy>-11&&dy<11)return true}
  for(const q of proj)if(q.type==='mine'&&q.age>2){const dx=x-q.x,dy=y-(q.y-1);if(dx>-5&&dx<5&&dy>-6&&dy<6)return true}
  return false
}
function barrelAt(x,y){for(const b of barrels){if(b.dead)continue;if(x>b.x-9&&x<b.x+9&&y>b.y-11&&y<b.y+11)return b}return null}
function boxNorm(o,x,y,hw,hh){const dx=x-o.x,dy=y-o.y;return Math.abs(dx)*hh>Math.abs(dy)*hw?{x:dx>0?1:-1,y:0}:{x:0,y:dy>0?1:-1}}
function halfW(dy){return dy<-6?2+(dy+8)*.75:dy<-3?3.5+(dy+6)/3:dy<0?4.5:4.5-dy*.4375}
function wormHit(w,x,y,pad){pad=pad||0;const dy=y-w.y;if(dy<-8-pad||dy>8+pad)return false;return Math.abs(x-w.x)<=halfW(dy<-8?-8:dy>8?8:dy)+pad}
function tip(m,t){tipMsg=m;tipT=t||2}
function logReset(){gameLog=[];logStart=performance.now()}
function logClock(sec){const ms=Math.max(0,Math.round(sec*1000));return String(Math.floor(ms/60000)).padStart(2,'0')+':'+String(Math.floor(ms%60000/1000)).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0')}
function logEvent(cat,msg){if(!Array.isArray(gameLog))gameLog=[];const now=performance.now(),sec=Math.max(0,(now-(logStart||now))/1000);gameLog.push({sec,turn:typeof turnNo==='number'?turnNo:0,cat:String(cat||'info'),msg:String(msg==null?'':msg)});if(gameLog.length>LOG_CAP)gameLog.splice(0,gameLog.length-LOG_CAP)}
function gameLogText(){
  const lines=['GrubGameLog — Grub Blasters','Entries: '+gameLog.length+' · generated: '+new Date().toISOString(),'Format: #seq [mm:ss.SSS] [T00] [CATEGORY] message',''];
  for(let i=0;i<gameLog.length;i++){const e=gameLog[i];lines.push('#'+String(i+1).padStart(4,'0')+' ['+logClock(e.sec)+'] [T'+String(e.turn||0).padStart(2,'0')+'] ['+e.cat.toUpperCase()+'] '+e.msg)}
  return lines.join('\n');
}
function logMatchStart(mode){
  const scheme=(schAll()[schIdx]||SCH[0]).n;
  const barrelMode=!barrelsOn?'Off':barrelDrum?'Barrel only':barrelOil?'Oil only':'On';
  const weatherName=['Clear','Rain','Snow','Storm'][weather]||String(weather);
  logEvent('system','MATCH START — mode='+mode+' · map='+MAPS[mapIdx].n+' ('+W+'×'+H+')'+(layoutIdx?' · layout='+MAP_LAYOUTS[layoutIdx].n:'')+' · teams='+teamCount+' · grubs/team='+perTeam+' · HP='+maxHP+' · scheme='+scheme+' · turn='+turnSec+'s · wind='+windK+'× · gravity='+GRAVK[gravIdx]+'× · sudden death='+SDN[sdIdx]+' (turn '+sdTurn+') · retreat='+RETN[retIdx]+' · fuel='+FUELN[fuelIdx]+' · crates='+(cratesOn?'On':'Off')+' · barrels='+barrelMode+' ('+barrels.length+', '+barrels.filter(b=>b.oil).length+' oil) · islands='+ISLN[isl]+' · weather='+weatherName+' · sky='+SKYN[skyIdx+1]+' · terrain='+GROUNDN[terIdx+1]+' · aim guide='+(guide?'On':'Off')+' · ready='+(readySec?readySec+'s':'Off')+' · modifier='+(matchMod?matchMod.n+' — '+matchMod.desc:'none'));
  const teams=[];for(let t=0;t<teamCount;t++)teams.push(TN[t]+' ['+TC[t]+'] '+(aiOn[t]?'AI'+(aiDiff[t]!=null?'-'+DIFF[aiDiff[t]].n:''):'Human'));
  logEvent('system','Teams: '+teams.join(' | '));
  for(let t=0;t<teamCount;t++){const rs=worms.filter(w=>w.team===t).map(w=>w.name+'@('+Math.round(w.x)+','+Math.round(w.y)+')');logEvent('roster',TN[t]+' ('+rs.length+'): '+rs.join(', '))}
  if(mode==='battle')logEvent('system','Grubattle: '+teamCount+' bot teams · '+Array.from({length:teamCount},(_,t)=>TN[t]+'='+DIFF[Math.max(0,Math.min(DIFF.length-1,aiDiff[t]??diff))].n).join(', '));
}
function b64uEncode(s){return btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function b64uDecode(s){let v=String(s).replace(/-/g,'+').replace(/_/g,'/');while(v.length%4)v+='=';return decodeURIComponent(escape(atob(v)))}
function buildSetupCode(){
  const s={v:1,tm:teamCount,pt:perTeam,hp:maxHP,tt:turnSec,df:diff,sc:schIdx<SCH.length?schIdx:0,wn:windK,cr:cratesOn?1:0,bl:barrelDrum?'d':barrelOil?'o':barrelsOn?'b':'n',mp:mapIdx,ml:layoutIdx,il:isl,ag:guide?1:0,gr:gravIdx,sd:sdIdx,rt:retIdx,fu:fuelIdx,sk:skyIdx,te:terIdx,wx:wxIdx,rd:readySec,ui:uiTheme,tn:TN.slice(0,teamCount),tc:colIdx.slice(0,teamCount),mm:minimapOn?1:0,ad:adaptOn?1:0,vc:voiceOn?1:0};
  return b64uEncode(JSON.stringify(s));
}
function setupLabel(t){return t==='classic'?'Classic':t==='gruvbox'?'Gruvbox':t==='tokyo'?'Tokyo Night':t==='dark'?'Dark':t==='nord'?'Nord':t==='oled'?'OLED Dark':t==='everforest'?'Everforest':t==='greenit'?'Greenit':t==='bluney'?'Bluney':t==='yellen'?'Yellen':'Modern'}
function applySetupCode(input){
  let code=String(input||'').trim();
  const m=code.match(/[#&?]m=([A-Za-z0-9_-]+)/);
  if(m)code=m[1];
  let o;try{o=JSON.parse(b64uDecode(code))}catch(e){return false}
  if(!o||o.v!==1)return false;
  const num=(v,lo,hi,d)=>{v=Number(v);return Number.isFinite(v)?Math.max(lo,Math.min(hi,Math.round(v))):d};
  teamCount=num(o.tm,2,4,teamCount);perTeam=num(o.pt,2,8,perTeam);maxHP=num(o.hp,50,500,maxHP);turnSec=num(o.tt,10,60,turnSec);
  diff=num(o.df,0,DIFF.length-1,diff);schIdx=num(o.sc,0,SCH.length-1,0);windK=num(o.wn,0,2.5,windK);if(o.cr!==undefined)cratesOn=+o.cr?true:false;
  barrelsOn=o.bl!=='n';barrelOil=o.bl==='o';barrelDrum=o.bl==='d';mapIdx=num(o.mp,0,MAPS.length-1,mapIdx);layoutIdx=num(o.ml,0,MAP_LAYOUTS.length-1,layoutIdx);isl=num(o.il,0,6,isl);guide=+o.ag?true:false;
  gravIdx=num(o.gr,0,2,gravIdx);GV=baseGV();sdIdx=num(o.sd,0,2,sdIdx);sdTurn=SDT[sdIdx];retIdx=num(o.rt,0,2,retIdx);fuelIdx=num(o.fu,0,2,fuelIdx);FUEL=FUELV[fuelIdx];if(o.rd!==undefined){readySec=num(o.rd,0,5,readySec);if(readySec!==3&&readySec!==5)readySec=0}
  skyIdx=num(o.sk,-1,6,skyIdx);terIdx=num(o.te,-1,6,terIdx);wxIdx=num(o.wx,-1,4,wxIdx);
  if(o.mm!==undefined)minimapOn=!!+o.mm;if(o.ad!==undefined)adaptOn=!!+o.ad;if(o.vc!==undefined)voiceOn=!!+o.vc;
  if(Array.isArray(o.tn))for(let t=0;t<teamCount;t++)if(typeof o.tn[t]==='string'&&o.tn[t].trim())TN[t]=o.tn[t].trim().slice(0,12);
  if(Array.isArray(o.tc))for(let t=0;t<teamCount;t++){const i=num(o.tc[t],0,PAL.length-1,t);colIdx[t]=i;TC[t]=PAL[i]}
  const themes=['modern','classic','gruvbox','tokyo','dark','nord','oled','everforest','greenit','bluney','yellen'];
  if(themes.includes(o.ui))uiTheme=o.ui;
  save('gb_teams',teamCount);save('gb_per',perTeam);save('gb_hp',maxHP);save('gb_tt',turnSec);save('gb_diff',diff);save('gb_sch',schIdx);
  save('gb_wnd',windK);save('gb_wndv','1');save('gb_dv','1');save('gb_crate',cratesOn?'1':'0');save('gb_barl',barrelDrum?'drum':barrelOil?'oil':barrelsOn?'1':'0');save('gb_map',mapIdx);save('gb_layout',layoutIdx);save('gb_isl',isl);
  save('gb_guide',guide?'1':'0');save('gb_grav',gravIdx);save('gb_sdv',sdIdx);save('gb_ret',retIdx);save('gb_fuel',fuelIdx);save('gb_sky',skyIdx);save('gb_ter',terIdx);save('gb_wx',wxIdx);save('gb_ready',readySec);
  for(let t=0;t<teamCount;t++){save('gb_tn'+t,TN[t]);save('gb_tc'+t,colIdx[t])}if(o.mm!==undefined)save('gb_minimap',minimapOn?'1':'0');if(o.ad!==undefined)save('gb_adapt',adaptOn?'1':'0');if(o.vc!==undefined)save('gb_voice',voiceOn?'1':'0');
  selCh('#iface',setupLabel(uiTheme));syncTeams();syncUI();return true;
}
function showSetupQr(){
  const url=location.href.split('#')[0]+'#m='+buildSetupCode();
  try{
    const qr=qrcode(0,'M');
    qr.addData(url);
    qr.make();
    $('#qrbox').innerHTML=qr.createSvgTag({cellSize:5,margin:8,scalable:true,alt:'QR code linking to the Grub Blasters match setup'});
    $('#qrModal').classList.remove('hide');
  }catch(e){alert('Could not create QR code')}
}
function shareGame(txt){
  const url=location.href.split('#')[0]+'#m='+buildSetupCode();
  const t=txt||'Grub Blasters — turn-based worm artillery. Come blast with me:';
  const data={title:'Grub Blasters',text:t,url};
  if(!window.isSecureContext){return fallback(url,t,'🔒 Not HTTPS — share needs secure context (use the live URL)');}
  const can=navigator.canShare?navigator.canShare(data):true;
  if(navigator.share&&can!==false){
    navigator.share(data).catch(e=>{
      if(e.name!=='AbortError') fallback(url,t,'Share failed: '+e.name);
    });
    return;
  }
  fallback(url,t,can===false?'Payload rejected by canShare()':'Share unavailable on this browser');
  function fallback(u,tx,msg){
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(tx+' '+u).then(()=>{tip('🔗 Link copied — paste it anywhere!',3);showCopyModal(u,tx,'Copied!');}).catch(()=>showCopyModal(u,tx,msg));
    }else showCopyModal(u,tx,msg);
  }
}
function showCopyModal(u,tx,msg){
  const m=document.createElement('div');
  m.id='shareCopy';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label','Share Grub Blasters');
  m.style='position:fixed;inset:0;background:rgba(0,0,0,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:9999;font-family:system-ui;padding:24px;gap:12px';
  m.innerHTML='<h3 style="margin:0;color:#ffcb3d">Share Grub Blasters</h3>'
    +(msg?'<p style="margin:0;opacity:.7;font-size:13px;color:#ff6b6b;text-align:center">'+esc(msg)+'</p>':'')
    +'<p style="margin:0;opacity:.8;text-align:center">Copy the link below:</p>'
    +'<input readonly style="width:90%;max-width:400px;padding:12px;font-size:16px;background:#111;border:2px solid #ffcb3d;color:#fff;border-radius:8px;text-align:center">'
    +'<button class="big">Copy &amp; Close</button>';
  const inp=m.querySelector('input'),btn=m.querySelector('button');
  inp.value=u;
  btn.onclick=()=>{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(tx+' '+u).catch(()=>{});tip('Copied!');m.remove()};
  m.addEventListener('click',e=>{if(e.target===m)m.remove()});
  document.body.appendChild(m);
}
function ammoOf(id){const a=ammo[turnTeam];return a&&id in a?a[id]:Infinity}
function useAmmo(id){const a=ammo[turnTeam];if(a&&id in a){a[id]--;logEvent('ammo',TN[turnTeam]+' ammo '+id+' → '+a[id])}}
function initScenery(){
  clouds=[];for(let i=0;i<(low?0:med?2:4);i++)clouds.push({x:Math.random()*W,y:40+Math.random()*230,s:.7+Math.random()*.8,v:4+Math.random()*9});
  leaves=[];for(let i=0;i<(low?0:med?6:12);i++)leaves.push({x:Math.random()*W,y:Math.random()*H*.8,p:Math.random()*6.3,s:2+Math.random()*2});
  rain=[];if(!low)for(let i=0;i<(med?30:50);i++)rain.push({x:Math.random()*W,y:Math.random()*H,l:14+Math.random()*18,v:620+Math.random()*280});
  snow=[];if(!low)for(let i=0;i<(med?30:50);i++)snow.push({x:Math.random()*W,y:Math.random()*H,p:Math.random()*6.3,s:1.2+Math.random()*1.8,v:36+Math.random()*54});
  fireflies=[];if(skyT.stars&&weather!==1)for(let i=0;i<(low?0:med?6:12);i++)fireflies.push({x:Math.random()*W,y:120+Math.random()*(WATER0-160),p:Math.random()*6.3,s:8+Math.random()*10});
}

function rollMatchMod(){
  const pool=[null,null,null,null,{id:'rich',n:'💰 Double Crates',desc:'Crate drops are twice as often'},{id:'storm',n:'⛈️ Storm Front',desc:'Wind is stronger this match'},{id:'lowgrav',n:'🌙 Low Gravity',desc:'Everything floats longer'},{id:'glass',n:'🥛 Glass Grubs',desc:'Everyone takes +25% damage'},{id:'bounty',n:'🏴‍☠️ Bounty',desc:'Kills are worth double score'},{id:'medic',n:'✚ Medic Field',desc:'Health crates heal double'}];
  return pool[Math.random()*pool.length|0];
}
function buildMatchModBanner(){
  const el2=$('#mmbanner');if(!el2)return;
  el2.textContent=matchMod?matchMod.n+' — '+matchMod.desc:'';
  el2.classList.toggle('hide',!matchMod);
}
function mmDmgMult(){return matchMod&&matchMod.id==='glass'?1.25:1}
function baseGV(){return G*GRAVK[gravIdx]*(matchMod&&matchMod.id==='lowgrav'?.6:1)}
function windCap(){return 10*windK*(matchMod&&matchMod.id==='storm'?1.6:1)}
function rollWind(){
  if(gameMode==='daily')return dailyWind;
  const lim=Math.round(windCap());if(!(lim>0))return 0;
  if(turnNo<=1)return Math.round((Math.random()*2-1)*lim);
  const storm=matchMod&&matchMod.id==='storm';
  const drift=(Math.random()*2-1)*Math.min(lim,5*windK*(storm?1.3:1));
  const bias=cur?((W/2-cur.x)/(W/2))*Math.min(lim,3*windK*(storm?1.2:1)):0;
  return Math.max(-lim,Math.min(lim,Math.round(wind*.55+drift+bias)));
}
function restoreBattleTeams(){
  if(battleTeamSaved===null)return;
  teamCount=battleTeamSaved;battleTeamSaved=null;
  if(typeof syncTeams==='function')syncTeams();
  if(typeof syncUI==='function')syncUI();
}
function saveDailySetup(){
  if(dailySaved)return;
  dailySaved={teamCount,perTeam,maxHP,schIdx,windK,cratesOn,barrelsOn,barrelOil,barrelDrum,mapIdx,layoutIdx,isl,gravIdx,sdIdx,readySec,turnSec,skyIdx,terIdx,wxIdx,guide,diff,retIdx};
}
function restoreDailySetup(){
  if(!dailySaved)return;
  const d=dailySaved;dailySaved=null;
  teamCount=d.teamCount;perTeam=d.perTeam;maxHP=d.maxHP;schIdx=d.schIdx;windK=d.windK;cratesOn=d.cratesOn;barrelsOn=d.barrelsOn;barrelOil=d.barrelOil;barrelDrum=d.barrelDrum;mapIdx=d.mapIdx;layoutIdx=d.layoutIdx||0;isl=d.isl;gravIdx=d.gravIdx;sdIdx=d.sdIdx;readySec=d.readySec;turnSec=d.turnSec;skyIdx=d.skyIdx;terIdx=d.terIdx;wxIdx=d.wxIdx;guide=d.guide;diff=d.diff;retIdx=d.retIdx;
  GV=baseGV();sdTurn=SDT[sdIdx];
  if(typeof syncTeams==='function')syncTeams();
  if(typeof syncUI==='function')syncUI();
}
function readDailyResult(){try{const o=JSON.parse(lsGet('gb_daily_result','null'));return o&&typeof o==='object'&&o.date?o:null}catch(e){return null}}
function recordDailyResult(won,shots){
  const today=dailyKey(),prev=readDailyResult();
  if(prev&&prev.date===today)return prev;
  const res=dailyNextResult(prev,today,dailyYesterdayKey(),won,shots,DAILY_SHOTS);
  lsSet('gb_daily_result',JSON.stringify(res));
  return res;
}
function newGame(mode){
  if(mode!=='daily')restoreDailySetup();
  if(mode!=='battle')restoreBattleTeams();
  gameMode=mode;
  if(typeof document!=='undefined'&&document.body){document.body.classList.toggle('grubattle',mode==='battle');document.body.classList.toggle('daily',mode==='daily');}
  let dailyOrigRandom=null;
  if(mode==='daily'){
    saveDailySetup();
    const seed=dailyHash('grub-daily-'+dailyKey());
    dailyWind=dailyWindFor(seed);
    dailyOrigRandom=Math.random;Math.random=mulberry32(seed);
    teamCount=2;perTeam=1;maxHP=100;schIdx=3;windK=1;cratesOn=false;barrelsOn=false;barrelOil=false;barrelDrum=false;mapIdx=0;layoutIdx=0;isl=0;gravIdx=1;sdIdx=2;sdTurn=SDT[2];readySec=0;turnSec=60;guide=false;diff=2;retIdx=0;skyIdx=-1;terIdx=-1;wxIdx=-1;
  }
  W=MAPS[mapIdx].w;resize();
  aiOn=[false,false,false,false];
  if(mode==='battle'){
    const bt=Math.max(2,Math.min(4,battleTeams|0));
    if(teamCount!==bt){if(battleTeamSaved===null)battleTeamSaved=teamCount;teamCount=bt;if(typeof syncTeams==='function')syncTeams()}
    for(let t=0;t<teamCount;t++)aiOn[t]=true;
    aiDiff=[0,1,2,3].map(t=>Math.max(0,Math.min(DIFF.length-1,battleDiff[t]|0)));
  }else{
    aiDiff=[diff,diff,diff,diff];
    if(mode==='cpu'){const h=Math.ceil(teamCount/2);for(let t=h;t<teamCount;t++)aiOn[t]=true}
  }
  pickTheme();weather=wxIdx<0?(Math.random()<.3?1:Math.random()<.44?2:0):wxIdx;genTerrain();mkBg();initScenery();
  worms=[];proj=[];parts=[];texts=[];tracers=[];crates=[];graves=[];rings=[];pend=[];shots=0;shotsFired=0;matchStarted=performance.now();logReset();mvpDmg0=kdmg.slice();mvpKill0=kills.slice();target=null;turnNo=0;curBouncer=null;curDet=null;bolts=[];chainFx=[];fires=[];gas=[];muzzles=[];munchHelos.length=0;flashFx=0;rec=null;rep=null;repC=null;repCtx=null;lastMovie=null;lastWpn=['bazooka','bazooka','bazooka','bazooka'];jumpT=0;comboN=0;comboT=0;dryTurns=0;slowT=0;shake=0;tipMsg='';tipT=0;fireT=0;killFeed=[];camManual=false;charging=false;chargeHuman=false;chargeSrc='';power=0;inp.left=inp.right=inp.up=inp.down=inp.jet=false;$('#fire').classList.remove('on');
  WATER=WATER0;waterTarget=WATER0;paused=false;$('#pause').textContent='⏸';
  matchMod=mode==='daily'?null:rollMatchMod();GV=baseGV();lowGravTurn=false;readyT=0;matchStats=[0,1,2,3].map(()=>({dmg:0,kills:0,shots:0,crates:0,healed:0}));buildMatchModBanner();ammo=[0,1,2,3].map(()=>(schAll()[schIdx]||SCH[0]).ammo());
  const n=perTeam*teamCount,slots=[];
  if(mode==='daily'){slots.push(Math.round(W*.2),Math.round(W*.8));}
  else if(isl>0&&islands.length){
    const m=islands.length,per=[];for(let k=0;k<m;k++)per.push(0);
    for(let i=0;i<n;i++)per[Math.min(m-1,i*m/n|0)]++;
    for(let k=0;k<m;k++){const it=islands[k],span=Math.max(12,it.hw-40);
      for(let j=0;j<per[k];j++)slots.push(it.cx-span+(j+.5)*(2*span)/per[k]+(Math.random()-.5)*12);
    }
  }else for(let i=0;i<n;i++)slots.push(250+(W-500)*(i+.5)/n+(Math.random()-.5)*30);
  const tm=[];for(let i=0;i<n;i++)tm.push(i%teamCount);
  if(mode==='daily'){tm[0]=0;tm[1]=1;}
  else for(let i=tm.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[tm[i],tm[j]]=[tm[j],tm[i]]}
  const names=NAMES.slice().sort(()=>Math.random()-.5);
  teamHat=[0,1,2,3].map(()=>HATS[(Math.random()*HATS.length)|0]);
  slots.forEach((x,i)=>{
    let best=H;for(let dx=-7;dx<=7;dx+=7){let yy=0;while(yy<H&&!solid(x+dx,yy))yy++;best=Math.min(best,yy)}if(best>=H){best=WATER0-20;for(let r=8;r<=Math.min(280,W/2);r+=4){let found=false;for(const xx of [Math.round(x-r),Math.round(x+r)]){if(xx<8||xx>W-8)continue;let yy=0;while(yy<H&&!solid(xx,yy))yy++;if(yy<H&&yy<=WATER0-12){best=yy;found=true;break}}if(found)break}}
    worms.push({team:tm[i],name:names[i],x,y:best-9,vx:0,vy:0,hp:maxHP,dh:maxHP,dir:x<W/2?1:-1,aim:.5,alive:true,air:true,wob:0,flash:0,flip:0,lowFlip:0,fuel:FUEL,sau:0,jet:false,aiJet:0,aiJetDir:0,invuln:false,para:false,chute:false,shield:false,gasCd:0,poison:0,frozen:0,squash:0,slide:0,slideDir:0});
  });
  cursor=[-1,-1,-1,-1];turnTeam=mode==='daily'?0:(Math.random()*teamCount|0);wpn='bazooka';
  buildTeams();buildWeps();buildBarrels();captureSnap();logMatchStart(mode);
  $('#msg').textContent=mode==='battle'?'Grubattle: '+TN.slice(0,teamCount).join(' vs ')+' — watch the bots battle!':mode==='daily'?'🎯 Daily Shot '+dailyKey()+' — 5 shots to hit the target!':'Turn-based worm artillery. Blast the other team into the sea!';
  const sp=document.getElementById('spectator');if(sp)sp.textContent=mode==='battle'?'🤖 Grubattle · '+TN.slice(0,teamCount).join(' vs ')+' — bots battling':'🤖 Grubattle · bots battling';
  $('#menu').classList.add('hide');
  if(dailyOrigRandom)Math.random=dailyOrigRandom;
  startTurn();
  cam.z=defaultZoom();cam.x=cur?cur.x:W/2;cam.y=cur?cur.y:H/2;camClamp();
}
function capCanvas(c){const n=document.createElement('canvas');n.width=c.width;n.height=c.height;n.getContext('2d').drawImage(c,0,0);return n}
// >>> GIF_BEGIN — pure GIF89a encoder, extracted by tests/test_gif.mjs
function gifPalette() {
  const p = new Uint8Array(768);
  for (let i = 0; i < 256; i++) {
    p[i * 3] = ((i >> 5) & 7) * 255 / 7;
    p[i * 3 + 1] = ((i >> 2) & 7) * 255 / 7;
    p[i * 3 + 2] = (i & 3) * 255 / 3;
  }
  return p;
}
function gifQuantize(rgba, w, h) {
  const out = new Uint8Array(w * h);
  for (let i = 0, j = 0; i < out.length; i++, j += 4) {
    out[i] = ((rgba[j] >> 5) << 5) | ((rgba[j + 1] >> 5) << 2) | (rgba[j + 2] >> 6);
  }
  return out;
}
function gifLzw(indices) {
  const clear = 256, end = 257;
  let codeSize = 9, next = 258;
  let dict = new Map();
  let out = [], bitBuf = 0, bits = 0;
  const emit = (code) => {
    bitBuf |= code << bits;
    bits += codeSize;
    while (bits >= 8) { out.push(bitBuf & 255); bitBuf >>>= 8; bits -= 8; }
  };
  emit(clear);
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i], key = (prefix << 8) | k;
    if (dict.has(key)) { prefix = dict.get(key); continue; }
    emit(prefix);
    if (next < 4096) {
      dict.set(key, next++);
      if (next > (1 << codeSize) && codeSize < 12) codeSize++;
    } else {
      emit(clear);
      dict = new Map();
      codeSize = 9;
      next = 258;
    }
    prefix = k;
  }
  emit(prefix);
  emit(end);
  if (bits > 0) out.push(bitBuf & 255);
  const blocks = [];
  for (let i = 0; i < out.length; i += 255) {
    const n = Math.min(255, out.length - i);
    blocks.push(n);
    for (let j = 0; j < n; j++) blocks.push(out[i + j]);
  }
  blocks.push(0);
  return Uint8Array.from(blocks);
}
function gifEncode(frames, width, height, delayCs, loopMode) {
  const out = [];
  const u16 = (v) => { out.push(v & 255, (v >> 8) & 255); };
  const str = (s) => { for (const ch of s) out.push(ch.charCodeAt(0)); };
  str("GIF89a");
  u16(width); u16(height);
  out.push(0xF7, 0, 0);
  const pal = gifPalette();
  for (const v of pal) out.push(v);
  if(loopMode){
    out.push(0x21, 0xFF, 0x0B);
    str("NETSCAPE2.0");
    out.push(0x03, 0x01);
    u16(0);
    out.push(0);
  }
  for (const frame of frames) {
    out.push(0x21, 0xF9, 0x04, 0x04);
    u16(delayCs);
    out.push(0, 0);
    out.push(0x2C);
    u16(0); u16(0); u16(width); u16(height);
    out.push(0);
    const lzw = gifLzw(gifQuantize(frame, width, height));
    out.push(8);
    for (const v of lzw) out.push(v);
  }
  out.push(0x3B);
  return Uint8Array.from(out);
}
// <<< GIF_END

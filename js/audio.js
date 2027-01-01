/* Grub Blasters v3.0.0 — audio (Web Audio SFX + Grubsong), extracted verbatim. */
/* ---------- audio ---------- */
let AC=null,muted=false,hap=true;
function initAudio(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended'){const p=AC.resume();if(p&&p.catch)p.catch(()=>{})}}
function noise(d,v,f){if(!AC||muted)return;const n=(AC.sampleRate*d)|0,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=AC.createBufferSource();s.buffer=b;const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=f;const g=AC.createGain();g.gain.value=v;s.connect(fl);fl.connect(g);g.connect(AC.destination);s.start()}
function tone(f1,f2,d,v,type){if(!AC||muted)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=type||'square';o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(t+d)}
const SFX={boom:(r=40)=>{noise(.3,.3,1800);tone(120,42,.45,.24,'sine');if(r>=60)setTimeout(()=>noise(.8,.22,420),60);if(r>=100){setTimeout(()=>noise(1.1,.26,320),120);setTimeout(()=>tone(60,28,.9,.28,'sine'),60)}},small:()=>noise(.25,.35,1800),shot:()=>{noise(.15,.35,4000);tone(300,80,.12,.1)},launch:()=>{noise(.3,.2,2500);tone(200,500,.25,.06,'sawtooth')},seeker:()=>{tone(1100,2300,.3,.07,'sine');setTimeout(()=>tone(1700,2700,.25,.05,'sine'),90);noise(.2,.1,3500)},jump:()=>{tone(190,560,.16,.14,'triangle');noise(.05,.09,900)},backflip:()=>{tone(300,950,.22,.12,'sine');setTimeout(()=>tone(430,1200,.18,.08,'sine'),80)},step:()=>noise(.06,.09,900),hit:()=>tone(400,120,.15,.1),thud:()=>tone(120,50,.08,.12,'sine'),splash:()=>noise(.4,.25,1200),tick:()=>tone(900,900,.04,.05),pick:()=>{tone(500,1000,.18,.08,'sine');setTimeout(()=>tone(800,1400,.15,.07,'sine'),90)},tele:()=>tone(900,150,.35,.09,'sine'),siren:()=>tone(400,900,.6,.06,'sawtooth'),colossus:()=>{tone(330,215,.3,.11,'sawtooth');setTimeout(()=>tone(255,140,.36,.09,'sawtooth'),190)},bonk:()=>{tone(180,60,.12,.16,'square');noise(.08,.2,900)},jet:()=>noise(.11,.16,1500),win:()=>{[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,f,.18,.09,'triangle'),i*130))},halo:()=>{[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,f,.3,.06,'sine'),i*80))},torch:()=>{noise(.7,.28,1300);tone(160,80,.6,.06,'sawtooth')},thunder:()=>{noise(.9,.5,300);tone(90,40,.7,.12,'sawtooth');setTimeout(()=>noise(.5,.28,600),110)},saucer:()=>{tone(520,920,.5,.06,'sine');setTimeout(()=>tone(920,540,.5,.05,'sine'),140)},click:()=>{tone(1500,900,.035,.05,'square');setTimeout(()=>noise(.025,.035,4500),45)},chitter:()=>{[420,560,390,500].forEach((f,i)=>setTimeout(()=>tone(f,f*.72,.055,.065,'sawtooth'),i*55))},buzz:()=>{tone(240,180,.35,.065,'sawtooth');setTimeout(()=>tone(210,155,.28,.06,'square'),80)},fire:()=>{noise(.18,.09,900);tone(90,58,.12,.035,'sawtooth')},splat:()=>{noise(.16,.22,1600);tone(240,110,.09,.09,'triangle')},hiss:()=>noise(.6,.16,1500),nuke:()=>{tone(60,30,1.4,.3,'sine');setTimeout(()=>noise(1.6,.4,220),80)},gas:()=>noise(.9,.12,1100),chute:()=>{noise(.45,.14,1200);tone(260,520,.35,.06,'sine')},laser:()=>{tone(1200,2400,.08,.12,'sine');noise(.1,.05,4000);setTimeout(()=>tone(1800,600,.06,.08,'sine'),40)}};

/* ---------- Grubsong '26 (menu anthem) ---------- */
const SONG_M="64 67 71 76 74 71 69 67 64 67 72 76 74 72 71 67 62 67 71 74 72 71 69 67 66 69 74 78 76 74 69 66 71 76 79 83 81 79 76 74 76 79 84 83 79 76 74 71 72 76 81 79 76 72 71 69 71 75 78 83 81 78 75 71".split(' ').map(Number);
const SONG_H="-1 -1 71 74 71 67 67 64 -1 -1 67 71 71 67 64 62 -1 -1 62 67 67 64 62 59 -1 -1 66 71 71 67 62 60 -1 -1 74 78 74 71 71 67 -1 -1 71 76 76 71 67 64 -1 -1 67 72 72 67 64 60 -1 -1 66 71 71 66 62 59".split(' ').map(Number);
const SONG_CH=[{b:40,c:[52,55,59]},{b:36,c:[48,52,55]},{b:43,c:[43,47,50]},{b:38,c:[50,54,57]},{b:40,c:[52,55,59]},{b:36,c:[48,52,55]},{b:45,c:[45,48,52]},{b:35,c:[47,51,54]}];
let songT=null,songStep=0,songNext=0,songMaster=null,songDelay=null,songNoise=null;
function songBus(){
  if(!AC)return null;
  if(!songMaster){
    songMaster=AC.createGain();songMaster.gain.value=.82;songMaster.connect(AC.destination);
    songDelay=AC.createDelay(1);songDelay.delayTime.value=.27;const fb=AC.createGain(),wet=AC.createGain();fb.gain.value=.2;wet.gain.value=.18;
    songDelay.connect(fb);fb.connect(songDelay);songDelay.connect(wet);wet.connect(songMaster);
    const n=(AC.sampleRate*.18)|0;songNoise=AC.createBuffer(1,n,AC.sampleRate);const d=songNoise.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
  }
  return songMaster;
}
function songNote(m,t,d,v,type,pan,echo){
  if(!AC||m<0)return;const bus=songBus();if(!bus)return;
  const o=AC.createOscillator(),g=AC.createGain();o.type=type||'triangle';o.frequency.value=440*Math.pow(2,(m-69)/12);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(Math.max(.0001,v),t+.018);g.gain.exponentialRampToValueAtTime(.0008,t+d);
  o.connect(g);
  if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan||0;g.connect(p);p.connect(bus);if(echo)p.connect(songDelay)}
  else{g.connect(bus);if(echo)g.connect(songDelay)}
  o.start(t);o.stop(t+d+.06);
}
function songDrum(kind,t,v){
  if(!AC)return;const bus=songBus();if(!bus)return;
  if(kind==='kick'){
    const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(155,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);
    g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.18);return;
  }
  if(!songNoise)return;
  const s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter();s.buffer=songNoise;
  f.type=kind==='snare'?'bandpass':'highpass';f.frequency.value=kind==='snare'?1700:7200;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+(kind==='snare'?.12:.055));
  s.connect(f);f.connect(g);g.connect(bus);s.start(t);s.stop(t+.14);
}
function songTick(){
  if(!AC||!songOn||muted){stopSong();return}
  if(AC.state!=='running'){songNext=AC.currentTime+.05;return}
  const now=AC.currentTime;if(songNext<now-.5)songNext=now+.05;
  while(songNext<now+.22){
    const step=songStep++%64,i=step%8,bar=step>>3,t=songNext,ch=SONG_CH[bar];
    const m=SONG_M[step],h=SONG_H[step];
    if(m>0)songNote(m,t,.23,.034,'triangle',-.14,true);
    if(h>0)songNote(h,t,.18,.014,'sine',.2,true);
    const bass=ch.b+(i===2||i===6?7:i===4?12:0);songNote(bass,t,.28,.05,i%2===0?'sawtooth':'triangle',0);
    if(i%2===0)songNote(ch.c[(i>>1)%3]+12,t,.2,.011,'square',i%4===0?-.28:.28,true);
    if(i===0||i===4)songDrum('kick',t,i===0?.115:.08);
    if(i===2||i===6)songDrum('snare',t,.05);
    if(i%2===1)songDrum('hat',t,.022);
    if(bar===7&&i>=5)songDrum('snare',t,.028);
    songNext+=.215;
  }
}
function startSong(){if(!AC||songT||!songOn||muted)return;songStep=0;songNext=AC.currentTime+.08;songT=setInterval(songTick,120)}
function stopSong(){if(songT){clearInterval(songT);songT=null}}
function songCheck(){const open=!$('#menu').classList.contains('hide');if(!open||!songOn||muted||state==='replay'){stopSong();return}if(AC&&AC.state==='running')startSong()}
const songKick=()=>{initAudio();if(songOn)startSong();removeEventListener('pointerdown',songKick);removeEventListener('keydown',songKick)};
addEventListener('pointerdown',songKick);addEventListener('keydown',songKick);


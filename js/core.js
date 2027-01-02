/* Grub Blasters v3.0.0 — core state/constants/weapons tables, extracted verbatim from the original single <script>. Classic scripts share one global lexical scope and run in document order. */
'use strict';
// >>> DAILY_BEGIN
const DAILY_SHOTS=5;
function dailyKey(d){const x=d||new Date();return x.getUTCFullYear()+'-'+String(x.getUTCMonth()+1).padStart(2,'0')+'-'+String(x.getUTCDate()).padStart(2,'0')}
function dailyYesterdayKey(d){const x=d||new Date();return dailyKey(new Date(Date.UTC(x.getUTCFullYear(),x.getUTCMonth(),x.getUTCDate()-1)))}
function dailyHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function dailyWindFor(seed){const vals=[-4,-3,-2,-1,1,2,3,4];const r=mulberry32((seed^0x9e3779b9)>>>0);return vals[Math.floor(r()*vals.length)]}
function dailyNextResult(prev,today,yesterday,won,shots,maxShots){if(prev&&prev.date===today)return prev;const lim=maxShots||5;let streak=0;if(won)streak=prev&&prev.date===yesterday&&prev.won?Math.max(0,prev.streak||0)+1:1;return {date:today,won:!!won,shots:won?Math.max(1,Math.min(lim,shots|0)):lim,streak}}
function dailyShareText(res,maxShots){const lim=maxShots||5;if(!res)return 'Grub Blasters Daily Shot';if(res.won)return '🎯 Grub Blasters Daily Shot '+res.date+' — solved in '+res.shots+'/'+lim+' shots · streak '+res.streak;return '💨 Grub Blasters Daily Shot '+res.date+' — target survived '+lim+' shots · streak '+res.streak}
// <<< DAILY_END
const REDUCE_MOTION=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)').matches:false;
let W=1400,H=800;const WATER0=725,G=620;const TT0=[20,30,45,60];
let GV=G,sdTurn=16,gravIdx=1,sdIdx=0,retIdx=1,fuelIdx=1;
const GRAVN=['Low','Normal','High'],GRAVK=[.6,1,1.5],SDN=['Standard','Late','Off'],SDT=[16,25,9999],RETN=['Off','3s','6s'],RETV=[0,3,6],FUELN=['Low','Normal','High'],FUELV=[75,150,250];
const MAPS=[{n:'Standard',w:1400},{n:'Wide',w:2000},{n:'Epic',w:2800},{n:'Mega',w:3600}];
// >>> MAPGEN_BEGIN — pure map-layout specs (extracted by tests/test_maps.mjs)
const MAP_LAYOUTS=[{k:'random',n:'Random'},{k:'peaks',n:'Twin Peaks'},{k:'fortress',n:'Fortress'},{k:'canyon',n:'Canyon'},{k:'bridge',n:'Bridge'},{k:'maze',n:'Maze'},{k:'tunnels',n:'Tunnels'}];
function mapLayoutSpec(idx,W,H=800){
  const L=MAP_LAYOUTS[idx]||MAP_LAYOUTS[0];
  if(L.k==='random')return null;
  const pts=[],carves=[],blocks=[],tunnels=[];
  const clampY=y=>Math.max(190,Math.min(690,y));
  const addPts=fn=>{for(let x=0;x<=W;x+=4)pts.push([x,clampY(fn(x,x/W))]);};
  if(L.k==='peaks'){
    addPts((x,u)=>{
      const g=(c,w)=>Math.exp(-(((u-c)/w)**2));
      const e=Math.min(x,W-x)/(W*.09);
      return 600-205*g(.27,.14)-205*g(.73,.14)+34*g(.5,.08)-(e<1?Math.pow(1-e,1.5)*120:0);
    });
  }else if(L.k==='fortress'){
    addPts(x=>{
      const m=Math.min(x,W-x)/W;
      if(m<.05)return 530-(m/.05)*135;
      if(m<.33)return 372+(Math.floor(m*W/48)%2?16:0);
      if(m<.40){const t=(m-.33)/.07;return 380+t*t*255;}
      return 642;
    });
    for(const side of [-1,1]){
      const cx=W/2+side*W*.27;
      carves.push({t:'ellipse',x:cx,y:530,rx:W*.062,ry:56});
      carves.push({t:'ellipse',x:cx-side*W*.09,y:500,rx:W*.018,ry:30});
    }
  }else if(L.k==='canyon'){
    addPts((x,u)=>{
      const d=Math.abs(u-.5)*2;
      const spire=Math.exp(-(((u-.5)/.03)**2))*125;
      const butte=Math.exp(-(((u-.27)/.035)**2))*55+Math.exp(-(((u-.73)/.035)**2))*55;
      return 640-390*Math.pow(d,1.7)-spire-butte;
    });
  }else if(L.k==='bridge'){
    addPts(()=>430);
    carves.push({t:'ellipse',x:W/2,y:725,rx:W*.19,ry:255});
    blocks.push({x:W*.06,y:378,w:W*.07,h:52},{x:W*.87,y:378,w:W*.07,h:52});
  }else if(L.k==='maze'){
    addPts((x,u)=>672-38*Math.sin(u*Math.PI));
    const rows=[[300,[[.14,.34],[.42,.58],[.66,.86]]],[420,[[.06,.20],[.30,.48],[.54,.70],[.80,.94]]],[540,[[.18,.38],[.46,.62],[.70,.90]]]];
    for(const [y,segs] of rows)for(const [a,b] of segs)blocks.push({x:W*a,y,w:W*(b-a),h:16});
    blocks.push({x:W*.33,y:316,w:Math.max(10,W*.012),h:104},{x:W*.67,y:316,w:Math.max(10,W*.012),h:104},{x:W*.48,y:436,w:Math.max(10,W*.012),h:104});
  }else if(L.k==='tunnels'){
    addPts((x,u)=>{
      const e=Math.min(x,W-x)/(W*.09);
      return 505+Math.sin(u*Math.PI*3)*28+Math.sin(u*Math.PI*7+1)*12-(e<1?Math.pow(1-e,1.5)*110:0);
    });
    const s=W/1400,r=Math.max(14,24*Math.sqrt(s));
    tunnels.push({x1:W*.1,y1:610,x2:W*.9,y2:610,r});
    tunnels.push({x1:W*.16,y1:665,x2:W*.84,y2:665,r:r*.8});
    tunnels.push({x1:W*.28,y1:610,x2:W*.28,y2:680,r:r*.8});
    tunnels.push({x1:W*.72,y1:610,x2:W*.72,y2:680,r:r*.8});
    tunnels.push({x1:W*.5,y1:610,x2:W*.5,y2:680,r:r*.75});
    carves.push({t:'ellipse',x:W*.5,y:610,rx:W*.075,ry:r*1.8});
    carves.push({t:'ellipse',x:W*.18,y:610,rx:W*.05,ry:r*1.5});
    carves.push({t:'ellipse',x:W*.82,y:610,rx:W*.05,ry:r*1.5});
  }
  return {k:L.k,n:L.n,pts,carves,blocks,tunnels};
}
// <<< MAPGEN_END
let FUEL=150;const JET_T=1000,JET_DRAIN=55,SAU_F=240,SAU_T=1500,SAU_DRAIN=38,ZMAX=6;
const MAX_FALL_VY=700; // terminal downward velocity cap for debris/particles (was bare 700)
const FONT='system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Noto Sans",sans-serif';
let WATER=WATER0,waterTarget=WATER0;
const PAL=['#ff5252','#3fa9ff','#7dff7d','#ffd54a','#d98bff','#3fe8c9','#ff9b3d','#f0f0f0'];const PAL_CB=['#0072b2','#e69f00','#009e73','#cc79a7','#56b4e9','#d55e00','#f0e442','#ffffff'];let TC=PAL.slice(0,4),colIdx=[0,1,2,3];let TN=['RED','BLUE','GREEN','GOLD'];
const SKYN=['Auto','Day','Sunset','Night','Dawn','Real Time','Storm','Candy'],GROUNDN=['Auto','Grass','Desert','Snow','Rock','Lava','Candy','Moon'],WXN=['Auto','Clear','Rain','Snow','Storm'],ISLN=['Off','1','2','3','4','5','6'];
const NAMES=['Wiggles','Squirm','Slimer','Noodle','Inch','Gus','Wormy','Slick','Dirt','Pip','Bob','Mudge','Zig','Zag','Nibbles','Grub','Chomp','Digger','Slink','Roly','Mo','Curly','Fuzz','Spud','Tater','Critter','Squiggle','Doodle','Bugsy','Mort','Wrigley','Loopy'];
const TAUNTS=['Take that!','Boom!','Nice one!','Ouch!','Whoops!','Eat dirt!','Lucky shot!','Ha!','Gotcha!','Watch out!','Incoming!'];
const WEP=[{id:'bazooka',ico:'🚀',n:'Bazooka'},{id:'grenade',ico:'💣',n:'Grenade'},{id:'dynamite',ico:'🧨',n:'Dynamite'},{id:'shotgun',ico:'🔫',n:'Shotgun'},{id:'airstrike',ico:'✈️',n:'Airstrike'},{id:'halostrike',ico:'🌠',n:'Halo Strike'},{id:'munch',ico:'🚁',n:'Major Munch'},{id:'teleport',ico:'🌀',n:'Teleport'},{id:'bouncer',ico:'🪲',n:'Bouncer Bug'},{id:'uppercut',ico:'🥊',n:'Blaze Uppercut'},{id:'mine',ico:'🔴',n:'Mine'},{id:'halo',ico:'✨',n:'Halo Grenade'},{id:'cluster',ico:'💥',n:'Cluster'},{id:'uzi',ico:'⚡',n:'Uzi'},{id:'torch',ico:'🔥',n:'Torch'},{id:'homing',ico:'🚀',n:'Homing'},{id:'bunker',ico:'⛏️',n:'Bunker'},{id:'seeker',ico:'🎯',n:'Seeker Round'},{id:'mango',ico:'🥭',n:'Mango Bomb'},{id:'comet',ico:'☄️',n:'Comet Fist'},{id:'burrow',ico:'🕳️',n:'Burrow Bomb'},{id:'buffalo',ico:'🐃',n:'Grub of Lies'},{id:'lightning',ico:'🌩️',n:'Lightning'},{id:'saucer',ico:'🛸',n:'Saucer'},{id:'herd',ico:'🐛',n:'Feral Grubs'},{id:'xdmg',ico:'💪',n:'1.5x Damage'},{id:'invuln',ico:'🔮',n:'Invulnerable'},{id:'kamikaze',ico:'💣',n:'Kamikaze'},{id:'minigun',ico:'🔫',n:'Minigun'},{id:'napalm',ico:'🔥',n:'Napalm'},{id:'bundle',ico:'💥',n:'Dyn. Bundle'},{id:'carpet',ico:'🛩️',n:'Carpet Bomb'},{id:'nuke',ico:'☢️',n:'Nuke'},{id:'hornet',ico:'🐝',n:'Hornet'},{id:'stinkbug',ico:'🪳',n:'Stinkbug'},{id:'parachute',ico:'🪂',n:'Parachute'},{id:'prod',ico:'👉',n:'Prod'},{id:'suicide',ico:'💀',n:'Suicide Bomber'},{id:'skip',ico:'⏭️',n:'Skip'},{id:'shield',ico:'🛡️',n:'Shield'},{id:'earthquake',ico:'🌍',n:'Earthquake'},{id:'vampire',ico:'🧛',n:'Vampire'},{id:'sticky',ico:'🟢',n:'Sticky Bomb'},{id:'rubber',ico:'🟡',n:'Rubber Nade'},{id:'girder',ico:'🪵',n:'Girder'},{id:'colossus',ico:'🪨',n:'Granite Grub'},{id:'vacuum',ico:'📦',n:'Crate Vacuum'},{id:'splitter',ico:'💫',n:'Splitter'},{id:'mortar',ico:'💣',n:'Mortar'},{id:'frost',ico:'❄️',n:'Frost Bomb'},{id:'drone',ico:'🤖',n:'Drone Strike'},{id:'grapple',ico:'🪝',n:'Grapple Hook'},{id:'freeze',ico:'🧊',n:'Freeze Ray'},{id:'meteor',ico:'☄️',n:'Meteor Swarm'},{id:'portal',ico:'🌌',n:'Portal Gun'},{id:'blackhole',ico:'⚫',n:'Black Hole'},{id:'laser',ico:'🔫',n:'Laser Cannon'},{id:'seismic',ico:'💥',n:'Seismic Charge'},{id:'phoenix',ico:'🐦',n:'Phoenix'},{id:'tesla',ico:'⚡',n:'Tesla Coil'},{id:'acid',ico:'☠️',n:'Acid Spray'},{id:'timebomb',ico:'⏰',n:'Time Bomb'},{id:'magnet',ico:'🧲',n:'Magnet Mine'},{id:'elder',ico:'🧓',n:'Grub Elder'},{id:'battleaxe',ico:'🪓',n:'Battle Axe'},{id:'sniper',ico:'🎯',n:'Sniper Rifle'},{id:'ballgun',ico:'🎳',n:'Ballgun'},{id:'flamer',ico:'🔥',n:'Flamethrower'},{id:'cake',ico:'🎂',n:'Cake'},{id:'piano',ico:'🎹',n:'Piano Strike'},{id:'melon',ico:'🍉',n:'Watermelon'},{id:'molotov',ico:'🍾',n:'Molotov'},{id:'balance',ico:'⚖️',n:'Balance Beam'},{id:'lammie',ico:'🐑',n:'Grub Sheep'},{id:'rrampage',ico:'🛻',n:'Rampage Buggy'},{id:'aqua',ico:'🌊',n:'Tidal Wave'},{id:'heal',ico:'✚',n:'Field Medic'},{id:'shieldwall',ico:'🧱',n:'Shield Wall'},{id:'rope',ico:'🪢',n:'Ninja Rope'},{id:'sentinel',ico:'🔫',n:'Sentry Grub'},{id:'baguette',ico:'🥖',n:'Baguette Blast'},{id:'confetti',ico:'🎉',n:'Confetti Cannon'},{id:'mirror',ico:'🪞',n:'Mirror Shield'},{id:'drill',ico:'🕳',n:'Mega Drill'},{id:'swap',ico:'⇄',n:'Swapper'},{id:'meatball',ico:'🧆',n:'Raw Expired Meatballs'},{id:'resurrect',ico:'♻️',n:'Resurrector'},{id:'switch',ico:'🔁',n:'Swap Grubs'},{id:'extratime',ico:'⏳',n:'Extra Time'},{id:'lowgrav',ico:'🪶',n:'Low Gravity'},{id:'lasersight',ico:'🔴',n:'Laser Sight'},{id:'landspray',ico:'🏗️',n:'Land Spray'},{id:'minedrop',ico:'💣',n:'Mine Strike'},{id:'drillstrike',ico:'🪛',n:'Drill Strike'}];
/* Weapon shelf icons: original inline SVG art, one per WEP id. */
const WI_K='#0a0e17';
const WI_I=`stroke="${WI_K}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"`;
const WI_C={
  steel:'#a8b7ca',steelD:'#5a6a80',steelL:'#e2eaf5',
  orange:'#ff8a3d',orangeD:'#c2410c',gold:'#ffd15c',goldD:'#a96b09',
  red:'#ef5350',redD:'#8e1f1f',green:'#7acb66',greenD:'#326b32',lime:'#c8f58f',
  blue:'#58c7f0',blueD:'#1d5d8a',cyan:'#a9edff',purple:'#a77bff',purpleD:'#5b2fae',
  brown:'#b07a4b',brownD:'#5f3c22',cream:'#f4e7c2',tan:'#e8b68c',white:'#f4f7ff',
  black:'#151b26',pink:'#ff8fb1',yellow:'#ffe36b',gas:'#9bd95a',ice:'#bfe9ff'
};
const wiPath=(d,f='none',x='')=>`<path d="${d}" fill="${f}" ${WI_I} ${x}/>`;
const wiLine=(d,st=WI_K,w=1.8,x='')=>`<path d="${d}" fill="none" stroke="${st}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const wiCircle=(x,y,r,f,xs='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${WI_I} ${xs}/>`;
const wiEllipse=(x,y,rx,ry,f,xs='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${WI_I} ${xs}/>`;
const wiRect=(x,y,w,h,rx,f,xs='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${WI_I} ${xs}/>`;
const wiGloss=(x,y,rx,ry,rot=0,o=.3)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}" transform="rotate(${rot} ${x} ${y})"/>`;
const wiFlame=(x,y,s=1,flip=0)=>`<g transform="translate(${x} ${y}) scale(${s*(flip?-1:1)} ${s})"><path d="M0 0C-4-3-5-8-1-12c0 4 2 5 3 7 2-3 2-6 1-9 5 5 5 10 1 14z" fill="${WI_C.orange}" ${WI_I}/><path d="M0-1c-2-2-2-5 0-7 0 3 2 3 2 5z" fill="${WI_C.yellow}"/></g>`;
const wiSpark=(x,y,r=2.5)=>`<path d="M${x} ${y-r}L${x+1} ${y-1} ${x+r} ${y} ${x+1} ${y+1} ${x} ${y+r} ${x-1} ${y+1} ${x-r} ${y} ${x-1} ${y-1}Z" fill="${WI_C.gold}" ${WI_I}/>`;
const wiEye=(x,y,r=1.3,fill='#ff3b30')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

const WICON={
bazooka:
  `<g transform="rotate(-18 16 16)">`+
  wiPath('M5 12h15l7 4-7 4H5z',WI_C.steelL)+
  wiPath('M20 12l7 4-7 4z',WI_C.red)+
  wiPath('M4 14l-1 2 1 2 3-1v-2z',WI_C.orange)+
  wiLine('M10 12v8','#8494a8',1.2)+
  wiPath('M6 9l5 3H6z',WI_C.steelD)+wiPath('M6 23l5-3H6z',WI_C.steelD)+
  `<rect x="8" y="13" width="3" height="6" rx="1" fill="${WI_C.steelD}"/>`+
  wiGloss(15,15,4,1.2,0,.35)+
  `</g>`,
grenade:
  wiEllipse(16,19,8,9,WI_C.green)+
  wiEllipse(13,16,3,4,WI_C.lime,'opacity=".35"')+
  wiLine('M8 19h16M16 10v18M11 28c2-3 8-3 10 0','#2f5c2c',1.2)+
  wiRect(12,7,8,5,2,WI_C.steelD)+
  wiLine('M19 8h4l1 3','#cbd5e1',2.2)+
  `<circle cx="22" cy="7" r="2" fill="${WI_C.gold}" ${WI_I}/>`+
  wiGloss(11.5,15,2,3,-.35,.3),
dynamite:
  `<g transform="rotate(-14 16 18)">`+
  wiRect(11,9,10,19,3,WI_C.red)+
  `<rect x="11" y="15" width="10" height="5" fill="${WI_C.cream}" ${WI_I.split('stroke-width="1.8"').join('stroke-width="1.3"')}/>`+
  wiLine('M16 9V5c0-3 3-3 4-1','#7a4a24',2)+
  wiSpark(21,4,2.6)+
  wiGloss(14,13,1.8,4,-.2,.3)+
  `</g>`,
shotgun:
  `<g transform="rotate(-12 16 16)">`+
  wiPath('M4 20l5-2 4 6-5 4-4-4z',WI_C.brown)+
  wiPath('M9 16h17v8H9z',WI_C.steel)+
  wiLine('M9 20h17','#68778c',1.2)+
  wiRect(18,13,4,3,1,WI_C.steelD)+
  wiPath('M26 17l4 2-4 2z',WI_C.orange)+
  wiCircle(12,20,1.4,'#2d3745')+
  wiGloss(15,17.5,5,1.1,0,.35)+
  `</g>`,
airstrike:
  wiPath('M2 15l9-6 4 4 12 1-9 4-2 6-4-5-10 3 4-4z',WI_C.steelD)+
  wiPath('M9 9l5 1 3 3-5 2z',WI_C.steel)+
  wiPath('M11 21l5 3-2 5-4-4z',WI_C.orange)+
  wiCircle(23,25,2.5,WI_C.red)+wiCircle(27,20,1.7,WI_C.red)+
  wiLine('M22 8c4-3 7-4 9-4','#dbeafe',1.2,'stroke-dasharray="2 3"')+
  wiGloss(12,12,3,.9,-.2,.24),
halostrike:
  `<ellipse cx="16" cy="8" rx="9" ry="3" fill="none" stroke="${WI_C.gold}" stroke-width="3" stroke-linecap="round"/>`+
  wiLine('M10 11l3 16M16 12v17M22 11l-3 16','#ffe9a8',1.8,'opacity=".85"')+
  wiLine('M10 28c4-2 8-2 12 0','#ffd15c',2)+
  wiCircle(16,9,2.4,WI_C.white)+
  wiSpark(8,9,2)+wiSpark(24,9,2)+
  wiSpark(16,22,1.7),
munch:
  wiEllipse(15,18,9.5,5.5,'#4f6b4a')+
  wiPath('M23 16h6v3h-6z',WI_C.greenD)+
  wiPath('M28 12l3 3v5l-3 2z',WI_C.greenD)+
  wiLine('M14 12v6','#5a6a80',2)+
  wiLine('M3 10h24',WI_C.steelL,2.2)+
  wiCircle(15,10,1.6,WI_C.steelD)+
  wiEllipse(10,17,3.2,3.6,WI_C.pink)+
  wiEye(11,17,1.2,'#111')+
  wiLine('M8 24v3M8 27h11M19 24v3','#3c2a1a',1.3)+
  wiCircle(20,25,2.2,WI_C.black)+
  wiGloss(12,15,2,1,0,.3),
teleport:
  `<path d="M25.5 12A10 10 0 1 0 26 20" fill="none" stroke="${WI_C.blue}" stroke-width="3" stroke-linecap="round"/>`+
  `<path d="M22 4l5 4-6 2" fill="none" stroke="${WI_C.cyan}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`+
  `<path d="M8 24c2-5 7-7 11-4s3 8-2 9" fill="none" stroke="${WI_C.cyan}" stroke-width="2" stroke-linecap="round" opacity=".8"/>`+
  wiSpark(8,7,2.4)+wiSpark(26,25,2)+
  wiCircle(18,14,1.6,WI_C.white),
bouncer:
  wiEllipse(15,19,8,6,WI_C.green)+
  wiEllipse(22,13,4.5,4,WI_C.greenD)+
  wiLine('M9 14l-5-3M10 25l-5 3M17 25l3 6M23 19l5 2','#1d3b1d',1.5)+
  wiLine('M22 9l-2-4M25 9l3-4','#1d3b1d',1.4)+
  wiLine('M7 17c6-1 12 0 16 2','#2c5b29',1.2)+
  `<ellipse cx="16" cy="16" rx="4" ry="2" fill="#fff" opacity=".2"/>`+
  wiEye(21,12,1.3)+wiEye(24,12.5,1.1)+
  wiLine('M12 14l3 1-3 1','#173017',1),
uppercut:
  `<g transform="translate(0 -0.8) rotate(-12 16 16)">`+
  `<path d="M9 13C9 7.2 12.8 4 17.5 4c5.7 0 9 4 9 9.5V18c0 4-3 6.5-7 6.5h-3c-2 0-3.2-.9-4.2-2.1L11 21c-1.4-.5-2-2-2-3.5z" fill="${WI_C.red}" ${WI_I}/>`+
  `<path d="M9.2 17c-2.4 0-4.2 1.8-4.2 4.1s1.8 4.2 4.2 4.2h2.4V17z" fill="${WI_C.orange}" ${WI_I}/>`+
  `<path d="M8 24.5h16.5l.8 3.4c.4 1.5-.7 2.7-2.5 2.7H9.4c-1.8 0-2.7-1.2-2.4-2.7z" fill="${WI_C.brownD}" ${WI_I}/>`+
  wiLine('M8.6 24.6h16',WI_C.gold,1.2)+
  wiLine('M12.8 26.4v3.2M16.2 26.4v3.2M19.6 26.4v3.2',WI_C.cream,1.05)+
  wiLine('M13.6 7.2v6.2M18.2 6.3v7M22.7 7.5v5.8',WI_C.orangeD,1.15)+
  wiLine('M9.2 19.4c1.8.1 3.1 1.3 3.1 3.4',WI_C.orangeD,1.15)+
  wiGloss(13.7,11.2,2.2,3.1,0,.25)+
  `</g>`+
  wiLine('M2 10.5l4.5-1M1.5 15.5l5-1M3.5 20.5l4.2-1',WI_C.gold,1.6,'opacity=".9"')+
  wiSpark(27.5,5.5,2.1),
mine:
  wiCircle(16,18,7,WI_C.black)+
  wiLine('M16 4v7M16 25v4M6 18h5M21 18h5M9 8l4 5M23 8l-4 5M9 28l4-5M23 28l-4-5','#3d4858',3)+
  wiCircle(16,18,3.2,WI_C.red)+
  wiCircle(16,10,1.8,WI_C.gold)+
  wiGloss(13,15,2,1.5,-.4,.22),
halo:
  wiCircle(16,19,7,WI_C.white)+
  wiRect(9,18,14,3.5,1.5,WI_C.gold)+
  `<ellipse cx="16" cy="8" rx="7" ry="2.6" fill="none" stroke="${WI_C.gold}" stroke-width="2.8" stroke-linecap="round"/>`+
  wiGloss(13,17,2,2,-.4,.5)+
  wiSpark(25,9,2),
cluster:
  wiCircle(15,18,6.5,WI_C.green)+
  wiRect(9,17,13,3.4,1.5,WI_C.red)+
  wiLine('M15 11v14','#2f632c',1.2)+
  wiCircle(24,9,3,WI_C.red)+wiCircle(8,9,2.7,WI_C.gold)+wiCircle(26,22,2.6,WI_C.orange)+
  wiGloss(12.5,15,1.7,2,-.3,.3),
uzi:
  wiRect(6,13,16,7,2,WI_C.steelD)+
  wiPath('M21 13h6v7h-6z',WI_C.steel)+
  wiRect(11,20,5,8,1,WI_C.black)+
  wiRect(8,11,3,3,1,WI_C.steel)+
  wiLine('M13 13v7','#8494a8',1.2)+
  wiPath('M6 11l-3 3v3l4 1z',WI_C.steelD)+
  wiCircle(24,16,1.4,WI_C.red)+
  wiPath('M27 13l4-1v8l-4-1z',WI_C.orange),
torch:
  `<g transform="rotate(-24 15 18)">`+
  wiRect(5,14,13,8,2,WI_C.steelD)+
  wiPath('M18 14l5-2 3 5-6 3z',WI_C.steel)+
  wiLine('M21 13l5-2','#dbeafe',1.2)+
  `</g>`+
  wiFlame(26,11,.8)+
  wiLine('M6 27c4-2 8-2 12 0','#ffae5c',2,'opacity=".8"')+
  wiSpark(29,7,2),
homing:
  `<g transform="rotate(-20 14 18)">`+
  wiPath('M4 16h12l6 3-6 3H4z',WI_C.steelL)+
  wiPath('M15 16l7 3-7 3z',WI_C.blue)+
  wiPath('M4 13l4 3H4z',WI_C.steelD)+wiPath('M4 22l4-3H4z',WI_C.steelD)+
  `</g>`+
  `<path d="M22 25a11 11 0 0 1 4-14" fill="none" stroke="${WI_C.cyan}" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 3"/>`+
  `<circle cx="25" cy="10" r="4.5" fill="none" stroke="${WI_C.blue}" stroke-width="2"/><circle cx="25" cy="10" r="1.4" fill="${WI_C.red}"/>`+
  wiSpark(28,20,2),
bunker:
  `<path d="M2 27c4-3 9-3 13-1 3 1 7 1 10-1 2 1 4 2 5 2v4H2z" fill="${WI_C.brownD}" ${WI_I}/>`+
  `<g transform="rotate(20 16 14)">`+
  wiRect(9,2,14,5,2,WI_C.steelD)+
  wiRect(11,6,10,10,2,WI_C.gold)+
  wiLine('M14 8v6M18 8v6','#a96b09',1.1)+
  `<path d="M11 15h10L16 27z" fill="${WI_C.steel}" ${WI_I}/>`+
  wiLine('M12.5 18h7M14 21h4M14.8 24h2.4',WI_C.steelL,1)+
  `</g>`+
  `<ellipse cx="18" cy="28" rx="5" ry="1.5" fill="#0a0e17"/>`+
  wiCircle(8,26,1.6,WI_C.orange)+wiCircle(27,26,1.4,WI_C.orange)+
  wiSpark(21,2,1.5),
seeker:
  `<circle cx="14" cy="14" r="9" fill="none" stroke="${WI_C.gold}" stroke-width="2.2"/>`+
  `<circle cx="14" cy="14" r="4.5" fill="none" stroke="${WI_C.gold}" stroke-width="1.4"/>`+
  wiLine('M14 3v5M14 20v5M3 14h5M20 14h5','#fff4be',1.4)+
  wiCircle(14,14,1.6,WI_C.red)+
  `<g transform="rotate(-35 24 24)"><rect x="20" y="21" width="10" height="5" rx="2.5" fill="${WI_C.white}" ${WI_I}/><path d="M29 21l4 2.5-4 2.5z" fill="${WI_C.blue}" ${WI_I}/></g>`,
mango:
  `<path d="M7 19c-1-6.5 4-11 10-11 6 0 9 4 8 10-1 6.5-6 10.5-12 10-3 0-5-3-6-9z" fill="${WI_C.orange}" ${WI_I}/>`+
  `<path d="M12 8c0-4 3-6 6-4-1 4-4 6-7 6z" fill="${WI_C.green}" ${WI_I}/>`+
  wiLine('M13 9l-1 4','#5f3c22',1.5)+
  wiRect(17,6,6,3,1,WI_C.steelD)+
  `<path d="M20 6c0-3 2-4 4-3" fill="none" stroke="#7a4a24" stroke-width="1.7" stroke-linecap="round"/>`+
  wiSpark(26,2.5,2.2)+
  wiGloss(13,15,2.6,4,-.45,.32)+
  wiLine('M9 23c3 1 7 1 10-1',WI_C.orangeD,1.2),
comet:
  `<g transform="rotate(-22 16 16)">`+
  `<path d="M12 9C7.5 13 4 19 1 25c5.5-3 9-8 12-12z" fill="${WI_C.cyan}" ${WI_I}/>`+
  `<path d="M11 11C8 14.5 5.5 18.5 3 23c3.8-2.5 6.5-6 8.5-9.5z" fill="${WI_C.ice}"/>`+
  `<path d="M9.5 10.5C7.5 13 6 15.5 4.5 18.5c2.5-1.8 4-4.4 5-7z" fill="#fff" opacity=".75"/>`+
  `<path d="M10 10c2-3 5.5-5 9-4.5h2c4.5 .2 7 3.4 7 7.5v2c0 4.4-3 7.2-7.4 7.2h-4.3c-3.2 0-5.6-2-6.8-4.7z" fill="${WI_C.gold}" ${WI_I}/>`+
  `<path d="M11 20c-2 0-3 2-2 4 1 2 3 2 4 1v-5z" fill="${WI_C.orange}" ${WI_I}/>`+
  wiLine('M15 7v6M20 7v6M25 8v5','#b87409',1.2)+
  `<path d="M10 25h16v2c0 2-2 3-4 3H12c-2 0-3-1-2-3z" fill="${WI_C.blueD}" ${WI_I}/>`+
  wiLine('M12 25.8h13',WI_C.ice,1)+
  `</g>`+
  `<path d="M28 6l1.2 3.1L32 10l-2.8.7-1.2 3.1-1-3.1L24 10l3-1.2z" fill="#fff" ${WI_I}/>`+
  wiSpark(6,6,1.8),
burrow:
  `<path d="M3 21c4-8 15-11 19-5 3 5-2 10-8 10H8c-3 0-5-2-5-5z" fill="${WI_C.brown}" ${WI_I}/>`+
  wiPath('M22 13l7 3-7 4z',WI_C.steelD)+
  wiLine('M24 14l4 2-4 2M16 11c-2 5-2 10 0 15M11 11c-1 4-1 9 1 14','#6d4a2e',1.2)+
  wiEye(10,18,1.3)+
  wiGloss(12,15,3,1.2,-.2,.22),
lightning:
  `<path d="M5 10a5 5 0 0 1 10 0 4 4 0 0 1 8 1 4 4 0 0 1 2 6H6a4 4 0 0 1-1-7z" fill="${WI_C.steelD}" ${WI_I}/>`+
  `<path d="M18 15l-7 9h4l-3 7 9-11h-5l4-5z" fill="${WI_C.gold}" ${WI_I}/>`+
  wiGloss(11,9,3,.9,0,.2),
saucer:
  `<ellipse cx="16" cy="17" rx="13" ry="4.5" fill="${WI_C.steel}" ${WI_I}/>`+
  `<path d="M8 15a8 8 0 0 1 16 0z" fill="${WI_C.ice}" ${WI_I}/>`+
  wiCircle(8,17,1.2,WI_C.red)+wiCircle(13,19,1.2,WI_C.gold)+wiCircle(19,19,1.2,WI_C.green)+wiCircle(24,17,1.2,WI_C.blue)+
  `<path d="M11 22l2 7h6l2-7z" fill="${WI_C.green}" opacity=".28"/>`+
  wiCircle(16,12,2,WI_C.white,'opacity=".65"'),
buffalo:
  wiEllipse(11,21,8.5,5.2,'#4a3222')+
  wiEllipse(23,20,8.5,6.2,'#5f402b')+
  wiEllipse(18,20,7.5,6.5,'#6d4b34')+
  wiPath('M27 14h5l3 4-3 6-6 1z','#493124')+
  wiLine('M27 10l4 5M35 10l-4 5',WI_C.gold,3)+
  wiLine('M28 22l-3 6M33 22l3 6','#2b1c12',1.4)+
  wiEye(28,17,1)+wiEye(33,17,1)+
  wiLine('M30 21l2 1M32 21l-1 2','#1a100b',1.1)+
  wiGloss(8,18,4,1.2,0,.18),
herd:
  wiEllipse(9,21,6,4.5,WI_C.brown)+wiEllipse(16,19,6.5,5,WI_C.brown)+wiEllipse(23,21,6,4.5,WI_C.brown)+
  wiLine('M4 24l-3 3M8 26l-2 4M13 24l-1 4M18 24l1 4M23 26l-2 4M27 24l4 3','#4a2f1b',1.3)+
  wiEye(12,20,.9)+wiEye(19,18,.9)+wiEye(26,20,.9)+
  wiGloss(16,17,3,.9,0,.18),
xdmg:
  `<path d="M7 17l9-9 9 9" fill="none" stroke="${WI_C.red}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`+
  `<path d="M7 27l9-9 9 9" fill="none" stroke="${WI_C.gold}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`+
  wiSpark(16,6,2.2)+
  wiGloss(16,14,6,1.2,0,.18),
invuln:
  wiCircle(16,16,11.5,WI_C.blue,'opacity=".22"')+
  `<circle cx="16" cy="16" r="11.5" fill="none" stroke="${WI_C.cyan}" stroke-width="2"/>`+
  `<path d="M16 8l6 3v4c0 4-3 7-6 9-3-2-6-5-6-9v-4z" fill="${WI_C.blueD}" stroke="${WI_C.cyan}" stroke-width="1.4"/>`+
  wiLine('M16 11v8M13 14h6','#dff8ff',1.2)+
  wiGloss(11,11,3,2,-.6,.35),
kamikaze:
  wiCircle(16,19,8,WI_C.red)+
  wiRect(10,17,12,4,2,WI_C.cream)+
  wiLine('M16 11V6c0-3 3-3 4-1','#71401f',2)+
  wiFlame(23,6,.7)+
  wiPath('M7 16l-5-3v6z',WI_C.steelL)+wiPath('M25 16l5-3v6z',WI_C.steelL)+
  wiLine('M12 21c3 1 5 1 8 0','#8e1f1f',1.2)+
  wiGloss(13,17,1.6,2,-.3,.25),
minigun:
  `<g transform="rotate(-8 16 16)">`+
  wiRect(2,13,10,8,2,WI_C.black)+
  wiRect(8,11,10,12,4,WI_C.steelD)+
  wiCircle(15,17,4.6,WI_C.steel)+
  wiRect(15,8.6,13,3.4,1.7,WI_C.steelL)+
  wiRect(15,13.1,13,3.4,1.7,WI_C.steel)+
  wiRect(15,17.6,13,3.4,1.7,WI_C.steelL)+
  `<path d="M28 8.6l4 1.7-4 1.7zM28 13.1l5 1.7-5 1.7zM28 17.6l4 1.7-4 1.7z" fill="${WI_C.orange}" ${WI_I}/>`+
  `<circle cx="28.5" cy="15.5" r="5.4" fill="none" stroke="${WI_C.steel}" stroke-width="1.5"/>`+
  wiCircle(27,13,1.1,WI_C.black)+wiCircle(30,16,1.1,WI_C.black)+wiCircle(27,18.5,1.1,WI_C.black)+
  wiLine('M10 8a14 14 0 0 1 0 17','#ffd15c',1.2,'stroke-dasharray="2 3"')+
  wiLine('M7 22c-3 2-3 5 1 6','#ffd15c',1.5)+
  `</g>`,
napalm:
  wiRect(8,11,15,17,4,'#b84a28')+
  wiRect(11,8,9,4,2,WI_C.steelD)+
  wiLine('M11 16h9M11 22h9','#ffd2a8',1.2)+
  `<path d="M21 9c-1-4 2-7 6-7-1 5-2 7-6 9z" fill="${WI_C.orange}" ${WI_I}/>`+
  wiFlame(25,9,.65)+
  wiGloss(12,14,2,4,-.2,.2),
bundle:
  `<g transform="rotate(-10 16 18)">`+
  wiRect(6,12,7,18,3,WI_C.red)+wiRect(13,9,7,21,3,WI_C.red)+wiRect(20,12,7,18,3,WI_C.red)+
  wiRect(5,17,23,5,2,WI_C.cream)+
  wiLine('M16 9V5c0-3 3-3 4-1','#71401f',2)+
  wiSpark(21,4,2.4)+
  wiGloss(8,15,1.4,4,0,.2)+wiGloss(15,13,1.4,5,0,.2)+
  `</g>`,
carpet:
  `<path d="M3 15c7-5 19-5 26 0l-2 7c-7 3-15 3-22 0z" fill="#9f3b2d" ${WI_I}/>`+
  wiLine('M6 16c7-3 14-3 20 0M5 21c7 2 14 2 21 0','#e3a04c',1.2)+
  wiLine('M3 19l-2 2M8 22l-1 3M15 23v3M23 22l1 3M29 19l2 2','#6d241b',1.2)+
  wiCircle(10,9,2,WI_C.black)+wiCircle(16,7,2.2,WI_C.red)+wiCircle(22,9,2,WI_C.black)+
  wiLine('M10 3v3M16 2v3M22 3v3','#dbeafe',1.1,'stroke-dasharray="1 2"'),
nuke:
  wiCircle(16,16,12,WI_C.black)+
  `<path d="M16 7l3.5 6-3.5 2-3.5-2zM7 21l7-2 2 3-4 4zM25 21l-7-2-2 3 4 4z" fill="${WI_C.gold}" ${WI_I}/>`+
  wiCircle(16,16,3,WI_C.gold)+
  `<circle cx="16" cy="16" r="11" fill="none" stroke="#3a4456" stroke-width="1.4"/>`,
hornet:
  wiEllipse(15,18,9,5.5,WI_C.yellow)+
  wiLine('M7 15l6 6M12 13l5 9M18 13l5 8','#1b1b1b',2.2)+
  wiEllipse(25,17,4.5,4,WI_C.black)+
  wiLine('M24 13l-2-4M27 13l2-4','#1b1b1b',1.3)+
  wiEllipse(12,12,7,3.5,'#e5f6ff','opacity=".7" transform="rotate(-28 12 12)"')+
  wiPath('M6 18l-5 2 5 2z','#1b1b1b')+
  wiEye(25,16,1.2,'#ff3b30')+
  wiGloss(13,17,4,.9,0,.18),
stinkbug:
  `<path d="M8 11l8-4 8 4 2 8-5 8H11l-5-8z" fill="${WI_C.green}" ${WI_I}/>`+
  wiLine('M16 7v20M11 12l-2 12M21 12l2 12','#2f632c',1.2)+
  wiEllipse(16,8,4,3,WI_C.greenD)+
  wiLine('M14 5l-3-3M18 5l3-3','#2f632c',1.3)+
  wiLine('M6 9c-3-2-4-5-2-7 2 2 3 3 2 7M26 9c3-2 4-5 2-7-2 2-3 3-2 7','#b9f58b',1.2)+
  wiEye(14,9,1)+wiEye(18,9,1)+
  wiGloss(12,16,2.5,4,-.2,.22),
parachute:
  `<path d="M3 15a13 13 0 0 1 26 0z" fill="${WI_C.blue}" ${WI_I}/>`+
  `<path d="M16 2v13M8 5c-1 4-1 7 0 10M24 5c1 4 1 7 0 10" fill="none" stroke="${WI_C.cyan}" stroke-width="1.3"/>`+
  wiLine('M6 15l10 8 10-8M16 23v4','#dbeafe',1.2)+
  wiRect(11,26,10,4,1,WI_C.brown)+
  wiLine('M13 26v4M16 26v4M19 26v4','#5f3c22',.8),
prod:
  `<g transform="rotate(-8 16 17)">`+
  wiRect(3,18,10,9,3,WI_C.tan)+
  wiRect(9,14,16,4.8,2.4,WI_C.tan)+
  `<path d="M6 16c-1-4 2-6 5-4l2 4z" fill="${WI_C.tan}" ${WI_I}/>`+
  wiLine('M8 22c2 1 4 1 6 0','#c98f65',1.2)+
  wiRect(3,16,4,3,1,WI_C.cream)+
  `</g>`+
  wiLine('M2 12l-1-3M2 18H0M2 24l-1 3','#ffd2ad',1.6)+
  wiSpark(28,15,2.4),
suicide:
  `<path d="M16 5c6 0 10 4 10 9 0 4-2 6-5 7v3h-3v3h-4v-3H11v-3c-3-1-5-3-5-7 0-5 4-9 10-9z" fill="${WI_C.cream}" ${WI_I}/>`+
  wiCircle(12,13,2.5,WI_C.black)+wiCircle(20,13,2.5,WI_C.black)+
  wiLine('M14 20h4M12 24v3M16 24v3M20 24v3','#6b5a44',1.1)+
  wiLine('M4 8c-3-3-2-6 1-7 1 3 1 5-1 7M28 8c3-3 2-6-1-7-1 3-1 5 1 7','#9bd95a',2)+
  wiCircle(5,4,2.5,WI_C.gas,'opacity=".5"')+wiCircle(27,4,2.5,WI_C.gas,'opacity=".5"'),
skip:
  `<path d="M6 8l9 8-9 8" fill="none" stroke="${WI_C.gold}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`+
  `<path d="M15 8l9 8-9 8" fill="none" stroke="${WI_C.cyan}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`+
  wiLine('M2 12h4M2 20h4','#dbeafe',1.8)+
  wiSpark(28,16,2),
shield:
  `<path d="M16 3l10 4v8c0 6-4 10-10 14C10 25 6 21 6 15V7z" fill="${WI_C.blueD}" ${WI_I}/>`+
  `<path d="M16 7l6 2v5c0 4-2 7-6 10-4-3-6-6-6-10V9z" fill="${WI_C.blue}"/>`+
  wiLine('M16 10v8M13 14h6','#dff8ff',1.3)+
  wiGloss(11,10,2,3,-.3,.25),
earthquake:
  `<path d="M2 25h6l3-7 4 9 4-11 4 9h7" fill="none" stroke="${WI_C.brownD}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`+
  wiLine('M10 8c4-3 9-3 13 0M5 12c6-5 15-5 21 0','#d8a76c',1.8)+
  wiLine('M16 15v6l-3 3M16 21l4 4','#5d3d22',1.4)+
  `<circle cx="16" cy="8" r="2.5" fill="${WI_C.orange}" ${WI_I}/>`,
vampire:
  `<path d="M16 11C13 6 7 5 3 8c2 2 3 6 2 11 4-2 6-4 7-7 1 5 2 7 4 9 2-2 3-4 4-9 1 3 3 5 7 7-1-5 0-9 2-11-4-3-10-2-13 3z" fill="${WI_C.purple}" ${WI_I}/>`+
  wiEye(12,12,1.4)+wiEye(20,12,1.4)+
  wiLine('M13 17l1 4M19 17l-1 4','#fff',1.3)+
  `<path d="M16 18l2 4 2-4z" fill="#fff"/>`,
sticky:
  wiCircle(16,16,7.5,WI_C.green)+
  `<path d="M4 26c4-2 20-2 24 0 2 2-2 4-6 4H10c-4 0-8-2-6-4z" fill="${WI_C.lime}" ${WI_I}/>`+
  wiLine('M12 22c0 2-1 3-1 5M20 22c1 2 1 3 1 5','#9cf57a',2)+
  wiLine('M16 9V5c0-2 2-2 3-1','#71401f',2)+
  wiGloss(13,14,2,2,-.3,.3)+
  wiSpark(22,4,2),
rubber:
  wiCircle(16,16,8.5,WI_C.yellow)+
  wiLine('M9 13c4 2 10 2 14 0M9 19c4 2 10 2 14 0','#c99b0a',1.2)+
  wiRect(13,4,6,4,2,WI_C.steelD)+
  wiLine('M19 5h4l1 3','#cbd5e1',1.6)+
  wiLine('M3 28c4-7 7-8 10-3s6 5 10-1','#9be7ff',2)+
  wiPath('M22 22l5 1-2 4z',WI_C.cyan)+
  wiGloss(12.5,12.5,2.4,1.6,-.5,.38),
girder:
  `<path d="M6 4h20v5h-6v14h6v5H6v-5h6V9H6z" fill="${WI_C.steel}" ${WI_I}/>`+
  wiLine('M9 9h14M9 23h14','#6c7f96',1.2)+
  wiCircle(10,6.5,1,WI_C.steelD)+wiCircle(22,6.5,1,WI_C.steelD)+wiCircle(10,25.5,1,WI_C.steelD)+wiCircle(22,25.5,1,WI_C.steelD)+
  wiGloss(13,6.5,6,.6,0,.4),
colossus:
  wiEllipse(16,23,9,5.5,WI_C.steelD)+wiEllipse(16,17,8.5,5,WI_C.steel)+wiEllipse(16,11,7.5,4.8,'#a8b7ca')+
  wiLine('M8 10l2-5 3 4M14 7l2-5 3 4M20 8l3-4 2 5','#6c7f96',1.3)+
  wiLine('M9 18l4 3-3 3M22 16l-4 4 3 3M13 23l-2 4M20 23l2 4','#58677a',1.1)+
  wiEye(12,11,1.4,WI_C.lime)+wiEye(20,11,1.4,WI_C.lime)+
  wiLine('M12 13h8','#111827',1.6),
vacuum:
  wiRect(12,12,16,15,2,WI_C.brown)+
  wiLine('M12 15h16M12 24h16M15 12v15M25 12v15','#6f4322',1.1)+
  wiRect(15,15,10,9,1,WI_C.cream)+
  `<path d="M10 13C6 13 3 10 4 6c2 2 4 2 6 0 2 3 1 5 0 7z" fill="${WI_C.cyan}" ${WI_I}/>`+
  wiLine('M2 6l2-3 3 1','#dff8ff',1.3)+
  wiGloss(18,17,2,2,0,.18),
splitter:
  wiCircle(16,17,6.5,WI_C.purple)+
  wiCircle(7,8,3.2,'#d8c2ff')+wiCircle(25,7,2.8,'#d8c2ff')+wiCircle(26,24,2.5,'#d8c2ff')+
  wiLine('M12 13L8 10M20 13l4-4M20 21l4 2','#e3d4ff',1.2,'stroke-dasharray="2 2"')+
  wiGloss(14,14,2,2,-.3,.3),
mortar:
  wiRect(3,27,26,3.5,1.8,WI_C.steelD)+
  `<g transform="rotate(30 16 18)">`+
  wiRect(10.5,7,11,19,4,'#5f734e')+
  wiRect(9,5,14,4.5,2,WI_C.steelD)+
  `<ellipse cx="16" cy="5.8" rx="5.2" ry="1.8" fill="#18251a" ${WI_I}/>`+
  wiRect(13,9,3,14,1.5,'#a9c18c','opacity=".35"')+
  wiLine('M12 13v10M20 12v11','#3f5236',1)+
  `</g>`+
  wiLine('M13 24l-6 5M21 23l5 6',WI_C.steelL,1.8)+
  `<g transform="rotate(30 25 3)">`+
  `<path d="M25 0c2 0 2.8 2 2.8 4S26.5 7.5 25 7.5 22.2 6 22.2 4 23 0 25 0z" fill="${WI_C.gold}" ${WI_I}/>`+
  `<path d="M23 6l-2 1v-2M27 6l2 1v-2" fill="${WI_C.steelD}" ${WI_I}/>`+
  `</g>`+
  wiCircle(29,9,2.2,'#cbd5e1','opacity=".25"')+
  wiSpark(30,2,1.5),
frost:
  `<circle cx="16" cy="16" r="9" fill="${WI_C.ice}" ${WI_I}/>`+
  wiLine('M16 5v22M6 10l20 12M26 10L6 22','#fff',1.6)+
  wiLine('M16 8l3 3M16 8l-3 3M16 24l3-3M16 24l-3-3M8 12l3 3M8 12l-1 4M24 12l-3 3M24 12l1 4','#5ead??'.replace('??','dc'),1.2)+
  wiSpark(25,8,2),
drone:
  wiRect(11,13,10,7,2,WI_C.blueD)+
  wiLine('M8 10L3 6M24 10l5-4M8 23l-5 4M24 23l5 4','#dbeafe',1.4)+
  `<ellipse cx="5" cy="5" rx="5" ry="2" fill="${WI_C.steel}" ${WI_I}/><ellipse cx="27" cy="5" rx="5" ry="2" fill="${WI_C.steel}" ${WI_I}/>`+
  `<ellipse cx="5" cy="27" rx="5" ry="2" fill="${WI_C.steel}" ${WI_I}/><ellipse cx="27" cy="27" rx="5" ry="2" fill="${WI_C.steel}" ${WI_I}/>`+
  wiCircle(16,16,2.2,WI_C.cyan)+
  wiEye(16,19,1,'#ff3b30'),
grapple:
  wiLine('M4 4c1 7 5 10 11 10s10-3 11-10','#dbeafe',2.2)+
  wiLine('M16 14v9','#a8b7ca',1.8)+
  `<path d="M13 22c-2 4 0 7 3 7s5-3 3-7l-2 3-2-3z" fill="${WI_C.steel}" ${WI_I}/>`+
  `<path d="M11 25l-3 3M21 25l3 3" fill="none" stroke="${WI_C.steel}" stroke-width="2"/>`+
  wiCircle(16,4,1.4,WI_C.gold),
freeze:
  `<g transform="rotate(-10 15 18)">`+
  wiRect(4,15,14,7,2,WI_C.purpleD)+
  wiPath('M18 15h7l4 3-4 4h-7z',WI_C.blue)+
  wiRect(6,12,4,3,1,WI_C.steelD)+
  `</g>`+
  `<path d="M27 9v15M20 12l14 9M34 12l-14 9" fill="none" stroke="${WI_C.cyan}" stroke-width="1.8" stroke-linecap="round"/>`+
  wiCircle(27,16,2,WI_C.white),
meteor:
  wiCircle(21,8,5.5,WI_C.brown)+
  `<path d="M17 12C11 16 7 21 3 28c5-1 9-4 12-9z" fill="${WI_C.orange}" ${WI_I}/>`+
  `<path d="M17 13C12 16 9 20 7 24c3-1 6-3 8-6z" fill="${WI_C.gold}" opacity=".9"/>`+
  wiCircle(8,25,3,WI_C.brown)+
  `<path d="M6 27c-2 1-3 3-3 5 2-1 4-2 5-3z" fill="${WI_C.orange}" ${WI_I}/>`+
  wiCircle(27,22,2.4,WI_C.brown)+
  `<path d="M25 24c-1.5 2-2.5 3.5-3.5 5.5 2-1 3.5-2.5 4.5-4.5z" fill="${WI_C.orange}" ${WI_I}/>`+
  wiCircle(19,7,1.3,'#6f4327')+wiCircle(24,10,1.1,'#6f4327')+wiCircle(8,24,.8,'#6f4327')+
  wiLine('M30 10l2-1M31 16l1-1','#ff8a3d',1.4)+
  wiSpark(29,6,1.6)+
  wiGloss(20,6.5,2,1.1,-.3,.28),
portal:
  `<ellipse cx="16" cy="16" rx="7.5" ry="12" fill="${WI_C.purpleD}" ${WI_I}/>`+
  `<ellipse cx="16" cy="16" rx="4.5" ry="9" fill="none" stroke="${WI_C.cyan}" stroke-width="2"/>`+
  `<path d="M12 12c3 2 5 6 4 11" fill="none" stroke="${WI_C.purple}" stroke-width="1.4" stroke-linecap="round"/>`+
  wiSpark(7,6,2)+wiSpark(25,25,2)+
  wiCircle(16,16,1.5,WI_C.white),
blackhole:
  `<ellipse cx="16" cy="17" rx="13" ry="4" fill="none" stroke="${WI_C.orange}" stroke-width="3" transform="rotate(-18 16 17)"/>`+
  wiCircle(16,16,8.5,WI_C.black)+
  `<circle cx="16" cy="16" r="10" fill="none" stroke="${WI_C.gold}" stroke-width="1.2" opacity=".6"/>`+
  `<path d="M7 11c5-2 13-2 18 0" fill="none" stroke="${WI_C.cyan}" stroke-width="1.4" opacity=".8"/>`+
  wiSpark(27,8,2),
laser:
  `<g transform="rotate(-8 14 18)">`+
  wiRect(4,14,13,8,2,WI_C.blueD)+
  wiPath('M17 14h6l4 4-4 4h-6z',WI_C.steel)+
  wiRect(6,17,5,3,1,WI_C.black)+
  wiLine('M22 15h4v6h-4','#dff8ff',1.2)+
  `</g>`+
  `<path d="M28 17h6" stroke="${WI_C.red}" stroke-width="3" stroke-linecap="round"/>`+
  wiCircle(28,17,2.2,WI_C.white)+
  wiSpark(24,8,1.8),
seismic:
  `<circle cx="16" cy="16" r="10" fill="none" stroke="${WI_C.orange}" stroke-width="2" opacity=".8"/>`+
  `<circle cx="16" cy="16" r="6" fill="none" stroke="${WI_C.gold}" stroke-width="2"/>`+
  wiCircle(16,16,3,WI_C.red)+
  wiLine('M16 2v5M16 25v5M2 16h5M25 16h5','#ffd2a8',1.6)+
  wiLine('M8 24l3-3M24 24l-3-3','#c2410c',1.4),
phoenix:
  `<path d="M18 18C14 12 9 10 4 12c3 2 6 5 8 8-4 0-6 1-8 3 4 0 7 1 10 3 2-3 3-5 4-8z" fill="${WI_C.orange}" ${WI_I}/>`+
  `<path d="M20 18c3-5 8-7 12-5-2 2-5 4-7 7 3 0 5 1 7 3-3 0-6 1-9 3-1-3-2-5-3-8z" fill="${WI_C.orange}" ${WI_I}/>`+
  `<path d="M16 29c-2-4-1-8 2-11h3c3 3 4 7 1 11-1-2-2-3-3-3s-2 1-3 3z" fill="${WI_C.orange}" ${WI_I}/>`+
  `<path d="M15 23c-3 3-5 6-5 9 2-2 4-3 6-3M20 23c3 3 5 6 5 9-2-2-4-3-6-3" fill="${WI_C.gold}" ${WI_I}/>`+
  `<circle cx="20" cy="11" r="4" fill="${WI_C.orange}" ${WI_I}/>`+
  `<path d="M24 11l6 2-6 2z" fill="${WI_C.gold}" ${WI_I}/>`+
  wiEye(21,10,1)+
  `<path d="M9 15c3 2 5 4 6 7M26 15c-3 2-5 4-6 7" stroke="${WI_C.gold}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`+
  wiSpark(29,4,1.5),
tesla:
  wiRect(9,19,14,5,2,WI_C.steelD)+
  `<ellipse cx="16" cy="19" rx="8" ry="2.5" fill="${WI_C.steel}" ${WI_I}/>`+
  `<ellipse cx="16" cy="13" rx="6" ry="2.2" fill="${WI_C.steel}" ${WI_I}/>`+
  wiRect(13,8,6,6,1,WI_C.steelD)+
  wiCircle(16,7,2.5,WI_C.cyan)+
  `<path d="M18 4l-3 6h3l-4 8 7-9h-3l3-5z" fill="${WI_C.gold}" ${WI_I}/>`+
  wiLine('M7 27h18','#dbeafe',1.2),
acid:
  `<path d="M16 4c6 0 10 4 10 9 0 4-2 6-5 7v4h-3v3h-4v-3H11v-4c-3-1-5-3-5-7 0-5 4-9 10-9z" fill="${WI_C.gas}" ${WI_I}/>`+
  wiCircle(12,13,2.3,WI_C.black)+wiCircle(20,13,2.3,WI_C.black)+
  wiLine('M13 20h6M12 25v4M16 26v4M20 25v4','#4f7a29',1.1)+
  wiLine('M4 7c-2-3 0-5 3-4M28 7c2-3 0-5-3-4','#b9f58b',1.4),
timebomb:
  wiCircle(16,18,8.5,WI_C.purple)+
  wiCircle(16,18,5.5,WI_C.cream)+
  wiLine('M16 18v-3M16 18l2.5 1.5','#3b2366',1.5)+
  wiLine('M16 9V5c0-2 2-2 3-1','#71401f',2)+
  wiSpark(22,4,2.2)+
  `<circle cx="16" cy="18" r="1" fill="${WI_C.purpleD}"/>`+
  wiGloss(12,15,2,2,-.4,.25),
magnet:
  `<path d="M7 8v10a9 9 0 0 0 18 0V8h-6v10a3 3 0 0 1-6 0V8z" fill="${WI_C.red}" ${WI_I}/>`+
  `<path d="M7 8h6v4H7zM19 8h6v4h-6z" fill="${WI_C.steelL}" ${WI_I}/>`+
  wiLine('M16 3l2 2-2 2M22 3l2 2-2 2','#dbeafe',1.2)+
  wiGloss(10,12,1.5,4,0,.2),
elder:
  `<g transform="rotate(2 16 18)">`+
  wiEllipse(23,26,6,3.5,WI_C.greenD)+
  wiEllipse(18,23,6.5,4.2,WI_C.greenD)+
  wiEllipse(14,19,6,4.4,WI_C.green)+
  `</g>`+
  wiEllipse(9.5,13,5.8,5.2,WI_C.green)+
  `<path d="M4.8 17c-1.5 4 0 7 4.5 8.5 1.5-2 2.5-4.5 2-7.5-1.6 1.2-3.4 1.4-5.2.5-1.6 1-3 .6-4.3-1.5z" fill="${WI_C.white}" ${WI_I}/>`+
  `<path d="M6.2 21c1.2 1.8 3 2.8 5 3M7.2 24c1.4.6 2.6.7 3.8.4" fill="none" stroke="#cfd7e5" stroke-width="1" stroke-linecap="round"/>`+
  wiLine('M5 9.2l2.2-1.2M12 9.2l2-1.1','#f4f7fb',1.5)+
  wiCircle(7.2,10.7,2,'#f4f7fb')+wiCircle(11.8,10.7,2,'#f4f7fb')+
  `<circle cx="7.2" cy="10.7" r="2" fill="none" stroke="${WI_C.gold}" stroke-width="1.25"/><circle cx="11.8" cy="10.7" r="2" fill="none" stroke="${WI_C.gold}" stroke-width="1.25"/>`+
  wiLine('M9.2 10.7h.6',WI_C.gold,1)+
  wiCircle(7.2,10.7,.65,'#1a1020')+wiCircle(11.8,10.7,.65,'#1a1020')+
  `<path d="M7.8 14.2c1.2 1.2 2.9 1.2 4.1 0" fill="none" stroke="#7a4a24" stroke-width=".9" stroke-linecap="round"/>`+
  `<path d="M13 17c3.5.5 5.5 2.4 5.8 5.4-2.2 1.2-4.7 1.1-6.8-.2z" fill="${WI_C.purple}" ${WI_I}/>`+
  wiLine('M14 18.5c1.4 1.3 2.6 1.8 4 1.8','#6d4aa3',1)+
  `<g transform="rotate(-3 26 18)">`+
  `<path d="M26 11v17" stroke="${WI_C.brownD}" stroke-width="2" stroke-linecap="round"/>`+
  `<path d="M26 11c0-2 1.6-3.3 3.2-2.6" fill="none" stroke="${WI_C.brownD}" stroke-width="1.8" stroke-linecap="round"/>`+
  `<circle cx="26" cy="9.2" r="1.1" fill="${WI_C.gold}" ${WI_I}/>`+
  `</g>`+
  wiSpark(28,5.5,1.8),
battleaxe:
  `<g transform="rotate(35 16 16)">`+
  wiRect(14,5,4,24,2,WI_C.brown)+
  `<path d="M18 7c8-2 12 2 12 8 0 4-4 7-12 6z" fill="${WI_C.steel}" ${WI_I}/>`+
  `<path d="M18 8c6 0 9 3 9 7 0 3-3 5-9 4z" fill="${WI_C.steelL}"/>`+
  wiLine('M10 8c-4 1-5 4-3 7','#dbeafe',1.2)+
  `</g>`,
sniper:
  `<g transform="rotate(-10 16 17)">`+
  wiRect(5,17,22,4,2,WI_C.steelD)+
  wiPath('M27 17h4v4h-4z',WI_C.black)+
  wiPath('M5 17l-3 3v3l4-2z',WI_C.brown)+
  wiRect(13,13,8,3,1,WI_C.black)+
  wiCircle(14,12,2,WI_C.cyan)+wiCircle(20,12,2,WI_C.cyan)+
  wiLine('M15 13l4 0','#dff8ff',1)+
  wiRect(11,21,3,5,1,WI_C.black)+
  `</g>`,
ballgun:
  wiRect(4,14,13,8,3,WI_C.steelD)+
  wiPath('M17 14h5l3 4-3 4h-5z',WI_C.steel)+
  wiLine('M9 14v8','#8494a8',1.2)+
  wiCircle(26,11,2.4,WI_C.red)+wiCircle(29,17,2.4,WI_C.blue)+wiCircle(25,23,2.4,WI_C.yellow)+
  wiLine('M21 9l3 1M20 17h4M21 24l3-1','#ffd2ad',1.2),
flamer:
  wiRect(4,15,11,7,2,WI_C.steelD)+
  wiPath('M15 15h5l3 3-3 4h-5z',WI_C.steel)+
  wiLine('M7 14h5M5 23l-2 3','#dbeafe',1.2)+
  `<path d="M23 17c3-4 6-5 8-2-3 0-4 2-4 4 3-2 5 0 4 3-2-2-4-1-5 1-2-2-4-3-3-6z" fill="${WI_C.orange}" ${WI_I}/>`+
  `<path d="M24 17c1-2 3-2 4-1-2 1-2 2-2 3 2-1 3 0 2 2-1-1-3 0-3 1z" fill="${WI_C.gold}"/>`+
  wiSpark(30,9,1.6),
cake:
  `<path d="M7 16h18v9H7z" fill="${WI_C.pink}" ${WI_I}/>`+
  `<path d="M7 12h18v5H7z" fill="${WI_C.cream}" ${WI_I}/>`+
  `<path d="M7 12c2 2 4 2 6 0s4-2 6 0 4 2 6 0" fill="none" stroke="#e77b9d" stroke-width="2"/>`+
  wiLine('M11 11V6M16 11V4M21 11V6','#fff',2)+
  wiFlame(11,5,.35)+wiFlame(16,3,.4)+wiFlame(21,5,.35)+
  wiCircle(11,20,1.2,WI_C.yellow)+wiCircle(16,21,1.2,WI_C.blue)+wiCircle(21,20,1.2,WI_C.pink)+
  wiGloss(11,17,5,.8,0,.18),
piano:
  wiRect(3,11,26,14,2,WI_C.black)+
  wiRect(5,13,22,9,1,WI_C.white)+
  wiLine('M10 13v9M15 13v9M20 13v9M25 13v9','#9aa6b8',1)+
  wiRect(8,13,3,6,0,WI_C.black)+wiRect(14,13,3,6,0,WI_C.black)+wiRect(20,13,3,6,0,WI_C.black)+
  wiLine('M5 10h22','#ffd15c',1.5),
melon:
  `<path d="M4 24a12 12 0 0 1 24 0z" fill="${WI_C.greenD}" ${WI_I}/>`+
  `<path d="M7 24a9 9 0 0 1 18 0z" fill="${WI_C.red}"/>`+
  `<path d="M9 24a7 7 0 0 1 14 0z" fill="${WI_C.pink}"/>`+
  wiCircle(12,22,.8,WI_C.black)+wiCircle(16,20,.8,WI_C.black)+wiCircle(20,22,.8,WI_C.black)+
  wiLine('M4 24h24','#0b3a14',2),
molotov:
  `<path d="M13 6h6v6l4 6c2 4-1 8-7 8s-9-4-7-8l4-6z" fill="${WI_C.blue}" ${WI_I}/>`+
  `<path d="M13 6h6v3h-6z" fill="${WI_C.steelD}" ${WI_I}/>`+
  wiLine('M13 14c2 2 4 2 6 0M13 19c2 1 4 1 6 0','#dff8ff',1.1)+
  `<path d="M16 7c-2-3 0-6 3-7-1 3 0 4 1 5-1 2-2 3-4 4z" fill="${WI_C.orange}" ${WI_I}/>`+
  wiFlame(18,4,.5,1)+
  wiGloss(12,19,1.5,3,0,.25),
balance:
  wiLine('M16 4v22M8 28h16M9 9h14','#a8b7ca',2.2)+
  `<path d="M9 9l-4 7h8zM23 9l-4 7h8z" fill="${WI_C.gold}" ${WI_I}/>`+
  wiLine('M5 16c1 3 3 4 4 0M19 16c1 3 3 4 4 0','#ffd15c',1.6)+
  wiCircle(16,4,2,WI_C.blue)+
  wiLine('M12 27l4-5 4 5','#dbeafe',1.4),
lammie:
  wiEllipse(16,19,9,6.5,WI_C.white)+
  `<circle cx="10" cy="15" r="3.4" fill="${WI_C.pink}" ${WI_I}/><circle cx="16" cy="13" r="3.8" fill="${WI_C.white}" ${WI_I}/><circle cx="22" cy="15" r="3.4" fill="${WI_C.pink}" ${WI_I}/>`+
  wiLine('M10 25v3M22 25v3','#5a4a3a',1.8)+wiEye(10,15,1)+wiEye(22,15,1),
rrampage:
  wiRect(5,15,22,7,2,WI_C.red)+wiRect(10,10,10,6,2,WI_C.steelD)+
  `<circle cx="10" cy="23" r="3.4" fill="${WI_C.black}" ${WI_I}/><circle cx="22" cy="23" r="3.4" fill="${WI_C.black}" ${WI_I}/>`+
  wiCircle(16,13,2,WI_C.gold)+wiLine('M5 22h22','#ffd54a',1.4),
aqua:
  wiPath('M2 20c4-6 8-6 12 0s8 6 12 0v8H2z',WI_C.blue)+
  wiPath('M2 20c4-6 8-6 12 0s8 6 12 0',WI_C.cyan)+
  wiCircle(10,10,2.4,WI_C.cyan)+wiCircle(22,8,3,WI_C.blue)+wiCircle(16,13,1.8,WI_C.cyan),
heal:
  wiRect(7,7,18,18,3,WI_C.white)+
  wiRect(13.5,10,5,12,1,WI_C.red)+wiRect(10,14.5,12,5,1,WI_C.red),
shieldwall:
  wiRect(6,8,20,16,2,WI_C.steelD)+
  wiLine('M6 16h20M16 8v16','#ffd54a',2)+wiCircle(16,16,3,WI_C.gold),
rope:
  wiPath('M6 6c4 6 10 4 14 8s4 8 6 12',WI_C.brown)+
  wiCircle(7,7,3,WI_C.steel)+wiPath('M24 24l3 3-4 1z',WI_C.steelD)+
  wiLine('M10 8c3 3 7 3 10 6','#d8a76c',1.4),
sentinel:
  wiRect(10,10,12,8,2,WI_C.steelD)+wiLine('M22 14h7','#151b26',2.6)+
  `<circle cx="14" cy="14" r="2.4" fill="${WI_C.red}"/>`+
  wiLine('M12 18v6M20 18v6','#5a6a80',2)+wiCircle(16,8,2,WI_C.gold),
baguette:
  wiEllipse(16,17,12,5,WI_C.tan)+
  wiLine('M9 14l3 3M15 13l3 3M21 14l3 3','#b07a4b',1.6)+wiSpark(16,7,2.4),
confetti:
  wiRect(8,14,16,10,2,WI_C.purple)+wiLine('M12 14V8M20 14V8','#ffd54a',2)+
  wiCircle(12,6,1.6,WI_C.red)+wiCircle(20,5,1.6,WI_C.blue)+wiCircle(16,8,1.6,WI_C.gold),
mirror:
  `<ellipse cx="16" cy="16" rx="7" ry="10" fill="${WI_C.cyan}" ${WI_I}/>`+
  wiLine('M12 10l8 12M20 10l-8 12','#fff',1.4)+wiRect(13,25,6,3,1,WI_C.brownD),
drill:
  wiPath('M16 4l6 14h-4v10h-4V18h-4L16 4z',WI_C.steel)+
  wiLine('M16 4v24','#5a6a80',1.6)+wiSpark(16,26,2.4),
swap:
  wiLine('M6 12h16M18 8l4 4-4 4M26 20H10M14 16l-4 4 4 4','#ffd54a',2.2),
meatball:
  wiEllipse(16,18,8,6,WI_C.brown)+wiPath('M8 17c2-4 14-4 16 1','#7a4a2b')+
  wiCircle(13,17,1.2,'#8a5a33')+wiCircle(19,19,1.2,'#8a5a33')+wiSpark(25,8,1.8),
resurrect:
  `<circle cx="16" cy="16" r="12" fill="${WI_C.greenD}" ${WI_I}/>`+
  wiLine('M16 8v16M8 16h16',WI_C.white,3.2)+
  wiSpark(25,7,2.2),
switch:
  wiPath('M5 18h17l-4-4h5l5 5-5 5h-5l4-4H5z',WI_C.cyan)+
  wiPath('M27 10H10l4-4H9L4 11l5 5h5l-4-4h17z',WI_C.gold),
extratime:
  wiRect(8,5,16,22,4,WI_C.ice)+
  wiRect(6,3,20,4,2,WI_C.steel)+
  wiRect(6,25,20,4,2,WI_C.steel)+
  wiPath('M12 9h8l-4 6z',WI_C.gold)+wiPath('M12 23h8l-4-6z',WI_C.orange)+
  wiLine('M11 8l10 16','#fff',1.2,'opacity=".6"'),
lowgrav:
  wiPath('M4 24c4-9 13-16 24-18-2 11-8 19-18 21z',WI_C.cyan)+
  wiLine('M8 26C13 18 19 12 25 8',WI_C.white,1.4)+
  wiSpark(24,4,1.8)+
  wiSpark(26,9,1.4),
lasersight:
  wiPath('M4 25l17-17',WI_C.red)+
  wiCircle(23,9,3.5,WI_C.red)+
  wiCircle(23,9,1.4,WI_C.white)+
  wiLine('M5 24l-2 2M6 21l-3-1M9 27l1 3',WI_C.orange,1.6),
landspray:
  wiPath('M4 24c5-2 10-2 14 0l4-6-8-4-10 6z',WI_C.brown)+
  wiRect(14,10,10,8,2,WI_C.steelD)+
  wiPath('M24 12l4 2v4l-4 2z',WI_C.gold)+
  wiCircle(9,23,2.2,WI_C.green)+wiCircle(18,24,2,WI_C.brownD),
minedrop:
  wiPath('M6 7h20l-6 4-10 1z',WI_C.steelD)+
  wiCircle(12,18,4.5,WI_C.black)+wiCircle(20,22,4,WI_C.black)+
  wiLine('M12 13v-2M12 23v2M7 18h2M15 18h2M20 17v-2M20 27v2M15 22h2M24 22h2',WI_C.steel,1.4)+
  wiCircle(12,18,1.4,WI_C.red)+wiCircle(20,22,1.2,WI_C.gold),
drillstrike:
  wiPath('M8 4l5 12H5L8 4zM18 8l5 12h-8l3-12zM27 13l4 10h-8l4-10z',WI_C.steel)+
  wiLine('M8 16v7M18 20v6M27 23v5',WI_C.orange,2.2)+wiSpark(8,26,1.8)
};

const WI_HTML={};
for(const w of WEP){const b=WICON[w.id];WI_HTML[w.id]=b?'<svg class="wi" viewBox="0 0 32 32" aria-hidden="true" focusable="false">'+b+'</svg>':''}
function wIcon(id){return WI_HTML[id]||''}
const WEPID=new Set(WEP.map(w=>w.id));
const VALS=[-1,0,1,2,3,4,5,6,8,10];
const TARGETED=['airstrike','halostrike','munch','teleport','homing','seeker','lightning','carpet','nuke','hornet','colossus','drone','portal','magnet','meteor','blackhole','seismic','sniper','piano','aqua','swap','minedrop','drillstrike'];
const GUIDE_V={bazooka:p=>120+p*700,splitter:p=>80+p*620,rope:p=>80+p*300,bunker:p=>80+p*600,grenade:p=>80+p*620,halo:p=>80+p*620,cluster:p=>80+p*620,mango:p=>80+p*620,comet:p=>80+p*620,burrow:p=>80+p*600,napalm:p=>80+p*620,bundle:p=>80+p*620,seeker:p=>140+p*560,homing:p=>90+p*430,sticky:p=>80+p*620,rubber:p=>80+p*620,mortar:p=>70+p*580,drone:p=>130+p*500,laser:p=>160+p*450,melon:p=>80+p*620,molotov:p=>80+p*600,baguette:p=>80+p*620,confetti:p=>80+p*560,meatball:p=>80+p*600,lammie:p=>80+p*300,drill:p=>120+p*500,landspray:p=>80+p*620};
// Wind acts as horizontal acceleration on unguided flying projectiles; guided rounds ignore it.
const WIND_ACC=12;
const WIND_FACTOR={bazooka:1,bunker:1,grenade:1,halo:1,cluster:1,mango:1,comet:1,burrow:1,napalm:1,bundle:1,sticky:1,rubber:1,splitter:1,mortar:1,melon:1,molotov:1,baguette:1,confetti:1,lammie:1,phoenix:1,freeze:1,meatball:1,landspray:1,dynamite:1,bomb:1,carpet:1,ball:.6};
const AIMLESS=['dynamite','mine','bouncer','herd','buffalo','uppercut','stinkbug','saucer','xdmg','invuln','parachute','prod','suicide','skip','shield','earthquake','vampire','girder','vacuum','frost','tesla','timebomb','elder','battleaxe','ballgun','flamer','cake','balance','heal','shieldwall','sentinel','mirror','resurrect','switch','extratime','lowgrav','lasersight','rrampage'];
const CHARGE=['bazooka','grenade','halo','cluster','bunker','homing','seeker','mango','comet','burrow','napalm','bundle','sticky','rubber','splitter','mortar','drone','melon','molotov','baguette','confetti','lammie','drill','rope','meatball','landspray'];
const UTILITY_IDS=['girder','rope','parachute','teleport','saucer','portal','invuln','vampire','rubber','xdmg','resurrect','switch','extratime','lowgrav','lasersight','landspray'];
const DIFF=[{n:'Baby',an:.3,pn:.32,thr:180},{n:'Easy',an:.16,pn:.16,thr:130},{n:'Normal',an:.06,pn:.07,thr:70},{n:'Hard',an:.015,pn:.02,thr:40},{n:'Brutal',an:.005,pn:.008,thr:25}];
const SCH=[
  {n:'Normal',ammo:()=>({dynamite:2,airstrike:1,halostrike:1,munch:1,teleport:2,bouncer:1,herd:1,buffalo:1,mine:1,halo:1,cluster:1,uzi:2,torch:1,homing:1,bunker:1,seeker:1,mango:1,comet:1,burrow:2,lightning:2,saucer:1,xdmg:2,kamikaze:2,minigun:1,napalm:1,bundle:1,carpet:1,nuke:1,hornet:1,stinkbug:1,invuln:2,parachute:2,prod:3,suicide:2,shield:2,earthquake:1,vampire:2,sticky:2,rubber:2,girder:2,colossus:1,vacuum:2,splitter:2,mortar:2,frost:2,drone:1,grapple:2,freeze:2,meteor:1,portal:2,blackhole:1,laser:2,seismic:1,phoenix:1,tesla:2,acid:2,timebomb:2,magnet:2,elder:1,battleaxe:2,sniper:1,ballgun:1,flamer:1,cake:1,piano:1,melon:1,molotov:2,balance:1,lammie:1,rrampage:1,aqua:1,heal:2,shieldwall:2,rope:2,sentinel:1,baguette:2,confetti:2,mirror:2,drill:1,swap:1,meatball:2,resurrect:1,switch:2,extratime:2,lowgrav:2,lasersight:1,landspray:2,minedrop:1,drillstrike:1})},
  {n:'Greedy',ammo:()=>({})},
  {n:'Pro Mode',ammo:()=>({dynamite:1,airstrike:0,halostrike:1,munch:0,teleport:1,bouncer:1,herd:1,buffalo:0,mine:1,halo:1,cluster:1,uzi:1,torch:1,homing:1,bunker:1,seeker:1,mango:1,comet:1,burrow:1,lightning:1,saucer:1,xdmg:1,kamikaze:1,minigun:1,napalm:1,bundle:1,carpet:1,nuke:1,hornet:1,stinkbug:1,invuln:1,parachute:1,prod:1,suicide:1,shield:1,earthquake:1,vampire:1,sticky:1,rubber:1,girder:1,colossus:1,vacuum:1,splitter:1,mortar:1,frost:1,drone:1,grapple:1,freeze:1,meteor:1,portal:1,blackhole:1,laser:1,seismic:1,phoenix:1,tesla:1,acid:1,timebomb:1,magnet:1,elder:1,battleaxe:1,sniper:1,ballgun:1,flamer:1,cake:1,piano:1,melon:1,molotov:1,balance:1,lammie:1,rrampage:1,aqua:1,heal:1,shieldwall:1,rope:1,sentinel:1,baguette:1,confetti:1,mirror:1,drill:1,swap:1,meatball:1,resurrect:1,switch:1,extratime:1,lowgrav:1,lasersight:1,landspray:1,minedrop:1,drillstrike:1})},
  {n:'Bazooka Only',ammo:()=>({})}
];
const SKY=[
  {top:'#2f7fd1',mid:'#8fd0f5',bot:'#d9f2ff',sun:'rgba(255,244,190,.95)',halo:'rgba(255,244,190,.25)',h1:'#6fa7c9',h2:'#4f8fb0',cloud:'rgba(255,255,255,.75)',stars:false},
  {top:'#3b2a6b',mid:'#e0678a',bot:'#ffc27a',sun:'rgba(255,240,190,.95)',halo:'rgba(255,200,150,.3)',h1:'#8a4f80',h2:'#5a3566',cloud:'rgba(255,205,190,.55)',stars:false},
  {top:'#050b22',mid:'#10204a',bot:'#274070',sun:'rgba(240,238,220,.95)',halo:'rgba(200,210,255,.18)',h1:'#17294f',h2:'#0f1d3c',cloud:'rgba(120,140,190,.3)',stars:true},
  {top:'#1f3a6b',mid:'#f2a65a',bot:'#ffe0a3',sun:'rgba(255,230,170,.95)',halo:'rgba(255,200,120,.3)',h1:'#7a6196',h2:'#5a4677',cloud:'rgba(255,220,200,.6)',stars:false},
  {top:'#101820',mid:'#2b3a4a',bot:'#4a5a66',sun:'rgba(220,230,240,.9)',halo:'rgba(200,220,240,.2)',h1:'#22303c',h2:'#16222c',cloud:'rgba(160,175,190,.4)',stars:true,storm:true},
  {top:'#7b3fa0',mid:'#e86aa8',bot:'#ffc2e0',sun:'rgba(255,230,250,.95)',halo:'rgba(255,180,230,.35)',h1:'#a34fae',h2:'#6e3380',cloud:'rgba(255,210,240,.65)',stars:false}
];
const GROUND=[
  {d1:'#9c6a35',d2:'#3a2210',g1:'#3f9b32',g2:'#6fd04a',leaf:'#7fd957'},
  {d1:'#d9a45a',d2:'#7a4a1c',g1:'#c98a3a',g2:'#f0c070',leaf:'#e8c88a'},
  {d1:'#7c8aa6',d2:'#2a3550',g1:'#cfe3f2',g2:'#ffffff',leaf:'#ffffff'},
  {d1:'#8b7d6b',d2:'#3d372f',g1:'#6d6152',g2:'#a99a86',leaf:'#b0a48c'},
  {d1:'#c23b1e',d2:'#3a0f06',g1:'#ff7a3c',g2:'#ffd166',leaf:'#4a1508'},
  {d1:'#d96aa8',d2:'#5a1f56',g1:'#7ee0c2',g2:'#ffe08a',leaf:'#ffd1f2'},
  {d1:'#9aa3ad',d2:'#2e3438',g1:'#c8d2da',g2:'#eef4f8',leaf:'#ffffff'}
];
let skyT=SKY[0],gnd=GROUND[0];
const $=s=>document.querySelector(s);
const HATS=['🎩','👒','🧢','🎓','👑','🤠','🪖','🥷'];
let teamHat=[];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
window.addEventListener('error',e=>{console.error('Global error',e);const m=(e&&e.message)||(e&&e.type)||'Unknown error';tip('Error: '+m,4);showError(m)});
window.addEventListener('unhandledrejection',e=>{console.error('Unhandled rejection',e.reason);const r=e.reason;const m=(r&&r.message)?r.message:(r?String(r):'Unknown error');tip('Error: '+m,4);showError(m)});
function showError(msg){if(performance.now()-showError.t<3000)return;showError.t=performance.now();const d=document.createElement('div');d.style='position:fixed;top:10px;left:10px;right:10px;background:#ff3333;color:#fff;padding:12px;border-radius:8px;z-index:9999;font-family:monospace;font-size:12px;white-space:pre-wrap';d.textContent=msg;document.body.appendChild(d);setTimeout(()=>d.remove(),8000)}

const cv=$('#c'),ctx=cv.getContext('2d');
if(!ctx){alert('Canvas 2D context not supported');throw new Error('No 2D context');}
if(!ctx.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h){this.rect(x,y,w,h)};
const PC=!/Android|iPhone|iPad|iPod|Mobile|Tablet|Silk|Kindle/i.test(navigator.userAgent)&&(navigator.maxTouchPoints||0)===0;
document.body.classList.toggle('pc',PC);
if(PC)$('.hint').textContent='Mouse aims · hold Space to charge FIRE · Enter/Shift jump · J jetpack · click or 1–7 weapons · R replay · P pause';
let rotOn=false,rotWasPaused=false,booted=false;
let slowT=0,comboN=0,comboT=0,killFeed=[];
function buzz(ms){if(!hap)return;try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}
function rotCheck(){if(PC)return;const on=innerHeight>innerWidth;if(on===rotOn)return;rotOn=on;$('#rot').classList.toggle('show',on);if(!booted||state==='menu')return;if(on){rotWasPaused=paused;paused=true;charging=false;power=0;$('#fire').classList.remove('on');$('#pause').textContent='▶'}else{paused=rotWasPaused;$('#pause').textContent=paused?'▶':'⏸'}}
let dpr=1,fit=1,vig=null,low=false,med=false,ultra=false,cam={x:W/2,y:H/2,z:1},camManual=false;
const S=()=>(fit*cam.z)||1;
function camClamp(){const hw=innerWidth/(2*S()),hh=innerHeight/(2*S());cam.x=hw>=W/2?W/2:Math.max(hw,Math.min(W-hw,cam.x));cam.y=hh>=H/2?H/2:Math.max(hh,Math.min(H-hh,cam.y));cam.z=Math.max(1,Math.min(ZMAX,cam.z))}
function panCam(dx,dy){const s=S();cam.x-=dx/s;cam.y-=dy/s;camManual=true;camClamp()}
function zoomBy(k){cam.z=Math.max(1,Math.min(ZMAX,cam.z*k));camClamp()}
const defaultZoom=()=>Math.max(1,Math.min(ZMAX,innerHeight/(H*fit)*.9));
function mkVig(){vig=document.createElement('canvas');vig.width=Math.max(1,innerWidth);vig.height=Math.max(1,innerHeight);const g=vig.getContext('2d'),cx=innerWidth/2,cy=innerHeight/2,mn=Math.min(innerWidth,innerHeight),mx=Math.max(innerWidth,innerHeight);const rg=g.createRadialGradient(cx,cy,mn*.4,cx,cy,mx*.74);rg.addColorStop(0,'rgba(0,0,0,0)');rg.addColorStop(.68,'rgba(3,7,18,.10)');rg.addColorStop(1,'rgba(3,7,18,.46)');g.fillStyle=rg;g.fillRect(0,0,vig.width,vig.height);const lg=g.createRadialGradient(cx,0,0,cx,0,mx*.8);lg.addColorStop(0,'rgba(255,242,205,.10)');lg.addColorStop(.5,'rgba(255,242,205,.03)');lg.addColorStop(1,'rgba(255,242,205,0)');g.fillStyle=lg;g.fillRect(0,0,vig.width,vig.height);for(let i=0;i<Math.round(vig.width*vig.height/9000);i++){const a=Math.random()*.035;g.fillStyle=Math.random()<.5?'rgba(0,0,0,'+a+')':'rgba(255,255,255,'+a+')';g.fillRect(Math.random()*vig.width,Math.random()*vig.height,1,1)}}
function resize(){dpr=(low?1:Math.min(devicePixelRatio||1,2));cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;fit=Math.min(innerWidth/W,innerHeight/H);if(!low)mkVig();camClamp();rotCheck()}
addEventListener('resize',resize);addEventListener('orientationchange',resize);resize();


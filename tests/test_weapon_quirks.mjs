import { readFileSync } from "node:fs";
const root = new URL("..", import.meta.url);
const read = (rel) => readFileSync(new URL(rel, root), "utf8");
const core = read("js/core.js"), weapons = read("js/weapons.js"), render = read("js/render.js");
let fail = 0;
const ok = (label, cond) => { if (!cond) { console.error("FAIL " + label); fail++; } };
const arr = (name) => { const m = new RegExp("const " + name + "=\\[([^\\]]+)\\];").exec(core); return m ? [...m[1].matchAll(/'([a-z]+)'/g)].map((x) => x[1]) : []; };
const A = arr("AIMLESS"), C = arr("CHARGE"), T = arr("TARGETED");

ok("rrampage is direct fire (AIMLESS), not dead charge/aim", A.includes("rrampage") && !C.includes("rrampage") && !T.includes("rrampage"));
ok("rrampage has no retreat window like other autonomous walkers", weapons.includes("wpn==='herd'||wpn==='buffalo'||wpn==='rrampage'"));
ok("buffalo starts with a hit set", /wpn==='buffalo'[^]*?type:'buffalo'[^]*?hit:new Set\(\)/.test(weapons));
ok("buffalo wall carve follows facing on both sides", weapons.includes("const lx=p.dir>0?Math.max(2,Math.min(nx,p.x)-10):Math.max(2,Math.min(nx,p.x)-70);") && weapons.includes("const rx=p.dir>0?Math.min(W-2,Math.max(nx,p.x)+70):Math.min(W-2,Math.max(nx,p.x)+10);"));
ok("buffalo and rrampage fuses tick through wall-burst pauses", (weapons.match(/if\(p\.chargeTimer>0\)\{p\.chargeTimer=Math\.max\(0,p\.chargeTimer-dt\);p\.fuse-=dt;/g) || []).length === 2);
ok("rrampage turns around after a wall burst (no same-wall triple detonation)", weapons.includes("p.chargeTimer=.4;p.dir*=-1;"));
ok("herd wall burst detonates at the collision point", weapons.includes("if(!ok){explode(nx,p.y,p.r,p.dmg,p.shooter?p.shooter.team:null,p.kb);dead=true}"));
ok("tidal wave target and bombs clamp inside the map", weapons.includes("const ax=Math.max(24,Math.min(W-24,target.x))") && render.includes("const qx=Math.max(24,Math.min(W-24,q.x)),dirx=qx<W/2?1:-1;") && render.includes("x:Math.max(12,Math.min(W-12,qx-dirx*90+k*dirx*36)),y:-30") && render.includes("explode(qx,WATER-70,120,55,q.team)"));
if (fail) process.exit(1);
console.log("weapon-quirks: Tidal Wave, Grub of Lies, Rampage Buggy, Feral Grubs OK");

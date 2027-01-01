import { readFileSync } from "node:fs";
const here2 = new URL("..", import.meta.url);
const read = (rel) => readFileSync(new URL(rel, here2), "utf8");
const src = ["index.html","style.css","js/qrcode.js","js/core.js","js/audio.js","js/world.js","js/replay.js","js/worms.js","js/weapons.js","js/control.js","js/render.js","js/input.js","js/boot.js"].map(read).join("\n");
let fail = 0;
const ok = (label, cond) => { if (!cond) { console.error("FAIL " + label); fail++; } };
const wepMatch = /const WEP=(\[[\s\S]*?\]);\n/.exec(src);
ok("WEP found", !!wepMatch);
const ids = eval(wepMatch[1]).map((w) => w.id);
ok("94 weapons", ids.length === 94);
ok("unique ids", new Set(ids).size === ids.length);
for (const n of ["lammie","rrampage","aqua","heal","shieldwall","rope","sentinel","baguette","confetti","mirror","drill","swap","resurrect","switch","extratime","lowgrav","lasersight","landspray","minedrop","drillstrike"])
  ok("new weapon " + n, ids.includes(n));
ok("legacy sheep id not a weapon", !ids.includes("sheep"));
const arr = (name) => { const m = new RegExp("const " + name + "=\\[([^\\]]+)\\];").exec(src); return m ? [...m[1].matchAll(/'([a-z]+)'/g)].map((x) => x[1]) : []; };
const T = arr("TARGETED"), A = arr("AIMLESS");
ok("targeted∩aimless empty", T.filter((x) => A.includes(x)).length === 0);
ok("aqua targeted", T.includes("aqua") && !A.includes("aqua"));
ok("swap targeted", T.includes("swap") && !A.includes("swap"));
ok("rope charge not aimless", arr("CHARGE").includes("rope") && !A.includes("rope"));
ok("lammie charge", arr("CHARGE").includes("lammie"));
ok("mirror aimless", A.includes("mirror"));
for (const fn of ["function rollMatchMod","function drawMinimap","function pollGamepad","function cycleWpn","function toggleMini","function openStats","function mmRefresh","function buildMatchModBanner"])
  ok("has " + fn, src.includes(fn));
for (const id of ["minimap","mstats","brecords","records","recClose","recReset","minimapOn","adaptOn","voiceOn","mmbanner"])
  ok("dom #" + id, src.includes('id="' + id + '"'));
ok("v4.3.1 label", src.includes("v4.3.1") && src.includes("Grubattle Quirks"));
ok("Mega map", src.includes("{n:'Mega',w:3600}"));
ok("no zoom lock", !src.includes("user-scalable=no"));
ok("visibility pause", src.includes("visibilitychange"));
ok("adaptive graphics", src.includes("Adaptive graphics") && src.includes("adaptCool"));
ok("mirror reflect in explode", src.indexOf("REFLECTED") > src.indexOf("function explode") && src.indexOf("REFLECTED") < src.indexOf("function updateProj"));
ok("sentinel rest-gated", src.includes("p.rest&&p.age>"));
ok("matchMod in snapshot", src.includes("mod:matchMod"));
// every weapon has a fire() branch or shared gun fallback
for (const id of ids) {
  const branch = src.includes("wpn==='" + id + "'") || id === "shotgun";
  ok("fire branch " + id, branch);
}
if (fail) process.exit(1);
console.log("megagrub: 94 weapons + minimap/gamepad/adaptive/records wiring OK");

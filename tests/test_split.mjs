import { readFileSync, existsSync } from "node:fs";
const root = new URL("..", import.meta.url);
const read = (rel) => readFileSync(new URL(rel, root), "utf8");
let fail = 0;
const ok = (label, cond) => { if (!cond) { console.error("FAIL " + label); fail++; } };
const html = read("index.html");
const JS = ["js/qrcode.js","js/core.js","js/audio.js","js/world.js","js/replay.js","js/worms.js","js/weapons.js","js/control.js","js/render.js","js/input.js","js/boot.js"];
for (const f of ["style.css", ...JS]) ok("exists " + f, existsSync(new URL(f, root)));
ok("stylesheet linked, no inline style body", html.includes('<link rel="stylesheet" href="style.css">') && !html.includes("<style>\n:root"));
const srcs = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
ok("script tags in load order", JSON.stringify(srcs) === JSON.stringify(JS));
ok("no inline game script", !/<script>(?!<)/.test(html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, "")));
ok("no async/defer/module", !/async|defer|type="module"/.test(html));
// DOM-before-script: every id the scripts query at load must appear before the first game <script src>
const firstScript = html.indexOf('<script src="js/qrcode.js"');
const dome = html.slice(0, firstScript);
for (const id of ["c","teams","time","wf","wtxt","fire","sd","tip","menu","msg","b2","b1","bgrubattle","records","recBody","recClose","recReset","shot","replay","rst","pause","gear","quit","minimap","mstats","mmbanner","rot","brecords","minimapOn","adaptOn","voiceOn","grubattle","gbTeams","gbd0","gbd1","gbd2","gbd3","grubattleGo","gbCustomize","grubattleClose","blog","logbtn","gamelog","gamelogInfo","gamelogText","gamelogCopy","gamelogDownload","gamelogClose","ready"])
  ok("dom before scripts #" + id, dome.includes('id="' + id + '"'));
ok("records modal before scripts", firstScript > html.indexOf('id="records"'));
// 'use strict' exactly once, in core.js, after qrcode in load order
const all = JS.map(read).join("\n");
ok("exactly one 'use strict'", (all.match(/^'use strict';$/gm) || []).length === 1);
ok("use strict in core.js", read("js/core.js").includes("\n'use strict';\n"));
// concatenated analysis that used to run against the single script
let concatChecked = false;
try { new Function(all); concatChecked = true; } catch (e) { console.error("concat parse:", e.message); }
ok("concatenated scripts parse as one program", concatChecked);
const css = read("style.css");
ok("no bare canvas fullscreen rule", !/(^|[^#a-zA-Z])canvas\s*\{[^}]*width:100%/.test(css));
ok("minimap explicitly sized", /#minimap\{[^}]*width:176px/.test(css));
ok("minimap below weapon shelf", /#minimap\{[^}]*z-index:4/.test(css));
ok("minimap hidden while shelf open", read("js/render.js").includes("panOpen"));
ok("mstats in icon row", (() => { const h = read("index.html"), a = h.indexOf('<div id="icons">'), b = h.indexOf('id="mstats"'); return a >= 0 && b > a && b < h.indexOf('</div>', a); })());
ok("mstats not absolutely positioned", !/#mstats\{[^}]*position:absolute/.test(css));
const sw = read("sw.js");
ok("sw precaches css+js", sw.includes("./style.css") && sw.includes("./js/boot.js") && sw.includes("grubblasters-v38"));
ok("native dropdowns use dark color scheme", /select\{color-scheme:dark\}/.test(css));
const menu = html.slice(html.indexOf('<div id="menu"'), html.indexOf('<div id="help"'));
ok("menu has no Grubsong banner", !/grubsong-strip|menu-hero|GRUBSONG/.test(menu) && !/\.grubsong-strip|\.menu-hero/.test(css));
ok("minimap interactive", /#minimap\{[^}]*pointer-events:auto/.test(css));
ok("css braces balanced", (css.match(/\{/g) || []).length === (css.match(/\}/g) || []).length);
ok("sw skips failed navigations", sw.includes("if (!response.ok) return response;"));
if (fail) process.exit(1);
console.log("split: order, DOM-before-script, strict-once, concat-parse OK");

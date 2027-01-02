import assert from "node:assert";
import { readFileSync } from "node:fs";

const root = new URL("..", import.meta.url);
const read = (rel) => readFileSync(new URL(rel, root), "utf8");
const core = read("js/core.js");
const world = read("js/world.js");
const input = read("js/input.js");
const html = read("index.html");
const sw = read("sw.js");

const start = core.indexOf("// >>> MAPGEN_BEGIN");
const end = core.indexOf("// <<< MAPGEN_END");
assert.ok(start >= 0 && end > start, "mapgen block missing");
const { MAP_LAYOUTS, mapLayoutSpec } = new Function(
  core.slice(start, end) + "\nreturn { MAP_LAYOUTS, mapLayoutSpec };"
)();

let pass = 0;
function check(label, cond) {
  try { assert.ok(cond, label); pass++; }
  catch (e) { console.error("FAIL:", e.message); process.exitCode = 1; }
}
const W = 1400, H = 800;
const surfaceAt = (spec, x) => {
  const f = Math.max(0, Math.min(spec.pts.length - 1, x / 4));
  const i = Math.min(spec.pts.length - 2, Math.floor(f)), t = f - i;
  return spec.pts[i][1] * (1 - t) + spec.pts[i + 1][1] * t;
};
// Mirror the drawing order: base + blocks add land, then carves/tunnels cut it.
const solidAt = (spec, x, y) => {
  let solid = y >= surfaceAt(spec, x);
  for (const b of spec.blocks || []) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) solid = true;
  for (const c of spec.carves || []) {
    if (c.t === "ellipse") {
      if (((x - c.x) / c.rx) ** 2 + ((y - c.y) / c.ry) ** 2 <= 1) solid = false;
    } else if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) solid = false;
  }
  for (const t of spec.tunnels || []) {
    const dx = t.x2 - t.x1, dy = t.y2 - t.y1;
    const L = Math.max(1, Math.hypot(dx, dy));
    const u = Math.max(0, Math.min(L, ((x - t.x1) * dx + (y - t.y1) * dy) / L));
    const px = t.x1 + dx / L * u, py = t.y1 + dy / L * u;
    if (Math.hypot(x - px, y - py) <= t.r) solid = false;
  }
  return solid;
};

check("layout list has Random + six unique maps", MAP_LAYOUTS.length === 7 &&
  MAP_LAYOUTS[0].n === "Random" &&
  new Set(MAP_LAYOUTS.map((m) => m.k)).size === 7 &&
  new Set(MAP_LAYOUTS.map((m) => m.n)).size === 7);
check("Random returns null (procedural generator unchanged)", mapLayoutSpec(0, W, H) === null);

for (let idx = 1; idx < MAP_LAYOUTS.length; idx++) {
  const spec = mapLayoutSpec(idx, W, H);
  const tag = MAP_LAYOUTS[idx].n;
  check(tag + " spec exists with points", !!spec && spec.n === tag && spec.pts.length === W / 4 + 1);
  check(tag + " spans full width in 4px steps", spec.pts[0][0] === 0 && spec.pts.at(-1)[0] === W &&
    spec.pts.every((p, i) => p[0] === i * 4));
  check(tag + " heights are valid and above water", spec.pts.every((p) => Number.isFinite(p[1]) && p[1] >= 190 && p[1] <= 690));
  check(tag + " deterministic", JSON.stringify(mapLayoutSpec(idx, W, H)) === JSON.stringify(spec));
  check(tag + " scales to Wide map", (() => {
    const s = mapLayoutSpec(idx, 2800, H);
    return s.pts.length === 2800 / 4 + 1 && s.pts.at(-1)[0] === 2800 && s.pts.every((p) => p[1] >= 190 && p[1] <= 690);
  })());
  check(tag + " has solid spawn ground at 25/50/75% width", [0.25, 0.5, 0.75].every((u) => {
    const x = Math.round(W * u);
    let y = 0;
    while (y < H && !solidAt(spec, x, y)) y++;
    return y < 700;
  }));
}

const peaks = mapLayoutSpec(1, W, H);
check("Twin Peaks: two high symmetric peaks around a lower center", peaks.pts.every((p, i) => Math.abs(p[1] - peaks.pts[peaks.pts.length - 1 - i][1]) < 1e-6) &&
  surfaceAt(peaks, W * .27) < surfaceAt(peaks, W * .5) - 150 &&
  surfaceAt(peaks, W * .73) < surfaceAt(peaks, W * .5) - 150);

const fort = mapLayoutSpec(2, W, H);
check("Fortress: flat raised twin plateaus over a low moat", surfaceAt(fort, W * .2) < 410 &&
  surfaceAt(fort, W * .8) < 410 && surfaceAt(fort, W * .5) > 620 &&
  fort.carves.length === 4);
check("Fortress: chambers are carved inside plateaus, roofs stay solid", !solidAt(fort, W * .23, 530) &&
  solidAt(fort, W * .23, 410) && solidAt(fort, W * .5, 700));

const canyon = mapLayoutSpec(3, W, H);
check("Canyon: high walls, deep valley and a central spire", surfaceAt(canyon, 0) < surfaceAt(canyon, W * .42) - 150 &&
  surfaceAt(canyon, W - 4) < surfaceAt(canyon, W * .58) - 150 &&
  surfaceAt(canyon, W * .5) < surfaceAt(canyon, W * .42) - 40);

const bridge = mapLayoutSpec(4, W, H);
const arch = bridge.carves[0];
check("Bridge: flat deck with two gate blocks and an arch trough", surfaceAt(bridge, W * .5) === 430 &&
  bridge.blocks.length === 2 && arch && arch.t === "ellipse" && arch.y - arch.ry > 430);
check("Bridge: thin deck is solid while the arch below is open", solidAt(bridge, W * .5, 440) &&
  !solidAt(bridge, W * .5, 520) && !solidAt(bridge, W * .45, 700));

const maze = mapLayoutSpec(5, W, H);
check("Maze: tiered platforms and connectors form a maze", maze.blocks.length >= 12 &&
  maze.blocks.filter((b) => b.h > 16).length >= 3 &&
  maze.blocks.every((b) => b.x >= 0 && b.x + b.w <= W && b.y < 600));
check("Maze: platform decks are solid and gaps between tiers stay open", (() => {
  const block = maze.blocks.find((b) => b.y === 420);
  return !!block && solidAt(maze, block.x + 10, 430) && !solidAt(maze, block.x + 10, 480) && solidAt(maze, W * .5, 700);
})());

const tun = mapLayoutSpec(6, W, H);
const maxSurface = Math.max(...tun.pts.map((p) => p[1]));
const minTunTop = Math.min(...tun.tunnels.map((t) => Math.min(t.y1, t.y2) - t.r));
check("Tunnels: cave network stays under the surface and above the sea", tun.tunnels.length === 5 &&
  tun.carves.length === 3 && minTunTop > maxSurface + 20 &&
  tun.tunnels.every((t) => Math.max(t.y1, t.y2) + t.r < 725));
check("Tunnels: upper/lower tunnels and chambers are open inside solid hills", !solidAt(tun, W * .5, 610) &&
  !solidAt(tun, W * .3, 610) && !solidAt(tun, W * .3, 665) &&
  solidAt(tun, W * .5, maxSurface + 12));

check("Customize has the map layout selector with all layouts", html.includes('id="layout"') &&
  MAP_LAYOUTS.every((m) => html.includes("<option>" + m.n + "</option>")));
check("layout selection persists, syncs and locks mid-match", input.includes("$('#layout').value=MAP_LAYOUTS[layoutIdx].n") &&
  input.includes("id==='#layout'") && input.includes("save('gb_layout',layoutIdx)") &&
  input.includes("layoutIdx=Math.max(0,MAP_LAYOUTS.findIndex(x=>x.n===v))") &&
  input.includes("'#map','#layout','#isl'"));
check("world uses pure layout specs and stores gb_layout", world.includes("layoutSpec=mapLayoutSpec(layoutIdx,W,H)") &&
  world.includes("gb_layout") && world.includes("layoutIdx=0") &&
  world.includes("mapIdx=d.mapIdx;layoutIdx=d.layoutIdx||0;isl=d.isl;"));
check("setup code carries layout (ml)", world.includes("mp:mapIdx,ml:layoutIdx,il:isl") &&
  world.includes("layoutIdx=num(o.ml,0,MAP_LAYOUTS.length-1,layoutIdx)") &&
  world.includes("save('gb_layout',layoutIdx)"));
check("spawn search falls back to nearest solid column for gaps", world.includes("for(let r=8;r<=Math.min(280,W/2);r+=4)") &&
  world.includes("if(yy<H&&yy<=WATER0-12)"));
check("service worker cache bumped to v41", sw.includes("grubblasters-v41"));

if (!process.exitCode) console.log(`maps: ${pass} passed, 0 failed`);

import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../js/input.js", import.meta.url), "utf8");
const guards = [
  "if(state!=='menu'&&state!=='over'){syncTeams();syncUI();tip('Start a new match to change teams'",
  "if(state!=='menu'&&state!=='over'){syncTeams();syncUI();tip('Start a new match to change grubs per team'",
  "if(state!=='menu'&&state!=='over'){syncUI();tip('Start a new match to change the map'",
  "if(state!=='menu'&&state!=='over'){syncUI();tip('Start a new match to change islands'",
  "if(show){syncUI();customWasPaused=paused",
  "if(show){syncUI();settingsWasPaused=paused",
  "addEventListener('change',e=>{selCh(id,e.target.value);syncUI()})",
];
for (const guard of guards) {
  if (!src.includes(guard)) {
    console.error(`FAIL: missing in-match settings guard: ${guard}`);
    process.exit(1);
  }
}
console.log("settings-lock: structural match settings are guarded");

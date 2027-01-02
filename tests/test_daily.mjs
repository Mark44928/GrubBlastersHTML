import assert from "node:assert";
import { readFileSync } from "node:fs";

const core = readFileSync(new URL("../js/core.js", import.meta.url), "utf8");
const start = core.indexOf("// >>> DAILY_BEGIN");
const end = core.indexOf("// <<< DAILY_END");
assert.ok(start >= 0 && end > start, "daily helpers block missing");
const fn = new Function(core.slice(start, end) + "\nreturn { DAILY_SHOTS, dailyKey, dailyYesterdayKey, dailyHash, mulberry32, dailyWindFor, dailyNextResult, dailyShareText };");
const { DAILY_SHOTS, dailyKey, dailyYesterdayKey, dailyHash, mulberry32, dailyWindFor, dailyNextResult, dailyShareText } = fn();

let pass = 0;
function check(label, cond) {
  try { assert.ok(cond, label); pass++; } catch (e) { console.error("FAIL:", e.message); process.exitCode = 1; }
}

check("5 shots constant", DAILY_SHOTS === 5);
check("UTC date key", dailyKey(new Date(Date.UTC(2026, 0, 2))) === "2026-01-02" && dailyKey(new Date(Date.UTC(2026, 11, 31))) === "2026-12-31");
check("yesterday key crosses month/year", dailyYesterdayKey(new Date(Date.UTC(2026, 0, 1))) === "2025-12-31" && dailyYesterdayKey(new Date(Date.UTC(2026, 2, 1))) === "2026-02-28");
check("hash stable + differs", dailyHash("grub-daily-2026-01-02") === dailyHash("grub-daily-2026-01-02") && dailyHash("grub-daily-2026-01-02") !== dailyHash("grub-daily-2026-01-03"));
const r1 = mulberry32(123), r2 = mulberry32(123), r3 = mulberry32(124);
const seq1 = [r1(), r1(), r1()], seq2 = [r2(), r2(), r2()];
check("mulberry32 deterministic", seq1.join() === seq2.join() && seq1[0] !== r3());
const w1 = dailyWindFor(dailyHash("grub-daily-2026-01-02")), w2 = dailyWindFor(dailyHash("grub-daily-2026-01-02"));
check("daily wind deterministic nonzero range", w1 === w2 && Number.isInteger(w1) && Math.abs(w1) >= 1 && Math.abs(w1) <= 4);
const winds = new Set();
for (let d = 1; d <= 28; d++) winds.add(dailyWindFor(dailyHash("grub-daily-2026-01-" + String(d).padStart(2, "0"))));
check("daily wind varies across days", winds.size >= 4);
const win = dailyNextResult(null, "2026-01-02", "2026-01-01", true, 2, 5);
check("first win result", win.date === "2026-01-02" && win.won === true && win.shots === 2 && win.streak === 1);
const win2 = dailyNextResult(win, "2026-01-03", "2026-01-02", true, 4, 5);
check("consecutive win extends streak", win2.streak === 2 && win2.shots === 4);
const same = dailyNextResult(win, "2026-01-02", "2026-01-01", true, 1, 5);
check("first result per day is kept", same === win);
const miss = dailyNextResult(win, "2026-01-03", "2026-01-02", false, 5, 5);
check("loss resets streak", miss.streak === 0 && miss.won === false && miss.shots === 5);
const back = dailyNextResult({ date: "2026-01-04", won: true, shots: 1, streak: 2 }, "2026-01-08", "2026-01-07", true, 99, 5);
check("gap breaks streak and shots clamp", back.streak === 1 && back.shots === 5);
const winShare = dailyShareText(win, 5), missShare = dailyShareText(miss, 5);
check("share text win/loss", winShare.includes("2026-01-02") && winShare.includes("2/5") && winShare.includes("streak 1") && missShare.includes("target survived") && missShare.includes("streak 0"));

if (!process.exitCode) console.log(`daily: ${pass} passed, 0 failed`);

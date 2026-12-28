import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, "..", "js/world.js"), "utf8");
const begin = src.indexOf("// >>> GIF_BEGIN");
const end = src.indexOf("// <<< GIF_END");
if (begin < 0 || end < 0) {
  console.error("FAIL: GIF markers missing");
  process.exit(1);
}
const { gifEncode } = new Function(`${src.slice(begin, end)}\nreturn { gifEncode };`)();
const w = 8, h = 6;
const frame = new Uint8ClampedArray(w * h * 4).fill(180);
const gif = gifEncode([frame, frame], w, h, 8, true);
const text = Buffer.from(gif).toString("latin1");
if (!text.startsWith("GIF89a")) {
  console.error("FAIL: bad GIF header");
  process.exit(1);
}
if (!text.includes("NETSCAPE2.0")) {
  console.error("FAIL: missing loop extension");
  process.exit(1);
}
if (gif[gif.length - 1] !== 0x3b) {
  console.error("FAIL: missing GIF trailer");
  process.exit(1);
}
if (gif.length < 200) {
  console.error("FAIL: suspiciously small GIF");
  process.exit(1);
}

// Larger, detailed frame: crosses the 9→10 bit LZW code-size boundary, which
// the old `next === (1 << codeSize)` bump tripped one code early and produced
// a broken GIF data stream for real replays.
function decodeFirstLzw(bytes) {
  let p = 13 + 768;
  while (p < bytes.length) {
    const marker = bytes[p++];
    if (marker === 0x21) {
      p++;
      while (bytes[p] !== 0) p += bytes[p] + 1;
      p++;
    } else if (marker === 0x2c) {
      const packed = bytes[p + 8];
      p += 9;
      if (packed & 0x80) p += 3 * (1 << ((packed & 7) + 1));
      const minCode = bytes[p++];
      const data = [];
      while (bytes[p] !== 0) {
        const n = bytes[p++];
        for (let i = 0; i < n; i++) data.push(bytes[p + i]);
        p += n;
      }
      const clear = 1 << minCode, end = clear + 1;
      let codeSize = minCode + 1, next = clear + 2, bitPos = 0;
      let dict = Array.from({ length: clear }, (_, i) => [i]);
      const out = [];
      let prev = null;
      while (bitPos + codeSize <= data.length * 8) {
        let code = 0;
        for (let i = 0; i < codeSize; i++) {
          code |= ((data[(bitPos + i) >> 3] >> ((bitPos + i) & 7)) & 1) << i;
        }
        bitPos += codeSize;
        if (code === clear) {
          dict = Array.from({ length: clear }, (_, i) => [i]);
          codeSize = minCode + 1;
          next = clear + 2;
          prev = null;
          continue;
        }
        if (code === end) break;
        let entry;
        if (code < next && dict[code]) entry = dict[code].slice();
        else if (code === next && prev) entry = prev.concat([prev[0]]);
        else throw new Error("bad LZW code " + code);
        out.push(...entry);
        if (prev) {
          dict[next++] = prev.concat([entry[0]]);
          if (next === 1 << codeSize && codeSize < 12) codeSize++;
        }
        prev = entry;
      }
      return out;
    } else {
      return null;
    }
  }
  return null;
}
{
  const W = 64, H = 48;
  const big = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const x = i % W, y = (i / W) | 0;
    big[i * 4] = (x * 37 + y * 11) & 255;
    big[i * 4 + 1] = (x * 7 + y * 53) & 255;
    big[i * 4 + 2] = (x ^ (y * 13)) & 255;
    big[i * 4 + 3] = 255;
  }
  const bigGif = gifEncode([big], W, H, 5, false);
  let pixels = null;
  try {
    pixels = decodeFirstLzw(bigGif);
  } catch (e) {
    console.error("FAIL: " + e.message);
    process.exit(1);
  }
  if (!pixels || pixels.length !== W * H) {
    console.error("FAIL: LZW round-trip pixel count " + (pixels ? pixels.length : "null"));
    process.exit(1);
  }
}
console.log(`gif: ${gif.length} bytes, ${w}x${h}, 2 frames; LZW 64x48 round-trip OK`);

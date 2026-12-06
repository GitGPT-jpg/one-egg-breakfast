// One Egg, One Legendary Breakfast — make.fun entry
// (u-mfnakmal-one-egg-one-legendary-breakfast-92906f22)
// Draws one plated breakfast from a single egg with plain kitchen ingredients:
// sunny-side-up egg, buttered toast, bacon, avocado, cherry tomatoes, herbs —
// top-down on a wooden table. Pure code drawing (shapes + pixels) with a
// hand-written PNG encoder (node:zlib is standard library). No network, no
// copied images. Writes $MAKEFUN_OUTPUT_DIR/entry.png (1024x1024, < 1 MiB).
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUT_PATH = resolve(OUT_DIR, "entry.png");

const W = 1024;
const H = 1024;
const px = new Uint8Array(W * H * 3);

// ---- tiny canvas -----------------------------------------------------------
type RGB = [number, number, number];
function setPx(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
}
function blendPx(x: number, y: number, c: RGB, a: number): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = Math.round(px[i] * (1 - a) + c[0] * a);
  px[i + 1] = Math.round(px[i + 1] * (1 - a) + c[1] * a);
  px[i + 2] = Math.round(px[i + 2] * (1 - a) + c[2] * a);
}
function fillRect(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  for (let y = Math.max(0, y0); y < Math.min(H, y1); y++)
    for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) setPx(x, y, c);
}
function fillCircle(cx: number, cy: number, r: number, c: RGB): void {
  for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(H - 1, Math.ceil(cy + r)); y++)
    for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(W - 1, Math.ceil(cx + r)); x++) {
      const dx = (x - cx) / r, dy = (y - cy) / r;
      if (dx * dx + dy * dy <= 1) setPx(x, y, c);
    }
}
function fillEllipse(cx: number, cy: number, rx: number, ry: number, c: RGB): void {
  for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(H - 1, Math.ceil(cy + ry)); y++)
    for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(W - 1, Math.ceil(cx + rx)); x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) setPx(x, y, c);
    }
}
function ring(cx: number, cy: number, r0: number, r1: number, c: RGB): void {
  for (let y = Math.max(0, Math.floor(cy - r1)); y <= Math.min(H - 1, Math.ceil(cy + r1)); y++)
    for (let x = Math.max(0, Math.floor(cx - r1)); x <= Math.min(W - 1, Math.ceil(cx + r1)); x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d >= r0 && d <= r1) setPx(x, y, c);
    }
}
// Rotated rectangle (for the toast), filled.
function fillRotRect(cx: number, cy: number, w: number, h: number, ang: number, c: RGB): void {
  const cos = Math.cos(ang), sin = Math.sin(ang);
  const R = Math.hypot(w, h) / 2 + 2;
  for (let y = Math.max(0, Math.floor(cy - R)); y <= Math.min(H - 1, Math.ceil(cy + R)); y++)
    for (let x = Math.max(0, Math.floor(cx - R)); x <= Math.min(W - 1, Math.ceil(cx + R)); x++) {
      const dx = x - cx, dy = y - cy;
      const u = dx * cos + dy * sin, v = -dx * sin + dy * cos;
      if (Math.abs(u) <= w / 2 && Math.abs(v) <= h / 2) setPx(x, y, c);
    }
}
// Wavy strip (bacon): overlapping circles along a sine path.
function wavyStrip(x0: number, y0: number, x1: number, y1: number, amp: number, c: RGB, r: number): void {
  const steps = 90;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI * 2.2) * amp;
    fillCircle(x, y, r, c);
  }
}
// Deterministic pseudo-random for specks (no Math.random in output art).
let seed = 1234567;
function rnd(): number {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return seed / 0x7fffffff;
}

// ---- scene -----------------------------------------------------------------
// Wooden table: warm planks.
fillRect(0, 0, W, H, [176, 124, 78]);
for (let p = 0; p < 6; p++) {
  const y0 = p * 172;
  fillRect(0, y0, W, y0 + 86, [186, 134, 86]);
  fillRect(0, y0 + 170, W, y0 + 172, [140, 96, 58]);
}
// Soft shadow under the plate.
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const dx = (x - 522) / 395, dy = (y - 556) / 385;
    const d = dx * dx + dy * dy;
    if (d <= 1) blendPx(x, y, [90, 58, 32], 0.22 * (1 - d));
  }
// Plate.
fillCircle(512, 540, 372, [247, 243, 234]);
ring(512, 540, 330, 372, [228, 221, 203]);
ring(512, 540, 322, 330, [214, 205, 184]);
// Sunny-side-up egg: white blob from three overlapping ellipses.
fillEllipse(430, 480, 175, 140, [255, 253, 245]);
fillEllipse(560, 520, 130, 120, [255, 253, 245]);
fillEllipse(480, 600, 140, 95, [255, 253, 245]);
// Yolk: radial shading, darker rim, glossy highlight.
for (let y = 380; y <= 580; y++)
  for (let x = 350; x <= 550; x++) {
    const d = Math.hypot(x - 450, y - 480) / 96;
    if (d <= 1) {
      const t = d;
      const c: RGB = [
        Math.round(245 - 40 * t),
        Math.round(166 - 55 * t),
        Math.round(32 + 30 * t),
      ];
      setPx(x, y, c);
    }
  }
fillEllipse(420, 448, 30, 18, [255, 214, 120]);
fillEllipse(468, 508, 18, 10, [255, 190, 80]); // second gloss on the yolk
// Toast, buttered, bottom right of the plate.
fillRotRect(712, 700, 250, 210, 0.5, [169, 107, 44]);
fillRotRect(712, 700, 228, 188, 0.5, [217, 154, 78]);
fillRotRect(712, 700, 200, 160, 0.5, [232, 178, 105]);
fillRotRect(700, 690, 62, 62, 0.5, [250, 214, 92]);
// Bacon: two wavy strips, top right.
wavyStrip(640, 300, 830, 330, 14, [176, 58, 46], 26);
wavyStrip(652, 306, 824, 334, 14, [232, 175, 163], 11);
wavyStrip(630, 360, 820, 392, 14, [176, 58, 46], 26);
wavyStrip(642, 366, 814, 396, 14, [232, 175, 163], 11);
// Sausage links, left edge of the plate.
fillEllipse(268, 470, 62, 26, [146, 84, 44]);
fillEllipse(268, 470, 52, 19, [176, 108, 58]);
fillEllipse(262, 540, 62, 26, [146, 84, 44]);
fillEllipse(262, 540, 52, 19, [176, 108, 58]);
// Avocado slices, bottom left.
fillEllipse(330, 700, 95, 55, [122, 158, 62]);
fillEllipse(330, 700, 78, 42, [168, 196, 96]);
fillEllipse(330, 700, 55, 28, [214, 226, 130]);
fillEllipse(350, 790, 85, 48, [122, 158, 62]);
fillEllipse(350, 790, 68, 36, [168, 196, 96]);
fillEllipse(350, 790, 46, 24, [214, 226, 130]);
// Cherry tomatoes with highlights.
fillCircle(716, 452, 44, [198, 52, 40]);
fillEllipse(702, 438, 14, 9, [240, 120, 100]);
fillCircle(792, 500, 40, [198, 52, 40]);
fillEllipse(779, 487, 12, 8, [240, 120, 100]);
// Herbs and pepper specks.
for (let i = 0; i < 26; i++) {
  const a = rnd() * Math.PI * 2, r = 150 + rnd() * 190;
  const x = Math.round(512 + Math.cos(a) * r), y = Math.round(540 + Math.sin(a) * r * 0.9);
  fillCircle(x, y, 3 + rnd() * 3, [74, 120, 52]);
}
for (let i = 0; i < 40; i++) {
  const x = Math.round(380 + rnd() * 200), y = Math.round(410 + rnd() * 180);
  setPx(x, y, [60, 45, 30]);
  setPx(x + 1, y, [60, 45, 30]);
}

// ---- PNG encoder (hand-written, zlib from node stdlib) ----------------------
const CRC_TABLE = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c;
}
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0; // filter: none
  raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 2; // color type RGB
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);

mkdirSync(dirname(OUT_PATH), { recursive: true });
writeFileSync(OUT_PATH, png);
if (png.length > 1048576) throw new Error(`entry.png is ${png.length} bytes, over the 1 MiB cap`);
console.log(`wrote ${png.length} bytes from ${SCRIPT_DIR} to ${OUT_PATH}`);

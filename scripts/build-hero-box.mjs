// Builds the hero "gift box" images from the client's mock-up (new changes/box photo .jpeg).
// The mock-up's headline and button are painted out, and the hero band is extended above and
// below with its own edge colours, at the desktop (16:9) and phone (portrait) shapes the hero uses.
// Usage: node scripts/build-hero-box.mjs "<path to box photo .jpeg>"
import sharp from "sharp";
import fs from "node:fs";
sharp.cache(false);

const OUT = new URL("../public/img/", import.meta.url);
const { data, info } = await sharp(fs.readFileSync(process.argv[2])).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width;
const get = (x, y) => { const i = (y * W + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);

// the hero band: below the top torn edge, down to the bottom of the gift box
const Y0 = 124, Y1 = 548, H = Y1 - Y0;
const EDGE = 508; // the bottom torn edge starts here; below it only the box is kept
const BOX = [474, 962];

/** average colour of a short run of pixels (smooths jpeg noise) */
const avg = (x0, x1, y0, y1) => {
  const s = [0, 0, 0]; let n = 0;
  for (let y = y0; y <= y1; y++) for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) { const p = get(x, y); if (p[0] + p[1] + p[2] > 640) continue; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; n++; }
  return n ? s.map((v) => v / n) : [205, 126, 131];
};
// backdrop colour per column, at the top and bottom of the band
const topCol = [], botCol = [];
for (let x = 0; x < W; x++) topCol.push(avg(x - 40, x + 40, Y0 + 1, Y0 + 6));
const NUTS = 326; // nuts sit between here and the box
const bl = avg(NUTS - 30, NUTS - 6, EDGE - 10, EDGE - 4), br = avg(BOX[1] + 4, BOX[1] + 16, EDGE - 10, EDGE - 4);
for (let x = 0; x < W; x++)
  botCol.push(x > NUTS - 6 && x < BOX[1] + 4 ? mix(bl, br, (x - NUTS) / (BOX[1] - NUTS)) : avg(x - 40, x + 40, EDGE - 10, EDGE - 4));
const backdrop = (x, t) => mix(topCol[x], botCol[x], Math.min(1, Math.max(0, t)));

// 1. the band, with the headline/button painted out
const textRight = (y) => (y <= 434 ? 474 : 338); // right edge of the text area, per row
const inText = (x, y) => y >= 148 && y <= 500 && x >= 44 && x <= textRight(y);
const band = new Float32Array(W * H * 3);
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const gy = y + Y0;
    let p = get(x, gy);
    if (inText(x, gy)) {
      const by = x <= 338 ? 504 : 436;
      const t0 = avg(x - 8, x + 8, 142, 146), b0 = avg(x - 8, x + 8, by - 2, by);
      p = mix(t0, b0, (gy - 144) / (by - 1 - 144));
    }
    band.set(p, (y * W + x) * 3);
  }
// soften the painted area so no row lines show
const painted = await sharp(Buffer.from(band.map(Math.round)), { raw: { width: W, height: H, channels: 3 } }).blur(8).raw().toBuffer();
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const gy = y + Y0;
    // 1 well inside the text area, fading to 0 over 14px outside it
    let d = 0;
    for (let r = 0; r <= 14; r += 2) if ([[r, 0], [-r, 0], [0, r], [0, -r]].every(([dx, dy]) => !inText(x + dx, gy + dy))) { d = r; break; } else d = r + 2;
    const m = inText(x, gy) ? 1 : Math.max(0, 1 - d / 14) * 0; // painted area only
    if (!inText(x, gy)) continue;
    const i = (y * W + x) * 3;
    for (let k = 0; k < 3; k++) band[i + k] = painted[i + k];
  }

/** alpha of the band at (x, y): fades into the backdrop at its top and below the torn edge */
const alpha = (x, y) => {
  const gy = y + Y0;
  let a = x >= 505 && x <= 925 ? 1 : Math.min(1, y / 20);
  if (gy > EDGE - 14 && !(x >= BOX[0] && x <= BOX[1])) a = Math.min(a, Math.max(0, (EDGE - gy) / 14));
  if (gy > Y1 - 4) a = Math.min(a, (Y1 - gy) / 4);
  return a;
};
const bandImg = Buffer.alloc(W * H * 4);
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3, o = (y * W + x) * 4;
    const a = alpha(x, y), t = y / (EDGE - Y0);
    const b = backdrop(x, t);
    for (let k = 0; k < 3; k++) bandImg[o + k] = Math.round(band[i + k] * a + b[k] * (1 - a));
    bandImg[o + 3] = 255;
  }
const bandPng = await sharp(bandImg, { raw: { width: W, height: H, channels: 4 } }).removeAlpha().png().toBuffer();

/** a cw x ch canvas: column colours of the band's top above it, of its bottom below it */
async function canvas(cw, ch, top, h, scale, srcLeft = 0) {
  const buf = Buffer.alloc(cw * ch * 3);
  for (let y = 0; y < ch; y++)
    for (let x = 0; x < cw; x++) {
      const sx = Math.min(W - 1, Math.max(0, Math.round(srcLeft + x / scale)));
      const c = y < top + h / 2 ? topCol[sx] : botCol[sx];
      buf.set(c.map(Math.round), (y * cw + x) * 3);
    }
  return sharp(buf, { raw: { width: cw, height: ch, channels: 3 } }).blur(8).png().toBuffer();
}

async function build(srcLeft, cw, ch, scale, top) {
  const w = Math.round((W - srcLeft) * scale), h = Math.round(H * scale);
  const part = await sharp(bandPng).extract({ left: srcLeft, top: 0, width: W - srcLeft, height: H })
    .resize(w, h, { kernel: "lanczos3" }).sharpen({ sigma: 0.7 }).png().toBuffer();
  const bg = await canvas(cw, ch, top, h, scale, srcLeft);
  return sharp(bg).composite([{ input: part, top, left: cw - w }]);
}

// desktop 16:9 — the whole band, centred vertically
{
  const scale = 1.45, cw = Math.round(W * scale), ch = Math.round(cw / (1671 / 941)), h = Math.round(H * scale);
  const out = await (await build(0, cw, ch, scale, Math.round((ch - h) / 2))).webp({ quality: 86 }).toBuffer();
  fs.writeFileSync(new URL("hero-box.webp", OUT), out);
  fs.writeFileSync(new URL("hero-box-960.webp", OUT), await sharp(out).resize(960).webp({ quality: 84 }).toBuffer());
}
// phone portrait — the box side only, low in the frame (the headline sits at the top)
{
  const left = 318, cw = 900, ch = 1400, scale = cw / (W - left), h = Math.round(H * scale);
  const out = await (await build(left, cw, ch, scale, ch - h - 20)).webp({ quality: 84 }).toBuffer();
  fs.writeFileSync(new URL("hero-box-mobile.webp", OUT), out);
}
console.log("hero box images written");

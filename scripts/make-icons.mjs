// Builds the favicon set from the Noshad Metal Works logo.
//   node scripts/make-icons.mjs [source]   (default: public/copper/nmwlogo.jpg)
// Writes src/app/icon1.png (32), icon2.png (192), apple-icon.png (180) and
// favicon.ico (16/32/48, PNG-encoded). Re-run it if the logo changes.
import fs from "node:fs";
import sharp from "sharp";

const src = process.argv[2] ?? "public/copper/nmwlogo.jpg";
const out = "src/app";

// 1. Find the logo's bounding box: pixels clearly darker than the light
//    background, or clearly coloured (the cyan N).
const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
let [minX, minY, maxX, maxY] = [info.width, info.height, 0, 0];
for (let y = 0; y < info.height; y++)
  for (let x = 0; x < info.width; x++) {
    const i = (y * info.width + x) * 3;
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const ink = Math.min(r, g, b) < 175 || Math.max(r, g, b) - Math.min(r, g, b) > 60;
    if (!ink) continue;
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }

// 2. Square crop around it, with a little breathing room.
const side = Math.round(Math.max(maxX - minX, maxY - minY) * 1.06);
const cx = (minX + maxX) / 2;
const cy = (minY + maxY) / 2;
const left = Math.max(0, Math.round(cx - side / 2));
const top = Math.max(0, Math.round(cy - side / 2));
const size = Math.min(side, info.width - left, info.height - top);
// Clean up the JPEG: the light-grey backdrop becomes pure white, and the
// grey rings are darkened a little so they survive at 16-32px. The cyan N
// (clearly coloured) is left alone.
const crop = await sharp(src)
  .extract({ left, top, width: size, height: size })
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const px = crop.data;
for (let i = 0; i < px.length; i += 3) {
  const [r, g, b] = [px[i], px[i + 1], px[i + 2]];
  if (Math.max(r, g, b) - Math.min(r, g, b) > 40) continue; // coloured
  const lum = (r + g + b) / 3;
  // 0-140: darken to 0.8x; 140-200: ramp to white; 200+: white.
  const v = lum >= 200 ? 255 : lum <= 140 ? lum * 0.8 : 112 + ((lum - 140) / 60) * (255 - 112);
  px[i] = px[i + 1] = px[i + 2] = Math.round(v);
}
const logo = await sharp(px, { raw: crop.info }).png().toBuffer();
console.log(`logo box ${minX},${minY} → ${maxX},${maxY}; crop ${size}px at ${left},${top}`);

// 3. Place it on a white rounded tile (readable on light and dark tabs).
async function tile(px, { radius = 0.22, pad = 0.08 } = {}) {
  const inner = Math.round(px * (1 - pad * 2));
  const r = Math.round(px * radius);
  const bg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}"><rect width="${px}" height="${px}" rx="${r}" fill="#ffffff"/></svg>`,
  );
  const art = await sharp(logo)
    .resize(inner, inner, { kernel: "lanczos3" })
    .flatten({ background: "#ffffff" })
    .toBuffer();
  const pos = Math.round((px - inner) / 2);
  return sharp(bg)
    .composite([{ input: art, left: pos, top: pos }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

fs.writeFileSync(`${out}/icon1.png`, await tile(32, { pad: 0.03 }));
fs.writeFileSync(`${out}/icon2.png`, await tile(192));
// Apple applies its own rounded mask, so use a full-bleed square.
fs.writeFileSync(`${out}/apple-icon.png`, await tile(180, { radius: 0, pad: 0.1 }));

// 4. favicon.ico holding PNG images (supported by every current browser).
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => tile(s, { pad: 0.02 })));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((s, i) => {
  const e = 6 + i * 16;
  header.writeUInt8(s, e);
  header.writeUInt8(s, e + 1);
  header.writeUInt8(0, e + 2);
  header.writeUInt8(0, e + 3);
  header.writeUInt16LE(1, e + 4);
  header.writeUInt16LE(32, e + 6);
  header.writeUInt32LE(pngs[i].length, e + 8);
  header.writeUInt32LE(offset, e + 12);
  offset += pngs[i].length;
});
fs.writeFileSync(`${out}/favicon.ico`, Buffer.concat([header, ...pngs]));
console.log("wrote icon1.png, icon2.png, apple-icon.png, favicon.ico");

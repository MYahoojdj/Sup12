import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const source = path.join(root, "public", "brand", "logo-icon.svg");
const outputDir = path.join(root, "public", "brand", "fav-icons");

const sizes = [16, 32, 180, 192, 512];
const files = {
  16: "favicon-16x16.png",
  32: "favicon-32x32.png",
  180: "apple-touch-icon.png",
  192: "android-chrome-192x192.png",
  512: "android-chrome-512x512.png",
};

await fs.mkdir(outputDir, { recursive: true });

const pngs = new Map();
for (const size of sizes) {
  const png = await sharp(source, { density: 384 })
    .resize(size, size, { fit: "contain" })
    .png()
    .toBuffer();
  pngs.set(size, png);
  await fs.writeFile(path.join(outputDir, files[size]), png);
}

await fs.writeFile(
  path.join(root, "public", "brand", "logo-icon.png"),
  pngs.get(512),
);

const icoSizes = [16, 32];
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(icoSizes.length, 4);

let offset = 6 + icoSizes.length * 16;
const entries = icoSizes.map((size) => {
  const png = pngs.get(size);
  const entry = Buffer.alloc(16);
  entry.writeUInt8(size, 0);
  entry.writeUInt8(size, 1);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(offset, 12);
  offset += png.length;
  return entry;
});

await fs.writeFile(
  path.join(outputDir, "favicon.ico"),
  Buffer.concat([header, ...entries, ...icoSizes.map((size) => pngs.get(size))]),
);

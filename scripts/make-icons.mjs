// Membuat favicon.ico, apple-icon.png, dan ikon PWA dari src/app/icon.svg
// Jalankan: node scripts/make-icons.mjs
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const root = new URL("..", import.meta.url).pathname;
const svg = readFileSync(`${root}src/app/icon.svg`);

const png = (size, input = svg) => sharp(input, { density: 384 }).resize(size, size).png().toBuffer();

// Versi "maskable": latar penuh tanpa sudut membulat, isi di zona aman 80%
const maskable = Buffer.from(
  svg
    .toString()
    .replace('<rect width="512" height="512" rx="116" fill="url(#bg)"/>', '<rect width="512" height="512" fill="url(#bg)"/><g transform="translate(51.2 51.2) scale(.8)">')
    .replace("</svg>", "</g></svg>"),
);

// Ikon iOS: latar penuh (iOS membulatkan sudutnya sendiri)
const apple = Buffer.from(svg.toString().replace('rx="116" ', ""));

async function ico(sizes) {
  const images = await Promise.all(sizes.map((s) => png(s)));
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach((img, i) => {
    const e = 6 + i * 16;
    header.writeUInt8(sizes[i] >= 256 ? 0 : sizes[i], e);
    header.writeUInt8(sizes[i] >= 256 ? 0 : sizes[i], e + 1);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(img.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += img.length;
  });
  return Buffer.concat([header, ...images]);
}

writeFileSync(`${root}src/app/favicon.ico`, await ico([16, 32, 48]));
writeFileSync(`${root}src/app/apple-icon.png`, await png(180, apple));
writeFileSync(`${root}public/icon-192.png`, await png(192));
writeFileSync(`${root}public/icon-512.png`, await png(512));
writeFileSync(`${root}public/icon-maskable-512.png`, await png(512, maskable));
console.log("Ikon dibuat.");

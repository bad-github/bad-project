import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';

// 复用 Next.js 已安装的 sharp，将同一份矢量源图导出为各平台图标。
const require = createRequire(import.meta.url);
const nextRequire = createRequire(require.resolve('next/package.json'));
const sharp = nextRequire('sharp');
const source = await readFile(new URL('../src/assets/logo/sprout-circle-black.svg', import.meta.url));
const app = new URL('../src/app/', import.meta.url);

// 两份固定配色 SVG，由客户端在系统主题变化时切换 URL。
const lightSvg = source
  .toString('utf8')
  .replaceAll('fill="black"', 'fill="#fff"')
  .replace('fill="white"', 'fill="#000"');
await writeFile(new URL('icon.svg', app), lightSvg);
const favicons = new URL('../public/favicons/', import.meta.url);
await mkdir(favicons, {recursive: true});
await writeFile(new URL('icon-dark.svg', favicons), source);
await sharp(source, {density: 192}).resize(180, 180).png().toFile(new URL('apple-icon.png', app).pathname);

// ICO 的每个尺寸使用 32 位 BGRA 位图和透明遮罩，兼容传统图标读取器。
const sizes = [16, 32, 48];
const frames = [];
for (const size of sizes) {
  const pixels = await sharp(source, {density: 192}).resize(size, size).ensureAlpha().raw().toBuffer();
  const maskStride = Math.ceil(size / 32) * 4;
  const bitmap = Buffer.alloc(40 + size * size * 4 + maskStride * size);
  bitmap.writeUInt32LE(40, 0);
  bitmap.writeInt32LE(size, 4);
  bitmap.writeInt32LE(size * 2, 8);
  bitmap.writeUInt16LE(1, 12);
  bitmap.writeUInt16LE(32, 14);
  bitmap.writeUInt32LE(size * size * 4 + maskStride * size, 20);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const input = (y * size + x) * 4;
      const output = 40 + ((size - 1 - y) * size + x) * 4;
      bitmap[output] = pixels[input + 2];
      bitmap[output + 1] = pixels[input + 1];
      bitmap[output + 2] = pixels[input];
      bitmap[output + 3] = pixels[input + 3];
      if (pixels[input + 3] === 0) {
        const mask = 40 + size * size * 4 + (size - 1 - y) * maskStride + (x >> 3);
        bitmap[mask] |= 0x80 >> (x & 7);
      }
    }
  }
  frames.push(bitmap);
}
const header = Buffer.alloc(6 + sizes.length * 16);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
for (const [index, size] of sizes.entries()) {
  const entry = 6 + index * 16;
  header[entry] = size;
  header[entry + 1] = size;
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(frames[index].length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += frames[index].length;
}
await writeFile(new URL('favicon.ico', app), Buffer.concat([header, ...frames]));
console.log('Generated icon.svg, public/favicons/icon-dark.svg, favicon.ico (16/32/48px), and apple-icon.png (180px).');

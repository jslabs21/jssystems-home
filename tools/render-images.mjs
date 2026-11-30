// 공유 미리보기 이미지(og-image.png)와 임시 아이콘(PNG·favicon.ico)을 만든다.
//   node tools/render-images.mjs
// 원본: tools/og.html, tools/icon.html — 로고가 생기면 이 두 파일을 고치고 다시 실행한다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openBrowser, capture } from './browser.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DOCS = path.join(HERE, '..', 'docs');
const page = (name, query = '') => pathToFileURL(path.join(HERE, name)).href + query;

// PNG 여러 장을 ICO 하나로 묶는다(ICO 안에 PNG를 그대로 넣는 방식 — 모든 최신 브라우저 지원).
function pngsToIco(list) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(list.length, 4);
  let offset = 6 + 16 * list.length;
  const entries = list.map(({ size, buf }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt8(0, 2);
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(buf.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += buf.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...list.map((x) => x.buf)]);
}

const b = await openBrowser();
try {
  const jobs = [
    { name: 'og.html', w: 1200, h: 630, out: path.join(DOCS, 'assets', 'og-image.png') },
    { name: 'icon.html', q: '?shape=square', w: 180, h: 180, out: path.join(DOCS, 'assets', 'icon', 'apple-touch-icon.png') },
    { name: 'icon.html', q: '?shape=round', w: 32, h: 32, out: path.join(DOCS, 'assets', 'icon', 'favicon-32.png'), transparent: true },
    { name: 'icon.html', q: '?shape=round', w: 16, h: 16, out: path.join(HERE, '.out', 'favicon-16.png'), transparent: true },
  ];
  for (const j of jobs) {
    const r = await capture(b, page(j.name, j.q), { width: j.w, height: j.h, out: j.out, transparent: j.transparent });
    console.log(`${path.relative(path.join(HERE, '..'), j.out)}  ${r.width}x${r.height}  ${r.bytes} bytes`);
  }
  const ico = pngsToIco([
    { size: 16, buf: fs.readFileSync(path.join(HERE, '.out', 'favicon-16.png')) },
    { size: 32, buf: fs.readFileSync(path.join(DOCS, 'assets', 'icon', 'favicon-32.png')) },
  ]);
  fs.writeFileSync(path.join(DOCS, 'favicon.ico'), ico);
  console.log(`docs/favicon.ico  16+32  ${ico.length} bytes`);
} finally {
  await b.close();
}

// 화면 캡처(확인용): node tools/shot.mjs <주소> <저장할 png> <폭> [높이] [--full] [--mobile]
//   예) node tools/shot.mjs http://localhost:3131 shot-375.png 375 812 --full --mobile
import { openBrowser, capture } from './browser.mjs';

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const [url, out, w, h] = args.filter((a) => !a.startsWith('--'));
if (!url || !out || !w) {
  console.error('사용법: node tools/shot.mjs <주소> <저장할 png> <폭> [높이] [--full] [--mobile]');
  process.exit(1);
}

const b = await openBrowser();
try {
  const r = await capture(b, url, {
    width: Number(w),
    height: Number(h) || 900,
    out,
    fullPage: flags.has('--full'),
    mobile: flags.has('--mobile'),
  });
  console.log(`${out}  ${r.width}x${r.height}  ${r.bytes} bytes`);
} finally {
  await b.close();
}

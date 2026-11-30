#!/usr/bin/env node
// 로컬 미리보기 서버 — 의존성 없음(node 내장 http만 사용, node_modules 없음).
// docs/ 폴더(= GitHub Pages 게시 폴더)를 GitHub Pages와 비슷하게 내보낸다.
//
//   node serve.js         → http://localhost:3131  (이 PC에서만)
//   node serve.js --lan   → 같은 와이파이의 휴대폰에서 http://<PC IP>:3131
//   PORT=4000 node serve.js  (포트 바꾸기)
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = path.join(__dirname, 'docs');
const PORT = Number(process.env.PORT) || 3131;
const LAN = process.argv.includes('--lan');
const HOST = LAN ? '0.0.0.0' : '127.0.0.1';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

// 요청 경로 → docs/ 안의 파일. 폴더 밖으로 나가는 경로·숨김 파일은 없는 것으로 본다.
function resolve(pathname) {
  let p;
  try {
    p = decodeURIComponent(pathname);
  } catch {
    return { status: 404 };
  }
  if (p.includes('\0') || p.split('/').some((seg) => seg.startsWith('.'))) return { status: 404 };
  const full = path.join(ROOT, p);
  if (full !== ROOT && !full.startsWith(ROOT + path.sep)) return { status: 404 };

  let st;
  try {
    st = fs.statSync(full);
  } catch {
    return { status: 404 };
  }
  if (st.isDirectory()) {
    if (!pathname.endsWith('/')) return { status: 301, location: pathname + '/' }; // GitHub Pages와 같게
    const index = path.join(full, 'index.html');
    return fs.existsSync(index) ? { status: 200, file: index } : { status: 404 };
  }
  return st.isFile() ? { status: 200, file: full } : { status: 404 };
}

const server = http.createServer((req, res) => {
  const started = Date.now();
  const done = (status) => console.log(`${status} ${req.method} ${req.url} ${Date.now() - started}ms`);

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    res.end();
    return done(405);
  }

  const { pathname } = new URL(req.url, 'http://localhost');
  let r = resolve(pathname);

  if (r.status === 301) {
    res.writeHead(301, { Location: r.location });
    res.end();
    return done(301);
  }
  if (r.status === 404) {
    const notFound = path.join(ROOT, '404.html');
    if (!fs.existsSync(notFound)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return done(404);
    }
    r = { status: 404, file: notFound };
  }

  const type = TYPES[path.extname(r.file).toLowerCase()] || 'application/octet-stream';
  res.writeHead(r.status, {
    'Content-Type': type,
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
  });
  if (req.method === 'HEAD') {
    res.end();
    return done(r.status);
  }
  fs.createReadStream(r.file)
    .on('error', () => res.destroy())
    .on('end', () => done(r.status))
    .pipe(res);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`포트 ${PORT}을(를) 이미 다른 프로그램이 쓰고 있습니다. 그 프로그램을 끄거나 PORT=다른번호 로 실행하세요.`);
  } else {
    console.error(err);
  }
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  console.log('제이에스시스템즈 홈페이지 미리보기 (끄기: Ctrl+C)');
  console.log(`  이 PC:   http://localhost:${PORT}`);
  if (LAN) {
    for (const list of Object.values(os.networkInterfaces())) {
      for (const a of list || []) {
        if (a.family === 'IPv4' && !a.internal) console.log(`  휴대폰: http://${a.address}:${PORT}`);
      }
    }
  }
});

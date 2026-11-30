// Edge/Chrome을 화면 없이 띄워 페이지를 PNG로 찍는 작은 도구(의존성 없음 — Node 22 내장 fetch·WebSocket).
// render-images.mjs(공유 이미지·아이콘 만들기)와 shot.mjs(화면 캡처)가 쓴다. 게시 폴더(docs/) 밖이라 사이트에 올라가지 않는다.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const CANDIDATES = [
  process.env.BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function openBrowser() {
  const exe = CANDIDATES.find((p) => fs.existsSync(p));
  if (!exe) throw new Error('Edge 또는 Chrome을 찾지 못했습니다. BROWSER 환경변수에 실행 파일 경로를 넣어 주세요.');

  // 프로필은 매번 같은 폴더를 다시 쓴다(.gitignore) — 임시 폴더가 쌓이지 않게.
  const profile = path.join(HERE, '.browser-profile');
  fs.mkdirSync(profile, { recursive: true });
  const port = 9300 + Math.floor(Math.random() * 600);
  const proc = spawn(exe, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--hide-scrollbars',
    '--force-color-profile=srgb',
    'about:blank',
  ], { stdio: 'ignore' });

  let wsUrl;
  for (let i = 0; i < 60 && !wsUrl; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/version`);
      wsUrl = (await r.json()).webSocketDebuggerUrl;
    } catch {
      await sleep(250);
    }
  }
  if (!wsUrl) {
    proc.kill();
    throw new Error('브라우저 디버깅 연결에 실패했습니다.');
  }

  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let seq = 0;
  const pending = new Map();
  const listeners = new Set();
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const { res, rej } = pending.get(m.id);
      pending.delete(m.id);
      if (m.error) rej(new Error(m.error.message));
      else res(m.result);
    } else if (m.method) {
      for (const f of listeners) f(m);
    }
  };

  const send = (method, params = {}, sessionId) => new Promise((res, rej) => {
    const id = ++seq;
    pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
  const waitEvent = (method, sessionId, timeout = 15000) => new Promise((res, rej) => {
    const timer = setTimeout(() => { listeners.delete(f); rej(new Error(`${method} 대기 시간 초과`)); }, timeout);
    const f = (m) => {
      if (m.method === method && m.sessionId === sessionId) {
        clearTimeout(timer);
        listeners.delete(f);
        res(m.params);
      }
    };
    listeners.add(f);
  });

  async function close() {
    try { await send('Browser.close'); } catch { /* 이미 닫힘 */ }
    ws.close();
    await sleep(300);
    if (proc.exitCode === null) proc.kill();
  }

  return { send, waitEvent, close };
}

// url을 width×height 화면으로 열어 PNG로 저장. fullPage면 페이지 전체 높이로 찍는다.
export async function capture(b, url, { width, height, out, scale = 1, mobile = false, fullPage = false, transparent = false }) {
  const { targetId } = await b.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await b.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (method, params) => b.send(method, params, sessionId);

  await s('Page.enable');
  await s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile });
  if (transparent) await s('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });

  const loaded = b.waitEvent('Page.loadEventFired', sessionId);
  await s('Page.navigate', { url });
  await loaded;
  await s('Runtime.evaluate', {
    expression: 'document.fonts.ready.then(() => new Promise(r => setTimeout(r, 200)))',
    awaitPromise: true,
  });

  let h = height;
  if (fullPage) {
    const m = await s('Page.getLayoutMetrics');
    h = Math.ceil((m.cssContentSize || m.contentSize).height);
  }
  const { data } = await s('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: fullPage,
    clip: { x: 0, y: 0, width, height: h, scale: 1 },
  });
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, Buffer.from(data, 'base64'));
  await b.send('Target.closeTarget', { targetId });
  return { width, height: h, bytes: fs.statSync(out).size };
}

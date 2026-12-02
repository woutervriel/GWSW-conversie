// Viewport screenshot over CDP (Chrome's --screenshot captures beyond the viewport, which drops fixed layers
// when the page is scrolled). Usage: node tests/shot.mjs <url> <out.png> <W> <H> [waitMs] [js-to-eval-before-shot]
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [url, out, W = '1440', H = '900', wait = '6000', script] = process.argv.slice(2);
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn(CHROME, ['--headless=new', '--hide-scrollbars', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'fc-shot-'))}`,
  `--window-size=${W},${H}`, ...(process.env.STILL ? ['--force-prefers-reduced-motion'] : []), 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));

try {
  let page;
  for (let i = 0; i < 200 && !page; i++) {
    await sleep(100);
    page = await fetch(`http://127.0.0.1:${port}/json`).then(r => r.json()).then(l => l.find(t => t.type === 'page')).catch(() => null);
  }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r, { once: true }));
  let id = 0;
  const pending = new Map();
  ws.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    if (m.method === 'Runtime.consoleAPICalled' && /error|warn/.test(m.params.type)) console.error('console:', m.params.args.map(a => a.value ?? a.description).join(' '));
    if (m.method === 'Runtime.exceptionThrown') console.error('exception:', m.params.exceptionDetails.exception?.description);
    pending.get(m.id)?.(m);
  });
  const send = (method, params = {}) => new Promise(r => { pending.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url });
  await sleep(+wait);
  if (script) {
    const r = await send('Runtime.evaluate', { expression: script, awaitPromise: true, returnByValue: true });
    console.log(JSON.stringify(r.result?.result?.value ?? r.result));
  }
  const shot = send('Page.captureScreenshot', { format: 'png' });
  let timer;
  const timeout = new Promise((_, no) => { timer = setTimeout(() => no(new Error('screenshot timed out')), 60000); });
  const { result } = await Promise.race([shot, timeout]).finally(() => clearTimeout(timer));
  writeFileSync(out, Buffer.from(result.data, 'base64'));
  ws.close();
} finally {
  chrome.kill();
}

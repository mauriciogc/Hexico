// Captura de pantalla en tiempo real con Chrome sin ventana (CDP). Uso: node tools/shot.mjs URL salida.png [ancho alto] [acciones JSON]
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const [url, out, W = 1000, H = 640, acts = '[]'] = process.argv.slice(2);
const SP = process.env.SP || '/tmp';
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=9333', `--user-data-dir=${SP}/chrome-cdp`, `--window-size=${W},${H}`, '--use-angle=metal', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws;
for (let i = 0; i < 150; i++) { try { const j = await (await fetch('http://127.0.0.1:9333/json')).json(); const p = j.find(x => x.type === 'page'); if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); break; } } catch {} await sleep(150); }
await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(); const logs = [];
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result || m.error); pend.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') logs.push('EXC ' + JSON.stringify(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text)); if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') logs.push('ERR ' + m.params.args.map(a => a.value || a.description).join(' ')); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url });
await sleep(2500);
for (const a of JSON.parse(acts)) {
  if (a.eval) await send('Runtime.evaluate', { expression: a.eval, awaitPromise: true });
  if (a.move) await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: a.move[0], y: a.move[1] });
  if (a.click) { for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: a.click[0], y: a.click[1], button: 'left', clickCount: 1 }); }
  if (a.wait) await sleep(a.wait);
  if (a.shot) { const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(a.shot, Buffer.from(r.data, 'base64')); }
}
const r = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(out, Buffer.from(r.data, 'base64'));
console.log(logs.length ? logs.join('\n') : 'sin errores');
ws.close(); chrome.kill();

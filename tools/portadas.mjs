// Genera las portadas del mapa como archivos (img/portadas/<estado>.webp), para que el juego no las dibuje ni las
// guarde en el navegador. Uso (con `npm start` corriendo): node tools/portadas.mjs [CDMX VER …]  (sin estados = todos)
// Con una joya al centro: node tools/portadas.mjs PUE:pue_popo → img/portadas/pue_popo.webp (la usa la introducción).
// Volver a correrlo cuando cambien las joyas de un estado o su modelo.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
const args = process.argv.slice(2), joyas = args.filter(a => a.includes(':')).map(a => { const [e, c] = a.split(':'); return `${e.toUpperCase()}:${c}`; });
const solo = args.filter(a => !a.includes(':')).map(s => s.toUpperCase());
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=9334', `--user-data-dir=${tmpdir()}/islas-portadas`, '--window-size=1000,700', '--use-angle=metal', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws;
for (let i = 0; i < 60; i++) { try { const j = await (await fetch('http://127.0.0.1:9334/json')).json(); const p = j.find(x => x.type === 'page'); if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); break; } } catch {} await sleep(150); }
await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result || m.error); pend.delete(m.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async expr => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); return r.exceptionDetails ? { error: r.exceptionDetails.exception?.description || r.exceptionDetails.text } : r.result?.value; };
await send('Page.navigate', { url: 'http://localhost:5175/tools/portadas.html' });
for (let i = 0; i < 100 && !(await ev('window.listo === true')); i++) await sleep(200);
const todos = await ev('window.estados');
const lista = solo.length || joyas.length ? [...todos.filter(k => solo.includes(k)), ...joyas] : todos;
mkdirSync('img/portadas', { recursive: true });
for (const k of lista) {
  const url = await ev(`hacer(${JSON.stringify(k)})`);
  if (typeof url !== 'string' || !url.startsWith('data:image/webp')) { console.log('falló', k, JSON.stringify(url)); continue; }
  const buf = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(`img/portadas/${(k.split(':')[1] || k).toLowerCase()}.webp`, buf);
  console.log(k, Math.round(buf.length / 1024) + ' KB');
}
ws.close(); chrome.kill();

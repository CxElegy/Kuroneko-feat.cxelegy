// 通过 Chromium 远程调试口检查已发布的 Mac 包：猫页面画出来没、面板两页、0.6.3 的新东西。只读，不点任何会联网的按钮。
import fs from 'node:fs';
const out = process.argv[2] || 'shots', port = process.argv[3] || '9333', want = process.argv[4] || '0.6.3';
fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const res = { want, checks: [], targets: [] };
const ck = (name, ok, info) => { res.checks.push({ name, ok: !!ok, info: info ?? '' }); console.log(ok ? 'PASS' : 'FAIL', name, info ?? ''); };
async function list() { for (let i = 0; i < 20; i++) { try { return await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch { await sleep(1500); } } return null; }
function open(url) { return new Promise((ok, no) => { const ws = new WebSocket(url); let id = 0; const pend = new Map(); ws.onopen = () => ok({ send: (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); }), close: () => ws.close() }); ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } }; ws.onerror = no; }); }
const ev = async (c, expr) => { const r = await c.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); return r.result?.result?.value; };
const shot = async (c, name) => { const r = await c.send('Page.captureScreenshot', { format: 'png' }); if (r.result?.data) { fs.writeFileSync(`${out}/${name}.png`, Buffer.from(r.result.data, 'base64')); return r.result.data.length; } return 0; };
const t = await list();
if (!t) { ck('remote debugging port answers', false); fs.writeFileSync(`${out}/cdp-result.json`, JSON.stringify(res, null, 1)); process.exit(0); }
res.targets = t.map(x => ({ type: x.type, url: x.url.slice(0, 80), title: x.title }));
console.log(JSON.stringify(res.targets));
const pages = t.filter(x => x.type === 'page' && x.webSocketDebuggerUrl);
const panelT = pages.find(x => /panel/.test(x.url)), catT = pages.find(x => !/panel|gacha|update|install/.test(x.url));
ck('cat window exists', catT, catT?.url); ck('panel window exists', panelT, panelT?.url);
if (catT) {
  const c = await open(catT.webSocketDebuggerUrl);
  await c.send('Runtime.enable');
  const st = await ev(c, 'JSON.stringify({cat: typeof window.Cat, gl: !!document.querySelector("canvas"), w: innerWidth, h: innerHeight, err: document.title})');
  ck('cat page: Cat engine + canvas', st && JSON.parse(st).cat === 'object' && JSON.parse(st).gl, st);
  const px = await ev(c, `(()=>{const cv=document.querySelector('canvas');if(!cv)return 'nocanvas';const o=document.createElement('canvas');o.width=64;o.height=64;const x=o.getContext('2d');x.drawImage(cv,0,0,64,64);const d=x.getImageData(0,0,64,64).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>20)n++;return n})()`);
  const sz = await shot(c, 'cat-page');
  ck('cat page drew something (screenshot not tiny)', sz > 6000, `png b64 ${sz}, canvas non-transparent px of 4096: ${px}`);
  c.close();
}
if (panelT) {
  const c = await open(panelT.webSocketDebuggerUrl);
  await c.send('Runtime.enable'); await sleep(2500);
  await shot(c, 'panel-1-cat-corner');
  const a = await ev(c, `JSON.stringify({tab: document.querySelector('main')?.dataset.tab, fb: !!document.querySelector('#fbBtn'), fbVisible: !!(document.querySelector('#fbBtn')?.offsetParent), about: !!document.querySelector('#aboutBtn'), vis: !!(document.querySelector('#aboutBtn')?.offsetParent), banner: document.querySelector('.nk-h')?.innerText?.slice(0,40)})`);
  ck('panel: Cat Corner tab opens', a && JSON.parse(a).tab === 'neko', a);
  ck('panel: feedback + about-author buttons in footer', a && JSON.parse(a).fb && JSON.parse(a).about, a);
  await ev(c, `document.querySelector('[data-t=set]').click()`); await sleep(1800);
  await shot(c, 'panel-2-settings');
  const b = await ev(c, `JSON.stringify({tab: document.querySelector('main')?.dataset.tab, dive: [...document.querySelectorAll('#accs button')].map(x=>x.dataset.v).filter(v=>/^dive/.test(v)), coats: document.querySelectorAll('#coats button').length, accs: document.querySelectorAll('#accs button').length})`);
  ck('panel: Settings tab opens', b && JSON.parse(b).tab === 'set', b);
  ck('panel: 4 diving masks in the accessory list', b && JSON.parse(b).dive.length === 4, b);
  await ev(c, `document.querySelector('#aboutBtn').click()`); await sleep(800);
  const v = await ev(c, `document.querySelector('#aboutVer')?.innerText || ''`);
  ck('panel: About shows version ' + want, v && v.includes(want), v);
  await shot(c, 'panel-3-about');
  await ev(c, `document.querySelector('#fbBtn').click()`); await sleep(800);
  const f = await ev(c, `!!(document.querySelector('#fbCard')?.offsetParent)`);
  ck('panel: feedback card opens', f, String(f));
  await shot(c, 'panel-4-feedback');
  c.close();
}
fs.writeFileSync(`${out}/cdp-result.json`, JSON.stringify(res, null, 1));

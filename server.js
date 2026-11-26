import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { instanceApi } from './instances.js';
import { consoleProxy } from './console-proxy.js';
import { portRange } from './port-consoles.js';

const assets = new Map([
  ['/', ['index.html', 'text/html']], ['/style.css', ['style.css', 'text/css']],
  ['/app.js', ['app.js', 'text/javascript']], ['/address.js', ['address.js', 'text/javascript']]
]);
const host = process.env.HOST || '127.0.0.1', port = Number(process.env.PORT || 8080);
const origin = process.env.MOTHERSHIP_ORIGIN;
const range = process.env.CONSOLE_PORTS && portRange(process.env.CONSOLE_PORTS);
if (range && !origin) throw Error('CONSOLE_PORTS requires MOTHERSHIP_ORIGIN');
if (range && [port, Number(new URL(origin).port || 80)].some(p=>p>=range.first && p<=range.last)) throw Error('Dashboard and console ports overlap');
const proxy = origin ? consoleProxy(origin,process.env.CONSOLE_DOMAIN || 'kvm.lan',range) : null;
const api = instanceApi(process.env.DB_PATH || 'data/instances.sqlite',proxy);
const server = createServer(async (req, res) => {
  if (proxy && req.headers.host?.toLowerCase() !== proxy.dashboard) return proxy.forward(req,res,undefined,api.find);
  const path = req.url.split('?')[0];
  if (path.startsWith('/api/')) {
    if (proxy && req.headers.origin && req.headers.origin !== origin) return res.writeHead(403).end();
    try { await api.handle(req,res,path); } catch (error) { console.error(error); res.writeHead(500).end(); }
    return;
  }
  const asset = assets.get(path);
  if (!asset) { res.writeHead(404).end(); return; }
  try {
    const body = await readFile(new URL(`./public/${asset[0]}`, import.meta.url));
    res.writeHead(200, {'Content-Type': `${asset[1]}; charset=utf-8`}).end(body);
  } catch { res.writeHead(500).end(); }
}).listen(port, host, () => console.log(`JetKVM Mothership: http://${host}:${server.address().port}`));
server.on('upgrade',(req,socket,head) => {
  socket.on('error',()=>socket.destroy());
  if (!proxy) return socket.destroy();
  proxy.forward(req,socket,head,api.find);
});
if (range) for (let p=range.first;p<=range.last;p++) {
  const listener=createServer((req,res)=>proxy.forward(req,res,undefined,api.findPort,p));
  listener.on('upgrade',(req,socket,head)=>{
    socket.on('error',()=>socket.destroy()); proxy.forward(req,socket,head,api.findPort,p);
  });
  listener.listen(p,host);
}

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const assets = new Map([
  ['/', ['index.html', 'text/html']], ['/style.css', ['style.css', 'text/css']],
  ['/app.js', ['app.js', 'text/javascript']], ['/address.js', ['address.js', 'text/javascript']]
]);
const host = process.env.HOST || '127.0.0.1', port = Number(process.env.PORT || 8080);
createServer(async (req, res) => {
  const asset = assets.get(req.url.split('?')[0]);
  if (!asset) { res.writeHead(404).end(); return; }
  try {
    const body = await readFile(new URL(`./public/${asset[0]}`, import.meta.url));
    res.writeHead(200, {'Content-Type': `${asset[1]}; charset=utf-8`}).end(body);
  } catch { res.writeHead(500).end(); }
}).listen(port, host, () => console.log(`JetKVM Mothership: http://${host}:${port}`));

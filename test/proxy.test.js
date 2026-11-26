import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { networkInterfaces } from 'node:os';
import { once } from 'node:events';
import { startServer } from './server-fixture.js';

const ip = Object.values(networkInterfaces()).flat().find(x=>x.family==='IPv4' && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address))?.address;
test('console requests use the saved destination and stop after deletion', {skip:!ip && 'Requires a private LAN interface'}, async t => {
  const origin = 'http://dash.example:5009', dashboard = 'dash.example:5009';
  const server = await startServer(':memory:',{MOTHERSHIP_ORIGIN:origin,CONSOLE_DOMAIN:'console.example'});
  t.after(()=>server.stop());
  const device = http.createServer((req,res)=>{
    res.writeHead(200,{'X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; frame-ancestors 'none'",'Set-Cookie':'sid=one; Domain=console.example; HttpOnly'});
    res.end(req.url);
  });
  device.listen(0,ip); await once(device,'listening'); t.after(()=>device.close());
  device.on('upgrade',(req,socket)=>{
    socket.write('HTTP/1.1 101 Switching Protocols\r\nConnection: Upgrade\r\nUpgrade: websocket\r\n\r\n');
    socket.on('end',()=>socket.end());
  });
  const call = (host,path,method='GET',data,extra={})=>new Promise((resolve,reject)=>{
    const r=http.request(server.url,{path,method,headers:{host,'content-type':'application/json',...extra}},res=>{
      let body='';res.on('data',part=>body+=part);res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body}));
    });r.on('error',reject);r.end(data && JSON.stringify(data));
  });
  const address=`http://${ip}:${device.address().port}/console?x=1`;
  const added=await call(dashboard,'/api/instances','POST',{name:'Rack',address});
  const {consoleUrl,id}=JSON.parse(added.body), host=new URL(consoleUrl).host;
  const routed=await call(host,'/console?x=1');
  assert.equal(routed.body,'/console?x=1');assert.equal(routed.headers['content-security-policy'],`default-src 'self'; frame-ancestors ${origin}`);
  assert.deepEqual(routed.headers['set-cookie'],['sid=one; HttpOnly']);
  assert.equal((await call('unknown.example','/')).status,404);
  assert.equal((await call(host,'//somewhere.example/')).status,400);
  assert.equal((await call(dashboard,`/api/instances/${id}`,'DELETE',undefined,{origin:new URL(consoleUrl).origin})).status,403);
  const upgrade=http.request(server.url,{path:'/signaling',headers:{host,origin:new URL(consoleUrl).origin,connection:'Upgrade',upgrade:'websocket'}});
  const upgraded=once(upgrade,'upgrade');upgrade.end();
  const [,socket]=await upgraded;socket.resume();const disconnected=once(socket,'close');
  await call(dashboard,`/api/instances/${id}`,'PUT',{name:'New address',address:'http://127.0.0.1/'});
  await disconnected;
  assert.equal((await call(host,'/')).status,403);
  await call(dashboard,`/api/instances/${id}`,'DELETE'); assert.equal((await call(host,'/')).status,404);
});

import http from 'node:http';
import https from 'node:https';
import { lookup } from 'node:dns/promises';
import { BlockList, isIP } from 'node:net';
import { deviceUrl } from './public/address.js';
import { portCookies } from './port-consoles.js';

const lan = new BlockList();
for (const [ip,bits] of [['10.0.0.0',8],['172.16.0.0',12],['192.168.0.0',16]]) lan.addSubnet(ip,bits);
lan.addSubnet('fc00::',7,'ipv6');

function clean(headers) {
  const result = {...headers};
  for (const key of ['connection','keep-alive','proxy-authenticate','proxy-authorization','te','trailer','transfer-encoding','upgrade',...(headers.connection || '').toLowerCase().split(',').map(x=>x.trim())]) delete result[key];
  return result;
}

export function consoleProxy(origin, suffix, range) {
  const dash = new URL(origin);
  if (dash.origin !== origin || !['http:','https:'].includes(dash.protocol) || !/^(?:[a-z0-9]+(?:-[a-z0-9]+)*\.)+[a-z0-9]+$/.test(suffix) || /^device-\d+\./.test(dash.hostname)) throw Error('Invalid MOTHERSHIP_ORIGIN or CONSOLE_DOMAIN');
  const active = new Map();
  const jar = range && portCookies();
  const consoleOrigin = (id,port) => range ? `${dash.protocol}//${dash.hostname}:${port}` : `${dash.protocol}//device-${id}.${suffix}${dash.port ? ':'+dash.port : ''}`;
  function describe(record) {
    const target = new URL(deviceUrl(record.address));
    return {...record,consoleUrl:consoleOrigin(record.id,record.consolePort)+target.pathname+target.search+target.hash};
  }
  function invalidate(id) { for (const close of active.get(String(id)) || []) close(); }

  async function forward(req, downstream, head, find, listenerPort) {
    const ws = head !== undefined;
    const fail = status => {
      if (downstream.destroyed) return;
      if (ws) downstream.end(`HTTP/1.1 ${status} ${http.STATUS_CODES[status]}\r\nConnection: close\r\n\r\n`);
      else if (!downstream.headersSent) downstream.writeHead(status).end(); else downstream.destroy();
    };
    const host = req.headers.host?.toLowerCase();
    const route = range ? listenerPort : /^device-([1-9]\d*)\./.exec(host)?.[1];
    const publicOrigin = consoleOrigin(route,listenerPort);
    if (!route || dash.protocol+'//'+host !== publicOrigin) return fail(404);
    const record = find(route);
    if (!record) return fail(404);
    const id = String(record.id);
    if (!/^\/(?!\/)/.test(req.url) || req.url.includes('\\') || (ws && (req.headers.upgrade?.toLowerCase() !== 'websocket' || req.method !== 'GET'))) return fail(400);
    if (req.headers.origin && req.headers.origin !== publicOrigin) return fail(403);
    if (range && req.headers['sec-fetch-site'] === 'same-site' && !['navigate','nested-navigate'].includes(req.headers['sec-fetch-mode'])) return fail(403);
    if (!['GET','HEAD'].includes(req.method) && req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin') return fail(403);
    const target = new URL(deviceUrl(record.address));
    const name = target.hostname.replace(/^\[|\]$/g,'');
    if (name === dash.hostname || /^device-[0-9]+\./.test(name) && name.endsWith('.'+suffix)) return fail(403);
    let upstream, tunnel;
    const stop = () => { upstream?.destroy(); tunnel?.destroy(); downstream.destroy(); };
    try {
      const ip = isIP(name) ? name : (await lookup(name)).address;
      if (!lan.check(ip,isIP(ip)===6?'ipv6':'ipv4') || target.username || target.password) return fail(403);
      if (find(route)?.address !== record.address || downstream.destroyed) return fail(404);
      const headers = clean(req.headers); headers.host = target.host;
      if (jar) {
        const cookies = jar.get(listenerPort,headers.cookie);
        delete headers.cookie; if (cookies) headers.cookie = cookies;
      }
      for (const key of Object.keys(headers)) if (/^(forwarded$|x-forwarded-|x-real-ip$)/.test(key)) delete headers[key];
      if (headers.origin) headers.origin = target.origin;
      delete headers.referer;
      if (ws) Object.assign(headers,{connection:'Upgrade',upgrade:'websocket'});
      const secure = target.protocol === 'https:';
      upstream = (secure ? https : http).request({hostname:ip, port:target.port || (secure?443:80),servername:isIP(name)?undefined:name,method:req.method,path:req.url,headers,agent:false});
      if (!active.has(id)) active.set(id,new Set());
      active.get(id).add(stop);
      downstream.once('close',() => { active.get(id)?.delete(stop); if (!active.get(id)?.size) active.delete(id); upstream.destroy(); tunnel?.destroy(); });
      upstream.on('error',() => fail(502));
      upstream.setTimeout(60000,() => upstream.destroy(Error('Upstream timeout')));
      upstream.on('response', response => {
        if (ws) { response.destroy(); return fail(502); }
        const out = clean(response.headers);
        delete out['x-frame-options'];
        const policies = String(out['content-security-policy'] || '').split(',').map(p=>p.split(';').filter(d=>d.trim() && !/^frame-ancestors(?:\s|$)/i.test(d.trim())).concat(`frame-ancestors ${origin}`).join('; '));
        out['content-security-policy'] = policies.join(', ');
        if (out['set-cookie']) out['set-cookie'] = out['set-cookie'].map(c=>jar ? jar.set(listenerPort,c) : c.replace(/;\s*domain\s*=[^;]*/ig,'')).filter(Boolean);
        if (out.location) {
          let redirect;
          try { redirect = new URL(out.location,new URL(req.url,target.origin)); } catch {}
          if (redirect?.origin !== target.origin) { response.destroy(); return fail(502); }
          out.location = publicOrigin+redirect.pathname+redirect.search+redirect.hash;
        }
        downstream.writeHead(response.statusCode,out); response.on('error',stop); response.pipe(downstream);
      });
      upstream.on('upgrade',(response,socket,extra) => {
        if (!ws) { socket.destroy(); return fail(502); }
        tunnel = socket; socket.setTimeout(0); socket.on('error',stop); downstream.on('error',stop);
        const lines = ['HTTP/1.1 101 Switching Protocols','Connection: Upgrade','Upgrade: websocket'];
        for (const key of ['sec-websocket-accept','sec-websocket-protocol','sec-websocket-extensions']) if (response.headers[key]) lines.push(`${key}: ${response.headers[key]}`);
        downstream.write(lines.join('\r\n')+'\r\n\r\n');
        if (extra.length) downstream.write(extra); if (head.length) socket.write(head);
        socket.on('close',()=>downstream.destroy()); downstream.pipe(socket).pipe(downstream);
      });
      if (ws) upstream.end(); else req.pipe(upstream);
    } catch { fail(502); }
  }
  return {dashboard:dash.host,describe,invalidate,forward,range};
}

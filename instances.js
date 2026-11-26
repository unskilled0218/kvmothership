import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { deviceUrl } from './public/address.js';

export function instanceApi(path, proxy) {
  mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec('CREATE TABLE IF NOT EXISTS instances (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, address TEXT NOT NULL)');
  const list = db.prepare('SELECT id, name, address FROM instances ORDER BY id');
  const add = db.prepare('INSERT INTO instances(name,address) VALUES (?,?)');
  const edit = db.prepare('UPDATE instances SET name=?, address=? WHERE id=?');
  const remove = db.prepare('DELETE FROM instances WHERE id=?');

  const get = db.prepare('SELECT id, name, address FROM instances WHERE id=?');
  const range = proxy?.range;
  let lease, byPort;
  function allocate(id) {
    const used = new Set(db.prepare('SELECT port FROM console_ports').all().map(row=>row.port));
    for (let port=range.first;port<=range.last;port++) if (!used.has(port)) {
      db.prepare('INSERT INTO console_ports(port,device) VALUES (?,?)').run(port,id); return;
    }
    throw Error('Console port range exhausted');
  }
  if (range) {
    db.exec('CREATE TABLE IF NOT EXISTS console_ports(port INTEGER PRIMARY KEY, device INTEGER UNIQUE)');
    lease = db.prepare('SELECT port FROM console_ports WHERE device=?');
    byPort = db.prepare('SELECT i.* FROM instances i JOIN console_ports p ON i.id=p.device WHERE p.port=?');
    db.exec('BEGIN IMMEDIATE');
    try {
      for (const row of list.all()) {
        const current = lease.get(row.id);
        if (!current) allocate(row.id);
        else if (current.port<range.first || current.port>range.last) throw Error('CONSOLE_PORTS excludes a saved console port');
      }
      db.exec('COMMIT');
    } catch (e) { db.exec('ROLLBACK'); throw e; }
  }
  const describe = record => proxy ? proxy.describe(range ? {...record,consolePort:lease.get(record.id).port} : record) : record;
  async function handle(req, res, pathname) {
    const send = (status, json) => res.writeHead(status, {'Content-Type':'application/json', 'Cache-Control':'no-store'}).end(JSON.stringify(json));
    const match = /^\/api\/instances(?:\/([1-9]\d*))?$/.exec(pathname);
    if (!match) return send(404);
    const id = match[1];
    if (!id && req.method === 'GET') return send(200, list.all().map(describe));
    if (req.headers['sec-fetch-site'] === 'cross-site') return send(403);
    if (id && req.method === 'DELETE') { proxy?.invalidate(id); return send(remove.run(id).changes ? 204 : 404); }
    if (req.method !== (id ? 'PUT' : 'POST')) return send(405);
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') return send(415);
    const chunks = []; let length = 0;
    for await (const chunk of req) {
      length += chunk.length;
      if (length > 16384) return send(413);
      chunks.push(chunk);
    }
    let value;
    try { value = JSON.parse(Buffer.concat(chunks)); } catch { return send(400); }
    if (typeof value?.name !== 'string' || typeof value?.address !== 'string') return send(400);
    const name = value.name.trim(), address = value.address.trim();
    if (!name || name.length > 80 || !deviceUrl(address)) return send(400);
    const previous = id && get.get(id);
    if (id && !previous) return send(404);
    let savedId;
    db.exec('BEGIN IMMEDIATE');
    try {
      savedId = Number(id ?? add.run(name,address).lastInsertRowid);
      if (id) edit.run(name,address,id);
      if (range && (!previous || new URL(deviceUrl(previous.address)).origin !== new URL(deviceUrl(address)).origin)) {
        db.prepare('UPDATE console_ports SET device=NULL WHERE device=?').run(savedId);
        allocate(savedId);
      }
      db.exec('COMMIT');
    } catch (error) { db.exec('ROLLBACK'); if (error.message==='Console port range exhausted') return send(409,{error:error.message}); throw error; }
    if (id && previous.address !== address) proxy?.invalidate(id);
    return send(id ? 200 : 201, describe({id:savedId,name,address}));
  }
  return {handle,find:id=>get.get(id),findPort:port=>byPort.get(port)};
}

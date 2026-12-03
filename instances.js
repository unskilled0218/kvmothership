import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { deviceUrl } from './public/address.js';

export function instanceApi(path) {
  mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec('CREATE TABLE IF NOT EXISTS instances (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, address TEXT NOT NULL)');
  const list = db.prepare('SELECT id, name, address FROM instances ORDER BY id');
  const add = db.prepare('INSERT INTO instances(name,address) VALUES (?,?)');
  const edit = db.prepare('UPDATE instances SET name=?, address=? WHERE id=?');
  const remove = db.prepare('DELETE FROM instances WHERE id=?');

  const get = db.prepare('SELECT id, name, address FROM instances WHERE id=?');
  async function handle(req, res, pathname) {
    const send = (status, json) => res.writeHead(status, {'Content-Type':'application/json', 'Cache-Control':'no-store'}).end(JSON.stringify(json));
    const match = /^\/api\/instances(?:\/([1-9]\d*))?$/.exec(pathname);
    if (!match) return send(404);
    const id = match[1];
    if (!id && req.method === 'GET') return send(200, list.all());
    if (req.headers['sec-fetch-site'] === 'cross-site') return send(403);
    if (id && req.method === 'DELETE') return send(remove.run(id).changes ? 204 : 404);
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
      db.exec('COMMIT');
    } catch (error) { db.exec('ROLLBACK'); throw error; }
    return send(id ? 200 : 201, {id:savedId,name,address});
  }
  return {handle};
}

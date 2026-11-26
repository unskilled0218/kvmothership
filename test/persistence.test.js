import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startServer } from './server-fixture.js';

test('committed edits and removals survive a server restart', async () => {
  const dir = await mkdtemp(join(tmpdir(),'mothership-'));
  const path = join(dir,'instances.sqlite');
  let server = await startServer(path);
  const request = (method,id='',data) => fetch(`${server.url}/api/instances${id}`, {method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  try {
    const create = async name => (await request('POST','',{name,address:'192.168.0.9'})).json();
    const first = await create('First'), second = await create('Second');
    const change = {name:'Renamed',address:'https://proxy.example:8443/kvm'};
    assert.equal((await request('PUT',`/${first.id}`,change)).status,200);
    assert.equal((await request('PUT',`/${first.id}`,{...change,address:'invalid'})).status,400);
    assert.equal((await request('DELETE',`/${second.id}`)).status,204);
    await server.stop(); server = await startServer(path);
    assert.deepEqual(await (await request('GET')).json(),[{id:first.id,...change}]);
    assert.equal((await request('PUT',`/${second.id}`,change)).status,404);
  } finally { await server.stop(); await rm(dir,{recursive:true,force:true}); }
});

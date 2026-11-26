import test from 'node:test';
import assert from 'node:assert/strict';
import { portCookies } from '../port-consoles.js';
import { startServer } from './server-fixture.js';
import { mkdtemp,rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('host-wide cookies cannot be replayed under a different device or cookie name',()=>{
  const jar=portCookies();
  const issued=jar.set(5110,'sid=secret; Path=/; Domain=example.org');
  assert.match(issued,/HttpOnly/);assert.doesNotMatch(issued,/secret|Domain/i);
  const cookie=issued.split(';')[0];
  assert.equal(jar.get(5110,'dashboard=private; '+cookie),'sid=secret');
  assert.equal(jar.get(5111,cookie),'');
  assert.equal(jar.get(5111,cookie.replace('km5110','km5111')),'');
  assert.equal(jar.get(5110,cookie.replace('_sid','_other')),'');
});

test('existing devices retain ports on restart; changing destinations retires the old origin',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'console-ports-')), db=join(dir,'test.db');
  let server=await startServer(db);
  t.after(async()=>{await server.stop();await rm(dir,{recursive:true,force:true});});
  const options={PORT:'45469',MOTHERSHIP_ORIGIN:'http://127.0.0.1:45469',CONSOLE_PORTS:'45470-45471'};
  const call=(method,path='',data)=>fetch(server.url+'/api/instances'+path,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  const entry=addr=>({name:'Device',address:addr});
  await call('POST','',entry('192.168.0.9'));
  async function restart(){await server.stop();server=await startServer(db,options);}
  await restart();const [row]=await(await call('GET')).json();assert.equal(row.consolePort,45470);
  await restart();assert.equal((await(await call('GET')).json())[0].consoleUrl,row.consoleUrl);
  const changed=await(await call('PUT','/'+row.id,entry('192.168.0.5'))).json();assert.equal(changed.consolePort,45471);
  assert.equal((await fetch(row.consoleUrl)).status,404);
  assert.equal((await fetch(changed.consoleUrl,{headers:{origin:'http://127.0.0.1:45470'}})).status,403);
  assert.equal((await call('POST','',entry('192.168.0.6'))).status,409);
  assert.equal((await(await call('GET')).json()).length,1);
});

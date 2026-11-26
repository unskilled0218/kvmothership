import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createInterface } from 'node:readline';

export async function startServer(dbPath, env = {}) {
  const child = spawn(process.execPath, ['server.js'], {env:{...process.env,MOTHERSHIP_ORIGIN:'',CONSOLE_PORTS:'',PORT:'0',...env,HOST:'127.0.0.1',DB_PATH:dbPath},stdio:['ignore','pipe','inherit']});
  const lines = createInterface({input:child.stdout});
  const closed = once(child,'exit');
  const url = await Promise.race([once(lines,'line').then(([line]) => line.split(' ').at(-1)),closed.then(() => { throw new Error('Server exited before listening'); })]);
  return {url, async stop() { child.kill(); await closed; }};
}

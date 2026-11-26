import { constants as C, openSync, closeSync, fstatSync, fchownSync, fchmodSync } from 'node:fs';

function prepare(path, directory, uid, gid) {
  let fd;
  try {
    fd = openSync(path, C.O_RDONLY | C.O_NOFOLLOW | C.O_NONBLOCK | (directory ? C.O_DIRECTORY : 0));
  } catch (error) {
    if (!directory && error.code === 'ENOENT') return;
    throw error;
  }
  try {
    const stat = fstatSync(fd);
    if (!directory && (!stat.isFile() || stat.nlink !== 1)) throw new Error(`Expected a regular, unlinked-to file: ${path}`);
    if (stat.uid !== uid || stat.gid !== gid) fchownSync(fd, uid, gid);
    const required = directory ? 0o700 : 0o600;
    if ((stat.mode & required) !== required) fchmodSync(fd, (stat.mode & 0o777) | required);
  } finally { closeSync(fd); }
}

try {
  const identity = process.argv[2] ?? '';
  if (!/^[1-9]\d*:[1-9]\d*$/.test(identity)) throw new Error('Expected a positive numeric UID:GID');
  const [uid,gid] = identity.split(':').map(Number);
  if (Math.max(uid,gid) > 4294967294) throw new Error('UID or GID is out of range');
  prepare('/data', true, uid, gid);
  for (const suffix of ['', '-journal', '-wal', '-shm']) prepare(`/data/instances.sqlite${suffix}`, false, uid, gid);
} catch (error) {
  console.error(`Could not prepare SQLite storage: ${error.message}`);
  process.exitCode = 1;
}

import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

// A browser sends its entire host cookie jar to every port. Only decode values
// issued by this process for the particular console origin and cookie name.
export function portCookies() {
  const key = randomBytes(32);
  const aad = (scope,name) => Buffer.from(JSON.stringify([scope,name]));
  return {
    set(scope, line) {
      const [pair,...attrs] = line.split(';');
      const eq = pair.indexOf('=');
      if (eq < 1) return null;
      const name = pair.slice(0,eq), value = pair.slice(eq+1);
      const kept = attrs.filter(a=>!/^\s*(?:domain\s*=|httponly\s*$)/i.test(a));
      const nonce=randomBytes(12), cipher=createCipheriv('aes-256-gcm',key,nonce);
      cipher.setAAD(aad(scope,name));
      const encrypted=Buffer.concat([cipher.update(value,'utf8'),cipher.final()]);
      const wrapped=Buffer.concat([nonce,cipher.getAuthTag(),encrypted]).toString('base64url');
      return [`km${scope}_${name}=${wrapped}`, ...kept,' HttpOnly'].join(';');
    },
    get(scope, header='') {
      const prefix = `km${scope}_`, pairs = [];
      for (const raw of header.split(';')) {
        const pair = raw.trim(), eq = pair.indexOf('=');
        if (!pair.startsWith(prefix) || eq<=prefix.length) continue;
        const name=pair.slice(prefix.length,eq), data=Buffer.from(pair.slice(eq+1),'base64url');
        if (data.length<28) continue;
        try {
          const cipher=createDecipheriv('aes-256-gcm',key,data.subarray(0,12));
          cipher.setAAD(aad(scope,name)); cipher.setAuthTag(data.subarray(12,28));
          pairs.push(`${name}=${Buffer.concat([cipher.update(data.subarray(28)),cipher.final()]).toString()}`);
        } catch { /* Ignore forged or expired credentials. */ }
      }
      return pairs.join('; ');
    }
  };
}

export function portRange(value) {
  if (!/^\d+-\d+$/.test(value)) throw Error('Expected CONSOLE_PORTS=start-end');
  const [first,last] = value.split('-').map(Number);
  if (first<1024 || last>65535 || last<first || last-first>=256) throw Error('Invalid console port range (1–256 unprivileged ports required)');
  return {first,last};
}

export function deviceUrl(value) {
  const ip = value.trim();
  if (/^https?:\/\/[^/\\?#\s]/i.test(ip) && !/[\s\\]/.test(ip)) {
    try { return new URL(ip).href; } catch { return null; }
  }
  const octets = ip.split('.');
  if (octets.length === 4 && octets.every(n => /^(0|[1-9]\d{0,2})$/.test(n) && Number(n) <= 255)) return `http://${ip}/`;
  const host = ip.startsWith('[') && ip.endsWith(']') ? ip.slice(1, -1) : ip;
  if (!host.includes(':') || !/^[\da-f:.]+$/i.test(host)) return null;
  try { return new URL(`http://[${host}]/`).href; } catch { return null; }
}

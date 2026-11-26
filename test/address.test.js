import test from 'node:test';
import assert from 'node:assert/strict';
import { deviceUrl } from '../public/address.js';

test('forms HTTP URLs from IPv4 and IPv6 literals', () => {
  assert.equal(deviceUrl(' 192.168.1.42 '), 'http://192.168.1.42/');
  for (const address of ['2001:db8::1', '[2001:db8::1]']) assert.equal(deviceUrl(address), 'http://[2001:db8::1]/');
});
test('rejects incomplete, ambiguous and nonliteral destinations', () => {
  for (const value of ['', '127.1', '0x7f000001', '192.168.01.1', '192.168.1.999', 'http://10.0.0.1', 'host.lan', '10.0.0.1/path', 'user@10.0.0.1', '[::1]:80', ':::']) assert.equal(deviceUrl(value), null, value);
});

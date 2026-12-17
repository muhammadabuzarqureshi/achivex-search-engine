const { test } = require('node:test');
const assert = require('node:assert/strict');
const { isPublicAddress } = require('../lib/safe-fetch');
const { auditCode } = require('../lib/code-audit');
const { highlight, toText } = require('../lib/text');

test('address ranges', () => {
  ['8.8.8.8', '93.184.216.34', '2606:4700::1111'].forEach(a => assert.equal(isPublicAddress(a), true, a));
  ['127.0.0.1', '10.1.2.3', '172.31.0.1', '192.168.1.1', '100.64.0.1', '0.0.0.0', '::1', 'fe80::1', 'fd00::1',
    '::ffff:10.0.0.1', '64:ff9b::7f00:1', '2002:7f00:1::'].forEach(a => assert.equal(isPublicAddress(a), false, a));
});

test('code checks find risky lines and ignore plain ones', () => {
  const names = code => auditCode(code).findings.map(f => f.name);
  assert.deepEqual(names('db.query("SELECT * FROM t WHERE id = " + id)'), ['SQL built from strings']);
  assert.deepEqual(names('cur.execute(f"SELECT * FROM t WHERE id={x}")'), ['Python f-string in SQL']);
  assert.deepEqual(names('while True:'), ['Endless loop']);
  assert.deepEqual(names('db.query("SELECT * FROM t WHERE id = ?", [id])'), []);
});

test('highlighting escapes the text around the marks', () => {
  assert.equal(highlight('a & b <b>amp</b>', ['amp']), 'a &amp; b &lt;b&gt;<mark class="highlight">amp</mark>&lt;/b&gt;');
});

test('toText accepts anything', () => {
  assert.equal(toText(['a', 'b']), 'a');
  assert.equal(toText({ a: 1 }), '');
  assert.equal(toText(undefined), '');
});

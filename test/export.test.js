const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const app = require('../server');
const config = require('../config');
const store = require('../lib/store');

test('export requires an enabled key and a bearer header', async t => {
  const original = config.adminKey;
  t.after(() => { config.adminKey = original; });
  const read = t.mock.method(store, 'read', () => ({ products: [] }));
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const url = 'http://127.0.0.1:' + server.address().port + '/api/admin/export';
  config.adminKey = undefined;
  assert.equal((await fetch(url)).status, 403);
  config.adminKey = 'test-only';
  assert.equal((await fetch(url + '?key=test-only')).status, 403);
  assert.equal(read.mock.callCount(), 0);
  const response = await fetch(url, { headers: { Authorization: 'Bearer test-only' } });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { products: [] });
});

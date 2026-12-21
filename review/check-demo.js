const assert = require('node:assert/strict'),
  api = require('node:vm').runInNewContext(
    require('fs').readFileSync(__dirname + '/dist/demo.js', 'utf8') + ';demo',
    { structuredClone, URL },
  );
const get = (p) => api.request('GET', '/api/' + p).data,
  post = (p, b) => api.request('POST', '/api/' + p, b);
assert.equal(get('reports/gst-reconciliation').mismatchCount, 0);
assert.deepEqual(
  Array.from(get('orders?from=2022-01-01&to=2022-01-31'), (o) => o.id),
  [1004, 1003, 1002],
);
assert.ok(api.invoice(1004).includes('2194.50'));
assert.equal(api.request('GET', '/api/admin/export').status, 404);
const stock = () => get('products').find((p) => p.id === 11).sellable;
assert.equal(stock(), 1);
const items = [{ id: 11, qty: 1 }];
assert.equal(post('pricing/preview', { items }).status, 200);
const balance = () => get('customers').customers[0].balance;
const before = balance();
assert.equal(post('orders', { items: [{ id: 11, qty: 0 }] }).status, 400);
let r = post('orders', { items, paymentMode: 'khata', customerId: 1 });
assert.equal(r.status, 201);
assert.equal(stock(), 0);
assert.ok(balance() > before);
assert.equal(post('orders', { items }).status, 409);
for (const s of [200, 400])
  assert.equal(post('orders/' + r.data.id + '/cancel', {}).status, s);
assert.equal(stock(), 1);
assert.equal(balance(), before);
assert.equal(post('customers/1/settle', { amount: '500' }).status, 201);
assert.equal(balance(), Math.round((before - 500) * 100) / 100);
assert.ok(get('reports/dashboard').summary);
console.log('demo checks pass');

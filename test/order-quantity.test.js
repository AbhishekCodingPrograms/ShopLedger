const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const app = require('../server');
const store = require('../lib/store');
const seed = require('../data/db.json');

test('pending order 1007 restores both products exactly once', () => {
  const orders = require('../lib/orders');
  const db = structuredClone(seed);
  const order = orders.get(db, 1007);
  const expected = structuredClone(db.products);
  for (const item of order.items) {
    expected.find(p => p.id === item.id).stock += item.qty;
  }
  assert.equal(orders.cancel(db, order.id).ok, true);
  assert.deepEqual(db.products, expected);
  assert.equal(orders.cancel(db, order.id).ok, false);
  assert.deepEqual(db.products, expected);
});

async function checkout(t) {
  const db = structuredClone(seed);
  t.mock.method(store, 'read', () => db);
  const write = t.mock.method(store, 'write', () => {});
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  async function post(items) {
    return fetch('http://127.0.0.1:' + server.address().port + '/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, paymentMode: 'khata', customerId: 1 })
    });
  }
  return { db, write, post };
}

test('invalid quantities reject the entire order without a debit, stock change or save', async t => {
  const { db, write, post } = await checkout(t);
  for (const qty of [0, -1, 1.5, 'abc', '2x', '1.5', '0', '-1', '', '   ', '2e1', true, false, null, undefined]) {
    for (const items of [[{ id: 2, qty }], [{ id: 1, qty: 1 }, { id: 2, qty }]]) {
      const response = await post(items);
      assert.equal(response.status, 400, JSON.stringify(items));
      assert.equal(write.mock.callCount(), 0);
      assert.deepEqual(db, seed);
    }
  }
});

test('whole quantities deduct exactly the ordered units', async t => {
  const { db, write, post } = await checkout(t);
  const items = [{ id: 1, qty: 2 }, { id: 2, qty: 3 }];
  const response = await post(items);
  assert.equal(response.status, 201);
  assert.equal(write.mock.callCount(), 1);
  const expected = structuredClone(seed.products);
  for (const item of items) expected.find(p => p.id === item.id).stock -= item.qty;
  assert.deepEqual(db.products, expected);
  assert.deepEqual(db.orders.at(-1).items.map(i => i.qty), [2, 3]);
});

test('digit strings and integers in one order deduct and persist as numbers', async t => {
  const { db, post } = await checkout(t);
  const items = [{ id: 1, qty: '2' }, { id: 2, qty: 1 }];
  const response = await post(items);
  assert.equal(response.status, 201);
  assert.deepEqual(db.orders.at(-1).items.map(i => i.qty), [2, 1]);
  for (const { id, qty } of items) {
    const before = seed.products.find(p => p.id === id);
    assert.equal(db.products.find(p => p.id === id).stock, before.stock - Number(qty));
  }
});

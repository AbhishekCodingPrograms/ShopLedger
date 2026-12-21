const test = require('node:test');
const assert = require('node:assert').strict;
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

const product = { id: 1, sku: 'A1', name: 'Rice', hsn: '1006', price: 80 };
const line = qty => ({ ...product, qty });

for (const [stock, reserved] of [[1, 0], [4, 3]]) {
  const p = { ...product, stock, reserved };
  const check = qty => inventory.check([p], [line(qty)]).ok;
  const label = 'stock ' + stock + ', reserved ' + reserved;

  test('accepts qty 1 with ' + label, () => {
    assert.equal(inventory.getSellableStock(p), 1);
    assert.equal(check(1), true);
  });

  test('rejects qty 2 with ' + label, () => {
    assert.equal(check(2), false);
  });

  test('CURRENT BEHAVIOUR: accepts qty 0 with ' + label, () => {
    assert.equal(check(0), true);
  });
}

test('cancellation restores physical stock and preserves reservations', () => {
  const p = { ...product, stock: 8, reserved: 3 };
  const order = { id: 101, status: 'pending', items: [line(2)] };
  const db = { products: [p], orders: [order] };
  const snapshot = () => ({ stock: p.stock, reserved: p.reserved });

  assert.deepEqual(snapshot(), { stock: 8, reserved: 3 });
  inventory.reserve(db.products, order.items);
  assert.deepEqual(snapshot(), { stock: 6, reserved: 3 });
  assert.equal(orders.cancel(db, order.id).ok, true);
  assert.equal(order.status, 'cancelled');
  assert.deepEqual(snapshot(), { stock: 8, reserved: 3 });
});

test('combined lines can exhaust sellable stock but cannot exceed it', () => {
  const products = [{ ...product, stock: 5, reserved: 2 }];
  assert.equal(inventory.check(products, [line(2), line(2)]).ok, false);
  assert.equal(inventory.check(products, [line(1), line(2)]).ok, true);
  assert.equal(inventory.check(products, [line(3)]).ok, true);
});

test('the last sellable unit can be sold', () => {
  const products = [{ ...product, stock: 4, reserved: 3 }];
  assert.equal(inventory.check(products, [line(1)]).ok, true);
});

test('cancelling twice restores the last unit exactly once', () => {
  const p = { ...product, stock: 4, reserved: 3 };
  const order = { id: 102, status: 'pending', items: [line(1)] };
  const db = { products: [p], orders: [order] };
  inventory.reserve(db.products, order.items);
  assert.equal(inventory.check(db.products, order.items).ok, false);
  assert.equal(orders.cancel(db, order.id).ok, true);
  assert.deepEqual([p.stock, p.reserved], [4, 3]);
  assert.equal(orders.cancel(db, order.id).ok, false);
  assert.deepEqual([p.stock, p.reserved], [4, 3]);
});

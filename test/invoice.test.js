const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const reports = require('../lib/reports');
const db = require('../data/db.json');

test('all eight sample invoices reconcile with checkout', () => {
  const result = reports.getGstReconciliation(db);
  assert.equal(result.totalChecked, 8);
  assert.equal(result.mismatchCount, 0);
});

for (const [id, discount, tax, total, lines] of [
  [1002, 102, 45.90, 963.90, [[5, 28.80], [5, 17.10]]],
  [1004, 150, 104.50, 2194.50, [[5, 104.50]]],
  [1003, 50, 49.35, 399.35, [[12, 27.30], [18, 22.05]]]
]) {
  test('invoice matches ledger for order #' + id, () => {
    const order = db.orders.find(o => o.id === id);
    const figures = invoice.computeInvoiceFigures(order);
    assert.equal(figures.subtotal, order.subtotal);
    assert.equal(figures.discount, discount);
    assert.equal(figures.tax, tax);
    assert.equal(figures.total, total);
    assert.deepEqual(figures.rows.map(r => [r.gstPercent, r.lineTax]), lines);
    assert.equal(Math.round((figures.cgst + figures.sgst) * 100), Math.round(tax * 100));
    const html = invoice.render(order);
    assert.ok(html.includes('Invoice Total</td><td class="r">₹' + total.toFixed(2)));
    assert.doesNotMatch(html, /Accountant Reconciliation Notice/);
  });
}

test('reconciliation still flags an incorrect ledger total', () => {
  const order = db.orders.find(o => o.id === 1002);
  const result = reports.getGstReconciliation({ orders: [{ ...order, total: order.total + 1 }] });
  assert.equal(result.rows[0].delta, -1);
  assert.equal(result.mismatchCount, 1);
});

const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');
const dates = require('../lib/dates');
const ledger = require('../lib/ledger');
const db = require('../data/db.json');

test('history is newest first across months and years', () => {
  assert.deepEqual(orders.list(db).map(o => o.id),
    [1008, 1007, 1006, 1005, 1004, 1003, 1002, 1001]);
});

test('January 2022 and mixed-format ranges include both endpoints', () => {
  const ids = (from, to) => orders.list(db, { from, to }).map(o => o.id);
  assert.deepEqual(ids('2022-01-01', '2022-01-31'), [1004, 1003, 1002]);
  assert.deepEqual(ids('28/12/2021', '2022-01-05'), [1002, 1001]);
  assert.deepEqual(ids('2022-03-04'), [1008, 1007]);
  assert.deepEqual(ids(null, '05/01/2022'), [1002, 1001]);
});

test('fiscal year changes in April', () => {
  assert.equal(dates.getFiscalYear('31/03/2022'), 'FY21-22');
  assert.equal(dates.getFiscalYear('2022-04-01'), 'FY22-23');
});

test('Meera Joshi settlement adds numeric amounts and preserves paise', () => {
  const copy = structuredClone(db);
  const customer = copy.customers.find(c => c.name === 'Meera Joshi');
  assert.equal(customer.totalSettled, 1200);
  assert.equal(customer.balance, 1232.01);
  const result = ledger.recordSettlement(copy, customer.id, '500');
  assert.equal(result.settlement.amount, 500);
  assert.equal(customer.totalSettled, 1700);
  assert.equal(customer.balance, 732.01);
  assert.equal(ledger.listCustomers(copy).find(c => c.id === customer.id).balance, 732.01);
});

test('invalid payment leaves the ledger unchanged', () => {
  const copy = structuredClone(db);
  for (const amount of ['oops', true, [500], '0.001', Infinity, -1, 0]) {
    assert.equal(ledger.recordSettlement(copy, 1, amount).ok, false);
  }
  assert.deepEqual(copy, db);
});

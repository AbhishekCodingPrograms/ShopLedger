// Exercise the real JSON store in an isolated copy, including a process restart.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { fork } = require('node:child_process');
const { once } = require('node:events');

if (process.argv[2] === '--serve') {
  const server = require('./server').listen(0, '127.0.0.1', () =>
    process.send(server.address().port),
  );
  process.on('disconnect', () => server.close());
} else {
  verify().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}

async function verify() {
  const root = path.resolve(__dirname, '..');
  const dir = fs.mkdtempSync(path.join(root, '.review-'));
  const fixture = fs.readFileSync(path.join(root, 'data/db.json'));
  let child, base;
  async function start() {
    child = fork(path.join(dir, 'check.js'), ['--serve'], { cwd: dir });
    const [port] = await Promise.race([
      once(child, 'message'),
      once(child, 'exit').then(() => { throw Error('Server exited before startup'); }),
    ]);
    base = 'http://127.0.0.1:' + port;
  }
  async function stop() {
    if (!child || child.exitCode !== null || child.signalCode) return;
    const exit = once(child, 'exit');
    child.disconnect();
    await exit;
  }
  async function api(route, body, expected = 200) {
    const res = await fetch(
      base + '/api/' + route,
      body && {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      },
    );
    assert.equal(res.status, expected, route);
    return res.json();
  }
  async function state() {
    const p = (await api('products')).find((p) => p.sku === 'SPC-001');
    const c = (await api('customers')).customers.find((c) => c.id === 1);
    return [p.stock, p.reserved, p.sellable, c.balance];
  }
  try {
    for (const file of ['config.js', 'server.js', 'routes', 'lib']) {
      fs.cpSync(path.join(root, file), path.join(dir, file), {
        recursive: true,
      });
    }
    fs.copyFileSync(__filename, path.join(dir, 'check.js'));
    fs.mkdirSync(path.join(dir, 'data'));
    const db = path.join(dir, 'data/db.json');
    fs.writeFileSync(db, fixture);
    await start();
    const initial = await state();
    assert.deepEqual(initial, [4, 3, 1, 1232.01]);
    const cart = {
      customerId: 1,
      paymentMode: 'khata',
      status: 'pending',
      items: [{ id: 11, qty: 1 }],
    };
    await api(
      'orders',
      { ...cart, items: [...cart.items, { id: 1, qty: 1.5 }] },
      400,
    );
    assert.deepEqual(fs.readFileSync(db), fixture);
    console.log('PASS Invalid second line rejected. Database bytes unchanged.');
    const order = await api('orders', cart, 201);
    assert.equal(order.total, 246.4);
    assert.deepEqual(await state(), [3, 3, 0, 1478.41]);
    await api('orders', cart, 409);
    const invoice = await fetch(base + '/orders/' + order.id + '/invoice');
    assert.equal(invoice.status, 200);
    assert.match(await invoice.text(), /Invoice Total.*?₹246\.40/);
    assert.equal((await api('reports/gst-reconciliation')).mismatchCount, 0);
    console.log(
      'PASS Last unit sold on credit. Invoice 246.40. Repeat sale blocked.',
    );
    await stop();
    await start();
    assert.deepEqual(await state(), [3, 3, 0, 1478.41]);
    const cancel = 'orders/' + order.id + '/cancel';
    await api(cancel, {});
    assert.deepEqual(await state(), initial);
    const restored = fs.readFileSync(db);
    await api(cancel, {}, 400);
    assert.deepEqual(fs.readFileSync(db), restored);
    console.log(
      'PASS Restart preserved the sale. Cancellation restored stock and credit once.',
    );
    await api('customers/1/settle', { amount: '500' }, 201);
    assert.deepEqual(await state(), [4, 3, 1, 732.01]);
    assert.deepEqual(
      (await api('orders?from=2022-01-01&to=2022-01-31')).map((o) => o.id),
      [1004, 1003, 1002],
    );
    console.log(
      'PASS Payment leaves 732.01 due. January orders are 1004, 1003, 1002.',
    );
  } finally {
    await stop();
    fs.rmSync(dir, { recursive: true, force: true });
    assert.deepEqual(fs.readFileSync(path.join(root, 'data/db.json')), fixture);
  }
}

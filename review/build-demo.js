const fs = require('fs'),
  read = (p) => fs.readFileSync(p, 'utf8'),
  write = (p, x) => fs.writeFileSync('review/dist/' + p, x);
process.chdir(require('node:path').resolve(__dirname, '..'));
fs.mkdirSync('review/dist', { recursive: true });
const config = require('../config');
// Refuse a modified fixture before using the sample catalog in any public output.
const hash = require('node:crypto')
  .createHash('sha256')
  .update(read('data/db.json').replace(/\r\n/g, '\n'))
  .digest('hex');
if (hash !== '5eb8a81a552ca87e4d0a1a5c78ae0312af93e45cb70f490470a761460c141b09')
  throw Error('Use a clean sample catalog');
const products = require('../data/db.json').products.map(
  ({ id, sku, name, hsn, price, unit, category }) => ({
    id,
    sku,
    name,
    hsn,
    price,
    unit,
    category,
    stock: id === 11 ? 4 : id === 6 ? 1 : 25,
    reserved: id === 11 ? 3 : 0,
    reorderLevel: 5,
  }),
);
const seed = {
  products,
  customers: [1, 2, 3].map((id) => ({
    id,
    name: 'Demo account ' + id,
    phone: 'Demo only',
    type: id === 2 ? 'Wholesale' : 'Retail',
    creditLimit: 10000,
    openingBalance: 500,
    totalSettled: 0,
    totalBilled: 0,
    balance: 500,
  })),
  orders: [],
  settlements: [],
  auditLog: [],
  nextOrderId: 1001,
  nextSettlementId: 501,
};
for (const [i, [id, qty, coupon]] of [
  [2, 2, 'WELCOME'],
  [1, 2, 'SAVE10'],
  [8, 3, 'FLAT50'],
  [5, 2, 'SAVE10'],
  [3, 1, ''],
  [7, 2, ''],
  [6, 2, ''],
  [9, 1, ''],
].entries()) {
  const { sku, name, hsn, price } = products[id - 1],
    items = [{ id, qty, sku, name, hsn, price }],
    c = seed.customers[i % 3];
  let order = require('../lib/orders').add(seed, {
    date: [
      '28/12/2021',
      '05/01/2022',
      '14/01/2022',
      '30/01/2022',
      '02/02/2022',
      '18/02/2022',
      '04/03/2022',
      '15/03/2022',
    ][i],
    customer: c.name,
    customerId: c.id,
    paymentMode: i === 0 ? 'khata' : 'cash',
    status: i === 6 ? 'pending' : 'completed',
    coupon,
    items,
    ...require('../lib/pricing').computeTotals(items, coupon),
  });
  if (i === 0)
    require('../lib/ledger').chargeOrderToKhata(seed, c.id, order.total);
}
let js =
  'const demo=(()=>{const seed=' +
  JSON.stringify(seed) +
  ';const config=' +
  JSON.stringify({
    tax: config.tax,
    coupons: config.coupons,
    inventory: config.inventory,
    shop: {
      name: 'ShopLedger Demo • Sample invoice only',
      address: 'Fictional workshop store',
      phone: 'Demo',
      gstin: 'DEMO ONLY',
      stateCode: 'Maharashtra',
    },
  }) +
  ';const modules={};\n';
for (const file of [
  'inventory',
  'orders',
  'pricing',
  'coupons',
  'tax',
  'dates',
  'reports',
  'ledger',
  'invoice',
]
  .map((x) => 'lib/' + x)
  .concat([
    'routes/products',
    'routes/orders',
    'routes/customers',
    'routes/reports',
  ])) {
  let code = read(file + '.js');
  if (file === 'routes/reports')
    code =
      code.split("router.get('/admin/export'")[0] + 'module.exports=router;';
  js +=
    'modules[' +
    JSON.stringify(file) +
    ']=function(module,exports,require){\n' +
    code +
    '\n};\n';
}
write('demo.js', js + read('review/runtime.txt'));
let html = read('public/index.html')
  .replace('css/style.css', 'style.css')
  .replace('v0.8.4', 'Workshop demo')
  .replace(/Corner Shop.*Pune/, 'Sample data only · Changes stay in this tab')
  .replace(
    /<span class="meta-chip".*<\/span>/,
    '<button id="reset-demo" class="alert-chip">Reset demo</button>',
  )
  .replace(
    '<script src="js/app.js">',
    '<script src="demo.js"></script><script src="app.js">',
  );
write('index.html', html);
write(
  'style.css',
  read('public/css/style.css') +
    '\nbody{font-size:16px} #reset-demo{background:#134e4a;color:white;cursor:pointer} @media(max-width:760px){.topbar{position:static}.topbar-inner,.topbar-meta{flex-wrap:wrap}.card{min-width:0;overflow:auto}}',
);
write(
  'app.js',
  read('public/js/app.js')
    .replace(
      /function get\([\s\S]*?function fmtMoney/,
      `function get(url,cb){const r=demo.request('GET',url);cb(r.data,r.status)}
function post(url,body,cb){const r=demo.request('POST',url,body);cb(r.status,r.data)}
function fmtMoney`,
    )
    .replace(/href="\/orders\//g, 'href="#invoice-')
    .replaceAll('/invoice" target="_blank"', '"')
    .replace('msg.innerHTML = (res', 'msg.textContent = (res'),
);

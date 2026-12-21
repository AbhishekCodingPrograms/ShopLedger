# ShopLedger | Can a sale be reversed without losing stock?

A shop sells the last available packet of chilli powder. Three other packets belong to a wholesale reservation. If the buyer cancels, the shop should have one packet to sell again, the reservation should still hold three, and a second cancellation should change nothing.

This workshop fork of [JayanGupta/ShopLedger](https://github.com/JayanGupta/ShopLedger) follows that transaction across inventory, customer credit, GST invoices and order history. It keeps the existing Express app and browser UI.

**[Codex Evidence Pack](evidence/README.md)** · [Test output](evidence/tests.txt) · [Contributor guide](AGENTS.md) · [Commit history](https://github.com/AbhishekCodingPrograms/ShopLedger/commits/main/)

## Run the workshop

Download the [source ZIP](https://github.com/AbhishekCodingPrograms/ShopLedger/archive/refs/heads/main.zip), extract it and open a terminal in the folder containing package.json. Use Node.js 24 or 26 with npm. The first install needs access to the npm registry or a populated local cache.

```sh
npm ci --ignore-scripts
npm test
npm start
```

Open [127.0.0.1:3000](http://127.0.0.1:3000). Stop with Ctrl+C. On Windows, use npm.cmd if PowerShell blocks npm.ps1. Set PORT to use a different port.

Run tests before entering sales. The tests expect the original sample database. Manual transactions change data/db.json, so use a fresh extraction for each demo. Keep real customer information out of this repository.

## Five-minute review

| Try this in a fresh copy | Expected result |
|---|---|
| Open GST Audit and view order 1002 | All eight orders reconcile. Order 1002 shows ₹45.90 GST and ₹963.90 total. |
| Filter order history from January 1 through January 31, 2022 | Orders 1004, 1003 and 1002 appear in that order. |
| Record a ₹500 Khata payment for sample customer 1 | Total settled becomes ₹1,700. Balance due becomes ₹732.01. |
| Sell one SPC-001 and cancel the new order | Physical stock goes from 4 to 3 to 4. Reserved stays at 3. |
| Run the quantity regression tests with `node --test test/order-quantity.test.js` | A bad second line rejects the entire request before any debit, deduction or write. |

## How a sale moves through the app

![Order placement and cancellation](docs/architecture.svg)

The browser in public/ calls server.js. The handlers in routes/ resolve prices from the catalog, validate quantities and stock, compute the discounted GST, check Khata credit and save through lib/store.js. The printable invoice reuses lib/pricing.js. Reports compare those figures with the original order totals.

## Operating limits

Use this demo on a trusted local machine. The server binds to loopback. Ordinary business routes have no user authentication. Storage uses synchronous whole-file writes without cross-process locking. Run one instance per copy. Reprinting uses current pricing rules, so changing configuration can affect historical invoices.

Admin export is disabled by default. To enable it locally, set SHOPLEDGER_ADMIN_KEY to a fresh private value and send an Authorization header with the Bearer scheme to GET /api/admin/export. The old query parameter is disabled. Treat any previously published key as compromised.

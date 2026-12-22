# ShopLedger | Can a sale be reversed without losing stock?

[![ShopLedger CI on main](https://github.com/AbhishekCodingPrograms/ShopLedger/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/AbhishekCodingPrograms/ShopLedger/actions/workflows/ci.yml)

**[Open the live demo](https://shopledger-workshop-demo.elvenhamster4.chatgpt.site/)** · [Download the tested Express release](https://github.com/AbhishekCodingPrograms/ShopLedger/archive/4771eab629a239af2c8a20b8ae5a719c9cb77ed8.zip) · [Verification and screenshots](evidence/README.md)

A shop sells the last available packet of chilli powder. Three other packets belong to a wholesale reservation. If the buyer cancels, the shop should have one packet to sell again, the reservation should still hold three, and a second cancellation should change nothing.

This workshop fork of [JayanGupta/ShopLedger](https://github.com/JayanGupta/ShopLedger) follows that transaction across inventory, customer credit, GST invoices and order history. It keeps the existing Express app and browser UI.

**One test suite, two revisions.** Replaying the same 25 checks against the original source gave [7 passes and 18 failures](evidence/baseline-summary.txt). The [current run](evidence/verification.txt) passed all 25. Several tests cover each issue. The replay also checks export access.

**Judge shortcut** · Download the [complete review ZIP](https://github.com/AbhishekCodingPrograms/ShopLedger/archive/refs/heads/main.zip), extract it and run `npm ci --ignore-scripts` followed by `npm run verify` on Node.js 26. This runs the tests, sells the last unit on credit in a disposable copy, restarts Express, cancels twice and checks the browser demo. The earlier pinned Express ZIP above predates the review scripts.

**[Codex Evidence Pack](evidence/README.md)** · [Test output](evidence/tests.txt) · [Contributor guide](AGENTS.md) · [Commit history](https://github.com/AbhishekCodingPrograms/ShopLedger/commits/main/)

## Continuous integration

Every push runs [ShopLedger CI](.github/workflows/ci.yml) on Ubuntu with Node.js 24 and 26. Each job installs locked dependencies, runs the full test suite, verifies a sale across an Express restart, rebuilds and checks the browser demo, and checks that the tracked fixture and lockfile are unchanged. The demo checks run locally on the runner. CI does not deploy the site.

[First successful run](https://github.com/AbhishekCodingPrograms/ShopLedger/actions/runs/51029350714) · [Latest runs and manual reruns](https://github.com/AbhishekCodingPrograms/ShopLedger/actions/workflows/ci.yml)

## Try the last-unit sale in one minute

1. Open the public demo and choose **Reset demo**. Search for **SPC-001**. Four packets are physically present, three reserved and one available.
2. Add one packet and select **Place Order & Commit Stock**. The ₹220 price plus ₹26.40 GST gives ₹246.40 for order **#1009**.
3. Open **Inventory & GST Audit**. All nine active invoices should balance.
4. In **Order History**, cancel #1009. Return to **New Order** and search SPC-001. The sellable count should return to one with all three reservations intact. Choose **Reset demo** to clear the cancellation history.

| Opening dashboard | Sale confirmed | GST audit after sale |
|---|---|---|
| ![Eight sample orders and 12 SKUs](evidence/dashboard.jpg) | ![Order 1009 placed for ₹246.40](evidence/sale.jpg) | ![Nine active invoices balanced](evidence/audit.jpg) |

The public demo runs the business rules in the browser with fictional accounts, per-tab session storage and no admin export. It requires no login. The Express release below uses a separate sample dataset and a local JSON file. Its customer names and earlier invoice amounts differ from the live demo.

**Verification** · 25 tests passed in the Express project. The clean release also passed all 25 tests. The public browser check reproduced the sale above and reset the session to eight orders.

## Run the Express release locally

Download the [source ZIP](https://github.com/AbhishekCodingPrograms/ShopLedger/archive/refs/heads/main.zip), extract it and open a terminal in the folder containing package.json. Use Node.js 24 or 26 with npm. The first install needs access to the npm registry or a populated local cache.

```sh
npm ci --ignore-scripts
npm test
npm start
```

Open [127.0.0.1:3000](http://127.0.0.1:3000). Stop with Ctrl+C. On Windows, use npm.cmd if PowerShell blocks npm.ps1. Set PORT to use a different port.

Run tests before entering sales. The tests expect the original sample database. Manual transactions change data/db.json, so use a fresh extraction for each demo. Keep real customer information out of this repository.

## Five-minute review of the local fixture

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

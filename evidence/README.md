# Codex Evidence Pack | ShopLedger

**[Launch the public demo](https://shopledger-workshop-demo.elvenhamster4.chatgpt.site/)** · [Tested Express ZIP](https://github.com/AbhishekCodingPrograms/ShopLedger/archive/4771eab629a239af2c8a20b8ae5a719c9cb77ed8.zip)

## Independent review

### Hosted CI evidence

The [workflow commit](https://github.com/AbhishekCodingPrograms/ShopLedger/commit/c90b98439b132972c4e2d862777680ccb0efe5dd) triggered [GitHub Actions run 51029350714](https://github.com/AbhishekCodingPrograms/ShopLedger/actions/runs/51029350714) on push. Both jobs completed successfully.

| Ubuntu runner | Locked install | Tests, Express restart and demo checks | Fixture and lockfile unchanged |
|---|---|---|---|
| [Node.js 24](https://github.com/AbhishekCodingPrograms/ShopLedger/actions/runs/51029350714/job/157549084485) | Passed | Passed | Passed |
| [Node.js 26](https://github.com/AbhishekCodingPrograms/ShopLedger/actions/runs/51029350714/job/157549085020) | Passed | Passed | Passed |

Open either job and expand **Run tests, restart scenario and demo checks** for the runner output. The [workflow](../.github/workflows/ci.yml) runs on every push, including documentation changes. It also supports manual dispatch from [Actions](https://github.com/AbhishekCodingPrograms/ShopLedger/actions/workflows/ci.yml). The two jobs run the same suite on different runtimes. Count the 25 distinct tests once.

The workflow uses read-only repository access, pins both actions to commits and runs `npm ci --ignore-scripts --no-audit --no-fund` followed by `npm run verify`. It checks the tracked database and lockfile even if verification fails. The live browser walkthrough below is a separate manual check.

Use the [complete review ZIP](https://github.com/AbhishekCodingPrograms/ShopLedger/archive/refs/heads/main.zip) for the new verification scripts. In a fresh extraction run `npm ci --ignore-scripts` and `npm run verify`. The earlier Express ZIP above contains the application and 25 tests.

| Check | Before | After | Evidence |
|---|---|---|---|
| Same 25 tests, same installed dependencies | 7 passed, 18 failed | 25 passed, 0 failed | [Original source replay](baseline-summary.txt) · [Current run](verification.txt) |
| Invalid second line | Request contains a valid first item and 1.5 units of another | HTTP 400, disposable database byte-for-byte unchanged | [Transaction check](../review/transaction.js) |
| Last packet on credit | 4 physical, 3 reserved, ₹1,232.01 due | 3 physical, 3 reserved, ₹1,478.41 due after restart | [Transaction check](../review/transaction.js) |
| Reverse the sale twice | First cancellation restores the opening stock and debt | Second returns HTTP 400 and leaves every byte unchanged | [Transaction check](../review/transaction.js) |
| Browser build | Fictional accounts and new orders generated from the sample catalog | Demo checks pass, including a 404 for export | [Builder](../review/build-demo.js) · [Adapter](../review/runtime.txt) · [Checks](../review/check-demo.js) |

The baseline is a retrospective comparison. I copied the final test directory into a disposable copy of the original ZIP's server, routes, libraries, config and fixture, then ran `node --test --test-reporter=spec` with the same dependencies. The summary retains failing test names and counts. Several assertions cover the same fault. The 18 failures include export hardening beyond the four tickets.

The additional transaction check calls Express over loopback and reads the real JSON store in a temporary folder. The check shuts down both processes, removes that folder and checks the original fixture. The browser build writes to review/dist and refuses an altered sample fixture. Its scripted checks exercise the adapter independently of the live screenshots.

## Public verification walkthrough

The hosted version uses the app's pricing, inventory, ledger, order and invoice logic with a browser adapter. Fictional transactions stay in the current tab. Judges can use **Reset demo** at any point. The public demo excludes the admin export route and the original customer database.

| Starting state | Last sellable unit sold | After checkout |
|---|---|---|
| [![Eight orders, twelve SKUs](dashboard.jpg)](dashboard.jpg) | [![Sale 1009 for ₹246.40](sale.jpg)](sale.jpg) | [![Nine active invoices balanced](audit.jpg)](audit.jpg) |

These captures come from one live browser session. Select any image for the full view. After reset, search **SPC-001**, choose quantity 1 and place a cash order. The confirmation stays visible after the cart clears.

| Verification layer | Observed result |
|---|---|
| Public access | Anonymous HTTPS requests retrieved the site. Both JavaScript files and the stylesheet matched the tested build byte for byte. |
| Live checkout | Eight orders became nine. Revenue rose from ₹6,176.48 to ₹6,422.88, a ₹246.40 increase. One SKU sold out. |
| Live audit and reset | Order 1009 showed ₹246.40 in both totals. All nine invoices balanced. Reset restored eight orders and the last available unit. |
| Demo code checks | Tested overselling, cancellation and repeat rejection, Khata debit and payment, date ranges, invoice 1004, invalid quantity rejection and absence of admin export in the generated bundle. |
| Express release | Clean extraction, locked install and 25 passing tests. The homepage, January order filter, reconciliation report and invoice 1002 returned HTTP 200. All 32 packaged files matched the pinned GitHub source download. |

The live checks demonstrate the browser experience. The [test log](tests.txt) covers the Express implementation. Use the pinned ZIP for the original fixture and HTTP API tests. The two datasets deliberately differ.

**Review question** — Can a cashier trust the stock count, customer balance and printed bill after a transaction?

[Run the demo](../README.md) · [Architecture](../docs/architecture.svg) · [Captured test run](tests.txt) · [Public history](https://github.com/AbhishekCodingPrograms/ShopLedger/commits/main/)

## Scope and provenance

The extracted workshop ZIP matched [68c85a9](https://github.com/AbhishekCodingPrograms/ShopLedger/commit/68c85a9e1cb97c470b4bfd9d1a3f99488cec8639). GitHub identified JayanGupta/ShopLedger as the parent. The four links below are upstream reports. Publishing fixes on the fork leaves upstream issue status under the maintainers' control.

The workspace began without Git metadata. Publication commits group the already tested work by concern. They do not represent the timing of the earlier test runs. The history below summarizes observed session results. The linked logs distinguish recorded runs from the later replay.

## Issue-to-code review

| Report and publication commit | Failure mechanism | Evidence to check |
|---|---|---|
| [Inventory #2](https://github.com/JayanGupta/ShopLedger/issues/2) · [566c9a1](https://github.com/AbhishekCodingPrograms/ShopLedger/commit/566c9a11176be430954b62bf4ace07868eeb56a2) | Equality failed the stock check. Cancellation read productId and changed reserved. | [Inventory tests](../test/inventory.test.js) check exact stock, repeated lines and a second cancellation. |
| [Invoices #1](https://github.com/JayanGupta/ShopLedger/issues/1) · [b91250d](https://github.com/AbhishekCodingPrograms/ShopLedger/commit/b91250d6243a1ad1d559ab588375642663e1eb6a) | Printing skipped HSN lookup and applied coupons after GST. | [Invoice tests](../test/invoice.test.js) cover the ₹150 cap, mixed rates, all eight invoices and a deliberately wrong ledger total. |
| [History and Khata #3](https://github.com/JayanGupta/ShopLedger/issues/3) · [1d3191f](https://github.com/AbhishekCodingPrograms/ShopLedger/commit/1d3191f18ac754a1074279a7b6e040736ec63d8e) | Day-first strings sorted by day. Adding the browser's text payment concatenated digits. | [History tests](../test/history-ledger.test.js) check inclusive ranges, fiscal-year boundaries and ₹1,232.01 minus ₹500. |
| [Quantity #486](https://github.com/JayanGupta/ShopLedger/issues/486) · [1ce3833](https://github.com/AbhishekCodingPrograms/ShopLedger/commit/1ce38332817f5b34b4586230e2d4577157ea01ec) | parseInt truncated fractions and fallback silently billed one unit. | [HTTP tests](../test/order-quantity.test.js) assert 400, unchanged cloned state and zero writes even with a valid first line. Also verifies cancellation of order 1007. |

## Stages and observed results

1. **Explore.** The user requested a read-only walkthrough. Codex traced browser requests through Express and inspected the saved line schema. All 15 saved lines used id and qty. A hand-authored SVG maps the order and reversal paths.
2. **Characterize.** Seven inventory tests passed against the old behavior. Adding three desired-behavior tests produced seven passes and three failures. This separated the baseline from the required changes.
3. **Reproduce and repair.** A temporary Windows copy used real loopback requests. Product 11 initially returned 409 for its last sellable unit. Product 1 went from 18 to 15 and stayed at 15 after cancellation. After repair the last-unit sale returned 201, the next sale returned 409 and cancellation restored stock. Repeating cancellation returned 400 without a second increase. All ten inventory tests passed.
4. **Expand coverage.** GitHub issue search identified the remaining acceptance checks. Codex compared a previous local ShopLedger review archive with the original ZIP and reused its invoice, date, settlement and quantity changes and tests. The expanded suite first had 13 passes and nine failures. After applying the reviewed changes and extending coverage, 24 tests passed.
5. **Review and package.** [f54f012](https://github.com/AbhishekCodingPrograms/ShopLedger/commit/f54f0127cb80ba32ec175a49519ebbef3ed066d9) adds a lockfile, a working npm test command, loopback binding and an [export access test](../test/export.test.js). The final suite has 25 passes. The tracked database SHA-256 remained `5EB8A81A552CA87E4D0A1A5C78AE0312AF93E45CB70F490470A761460C141B09`.

## Model and effort record

The assistant used Codex. The publication session identifies the GPT-6 family. Exact earlier model selections, configured reasoning-effort levels, token counts, costs and per-stage timings were unavailable. The following describes the work performed, without assigning unverified settings.

### Selected instructions and decisions

These short excerpts come from the workshop conversation. They document scope and decision points. No historical effort setting is inferred from the wording.

| User instruction | Decision and stopping condition |
|---|---|
| “Characterization-test step ONLY: do not fix anything.” | Kept the first seven checks in memory. Recorded the unexpected results before changing their expectations. |
| “Make the smallest fix” | Read the existing cancelled-status guard and kept it. Changed inventory lookup and reversal, then tested the repeated request. |
| “never mutate the original data/db.json” | Used disposable copies for HTTP writes and compared the fixture checksum. The final check also verifies the persisted state after a process restart. |
| “USE DEMO DATA ONLY” | Kept the file-backed app local. Generated fictional accounts and isolated changes per browser tab. Verified checkout, audit and reset on the hosted page. |

The main engineering trade-off was keeping the existing store for realistic regression tests while avoiding a public writable shop database. The live adapter cannot establish restart durability. The separate Express check supplies that evidence.

| Stage | Capability selected | Why |
|---|---|---|
| Discovery | PowerShell file listing and targeted source searches | Establish field names and call sites before editing. |
| Diagnosis | In-memory Node tests followed by isolated HTTP requests | Distinguish library behavior from request validation without touching workshop records. |
| Review | GitHub repository and issue tools, ZIP comparisons | Verify parent identity and reuse only changes matching reported behavior. |
| Delivery | GitHub trees and commits, npm lockfile and test runner | Preserve the real baseline and make the results independently repeatable. |

## Reproduce the evidence

In an untouched extraction run `npm ci --ignore-scripts` and `node --test --test-reporter=spec`. Compare test names and counts with [tests.txt](tests.txt). Durations vary. To verify the fixture on Windows run `Get-FileHash data/db.json`. The demo checklist in the README exercises actual writes, so use a separate disposable extraction.

**Limits.** The public demo is isolated per tab. Shared multi-user storage, historical balance repair, load testing and tax compliance review are outside the workshop scope. Direct inventory.check still accepts zero, recorded by two characterization tests. POST /api/orders enforces positive whole quantities before it calls that helper.

# Codex Evidence Pack | ShopLedger

**Review question** — Can a cashier trust the stock count, customer balance and printed bill after a transaction?

[Run the demo](../README.md) · [Architecture](../docs/architecture.svg) · [Captured test run](tests.txt) · [Public history](https://github.com/AbhishekCodingPrograms/ShopLedger/commits/main/)

## Scope and provenance

The extracted workshop ZIP matched [68c85a9](https://github.com/AbhishekCodingPrograms/ShopLedger/commit/68c85a9e1cb97c470b4bfd9d1a3f99488cec8639). GitHub identified JayanGupta/ShopLedger as the parent. The four links below are upstream reports. Publishing fixes on the fork leaves upstream issue status under the maintainers' control.

The workspace began without Git metadata. Publication commits group the already tested work by concern. They do not represent the timing of the earlier test runs. The history below summarizes observed session results. Only the linked final test log is a captured full run.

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

| Stage | Capability selected | Why |
|---|---|---|
| Discovery | PowerShell file listing and targeted source searches | Establish field names and call sites before editing. |
| Diagnosis | In-memory Node tests followed by isolated HTTP requests | Distinguish library behavior from request validation without touching workshop records. |
| Review | GitHub repository and issue tools, ZIP comparisons | Verify parent identity and reuse only changes matching reported behavior. |
| Delivery | GitHub trees and commits, npm lockfile and test runner | Preserve the real baseline and make the results independently repeatable. |

## Reproduce the evidence

In an untouched extraction run `npm ci --ignore-scripts` and `node --test --test-reporter=spec`. Compare test names and counts with [tests.txt](tests.txt). Durations vary. To verify the fixture on Windows run `Get-FileHash data/db.json`. The demo checklist in the README exercises actual writes, so use a separate disposable extraction.

**Limits.** No live deployment, historical balance repair, load testing or tax compliance review was performed. Direct inventory.check still accepts zero, recorded by two characterization tests. POST /api/orders enforces positive whole quantities before it calls that helper.

# Working agreements for ShopLedger

## Start here

- Read README.md and inspect the current diff. Preserve unrelated changes. Use CommonJS and the existing route and library boundaries.
- Install the locked dependencies with `npm ci --ignore-scripts`. Run `npm test` before and after a change. Run `git diff --check` in a Git checkout.
- Before release use `npm run verify` from a fresh fixture. It also runs the restart and demo checks. Never deploy the project root. The static demo output is review/dist only.
- Reproduce the reported behavior first. Add a focused regression test and verify that it fails for the intended reason before changing the implementation.

## Protect the shop

- Never run manual sales against the tracked data/db.json. Use a fresh disposable copy. Clone fixtures for mutations, mock store reads and writes in HTTP tests, bind to loopback on port 0 and close listeners.
- Validate the whole order before charging credit or deducting stock. Sum repeated product IDs. Respect wholesale reservations and restore physical stock once on cancellation.
- Keep checkout and invoice rules in lib/pricing.js. Test a capped coupon and a mixed GST cart. Keep stored dates day-first and comparison keys year-first.
- Check numeric settlement amounts before changing a customer. Reject invalid requests without saving or appending audit entries.
- Keep keys, machine paths, private logs, node_modules and live transaction data out of commits. Never reuse the historical export key.

## Hand off

Record the issue, changed files, commands, outcomes and limitations. Update the architecture drawing when behavior changes. Publish only to the authorized fork. Never rewrite shared history to recreate a test sequence.

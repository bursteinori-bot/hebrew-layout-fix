---
agent: agent
description: Compare layout fixes against main
---

Compare `fix()` from `main` with the working tree. Run `npm run compare`; the script loads `main:src/index.js` with `git show main:src/index.js` into a temporary file, then compares the fixed regression words and README examples. It prints a before/after table only for changed results, or `no changes`.

Grow the regression list in `scripts/regression-words.json` with short English and mistyped-Hebrew words, recording each expected `{ "input": "...", "output": "..." }`.

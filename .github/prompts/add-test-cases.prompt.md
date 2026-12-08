---
description: Add test cases from real mistyped messages
agent: agent
---
Here are real messages, one per line: ${input:messages:paste mistyped messages}
For each one, add a test in `test/index.test.js` with the expected fix. Run `npm test`.
If a case fails, suggest the smallest change to `detect()` that fixes it without breaking the others, and explain it in Hebrew.
